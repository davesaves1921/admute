// ============================================================
// Ad Mute & Skip Extension v2.0 - Multi-Platform Content Script
// Supports: YouTube, Netflix, Disney+, Hulu, Twitch, Peacock,
//   Paramount+, Max/HBO, Prime Video, Apple TV+, Tubi, Pluto TV,
//   Crackle, Spotify, Pandora, SoundCloud, ESPN+, Sling, FuboTV,
//   Philo, Discovery+, Dailymotion, Vimeo, Reddit, Facebook,
//   and generic IMA/JWPlayer/VideoJS/Brightcove detection
// ============================================================

const DEBUG_MODE = false;
const VERSION = '2.5.0';

function debugLog(msg, data) {
  if (!DEBUG_MODE) return;
  const ts = new Date().toLocaleTimeString();
  data ? console.log(`[AdMute ${ts}] ${msg}`, data)
       : console.log(`[AdMute ${ts}] ${msg}`);
}

// ============================================================
// PLATFORM DEFINITIONS
// ============================================================
const PLATFORMS = {

  youtube: {
    match: ['youtube.com'],
    muteOnAd: true,
    adSelectors: [
      '.html5-video-player.ad-showing',
      '.html5-video-player.ad-interrupting',
    ],
    skipSelectors: [
      '.ytp-ad-skip-button-modern',
      '.ytp-ad-skip-button',
      '.ytp-skip-ad-button',
      '.ytp-ad-skip-button-container button'
    ],
    introDismissSelectors: [],
  },

  netflix: {
    match: ['netflix.com'],
    muteOnAd: true,
    adSelectors: [
      // Keep Netflix detection strict to avoid false positives on normal playback.
      '[data-uia="ads-info-container"]',
      '[data-uia="ads-info-text"]',
      '[data-uia="ads-info-count"]',
      '[data-uia="ads-info-time"]',
      '[data-uia="pause-ad"]',
      '[data-uia="pause-ad-clickable-link"]',
    ],
    skipSelectors: [
      '[data-uia="player-skip-ad"]',
      '[data-uia="skip-ad"]',
      '[class*="skip-ad"]',
      '[class*="SkipAd"]',
    ],
    introDismissSelectors: [
      '[data-uia="player-skip-intro"]',
      '[data-uia="player-skip-recap"]',
      '[data-uia="player-skip-credits"]',
      '.skip-intro',
      'button.skip-intro',
      '[class*="SkipIntro"]',
      '[class*="skip-intro"]',
      '[class*="skipIntro"]',
    ],
    nextEpisodeSelectors: [
      '[data-uia="next-episode-seamless-button"]',
      '[data-uia="next-episode-button"]',
      '[class*="NextEpisode"]',
      '[class*="next-episode"]',
    ],
  },

  disneyplus: {
    match: ['disneyplus.com'],
    muteOnAd: true, // Disney+ Basic (ad-supported tier) has real ads
    adSelectors: [
      // Disney+ ad-supported tier ads
      '[class*="ad-container"]',
      '[class*="AdContainer"]',
      '[class*="ad-overlay"]',
      '[class*="AdOverlay"]',
      '[data-testid="ad-ui"]',
      '[data-testid="ad-overlay"]',
      '[class*="linear-ad"]',
      '.ad-ui',
      // Auto-playing previews on browse screen
      '[class*="preview-modal"] video',
      '[class*="PreviewModal"] video',
      // Ad badge/timer
      '[class*="AdTimer"]',
      '[class*="ad-timer"]',
      '[data-testid="ad-badge"]',
    ],
    skipSelectors: [
      '[data-testid="skip-ad-button"]',
      '[data-testid="btn-skip-ad"]',
      '[class*="skip-ad"]',
      '[class*="SkipAd"]',
      'button[class*="skip"]',
    ],
    introDismissSelectors: [
      '[class*="intro-skip"]',
      '[class*="IntroSkip"]',
      '[data-testid="skip-intro-button"]',
      '[data-testid="btn-skip-intro"]',
      '.skip__button',
      'button[class*="skip"]',
    ],
  },

  hulu: {
    match: ['hulu.com'],
    muteOnAd: true,
    adSelectors: [
      '.ad-ui',
      '.ads-container',
      '.linear-ad',
      '[class*="ad-overlay"]',
      '[class*="AdContainer"]',
      '[class*="ad-container"]',
      '.AdUnitView__adBar__badge',
      '[class*="AdUnitView__adBar__badge"]',
      '[class*="AdPlayer"]:not([class*="--hidden"])',
      '[class*="AdPlayer--active"]',
    ],
    skipSelectors: [
      '.skip-btn',
      '[class*="skip-btn"]',
      '[class*="SkipBtn"]',
      '[data-automationid="skip-ad-button"]',
      'button[class*="skip"]',
    ],
    introDismissSelectors: [
      '[class*="skip-intro"]',
      '[class*="SkipIntro"]',
    ],
  },

  twitch: {
    match: ['twitch.tv'],
    muteOnAd: true,
    adSelectors: [
      '[data-a-target="video-ad-label"]',
      '.video-player__ad-badge',
      '[class*="ad-banner"]',
      '.ads-manager',
      '[class*="player-ad"]',
      'p[data-a-target="ad-countdown-indicator"]',
    ],
    skipSelectors: [
      '[data-a-target="skip-ad-button"]',
      'button[class*="skip-ad"]',
    ],
    introDismissSelectors: [],
  },

  peacock: {
    match: ['peacocktv.com'],
    muteOnAd: true,
    adSelectors: [
      '.tve-player-ad-container',
      '[class*="AdContainer"]',
      '[class*="ad-ui"]',
      '.linear-ad-ui',
    ],
    skipSelectors: [
      'button[class*="skip"]',
      '[class*="SkipAd"]',
      '[class*="skip-ad"]',
    ],
    introDismissSelectors: [
      '[class*="skip-intro"]',
    ],
  },

  paramountplus: {
    match: ['paramountplus.com', 'cbs.com'],
    muteOnAd: true,
    adSelectors: [
      '.ad-panel',
      '[class*="AdPanel"]',
      '[class*="ad-container"]',
      '.linear-ad',
    ],
    skipSelectors: [
      'button[class*="skip"]',
      '[class*="skip-button"]',
    ],
    introDismissSelectors: [
      '[class*="skip-intro"]',
      '[class*="SkipIntro"]',
    ],
  },

  max: {
    match: ['max.com', 'hbomax.com'],
    muteOnAd: true,
    adSelectors: [
      '[data-testid="player-ad-ui"]',
      '[class*="AdPlayer"]',
      '[class*="ad-overlay"]',
    ],
    skipSelectors: [
      '[data-testid="skip-button"]',
      'button[class*="skip"]',
      '[class*="SkipButton"]',
    ],
    introDismissSelectors: [
      '[data-testid="skip-intro"]',
      '[class*="skip-intro"]',
      '[class*="SkipIntro"]',
    ],
  },

  primevideo: {
    match: ['amazon.com/video', 'primevideo.com'],
    muteOnAd: true,
    adSelectors: [
      '.atvwebplayersdk-ad-overlay',
      '[class*="atvwebplayersdk-ad"]',
    ],
    skipSelectors: [
      '.skipelement',
      'input[value*="Skip"]',
      'button[class*="skip"]',
      '[class*="skip"]',
    ],
    introDismissSelectors: [
      '[id*="skipIntro"]',
      'button[title*="Skip Intro"]',
      '[class*="skip-intro"]',
    ],
  },

  appletv: {
    match: ['tv.apple.com'],
    muteOnAd: false,
    adSelectors: [],
    skipSelectors: [],
    introDismissSelectors: [
      'button[class*="skip"]',
      '[class*="SkipIntro"]',
      '[aria-label*="Skip Intro"]',
    ],
  },

  tubi: {
    match: ['tubitv.com'],
    muteOnAd: true,
    adSelectors: [
      '.adContainer',
      '[class*="AdContainer"]',
      '.linear-ad',
      '[class*="ad-ui"]',
    ],
    skipSelectors: [
      'button[class*="skip"]',
      '[class*="SkipButton"]',
      '[class*="skip-ad"]',
    ],
    introDismissSelectors: [],
  },

  plutotv: {
    match: ['pluto.tv'],
    muteOnAd: true,
    adSelectors: [
      '.pluto-ad-container',
      '[class*="AdBreak"]',
      '[class*="adBreak"]',
      '.ad-title',
    ],
    skipSelectors: [],
    introDismissSelectors: [],
  },

  crackle: {
    match: ['crackle.com'],
    muteOnAd: true,
    adSelectors: [
      '[class*="ad-container"]',
      '.ad-overlay',
    ],
    skipSelectors: ['button[class*="skip"]'],
    introDismissSelectors: [],
  },

  spotify: {
    match: ['open.spotify.com', 'spotify.com'],
    muteOnAd: true,
    adSelectors: [
      '[data-testid="advertisement"]',
      '[aria-label="Advertisement"]',
      '.ad-slot__audio',
      '[data-testid="npv-ad-indicator"]',
      '.PlayerAdvert',
      '[class*="ad-slot"]',
    ],
    skipSelectors: [],
    introDismissSelectors: [],
  },

  pandora: {
    match: ['pandora.com'],
    muteOnAd: true,
    adSelectors: [
      '.adArea',
      '[class*="AdContainer"]',
      '.ad_container',
      '.audio_ad_container',
    ],
    skipSelectors: [],
    introDismissSelectors: [],
  },

  soundcloud: {
    match: ['soundcloud.com'],
    muteOnAd: true,
    adSelectors: [
      '.audibleAd',
      '[class*="audibleAd"]',
    ],
    skipSelectors: [],
    introDismissSelectors: [],
  },

  espn: {
    match: ['espn.com'],
    muteOnAd: true,
    adSelectors: [
      '.ad-overlay',
      '[class*="AdContainer"]',
      '.dfp-ad',
      '.video-ad',
    ],
    skipSelectors: ['button[class*="skip"]'],
    introDismissSelectors: [],
  },

  sling: {
    match: ['sling.com'],
    muteOnAd: true,
    adSelectors: [
      '[class*="ad-overlay"]',
      '.ad-container',
    ],
    skipSelectors: [],
    introDismissSelectors: [],
  },

  fubotv: {
    match: ['fubo.tv'],
    muteOnAd: true,
    adSelectors: [
      '[class*="ad-container"]',
      '.fubo-ad',
    ],
    skipSelectors: [],
    introDismissSelectors: [],
  },

  discoveryplus: {
    match: ['discoveryplus.com'],
    muteOnAd: true,
    adSelectors: [
      '[class*="AdContainer"]',
      '.ad-overlay',
    ],
    skipSelectors: ['button[class*="skip"]'],
    introDismissSelectors: ['[class*="skip-intro"]'],
  },

  philo: {
    match: ['philo.com'],
    muteOnAd: true,
    adSelectors: [
      '[class*="ad-container"]',
      '.ad-banner',
    ],
    skipSelectors: [],
    introDismissSelectors: [],
  },

  dailymotion: {
    match: ['dailymotion.com'],
    muteOnAd: true,
    adSelectors: [
      '[class*="adContainer"]',
      '#dmp_Display_PREROLL',
      '.adzone',
    ],
    skipSelectors: [
      'button[class*="skip"]',
      '[class*="AdSkip"]',
      '.dm-player-AdSkipButton',
    ],
    introDismissSelectors: [],
  },

  vimeo: {
    match: ['vimeo.com', 'player.vimeo.com'],
    muteOnAd: true,
    adSelectors: [
      '.vimeo-ads',
      '[class*="Ad-"]',
      '.iris_ad',
    ],
    skipSelectors: ['button[class*="skip"]'],
    introDismissSelectors: [],
  },

  reddit: {
    match: ['reddit.com'],
    muteOnAd: true,
    adSelectors: [
      '[data-adslot]',
      '.promoted-video',
    ],
    skipSelectors: [],
    introDismissSelectors: [],
  },

  facebook: {
    match: ['facebook.com', 'fb.com'],
    muteOnAd: true,
    adSelectors: [
      'div[aria-label="Advertisement"]',
    ],
    skipSelectors: ['button[class*="skip"]'],
    introDismissSelectors: [],
  },

  xfinity: {
    match: ['xfinity.com/stream', 'xfinity.com'],
    muteOnAd: true,
    adSelectors: [
      '.xa-player-label-center',
      '.xa-player-label-elements',
      '.tv-player-controls .xa-player-label-center',
    ],
    skipSelectors: [],
    introDismissSelectors: [],
  },

  // Generic: IMA SDK (Google Ads), JW Player, VideoJS, Brightcove
  // Used on thousands of news sites, sports sites, blogs, etc.
  generic: {
    match: [],
    muteOnAd: true,
    adSelectors: [
      // Google IMA SDK (used everywhere)
      '.ima-ad-container',
      '#ima-ad-container',
      '.ima-controls-div',
      // JW Player
      '.jwplayer.jw-flag-ads',
      '.jw-ad-container',
      '.jw-flag-ads',
      // VideoJS
      '.vjs-ad-playing',
      '.vjs-ad-loading',
      '.vjs-ad-content-resuming',
      // Brightcove
      '.bc-player-ad',
      '[class*="bcAd"]',
      // Kaltura
      '[id*="kaltura_player"] .kaltura-ad',
      // Flowplayer
      '.fp-ad-container',
      // Generic patterns used across many sites
      '.video-ads video',
      '.ad-container video',
      '#ad-container video',
      '[class*="advertisement"] video',
      '[class*="ad-break"] video',
      '[class*="preroll"] video',
      '[class*="midroll"] video',
      '[id*="preroll"] video',
      '[id*="midroll"] video',
      '[class*="video-ad"]',
      '[class*="player-ad"]',
    ],
    skipSelectors: [
      'button[class*="skip"]',
      'button[id*="skip"]',
      '[class*="skip-button"]',
      '[class*="skipButton"]',
      '[class*="SkipButton"]',
      '[class*="skip-ad"]',
      '[class*="skipAd"]',
      '[class*="SkipAd"]',
      '[aria-label*="Skip"]',
      '[aria-label*="skip"]',
      '[title*="Skip"]',
      '.skip',
      '#skip',
      '#skipBtn',
      '#skip-button',
    ],
    introDismissSelectors: [],
  },
};

// ============================================================
// MAIN CLASS
// ============================================================
class AdDetector {
  constructor() {
    this.isEnabled = true;
    this.autoSkip = true;
    this.safeMode = true;
    this.sensitivity = 'medium';
    this.isMuted = false;
    this.adConfidence = 0;
    this.noAdConfidence = 0;
    this.THRESHOLD = 2;
    this.skipCooldown = false;
    this.platform = this.detectPlatform();
    this.stats = { detectionCount: 0, muteCount: 0, skipCount: 0, lastCheck: null };
    this.adHoldUntil = 0;
    this.tickQueued = false;
    this.init();
  }

  setSensitivity(sensitivity) {
    this.sensitivity = ['low', 'medium', 'high'].includes(sensitivity) ? sensitivity : 'medium';
    this.THRESHOLD = this.sensitivity === 'high' ? 1 : this.sensitivity === 'low' ? 3 : 2;
  }

  queueTick(delay = 0) {
    if (this.tickQueued) return;
    this.tickQueued = true;
    setTimeout(() => {
      this.tickQueued = false;
      if (this.isEnabled) this.tick();
    }, delay);
  }

  detectPlatform() {
    const host = (window.location.hostname + window.location.pathname).toLowerCase();
    for (const [key, cfg] of Object.entries(PLATFORMS)) {
      if (key === 'generic') continue;
      if (cfg.match.some(m => host.includes(String(m).toLowerCase()))) {
        debugLog(`Platform: ${key}`);
        return { key, cfg };
      }
    }
    debugLog('Platform: generic');
    return { key: 'generic', cfg: PLATFORMS.generic };
  }

  init() {
    debugLog(`AdMute v${VERSION} on ${window.location.hostname}`);

    chrome.storage.sync.get(['enabled', 'autoSkip', 'sensitivity', 'safeMode'], (r) => {
      this.isEnabled = r.enabled !== false;
      this.autoSkip = r.autoSkip !== false;
      this.setSensitivity(r.sensitivity || 'medium');
      this.safeMode = r.safeMode !== false;
    });

    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'sync') return;
      if (changes.enabled) this.isEnabled = changes.enabled.newValue !== false;
      if (changes.autoSkip) this.autoSkip = changes.autoSkip.newValue !== false;
      if (changes.sensitivity) this.setSensitivity(changes.sensitivity.newValue || 'medium');
      if (changes.safeMode) this.safeMode = changes.safeMode.newValue !== false;
      this.queueTick();
    });

    chrome.runtime.onMessage.addListener((req, sender, sendResponse) => {
      // Handle synchronous responses immediately
      if (req.action === 'toggleEnabled') {
        this.isEnabled = req.enabled;
        if (!this.isEnabled && this.isMuted) this.unmuteVideo();
        sendResponse({ success: true });
        return false; // Synchronous
      }
      
      if (req.action === 'updateAutoSkip') {
        this.autoSkip = req.autoSkip;
        sendResponse({ success: true });
        return false; // Synchronous
      }

      if (req.action === 'updateSensitivity') {
        this.setSensitivity(req.sensitivity);
        sendResponse({ success: true });
        return false; // Synchronous
      }

      if (req.action === 'updateSafeMode') {
        this.safeMode = req.safeMode !== false;
        sendResponse({ success: true });
        return false; // Synchronous
      }
      
      if (req.action === 'getStatus') {
        sendResponse(this.getDebugInfo());
        return false; // Synchronous
      }
      
      if (req.action === 'testMute') {
        const v = this.getVideo();
        if (v) {
          v.muted = !v.muted;
          sendResponse({ success: true, muted: v.muted });
        } else {
          sendResponse({ success: false, error: 'No video found' });
        }
        return false; // Synchronous
      }
      
      if (req.action === 'testSkip') {
        sendResponse(this.trySkip(true));
        return false;
      }

      if (req.action === 'testAdScan') {
        sendResponse(this.scanForAdElements());
        return false;
      }

      // Unknown action - send empty response to avoid channel error
      sendResponse({});
      return false;
    });

    this.setupEventDrivenDetection();
  }

  setupEventDrivenDetection() {
    // DOM mutations catch ad UI overlays appearing/disappearing.
    const observer = new MutationObserver(() => this.queueTick(50));
    observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true });

    const attachVideoListeners = () => {
      document.querySelectorAll('video').forEach((v) => {
        if (v.dataset.adMuteBound === '1') return;
        v.dataset.adMuteBound = '1';
        ['play', 'pause', 'seeking', 'seeked', 'volumechange', 'timeupdate'].forEach((evt) => {
          v.addEventListener(evt, () => this.queueTick(0), { passive: true });
        });
      });
    };

    attachVideoListeners();
    new MutationObserver(() => attachVideoListeners()).observe(document.documentElement, { childList: true, subtree: true });

    // Lightweight fallback in case site updates outside observed events.
    setInterval(() => { if (this.isEnabled) this.tick(); }, 2000);
    this.queueTick();
  }

  tick() {
    this.stats.lastCheck = new Date().toISOString();
    this.stats.detectionCount++;
    const { cfg } = this.platform;

    // Always try skip/intro buttons
    if (this.autoSkip && !this.skipCooldown) this.trySkip(false);

    // Mute logic only for ad-supported platforms
    if (!cfg.muteOnAd) return;

    const adDetected = this.detectAd();
    if (adDetected) {
      const holdMs = this.platform.key === 'youtube' ? 8000 : 2500;
      this.adHoldUntil = Date.now() + holdMs;
    }
    if (adDetected) { this.adConfidence++; this.noAdConfidence = 0; }
    else            { this.noAdConfidence++; this.adConfidence = 0; }

    if (this.adConfidence >= this.THRESHOLD && !this.isMuted) {
      debugLog('🚨 Ad confirmed - muting');
      this.muteVideo();
    } else if (adDetected && this.isMuted) {
      // Some players (notably YouTube) may flip muted off during ad transitions.
      this.enforceMutedState();
    } else if (this.noAdConfidence >= this.THRESHOLD && this.isMuted && Date.now() >= this.adHoldUntil) {
      debugLog('✅ Ad gone - unmuting');
      this.unmuteVideo();
    }
  }

  detectAd() {
    if (this.platform.key === 'youtube') return this.detectYouTubeAd();
    if (this.platform.key === 'netflix') return this.detectNetflixAd();
    if (this.platform.key === 'disneyplus') return this.detectDisneyAd();
    if (this.platform.key === 'hulu') return this.detectHuluAd();
    // Fallback guard for SPA/navigation edge-cases where platform resolves generic.
    if (window.location.hostname.includes('xfinity.com')) return this.detectXfinityAd();
    if (this.platform.key === 'xfinity') return this.detectXfinityAd();
    const { cfg } = this.platform;
    const allSelectors = this.safeMode
      ? [...cfg.adSelectors]
      : [...cfg.adSelectors, ...PLATFORMS.generic.adSelectors];
    for (const sel of allSelectors) {
      try {
        const el = document.querySelector(sel);
        if (el && this.isVisible(el)) { debugLog(`Ad: ${sel}`); return true; }
      } catch(e) {}
    }
    return false;
  }

  detectHuluAd() {
    const isVisibleSel = (sel) => {
      try {
        const el = document.querySelector(sel);
        return !!(el && this.isVisible(el));
      } catch (e) {
        return false;
      }
    };

    // Reliable Hulu in-player ad badge ("Ad")
    const adBadges = document.querySelectorAll('.AdUnitView__adBar__badge,[class*="AdUnitView__adBar__badge"]');
    for (const badge of adBadges) {
      if (!this.isVisible(badge)) continue;
      const text = (badge.textContent || '').trim();
      if (/^ad$/i.test(text)) {
        debugLog('Hulu ad confirmed via ad badge', { text });
        return true;
      }
    }

    // Hulu ad player container becomes visible during ad playback.
    if (
      isVisibleSel('[class*="AdPlayer"]:not([class*="--hidden"])') ||
      isVisibleSel('[class*="AdPlayer--active"]')
    ) {
      debugLog('Hulu ad confirmed via AdPlayer container');
      return true;
    }

    return false;
  }

  detectXfinityAd() {
    const adTextRegex = /(your video will resume in)|(\(\d+\s+of\s+\d+\s+ads?\))/i;

    for (const sel of PLATFORMS.xfinity.adSelectors) {
      try {
        const nodes = document.querySelectorAll(sel);
        for (const el of nodes) {
          if (!this.isVisible(el)) continue;
          const text = (el.textContent || '').trim();
          if (adTextRegex.test(text)) {
            debugLog('Xfinity ad confirmed via player label text', { selector: sel, text });
            return true;
          }
        }
      } catch (e) {}
    }

    return false;
  }

  detectNetflixAd() {
    const isVisibleSel = (sel) => {
      try {
        const el = document.querySelector(sel);
        return !!(el && this.isVisible(el));
      } catch (e) {
        return false;
      }
    };

    const textOf = (sel) => {
      try {
        return (document.querySelector(sel)?.textContent || '').trim();
      } catch (e) {
        return '';
      }
    };

    const adText = textOf('[data-uia="ads-info-text"]');
    const adCountText = textOf('[data-uia="ads-info-count"]');
    const adTimeText = textOf('[data-uia="ads-info-time"]');

    // Strong ad signals only.
    const hasAdsInfoContainer = isVisibleSel('[data-uia="ads-info-container"]');
    const hasAdLabel = /^(ad|advertisement)$/i.test(adText);
    const hasAdCount = /\d+\s+of\s+\d+/i.test(adCountText);
    const hasAdTime = /^\d{1,2}(:\d{2})?$/.test(adTimeText);
    const hasPauseAdBanner =
      isVisibleSel('[data-uia="pause-ad"]') ||
      isVisibleSel('[data-uia="pause-ad-clickable-link"]');
    const hasSkipAdButton =
      isVisibleSel('[data-uia="player-skip-ad"]') ||
      isVisibleSel('[data-uia="skip-ad"]');

    if (hasPauseAdBanner || hasSkipAdButton) {
      debugLog('Netflix ad confirmed via pause/skip ad UI');
      return true;
    }

    if (hasAdsInfoContainer && (hasAdLabel || hasAdCount || hasAdTime)) {
      debugLog('Netflix ad confirmed via ads-info signals', {
        adText,
        adCountText,
        adTimeText,
      });
      return true;
    }

    if (hasAdLabel && hasAdCount) {
      debugLog('Netflix ad confirmed via ad label + count', { adText, adCountText });
      return true;
    }

    return false;
  }

  detectDisneyAd() {
    // Method 1: Known ad selectors
    for (const sel of PLATFORMS.disneyplus.adSelectors) {
      try {
        const el = document.querySelector(sel);
        if (el && this.isVisible(el)) {
          debugLog(`Disney+ ad via selector: ${sel}`);
          return true;
        }
      } catch(e) {}
    }

    // Method 2: Scan for "Ad X of X" text nodes anywhere on screen
    const candidates = document.querySelectorAll(
      '[class*="ad"],[class*="Ad"],[class*="countdown"],[class*="timer"],[class*="badge"]'
    );
    for (const el of candidates) {
      if (!this.isVisible(el)) continue;
      const text = (el.textContent || '').trim();
      if (text.match(/^Ad\s+\d+\s+of\s+\d+$/i) || text.match(/advertisement/i)) {
        debugLog('Disney+ ad via text:', text);
        return true;
      }
    }

    // Method 3: Short video duration heuristic (same as Netflix)
    const videos = Array.from(document.querySelectorAll('video'));
    for (const v of videos) {
      if (v.duration && v.duration > 0 && v.duration < 90 && !v.paused) {
        if (window.location.hostname.includes('disneyplus.com')) {
          debugLog(`Disney+ ad via short video: ${v.duration}s`);
          return true;
        }
      }
    }

    return false;
  }

  detectYouTubeAd() {
    const player = document.querySelector('.html5-video-player');
    if (player && (player.classList.contains('ad-showing') || player.classList.contains('ad-interrupting'))) return true;
    const skipBtn = document.querySelector('.ytp-ad-skip-button,.ytp-ad-skip-button-modern,.ytp-skip-ad-button');
    if (skipBtn && this.isVisible(skipBtn)) return true;
    const badge = document.querySelector('.ytp-ad-badge,.ytp-ad-simple-ad-badge');
    if (badge && this.isVisible(badge)) return true;
    const preview = document.querySelector('.ytp-ad-player-overlay-instream-info');
    if (preview && this.isVisible(preview)) return true;
    return false;
  }

  trySkip(isTest) {
    if (this.skipCooldown && !isTest) return { success: false, message: 'Cooldown active' };

    const { cfg } = this.platform;

    if (this.platform.key === 'youtube') {
      const ytCandidates = this.findYouTubeSkipButtons();
      if (ytCandidates.length > 0) {
        for (const ytBtn of ytCandidates.slice(0, 3)) {
          debugLog(`⏭️ YouTube skip attempt: "${ytBtn.text}" via ${ytBtn.selector}`);
          this.clickElement(ytBtn.element);
          const container = ytBtn.element.closest('.ytp-ad-skip-button-container');
          if (container) this.clickElement(container);
          if (!this.isYouTubeSkipVisible()) {
            if (!isTest) this.onSkipSuccess(ytBtn.text || 'Skip');
            return {
              success: true,
              message: 'Clicked YouTube skip button',
              buttonInfo: {
                selector: ytBtn.selector,
                text: ytBtn.text,
                visible: true,
                disabled: false,
                clickable: true,
              }
            };
          }
        }

        this.requestMainWorldYouTubeSkip((res) => {
          if (res?.success) {
            debugLog('⏭️ YouTube skip accepted in MAIN world', res);
            if (!isTest) {
              this.onSkipSuccess('Skip');
            } else {
              this.showNotification('⏭️ Skip clicked');
            }
          }
        });

        return {
          success: false,
          message: 'YouTube skip button found; local click not accepted (fallback attempted)',
          buttonInfo: {
            selector: ytCandidates[0].selector,
            text: ytCandidates[0].text,
            visible: true,
            disabled: false,
            clickable: true,
          },
          analysis: {
            youtubeCandidates: ytCandidates.map((b) => ({
              selector: b.selector,
              text: b.text,
            })),
            youtubeSkipVisible: this.isYouTubeSkipVisible(),
            fallbackAttempted: true,
          },
        };
      }
    }

    // Texts that should NEVER be auto-clicked
    const blacklistedTexts = [
      'next episode', 'watch next', 'play next', 'next chapter', 'next season',
      'skip to:', 'skip to'
    ];
    // Selectors that should NEVER be auto-clicked
    const blacklistedSelectors = [
      ...(cfg.nextEpisodeSelectors || []),
      '#skip',
      '[id="skip"]',
      '[href="#content"]',
      '[href="#main"]',
      '[href="#tvmenu"]',
    ];

    const allSelectors = [
      ...cfg.skipSelectors,
      ...cfg.introDismissSelectors,
      ...((!this.safeMode && this.platform.key !== 'generic') ? PLATFORMS.generic.skipSelectors : []),
    ];

    const analysis = this.analyzeButtons(allSelectors, blacklistedSelectors, blacklistedTexts);

    if (analysis.clickable.length > 0) {
      const best = analysis.clickable[0];
      debugLog(`⏭️ Clicking: "${best.text}" via ${best.selector}`);
      this.clickElement(best.element);
      if (!isTest) this.onSkipSuccess(best.text);
      return { success: true, message: 'Clicked!', buttonInfo: { selector: best.selector, text: best.text, visible: best.visible, disabled: best.disabled, clickable: true } };
    }

    // Text search fallback - respects blacklist
    const textBtn = this.findByText(blacklistedTexts);
    if (textBtn) {
      debugLog(`⏭️ Text-search click: "${textBtn.text}"`);
      this.clickElement(textBtn.element);
      if (!isTest) this.onSkipSuccess(textBtn.text);
      return { success: true, message: 'Clicked via text search!', buttonInfo: { selector: 'text-search', text: textBtn.text, visible: true, disabled: false, clickable: true } };
    }

    return {
      success: false,
      message: 'No clickable skip button found',
      analysis: {
        foundButtons: analysis.all.map(b => ({ selector: b.selector, text: b.text, visible: b.visible, disabled: b.disabled, clickable: b.clickable, hasCountdown: b.hasCountdown, blacklisted: b.blacklisted })),
        totalFound: analysis.all.length,
        visibleCount: analysis.all.filter(b => b.visible).length,
        clickableCount: analysis.clickable.length,
      },
      platform: this.platform.key,
    };
  }

  isYouTubeSkipVisible() {
    const skip = document.querySelector('.ytp-ad-skip-button,.ytp-ad-skip-button-modern,.ytp-skip-ad-button,.ytp-ad-skip-button-container button');
    return !!(skip && this.isVisible(skip));
  }

  findYouTubeSkipButtons() {
    const preferredSelectors = [
      '.ytp-ad-skip-button-modern',
      'button.ytp-ad-skip-button-modern',
      '.ytp-ad-skip-button',
      'button.ytp-ad-skip-button',
      '.ytp-skip-ad-button',
      'button.ytp-skip-ad-button',
      '.ytp-ad-skip-button-container button',
      '.ytp-ad-skip-button-container [role="button"]',
      '.video-ads .ytp-ad-skip-button',
      '.video-ads .ytp-skip-ad-button',
      'button[aria-label*="Skip ad" i]',
      'button[aria-label*="Skip Ads" i]',
    ];

    const results = [];
    const seen = new Set();

    for (const sel of preferredSelectors) {
      let nodes;
      try {
        nodes = document.querySelectorAll(sel);
      } catch (e) {
        continue;
      }

      const candidates = Array.from(nodes).filter((el) => {
        if (!this.isVisible(el)) return false;
        if (el.disabled || el.hasAttribute('disabled')) return false;
        const style = window.getComputedStyle(el);
        if (style.pointerEvents === 'none') return false;
        const actionable = this.resolveActionableElement(el);
        if (!actionable) return false;
        return true;
      });

      // Prefer the visually dominant topmost button.
      candidates.sort((a, b) => {
        const ar = a.getBoundingClientRect();
        const br = b.getBoundingClientRect();
        return (br.width * br.height) - (ar.width * ar.height);
      });

      for (const el of candidates) {
        const actionable = this.resolveActionableElement(el);
        if (!actionable) continue;
        const r = actionable.getBoundingClientRect();
        const cx = Math.floor(r.left + r.width / 2);
        const cy = Math.floor(r.top + r.height / 2);
        const top = document.elementFromPoint(cx, cy);
        if (!top) continue;
        const topActionable = top.closest('button,[role="button"]');
        if (top !== el && !el.contains(top) && !top.contains(el) && (!topActionable || topActionable !== actionable)) continue;
        const text = (actionable.textContent || actionable.innerText || actionable.getAttribute('aria-label') || '').trim();
        if (!seen.has(actionable)) {
          seen.add(actionable);
          results.push({ element: actionable, selector: sel, text });
        }
      }
    }

    return results;
  }

  requestMainWorldYouTubeSkip(callback) {
    try {
      chrome.runtime.sendMessage({ action: 'mainWorldSkipYouTube' }, (response) => {
        if (chrome.runtime.lastError) {
          callback?.({ success: false, error: chrome.runtime.lastError.message });
          return;
        }
        callback?.(response || { success: false });
      });
    } catch (e) {
      callback?.({ success: false, error: String(e) });
    }
  }

  resolveActionableElement(el) {
    if (!el) return null;
    if (el.matches && el.matches('button,[role="button"]')) return el;
    const childActionable = el.querySelector && el.querySelector('button,[role="button"]');
    if (childActionable) return childActionable;
    const parentActionable = el.closest && el.closest('button,[role="button"]');
    return parentActionable || null;
  }

  clickElement(el) {
    const target = this.resolveActionableElement(el) || el.closest('a') || el;
    const PointerEvt = window.PointerEvent || MouseEvent;
    const rect = target.getBoundingClientRect();
    const clientX = Math.floor(rect.left + rect.width / 2);
    const clientY = Math.floor(rect.top + rect.height / 2);

    try { target.focus({ preventScroll: true }); } catch (e) {}

    const events = [
      ['pointerdown', PointerEvt],
      ['mousedown', MouseEvent],
      ['pointerup', PointerEvt],
      ['mouseup', MouseEvent],
      ['click', MouseEvent],
    ];

    for (const [name, EventCtor] of events) {
      try {
        target.dispatchEvent(new EventCtor(name, {
          bubbles: true,
          cancelable: true,
          composed: true,
          view: window,
          clientX,
          clientY,
          pointerType: 'mouse',
          button: 0,
          buttons: 1,
        }));
      } catch (e) {}
    }

    // Some players bind skip to keyboard activation on focused buttons.
    try {
      target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true }));
      target.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true }));
      target.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true, cancelable: true }));
      target.dispatchEvent(new KeyboardEvent('keyup', { key: ' ', code: 'Space', bubbles: true, cancelable: true }));
    } catch (e) {}

    try { target.click(); } catch (e) {}
  }

  onSkipSuccess(text) {
    this.skipCooldown = true;
    setTimeout(() => { this.skipCooldown = false; }, 3000);
    this.stats.skipCount++;
    const label = (text || '').trim();
    const message = label ? `⏭️ ${label} clicked` : '⏭️ Skipped!';
    this.showNotification(message);
    chrome.storage.local.get(['adsSkipped'], (r) => {
      chrome.storage.local.set({ adsSkipped: (r.adsSkipped || 0) + 1 });
    });
  }

  analyzeButtons(selectors, blacklistedSelectors = [], blacklistedTexts = []) {
    const seen = new Set();
    const all = [], clickable = [];

    // Pre-collect blacklisted elements from selectors
    const blacklistedElements = new Set();
    for (const sel of blacklistedSelectors) {
      try { document.querySelectorAll(sel).forEach(el => blacklistedElements.add(el)); } catch(e) {}
    }

    for (const sel of selectors) {
      let els;
      try { els = document.querySelectorAll(sel); } catch(e) { continue; }
      els.forEach(el => {
        if (seen.has(el)) return;
        seen.add(el);
        const text = (el.textContent || el.innerText || el.getAttribute('aria-label') || '').trim();
        const textLower = text.toLowerCase();
        const selectorLower = sel.toLowerCase();
        const isVis = this.isVisible(el);
        const isDisabled = el.disabled || el.hasAttribute('disabled');
        const hasCountdown = /\bin\s+\d+/i.test(textLower);
        const hasAdIntentInSelector = /(skip-ad|player-skip-ad|skipintro|skip-intro|skip-recap|skip-credits|intro-skip)/i.test(selectorLower);
        const hasAdIntentInText = /(skip ad|skip ads|skip intro|skip recap|skip credits|skip opening|skip this ad|^skip$)/i.test(textLower);
        const isTransportSkip = /(skip back|skip forward|rewind|fast forward|next|previous|\b\d+\s*(sec|secs|second|seconds)\b)/i.test(textLower);
        const lacksAdIntent = !hasAdIntentInSelector && !hasAdIntentInText;
        const emptyUntrusted = textLower.length === 0 && !hasAdIntentInSelector;
        // Check blacklist by element reference or text
        const isBlacklisted = blacklistedElements.has(el) ||
          blacklistedTexts.some(b => textLower === b || textLower.startsWith(b));
        const isClickable = isVis && !isDisabled && !hasCountdown && !isBlacklisted &&
          !isTransportSkip && !emptyUntrusted && !lacksAdIntent;
        const info = { selector: sel, element: el, text, visible: isVis, disabled: isDisabled, hasCountdown, blacklisted: isBlacklisted, clickable: isClickable };
        all.push(info);
        if (isClickable) clickable.push(info);
      });
    }
    return { all, clickable };
  }

  findByText(blacklistedTexts = []) {
    const phrases = [
      'skip ad', 'skip ads', 'skip intro', 'skip recap', 'skip credits',
      'skip opening', 'skip preroll', 'skip this ad',
    ];
    // NOTE: 'next episode' intentionally NOT in this list
    const els = document.querySelectorAll('button, [role="button"], a[class*="skip"], div[class*="skip"]');
    for (const el of els) {
      const text = (el.textContent || el.innerText || el.getAttribute('aria-label') || '').trim().toLowerCase();
      const isBlacklisted = blacklistedTexts.some(b => text === b || text.startsWith(b));
      const isTransportSkip = /(skip back|skip forward|rewind|fast forward|next|previous|\b\d+\s*(sec|secs|second|seconds)\b)/i.test(text);
      if (!isBlacklisted && !isTransportSkip && !(/\bin\s+\d+/i.test(text)) && phrases.some(p => text === p || text.startsWith(p))) {
        if (this.isVisible(el) && !el.disabled) return { element: el, text: el.textContent?.trim() };
      }
    }
    return null;
  }

  isVisible(el) {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    const s = window.getComputedStyle(el);
    return r.width > 0 && r.height > 0 &&
      s.display !== 'none' && s.visibility !== 'hidden' && s.opacity !== '0';
  }

  getVideo() {
    const vs = Array.from(document.querySelectorAll('video'));
    if (!vs.length) return null;
    if (vs.length === 1) return vs[0];
    return vs.reduce((a, b) => (a.clientWidth * a.clientHeight) >= (b.clientWidth * b.clientHeight) ? a : b);
  }

  getRelevantVideos() {
    const videos = Array.from(document.querySelectorAll('video'));
    if (!videos.length) return [];

    const withSignal = videos.filter(v =>
      (!v.paused) ||
      (v.clientWidth * v.clientHeight > 0) ||
      !!(v.currentSrc || v.src)
    );

    const target = withSignal.length ? withSignal : videos;
    return target.sort((a, b) => (b.clientWidth * b.clientHeight) - (a.clientWidth * a.clientHeight));
  }

  muteVideo() {
    const videos = this.getRelevantVideos();
    if (!videos.length) return;
    videos.forEach((v) => {
      if (!v.dataset.originalMuted) v.dataset.originalMuted = String(v.muted);
      v.muted = true;
    });
    this.isMuted = true;
    this.stats.muteCount++;
    chrome.runtime.sendMessage({ action: 'updateIcon', isMuted: true });
    this.showNotification('🔇 Ad muted');
    chrome.storage.local.get(['adsBlocked', 'timeSaved'], (r) => {
      chrome.storage.local.set({
        adsBlocked: (r.adsBlocked || 0) + 1,
        timeSaved: (r.timeSaved || 0) + 15,
      });
    });
  }

  enforceMutedState() {
    this.getRelevantVideos().forEach((v) => {
      if (v.muted !== true) v.muted = true;
    });
  }

  unmuteVideo() {
    const videos = this.getRelevantVideos();
    if (!videos.length) return;
    videos.forEach((v) => {
      if (v.dataset.originalMuted) {
        v.muted = v.dataset.originalMuted === 'true';
        delete v.dataset.originalMuted;
      }
    });
    this.isMuted = false;
    chrome.runtime.sendMessage({ action: 'updateIcon', isMuted: false });
    this.showNotification('🔊 Content resumed');
  }

  showNotification(msg) {
    chrome.storage.sync.get(['showNotifications'], (r) => {
      if (r.showNotifications === false) return;
      const old = document.getElementById('admute-notif');
      if (old) old.remove();
      const n = document.createElement('div');
      n.id = 'admute-notif';
      n.textContent = msg;
      n.style.cssText = 'position:fixed;bottom:80px;right:20px;background:rgba(0,0,0,0.85);color:#fff;padding:10px 18px;border-radius:8px;font-size:14px;font-family:sans-serif;z-index:2147483647;pointer-events:none;';
      document.body.appendChild(n);
      setTimeout(() => { n.style.transition = 'opacity 0.3s'; n.style.opacity = '0'; setTimeout(() => n.remove(), 300); }, 2500);
    });
  }

  scanForAdElements() {
    // Deep scan - collect EVERYTHING that looks ad-related
    // Use this DURING an actual ad to discover the real selectors Netflix uses

    const results = {
      videos: [],
      elementsWithAdText: [],
      elementsWithAdClass: [],
      elementsWithAdDataAttr: [],
      allVisibleText: [],
      bodyClasses: document.body.className,
      htmlClasses: document.documentElement.className,
    };

    // 1. All video elements + their state
    document.querySelectorAll('video').forEach((v, i) => {
      results.videos.push({
        index: i,
        duration: v.duration,
        currentTime: v.currentTime,
        muted: v.muted,
        paused: v.paused,
        src: (v.src || v.currentSrc || '').substring(0, 60),
        size: `${v.videoWidth}x${v.videoHeight}`,
        parentClass: v.parentElement?.className?.substring(0, 80),
        grandparentClass: v.parentElement?.parentElement?.className?.substring(0, 80),
      });
    });

    // 2. Any element whose text contains ad-related words
    const adTextPatterns = /\bad\b|\bads\b|advertisement|sponsored|your (video|show) (will |)resume|ad \d|ad break/i;
    document.querySelectorAll('*').forEach(el => {
      if (el.children.length > 3) return; // Skip containers, focus on leaf nodes
      const text = (el.textContent || '').trim();
      if (text.length > 0 && text.length < 120 && adTextPatterns.test(text)) {
        results.elementsWithAdText.push({
          tag: el.tagName,
          text: text.substring(0, 100),
          class: el.className?.substring(0, 80),
          dataUia: el.getAttribute('data-uia'),
          visible: this.isVisible(el),
        });
      }
    });

    // 3. Elements whose class/id contains "ad"
    document.querySelectorAll('[class*="ad" i],[id*="ad" i],[class*="Ad"],[id*="Ad"]').forEach(el => {
      if (results.elementsWithAdClass.length >= 30) return;
      results.elementsWithAdClass.push({
        tag: el.tagName,
        class: el.className?.substring(0, 80),
        id: el.id?.substring(0, 40),
        dataUia: el.getAttribute('data-uia'),
        visible: this.isVisible(el),
        childCount: el.children.length,
      });
    });

    // 4. Elements with data-uia containing "ad"
    document.querySelectorAll('[data-uia*="ad" i]').forEach(el => {
      results.elementsWithAdDataAttr.push({
        tag: el.tagName,
        dataUia: el.getAttribute('data-uia'),
        class: el.className?.substring(0, 60),
        text: (el.textContent || '').trim().substring(0, 60),
        visible: this.isVisible(el),
      });
    });

    // 5. All visible short text on screen (catches "Ad 1 of 3" type overlays)
    document.querySelectorAll('*').forEach(el => {
      if (el.children.length > 0) return;
      const text = (el.textContent || '').trim();
      if (text.length > 0 && text.length < 40 && this.isVisible(el)) {
        results.allVisibleText.push(text);
      }
    });
    // Deduplicate
    results.allVisibleText = [...new Set(results.allVisibleText)].slice(0, 40);

    return results;
  }

  getDebugInfo() {
    const { cfg } = this.platform;
    const analysis = this.analyzeButtons([...cfg.skipSelectors, ...cfg.introDismissSelectors, ...PLATFORMS.generic.skipSelectors]);
    const videos = Array.from(document.querySelectorAll('video')).map((v, i) => ({
      index: i, src: (v.src || v.currentSrc || '').substring(0, 80),
      size: `${v.videoWidth}x${v.videoHeight}`, muted: v.muted, paused: v.paused,
    }));
    return {
      url: window.location.href, platform: this.platform.key,
      enabled: this.isEnabled, autoSkip: this.autoSkip, safeMode: this.safeMode, currentlyMuted: this.isMuted,
      confidence: { adConfidence: this.adConfidence, noAdConfidence: this.noAdConfidence },
      debugInfo: this.stats, videoElements: videos,
      adIndicators: {
        // YouTube
        playerHasAdClass: !!document.querySelector('.html5-video-player.ad-showing'),
        skipButtonVisible: !!document.querySelector('.ytp-ad-skip-button,.ytp-skip-ad-button'),
        adBadgeVisible: !!document.querySelector('.ytp-ad-badge'),
        adTextVisible: !!document.querySelector('.ytp-ad-text'),
        adPreviewVisible: !!document.querySelector('.ytp-ad-player-overlay-instream-info'),
        // Netflix
        netflixAdsInfoVisible: !!document.querySelector('[data-uia="ads-info-container"]'),
        netflixAdText: document.querySelector('[data-uia="ads-info-text"]')?.textContent?.trim() || null,
        netflixAdCount: document.querySelector('[data-uia="ads-info-count"]')?.textContent?.trim() || null,
        netflixAdTimer: document.querySelector('[data-uia="ads-info-time"]')?.textContent?.trim() || null,
        netflixPauseAd: !!document.querySelector('[data-uia="pause-ad-clickable-link"]'),
      },
      skipButtonAnalysis: {
        foundButtons: analysis.all.map(b => ({ selector: b.selector, text: b.text, visible: b.visible, disabled: b.disabled, clickable: b.clickable })),
        totalFound: analysis.all.length,
        visibleCount: analysis.all.filter(b => b.visible).length,
        clickableCount: analysis.clickable.length,
      },
      timestamp: new Date().toISOString(),
    };
  }
}

const detector = new AdDetector();
