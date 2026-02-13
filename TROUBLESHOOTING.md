# 🔧 Troubleshooting & Debug Guide

## Quick Debug Checklist

Follow these steps to diagnose issues:

### 1️⃣ Verify Extension is Loaded

1. Go to `chrome://extensions/` (or your browser's extension page)
2. Find "Ad Mute - Auto Commercial Blocker"
3. Make sure:
   - ✅ The toggle is ON (blue)
   - ✅ No errors are shown
   - ✅ "Inspect views: service worker" appears (click to see logs)

### 2️⃣ Check Browser Console

1. Go to a video site (like YouTube)
2. Press **F12** to open Developer Tools
3. Click the **Console** tab
4. Look for messages starting with `[Ad Mute]`

**What you should see:**
```
[Ad Mute 12:34:56] 🎬 Ad Mute Extension initialized
[Ad Mute 12:34:56] Extension version: 1.0.0
[Ad Mute 12:34:56] Current URL: https://www.youtube.com/watch?v=...
[Ad Mute 12:34:57] Found 1 video element(s) on page
```

**If you see nothing:** The extension isn't loading properly. Try:
- Refresh the page
- Reload the extension in `chrome://extensions/`
- Check for JavaScript errors in red

### 3️⃣ Use the Debug Panel

1. Click the extension icon in your toolbar
2. Scroll to the bottom
3. Click **"Show Debug Info"**

This will show you detailed information about:
- Current page URL
- Whether extension is enabled
- Number of video elements found
- Detection statistics
- Any ad elements detected

### 4️⃣ Test Manual Mute

1. Click the extension icon
2. Click **"Test Mute/Unmute"**
3. The video should mute/unmute immediately

**If it doesn't work:** The extension can't find or control the video element.

## Common Issues & Solutions

### ❌ "Extension not detecting ads"

**Possible causes:**

1. **Extension is disabled**
   - Click extension icon → Make sure "Enable Ad Detection" is ON

2. **Wrong website**
   - Works best on: YouTube, Twitch, Hulu
   - May not work on: Netflix (no ads), Amazon Prime (uses different player)

3. **Ad blocker is blocking everything**
   - If you have uBlock Origin or AdBlock Plus, they might be blocking ads before our extension sees them
   - This is actually good! But our extension won't have anything to mute

4. **Ad uses iframe/different player**
   - Some sites load ads in iframes we can't access
   - Try increasing sensitivity in settings

**Solutions:**
```
✓ Check console for detection logs
✓ Click "Show Debug Info" to see what's detected
✓ Try "High" sensitivity setting
✓ Make sure you're on a supported site
```

### ❌ "Video won't unmute after ad"

**This is the most common issue!**

**Quick fix:**
1. Click extension icon
2. Toggle "Enable Ad Detection" OFF then ON
3. Or manually click the video's volume button

**Why it happens:**
- Detection algorithm might think content is still an ad
- Video player changed state unexpectedly
- Extension lost track of original mute state

**Permanent fix:**
- Lower the detection sensitivity to "Low"
- Refresh the page if it keeps happening

### ❌ "Extension icon doesn't change color"

**Expected behavior:**
- Normal (purple): No ads detected
- Red: Currently muted due to ad

**If it's stuck:**
- Refresh the page
- Check if background service worker is active: `chrome://extensions/` → Click "service worker"

### ❌ "No debug output when clicking buttons"

**Cause:** Content script not injected

**Fix:**
1. Refresh the webpage
2. Make sure you're on a regular webpage (not chrome:// pages)
3. Check permissions: `chrome://extensions/` → Ad Mute → Details → "Permissions"

### ❌ "'Cannot read property' errors"

**Fix:**
1. Go to `chrome://extensions/`
2. Find Ad Mute extension
3. Click "Remove"
4. Re-install the extension
5. Refresh all browser tabs

## Platform-Specific Issues

### YouTube

**Issue:** Ads detected but video doesn't mute

**Reason:** YouTube has multiple video elements (ad video + content video)

**Debug steps:**
1. Open Console (F12)
2. Run: `document.querySelectorAll('video')`
3. You should see 1-2 video elements

**Fix:** Our extension targets the largest video element. If this fails:
- Refresh the page
- Try disabling then re-enabling the extension

### Twitch

**Issue:** Delay before muting

**Reason:** Twitch injects ads differently, detection takes ~1-2 seconds

**This is normal!** Ads will be muted, just not instantly.

### Hulu

**Issue:** Sometimes mutes regular content

**Reason:** Hulu's ad detection is tricky - they don't use consistent markers

**Fix:**
- Set sensitivity to "Low"
- Report which shows this happens on

## Advanced Debugging

### Reading Console Logs

**Normal operation:**
```
[Ad Mute 12:34:56] 🎬 Ad Mute Extension initialized
[Ad Mute 12:34:58] Detection check #10 {elementBased: false, youtube: false, ...}
[Ad Mute 12:35:12] 🚨 AD DETECTED! {youtube: true, ...}
[Ad Mute 12:35:12] 🔇 Video muted - Ad detected {videoSrc: "...", ...}
```

**Problem indicators:**
```
[Ad Mute] ⚠️ Cannot mute - no video element found
  → No video found on page

[Ad Mute] Detection check #100 {all false}
  → Running but not finding ads

No [Ad Mute] messages at all
  → Extension not loading
```

### Manual Testing

**Test 1: Check video element**
```javascript
// In console (F12)
document.querySelectorAll('video')
// Should return at least 1 video element
```

**Test 2: Manual mute**
```javascript
// In console
const video = document.querySelector('video');
video.muted = true;
// Video should mute
```

**Test 3: Check for ad elements**
```javascript
// On YouTube during an ad
document.querySelector('.ytp-ad-player-overlay')
// Should return an element if ad is playing
```

### Getting Help

If you're still stuck, collect this info:

1. **Browser & Version:**
   - Chrome 120? Edge 119? etc.

2. **Website where it's not working:**
   - Exact URL

3. **Console output:**
   - Copy all `[Ad Mute]` messages
   - Include any errors (in red)

4. **Debug info:**
   - Click extension → "Show Debug Info" → Copy all text

5. **What you expected vs what happened:**
   - "Expected: Video mutes during ad"
   - "Actual: Nothing happens"

## Performance Issues

### Extension slowing down browser

**Unlikely but possible fixes:**

1. **Reduce detection frequency:**
   - Edit `content.js` line with `setInterval(..., 1000)`
   - Change `1000` to `2000` (check every 2 seconds instead)

2. **Disable on certain sites:**
   - Right-click extension icon → Manage Extension
   - Scroll to site permissions
   - Block on specific sites

### High CPU usage

**Normal:** 1-3% CPU when active
**High:** 10%+ CPU

**Cause:** Usually too many detection checks

**Fix:** Increase interval in `content.js` from 1000ms to 2000ms

## Still Not Working?

### Nuclear option (Fresh Start):

1. **Uninstall:**
   ```
   chrome://extensions/ → Ad Mute → Remove
   ```

2. **Clear extension data:**
   ```
   F12 → Application → Storage → Clear site data
   ```

3. **Restart browser**

4. **Re-install extension**

5. **Test on YouTube first** (most reliable platform)

### Check your setup:

- ✅ Browser is up to date
- ✅ No conflicting extensions (disable other ad-related ones)
- ✅ JavaScript is enabled
- ✅ No privacy extensions blocking content scripts
- ✅ Permissions granted (check chrome://extensions/)

## Reporting Bugs

When reporting issues, include:

**Required:**
- Browser name & version
- Website URL
- What's not working
- Console logs (with `[Ad Mute]` messages)

**Helpful:**
- Screenshot
- Debug info output
- Steps to reproduce

**Example good report:**
```
Browser: Chrome 120.0.6099.129
Site: YouTube - https://youtube.com/watch?v=abc123
Issue: Extension detects ad but doesn't mute video

Console shows:
[Ad Mute] 🚨 AD DETECTED! {youtube: true}
[Ad Mute] ⚠️ Cannot mute - no video element found

Debug info shows:
videoElements: [] (empty array)

Steps to reproduce:
1. Go to YouTube
2. Play video with ad
3. Extension shows notification but doesn't mute
```

---

## Quick Reference

**Enable debug mode:** Already enabled in this version (check console)

**View logs:** F12 → Console → Filter for "[Ad Mute]"

**Test mute:** Extension popup → "Test Mute/Unmute"

**Debug info:** Extension popup → "Show Debug Info"

**Reset extension:** chrome://extensions/ → Remove → Re-install

**Check permissions:** chrome://extensions/ → Ad Mute → Details

---

Need more help? Make sure you've:
- ✅ Read this entire guide
- ✅ Checked the console logs
- ✅ Tried the debug panel
- ✅ Tested on YouTube specifically
- ✅ Refreshed the page after any changes
