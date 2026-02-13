# 🔍 Skip Button Debugging Guide

## 🧪 How to Debug Skip Button Issues

If the auto-skip feature isn't working, follow these steps:

### 1️⃣ Test Skip Button

1. Go to YouTube and play a video with an ad
2. Wait for the "Skip Ad" button to appear (usually after 5 seconds)
3. Open the extension popup
4. Click **"Test Skip Button"** in the Debug Panel

### 2️⃣ What the Test Shows

The test will show detailed information about skip buttons on the page:

```json
{
  "success": true/false,
  "message": "Skip button clicked!" or "No clickable skip button found",
  "buttonInfo": {
    "selector": ".ytp-ad-skip-button-modern",
    "visible": true,
    "disabled": false,
    "text": "Skip Ad",
    "hasCountdown": false,
    "clickable": true
  },
  "analysis": {
    "foundButtons": [...],
    "totalFound": 1,
    "visibleCount": 1,
    "clickableCount": 1
  }
}
```

### 3️⃣ Understanding the Output

**✅ Good Output (Working):**
```json
{
  "success": true,
  "clickableCount": 1,
  "buttonInfo": {
    "text": "Skip Ad",
    "clickable": true
  }
}
```

**❌ Problem Output (Not Working):**
```json
{
  "success": false,
  "clickableCount": 0,
  "analysis": {
    "foundButtons": [
      {
        "text": "Skip Ad in 3",
        "hasCountdown": true,
        "clickable": false
      }
    ]
  }
}
```

## 🔍 Console Debugging

### Enable Console Logging

1. Press **F12** to open DevTools
2. Go to the **Console** tab
3. Play a YouTube video with ads
4. Look for these messages:

**When ad starts:**
```
[Ad Mute] 🚨 AD CONFIRMED! (Confidence: 2)
[Ad Mute] 🔇 Video muted - Ad detected
```

**When looking for skip button:**
```
[Ad Mute] 🔍 Skip button found: {
  selector: ".ytp-ad-skip-button-modern",
  visible: true,
  disabled: false,
  text: "Skip Ad in 4",
  classes: "ytp-ad-skip-button-modern"
}
```

**When countdown is active:**
```
[Ad Mute] ⏸️ Skip button not ready yet (countdown active) {
  text: "skip ad in 3"
}
```

**When button is clicked:**
```
[Ad Mute] ⏭️ Attempting to click skip button! {
  selector: ".ytp-ad-skip-button-modern",
  buttonText: "skip ad",
  attempt: 1
}
[Ad Mute] ✅ Skip button clicked successfully! {
  skipCount: 1
}
```

## 🐛 Common Issues

### Issue 1: "No skip buttons found on page"

**Symptoms:**
- Console shows: `🔍 No skip buttons found on page`
- Test Skip shows: `totalFound: 0`

**Causes:**
- Ad is non-skippable (no skip button)
- Ad is too short (< 5 seconds)
- YouTube changed their HTML structure

**Solutions:**
1. Check if the ad actually has a skip button
2. Look at the page source for the skip button class
3. Report the button selector to us

### Issue 2: "Skip button not ready yet (countdown active)"

**Symptoms:**
- Console shows: `⏸️ Skip button not ready yet`
- Text shows: "Skip Ad in 3"

**This is NORMAL!** The extension is waiting for the countdown to finish.

**Expected behavior:**
- Countdown: 5, 4, 3, 2, 1...
- Button changes to: "Skip Ad"
- Extension clicks it automatically

### Issue 3: "Failed to click skip button"

**Symptoms:**
- Console shows: `❌ Failed to click skip button`
- Button is visible but not clicking

**Causes:**
- YouTube updated click protection
- Button requires different click method
- JavaScript error

**Debug:**
1. Click "Test Skip Button"
2. Check `buttonInfo` in the output
3. Share the console error with us

### Issue 4: Button found but not clicking

**Symptoms:**
- Test shows: `clickableCount: 1`
- Console shows button found
- But no click happens

**Solutions:**
```javascript
// Manual test in console:
const btn = document.querySelector('.ytp-ad-skip-button-modern');
console.log('Button:', btn);
console.log('Visible:', btn.getBoundingClientRect());
console.log('Text:', btn.textContent);
btn.click(); // Does this work?
```

If manual click works but extension doesn't:
- Report this issue with console logs

## 🔧 Advanced Debugging

### Get Full Skip Button Info

Run this in the console during an ad:

```javascript
// Find all potential skip buttons
const selectors = [
  '.ytp-ad-skip-button-modern',
  '.ytp-ad-skip-button',
  '.ytp-ad-skip-button-container button',
  'button.ytp-ad-skip-button-modern',
  '.ytp-skip-ad-button'
];

selectors.forEach(sel => {
  const btns = document.querySelectorAll(sel);
  console.log(`${sel}: ${btns.length} found`);
  btns.forEach(btn => {
    console.log({
      selector: sel,
      text: btn.textContent,
      visible: btn.offsetParent !== null,
      disabled: btn.disabled,
      classes: Array.from(btn.classList),
      rect: btn.getBoundingClientRect()
    });
  });
});
```

### Check Extension State

```javascript
// In console during an ad:
chrome.runtime.sendMessage({action: 'getDebugInfo'}, response => {
  console.log('Debug Info:', response);
  console.log('Skip Button Analysis:', response.skipButtonAnalysis);
});
```

## 📊 Debug Output Examples

### Perfect Working Example:
```
Console:
[Ad Mute] 🚨 AD CONFIRMED!
[Ad Mute] 🔇 Video muted
[Ad Mute] 🔍 Skip button found: {visible: true, text: "Skip Ad in 5"}
[Ad Mute] ⏸️ Skip button not ready (countdown)
[Ad Mute] 🔍 Skip button found: {visible: true, text: "Skip Ad"}
[Ad Mute] ⏭️ Attempting to click!
[Ad Mute] ✅ Skip button clicked!
[Ad Mute] ✅ NO AD CONFIRMED!
[Ad Mute] 🔊 Video unmuted

Test Skip Output:
{
  "success": true,
  "clickableCount": 1
}
```

### Non-skippable Ad (Expected):
```
Console:
[Ad Mute] 🚨 AD CONFIRMED!
[Ad Mute] 🔇 Video muted
[Ad Mute] 🔍 No skip buttons found
[Ad Mute] 🔍 No skip buttons found
[Wait 15-30 seconds]
[Ad Mute] ✅ NO AD CONFIRMED!
[Ad Mute] 🔊 Video unmuted

Test Skip Output:
{
  "success": false,
  "totalFound": 0,
  "message": "No clickable skip button found"
}
```

### Countdown Active (Normal):
```
Console:
[Ad Mute] 🔍 Skip button found: {text: "Skip Ad in 4"}
[Ad Mute] ⏸️ Skip button not ready (countdown active)
[Wait for countdown]
[Ad Mute] 🔍 Skip button found: {text: "Skip Ad"}
[Ad Mute] ⏭️ Attempting to click!

Test Skip Output:
{
  "success": false,
  "foundButtons": [{
    "text": "Skip Ad in 3",
    "hasCountdown": true,
    "clickable": false
  }]
}
```

## 🆘 Report a Bug

If skip isn't working, share this info:

1. **Browser & Version:**
   - Chrome 120? Edge? Firefox?

2. **Console Logs:**
   - Copy all `[Ad Mute]` messages
   - Include everything from ad start to ad end

3. **Test Skip Output:**
   - Click "Test Skip Button"
   - Copy the entire JSON output

4. **Video URL:**
   - Which video has the problem?

5. **Ad Type:**
   - Pre-roll? Mid-roll?
   - Skippable or non-skippable?

6. **What Happened:**
   - Expected: Button should be clicked
   - Actual: Nothing happened / Error / etc.

## 💡 Quick Checks

Before reporting:

- [ ] Auto-Skip is enabled in extension popup
- [ ] Extension is active (refresh page if just installed)
- [ ] Ad actually has a skip button (not all ads do)
- [ ] Waited for countdown (5 seconds)
- [ ] Checked console for errors
- [ ] Tried "Test Skip Button" feature
- [ ] Ad is on YouTube (other sites not yet supported)

---

**Most skip issues are caused by countdown being active or non-skippable ads. This is normal!**
