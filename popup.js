// Popup JavaScript
// Handles settings and status display

const SHOW_DEBUG_PANEL = false;

document.addEventListener('DOMContentLoaded', async () => {
  applyBuildVisibility();
  // Load saved settings
  loadSettings();
  
  // Update status
  updateStatus();
  
  // Load stats
  loadStats();
  
  // Set up event listeners
  setupEventListeners();
});

function applyBuildVisibility() {
  const debugSection = document.querySelector('.debug-section');
  if (debugSection) {
    debugSection.style.display = SHOW_DEBUG_PANEL ? '' : 'none';
  }
}

async function loadSettings() {
  const settings = await chrome.storage.sync.get([
    'enabled',
    'sensitivity',
    'showNotifications',
    'autoSkip'
  ]);
  
  document.getElementById('enableToggle').checked = settings.enabled !== false;
  document.getElementById('sensitivity').value = settings.sensitivity || 'medium';
  document.getElementById('notificationToggle').checked = settings.showNotifications !== false;
  document.getElementById('autoSkipToggle').checked = settings.autoSkip !== false;
}

async function updateStatus() {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  const currentTab = tabs[0];
  
  if (!currentTab) return;
  
  // Skip chrome:// pages and extension pages
  if (currentTab.url && (currentTab.url.startsWith('chrome://') || 
                         currentTab.url.startsWith('edge://') ||
                         currentTab.url.startsWith('about:') ||
                         currentTab.url.startsWith('chrome-extension://'))) {
    const statusDot = document.getElementById('statusDot');
    const statusText = document.getElementById('statusText');
    statusDot.className = 'status-dot';
    statusText.textContent = 'Not available on this page';
    return;
  }
  
  try {
    const response = await chrome.tabs.sendMessage(currentTab.id, { 
      action: 'getStatus' 
    });
    
    const statusDot = document.getElementById('statusDot');
    const statusText = document.getElementById('statusText');
    
    const isMuted = response?.isMuted ?? response?.currentlyMuted ?? false;
    const videoFound = (typeof response?.videoFound === 'boolean')
      ? response.videoFound
      : Array.isArray(response?.videoElements) && response.videoElements.length > 0;

    if (isMuted) {
      statusDot.className = 'status-dot muted';
      statusText.textContent = '🔇 Ad is muted';
    } else if (videoFound) {
      statusDot.className = 'status-dot active';
      statusText.textContent = '✓ Ad detection active';
    } else {
      statusDot.className = 'status-dot';
      statusText.textContent = 'No video detected';
    }
  } catch (error) {
    // Content script not loaded - try to inject it
    const statusDot = document.getElementById('statusDot');
    const statusText = document.getElementById('statusText');
    
    if (error.message.includes('Receiving end does not exist') || 
        error.message.includes('Could not establish connection')) {
      statusDot.className = 'status-dot';
      statusText.textContent = '⚠️ Reload page to activate';
      
      // Try to inject the content script
      try {
        await chrome.scripting.executeScript({
          target: { tabId: currentTab.id },
          files: ['content.js']
        });
        statusText.textContent = '✓ Extension activated!';
        // Retry status check
        setTimeout(updateStatus, 1000);
      } catch (injectError) {
        console.log('Cannot inject on this page:', injectError);
      }
    } else {
      statusDot.className = 'status-dot';
      statusText.textContent = 'Extension active';
    }
  }
  
  // Update status every 2 seconds
  setTimeout(updateStatus, 2000);
}

async function loadStats() {
  const stats = await chrome.storage.local.get(['adsBlocked', 'timeSaved', 'adsSkipped']);
  
  document.getElementById('adsBlocked').textContent = stats.adsBlocked || 0;
  document.getElementById('adsSkipped').textContent = stats.adsSkipped || 0;
  
  const timeSaved = stats.timeSaved || 0;
  document.getElementById('timeSaved').textContent = formatTime(timeSaved);
}

function formatTime(seconds) {
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  return `${Math.floor(seconds / 3600)}h`;
}

function setupEventListeners() {
  // Enable/disable toggle
  document.getElementById('enableToggle').addEventListener('change', async (e) => {
    const enabled = e.target.checked;
    await chrome.storage.sync.set({ enabled });

    // Best-effort immediate update for the active tab; other tabs sync via storage listener.
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tabs[0]) {
      chrome.tabs.sendMessage(tabs[0].id, {
        action: 'toggleEnabled',
        enabled
      }).catch(() => {});
    }
  });
  
  // Sensitivity selector
  document.getElementById('sensitivity').addEventListener('change', async (e) => {
    const sensitivity = e.target.value;
    await chrome.storage.sync.set({ sensitivity });

    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tabs[0]) {
      chrome.tabs.sendMessage(tabs[0].id, {
        action: 'updateSensitivity',
        sensitivity
      }).catch(() => {});
    }
  });
  
  // Notification toggle
  document.getElementById('notificationToggle').addEventListener('change', async (e) => {
    const showNotifications = e.target.checked;
    await chrome.storage.sync.set({ showNotifications });
  });
  
  // Auto-skip toggle
  document.getElementById('autoSkipToggle').addEventListener('change', async (e) => {
    const autoSkip = e.target.checked;
    await chrome.storage.sync.set({ autoSkip });
    
    // Send message to content script
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tabs[0]) {
      chrome.tabs.sendMessage(tabs[0].id, { 
        action: 'updateAutoSkip', 
        autoSkip 
      }).catch(() => {});
    }
  });

  // Reset stats button
  document.getElementById('resetStats').addEventListener('click', async () => {
    if (confirm('Reset all statistics?')) {
      await chrome.storage.local.set({ 
        adsBlocked: 0, 
        timeSaved: 0,
        adsSkipped: 0 
      });
      loadStats();
    }
  });
  
  // Help link
  document.getElementById('helpLink').addEventListener('click', (e) => {
    e.preventDefault();
    chrome.tabs.create({
      url: chrome.runtime.getURL('README.md')
    });
  });
  
  // Debug info button
  document.getElementById('showDebugInfo').addEventListener('click', async () => {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    const currentTab = tabs[0];
    
    if (!currentTab) {
      showDebugOutput('❌ No active tab found');
      return;
    }
    
    // Check if page is accessible
    if (currentTab.url && (currentTab.url.startsWith('chrome://') || 
                           currentTab.url.startsWith('edge://') ||
                           currentTab.url.startsWith('about:'))) {
      showDebugOutput('❌ Cannot run on browser internal pages (chrome://, edge://, about:)\n\nPlease navigate to a regular webpage like YouTube.');
      return;
    }
    
    try {
      const response = await chrome.tabs.sendMessage(currentTab.id, { 
        action: 'getStatus' 
      });
      
      const formatted = JSON.stringify(response, null, 2);
      showDebugOutput('✅ Debug Info:\n\n' + formatted);
    } catch (error) {
      if (error.message.includes('Receiving end does not exist') || 
          error.message.includes('Could not establish connection')) {
        
        // Try to inject content script
        try {
          await chrome.scripting.executeScript({
            target: { tabId: currentTab.id },
            files: ['content.js']
          });
          
          showDebugOutput('✅ Content script injected! Please click "Show Debug Info" again.');
        } catch (injectError) {
          showDebugOutput(`❌ Content script not loaded and cannot inject.

Common causes:
1. Page just loaded - Try refreshing the page (F5)
2. Extension just installed - Refresh the page
3. Protected page - Cannot run on chrome:// pages

Solution:
→ Refresh the webpage (Press F5)
→ Make sure you're on a regular website (like youtube.com)
→ Click the extension icon again

Technical error: ${error.message}`);
        }
      } else {
        showDebugOutput(`❌ Error: ${error.message}\n\nTry refreshing the page.`);
      }
    }
  });
  
  // Test mute button
  document.getElementById('testMute').addEventListener('click', async () => {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    const currentTab = tabs[0];
    
    if (!currentTab) {
      showDebugOutput('❌ No active tab found');
      return;
    }
    
    // Check if page is accessible
    if (currentTab.url && (currentTab.url.startsWith('chrome://') || 
                           currentTab.url.startsWith('edge://') ||
                           currentTab.url.startsWith('about:'))) {
      showDebugOutput('❌ Cannot run on browser internal pages.\n\nNavigate to a regular webpage first.');
      return;
    }
    
    try {
      const response = await chrome.tabs.sendMessage(currentTab.id, { 
        action: 'testMute'
      });
      
      if (response.success) {
        showDebugOutput(`✅ Test successful!\n\nVideo is now ${response.muted ? 'MUTED 🔇' : 'UNMUTED 🔊'}\n\nCheck the video on the page.`);
      } else {
        showDebugOutput(`⚠️ ${response.error}\n\nNo video element found on this page.\nTry navigating to YouTube or another video site.`);
      }
    } catch (error) {
      if (error.message.includes('Receiving end does not exist') || 
          error.message.includes('Could not establish connection')) {
        
        showDebugOutput(`❌ Extension not active on this page.

Solutions:
1. Refresh the page (F5)
2. Make sure you're on a video website
3. Check that extension is enabled

After refreshing, click this button again.`);
      } else {
        showDebugOutput(`❌ Error: ${error.message}`);
      }
    }
  });
  
  // Test skip button
  document.getElementById('testSkip').addEventListener('click', async () => {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    const currentTab = tabs[0];
    
    if (!currentTab) {
      showDebugOutput('❌ No active tab found');
      return;
    }
    
    if (currentTab.url && (currentTab.url.startsWith('chrome://') || 
                           currentTab.url.startsWith('edge://') ||
                           currentTab.url.startsWith('about:'))) {
      showDebugOutput('❌ Cannot run on browser internal pages.');
      return;
    }
    
    try {
      const response = await chrome.tabs.sendMessage(currentTab.id, { 
        action: 'testSkip'
      });
      
      if (response.success) {
        showDebugOutput(`✅ Skip button clicked!\n\n${JSON.stringify(response.buttonInfo, null, 2)}`);
      } else {
        showDebugOutput(`⚠️ ${response.message}\n\nSkip Button Analysis:\n${JSON.stringify(response.analysis, null, 2)}`);
      }
    } catch (error) {
      if (error.message.includes('Receiving end does not exist')) {
        showDebugOutput('❌ Extension not active. Refresh the page (F5).');
      } else {
        showDebugOutput(`❌ Error: ${error.message}`);
      }
    }
  });

  document.getElementById('scanAdDom').addEventListener('click', async () => {
    const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
    const currentTab = tabs[0];
    if (!currentTab) { showDebugOutput('❌ No active tab found'); return; }

    showDebugOutput('🔍 Scanning DOM for ad elements...\n(Run this DURING an actual ad for best results)');

    try {
      const response = await chrome.tabs.sendMessage(currentTab.id, { action: 'testAdScan' });
      if (!response || !Array.isArray(response.videos)) {
        showDebugOutput('❌ Scan response was empty or invalid.\nRefresh the page and try again during an ad.');
        return;
      }

      // Format output to highlight the most useful parts
      let out = '🔍 AD DOM SCAN RESULTS\n';
      out += '═══════════════════════\n\n';

      out += `📹 VIDEOS (${response.videos.length}):\n`;
      response.videos.forEach(v => {
        out += `  [${v.index}] ${v.duration?.toFixed(1)}s, pos:${v.currentTime?.toFixed(1)}s, muted:${v.muted}, paused:${v.paused}\n`;
        out += `      size:${v.size}, parent:"${v.parentClass}"\n`;
      });

      out += `\n📝 ELEMENTS WITH AD TEXT (${response.elementsWithAdText.length}):\n`;
      if (response.elementsWithAdText.length === 0) {
        out += '  (none found - if ad is playing, Netflix uses different text)\n';
      }
      response.elementsWithAdText.forEach(e => {
        out += `  <${e.tag}> "${e.text}" class="${e.class}" visible:${e.visible}\n`;
        if (e.dataUia) out += `    data-uia="${e.dataUia}"\n`;
      });

      out += `\n🏷️  ELEMENTS WITH "AD" IN CLASS/ID (${response.elementsWithAdClass.length}):\n`;
      response.elementsWithAdClass.filter(e => e.visible).slice(0, 10).forEach(e => {
        out += `  <${e.tag}> class="${e.class}" id="${e.id}" children:${e.childCount}\n`;
        if (e.dataUia) out += `    data-uia="${e.dataUia}"\n`;
      });

      out += `\n🔖 DATA-UIA WITH "AD" (${response.elementsWithAdDataAttr.length}):\n`;
      if (response.elementsWithAdDataAttr.length === 0) {
        out += '  (none - Netflix may not have active ad UI right now)\n';
      }
      response.elementsWithAdDataAttr.forEach(e => {
        out += `  data-uia="${e.dataUia}" text="${e.text}" visible:${e.visible}\n`;
      });

      out += `\n👁️  ALL VISIBLE TEXT ON SCREEN:\n`;
      out += response.allVisibleText.map(t => `  "${t}"`).join('\n');

      showDebugOutput(out);
    } catch (error) {
      showDebugOutput(`❌ Error: ${error.message}\nRefresh the page and try again.`);
    }
  });
}

function showDebugOutput(text) {
  const output = document.getElementById('debugOutput');
  output.textContent = text;
  output.classList.add('show');
}
