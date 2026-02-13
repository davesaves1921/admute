// Background service worker
// Manages extension state and icon updates

let muteState = {};

// Initialize extension
chrome.runtime.onInstalled.addListener(() => {
  console.log('Ad Mute Extension installed');
  
  // Only backfill missing defaults to preserve existing user settings on update.
  chrome.storage.sync.get(['enabled', 'sensitivity', 'showNotifications', 'autoSkip', 'safeMode'], (settings) => {
    const defaults = {};
    if (typeof settings.enabled === 'undefined') defaults.enabled = true;
    if (typeof settings.sensitivity === 'undefined') defaults.sensitivity = 'medium';
    if (typeof settings.showNotifications === 'undefined') defaults.showNotifications = true;
    if (typeof settings.autoSkip === 'undefined') defaults.autoSkip = true;
    if (typeof settings.safeMode === 'undefined') defaults.safeMode = true;
    if (Object.keys(defaults).length > 0) chrome.storage.sync.set(defaults);
  });
  
  // Set initial icon
  updateIcon(false);
});

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'updateIcon') {
    const tabId = sender.tab?.id;
    if (tabId) {
      muteState[tabId] = request.isMuted;
      updateIcon(request.isMuted, tabId);
    }
    return true;
  }

  if (request.action === 'mainWorldSkipYouTube') {
    const tabId = sender.tab?.id;
    if (!tabId) {
      sendResponse({ success: false, reason: 'No tab id' });
      return true;
    }

    chrome.scripting.executeScript({
      target: { tabId },
      world: 'MAIN',
      func: async () => {
        const selectors = [
          '.ytp-ad-skip-button-modern',
          'button.ytp-ad-skip-button',
          '.ytp-skip-ad-button',
          '.ytp-ad-skip-button-container button',
          '.video-ads .ytp-ad-skip-button',
          '.video-ads .ytp-skip-ad-button',
          'button[aria-label*="Skip ad" i]',
          'button[aria-label*="Skip Ads" i]',
        ];

        const isVisible = (el) => {
          if (!el) return false;
          const r = el.getBoundingClientRect();
          const s = getComputedStyle(el);
          return r.width > 0 && r.height > 0 &&
            s.display !== 'none' && s.visibility !== 'hidden' && s.opacity !== '0';
        };

        const resolveActionable = (el) => {
          if (!el) return null;
          if (el.matches && el.matches('button,[role="button"]')) return el;
          return el.querySelector?.('button,[role="button"]') || el.closest?.('button,[role="button"]') || null;
        };

        const stillVisible = () => selectors.some((s) => {
          const b = document.querySelector(s);
          return b && isVisible(b);
        });

        const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

        const triggerClick = (target) => {
          const r = target.getBoundingClientRect();
          const clientX = Math.floor(r.left + r.width / 2);
          const clientY = Math.floor(r.top + r.height / 2);
          try { target.focus?.({ preventScroll: true }); } catch (e) {}
          const evts = ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'];
          for (const evt of evts) {
            try {
              target.dispatchEvent(new MouseEvent(evt, {
                bubbles: true,
                cancelable: true,
                composed: true,
                view: window,
                clientX,
                clientY,
                button: 0,
                buttons: 1,
              }));
            } catch (e) {}
          }
          try { target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true })); } catch (e) {}
          try { target.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true })); } catch (e) {}
          try { target.click(); } catch (e) {}
        };

        for (let attempt = 0; attempt < 8; attempt++) {
          for (const sel of selectors) {
            let nodes = [];
            try { nodes = Array.from(document.querySelectorAll(sel)); } catch (e) {}
            for (const node of nodes) {
              const target = resolveActionable(node) || node;
              if (!isVisible(target) || target.disabled || target.hasAttribute?.('disabled')) continue;
              triggerClick(target);
              const container = target.closest?.('.ytp-ad-skip-button-container');
              if (container && isVisible(container)) triggerClick(container);
              if (!stillVisible()) return { success: true, selector: sel, attempt: attempt + 1 };
            }
          }
          await sleep(150);
        }

        return { success: false };
      }
    }, (results) => {
      const out = results?.[0]?.result || { success: false };
      sendResponse(out);
    });
    return true;
  }
  return true;
});

// Update icon based on mute state
function updateIcon(isMuted, tabId) {
  const iconPath = isMuted ? 
    {
      "16": "icons/icon16-muted.png",
      "48": "icons/icon48-muted.png",
      "128": "icons/icon128-muted.png"
    } : 
    {
      "16": "icons/icon16.png",
      "48": "icons/icon48.png",
      "128": "icons/icon128.png"
    };
  
  const params = { path: iconPath };
  if (tabId) {
    params.tabId = tabId;
  }
  
  chrome.action.setIcon(params);
}

// Clean up state when tabs are closed
chrome.tabs.onRemoved.addListener((tabId) => {
  delete muteState[tabId];
});

// Handle tab updates
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete') {
    // Reset mute state for newly loaded pages
    delete muteState[tabId];
    updateIcon(false, tabId);
  }
});
