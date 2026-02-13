# 🚀 Quick Fix Guide - "Connection Error"

## ❌ Error: "Could not establish connection. Receiving end does not exist."

This is the **#1 most common issue** - here's how to fix it:

## ✅ THE FIX (Works 99% of the time)

### **Just refresh the page!**

1. Press **F5** or click the refresh button
2. Wait for the page to fully load
3. Try the extension again

**Why this happens:**
- The extension was installed AFTER you opened the page
- The content script only loads when pages load
- Refreshing loads the script

---

## 📋 Step-by-Step Installation (Updated)

### 1️⃣ Install the Extension

1. Download and extract the ZIP file
2. Open `chrome://extensions/`
3. Enable "Developer mode" (top-right)
4. Click "Load unpacked"
5. Select the `ad-mute-extension` folder

### 2️⃣ **IMPORTANT: Refresh All Open Tabs**

After installing, you MUST:
- **Close all video website tabs** (YouTube, Twitch, etc.)
- **Open them again** OR press F5 to refresh

Why? The extension can only start working on pages loaded AFTER installation.

### 3️⃣ Test It

1. Go to **YouTube.com** (fresh tab or refresh)
2. Play a video
3. The extension should show "✓ Monitoring video" in the popup

---

## 🔧 Still Getting the Error?

### Check 1: Are you on the right page?

**Extension CANNOT work on:**
- ❌ `chrome://` pages (like chrome://extensions/)
- ❌ `edge://` pages
- ❌ Chrome Web Store
- ❌ New tab page
- ❌ Extension settings pages

**Extension WORKS on:**
- ✅ YouTube.com
- ✅ Twitch.tv
- ✅ Hulu.com
- ✅ Most regular websites

### Check 2: Is the extension actually loaded?

1. Go to `chrome://extensions/`
2. Find "Ad Mute - Auto Commercial Blocker"
3. Make sure:
   - The toggle switch is **ON (blue)**
   - No errors are shown
   - Version shows "1.2.0" or higher

### Check 3: Do you have permissions?

1. Go to `chrome://extensions/`
2. Click "Details" under Ad Mute
3. Scroll to "Site access"
4. Make sure it says **"On all sites"**

If it says "On click" or "On specific sites":
- Click it
- Select **"On all sites"**

---

## 🎯 Testing After Fix

### Test on YouTube (Most Reliable)

1. **Open YouTube in a NEW tab** (don't use an old one)
2. Go to: https://www.youtube.com
3. **Play ANY video**
4. Click the extension icon
5. You should see: **"✓ Monitoring video"**

If you see this ✓, the extension is working!

### Test Mute Functionality

1. Click extension icon
2. Scroll to "🔧 Debug Panel"
3. Click **"Test Mute/Unmute"**
4. The YouTube video should mute instantly

If it mutes → Extension works! ✅

---

## 📊 Understanding the Error

**What the error means:**
```
"Receiving end does not exist"
```
Translation: "I can't find the part of the extension that runs on the webpage"

**Common causes:**
1. **Page loaded before extension installed** (90% of cases)
   - Fix: Refresh the page
   
2. **On a protected page** (9% of cases)
   - Fix: Navigate to a regular website
   
3. **Extension is disabled** (1% of cases)
   - Fix: Enable it in chrome://extensions/

---

## 🔄 The Magic Refresh

**Before clicking ANYTHING in the extension:**

1. Install extension ✓
2. **REFRESH THE PAGE** 🔄 ← Don't skip this!
3. Wait for full page load
4. Now try the extension

**Pro tip:** After installing ANY browser extension, always refresh open tabs.

---

## 🆘 Nuclear Option (If Nothing Works)

### Complete Reset:

1. **Uninstall the extension**
   - chrome://extensions/ → Ad Mute → Remove

2. **Close ALL browser tabs** (Ctrl+Shift+W or Cmd+Shift+W)

3. **Restart your browser** (completely quit and reopen)

4. **Install extension again**

5. **Go to YouTube in a NEW tab**

6. **Test**

---

## ✅ Checklist Before Asking for Help

Make sure you've done ALL of these:

- [ ] Installed the extension
- [ ] Enabled "Developer mode"
- [ ] **Refreshed the webpage (F5)**
- [ ] You're on a regular website (not chrome://)
- [ ] Extension is enabled (chrome://extensions/)
- [ ] Site access is "On all sites"
- [ ] Tested on YouTube specifically
- [ ] Tried in a brand new tab

If you've checked ALL boxes above and it still doesn't work, then we can debug further.

---

## 💡 Quick Answers

**Q: Do I need to refresh every time?**
A: No, only when you first install/update the extension.

**Q: Why doesn't it work on Chrome Web Store?**
A: Chrome doesn't allow extensions to run on its own pages (security).

**Q: Will it work after I restart my browser?**
A: Yes! Once installed, it works automatically on new pages.

**Q: The icon doesn't change color?**
A: That's normal if there are no ads. The icon only changes when actively muting.

---

## 🎬 Working Setup Looks Like:

1. Extension installed ✓
2. Toggle is ON in chrome://extensions/ ✓
3. On YouTube.com (or similar) ✓
4. Page was loaded AFTER installing ✓
5. Extension popup shows "✓ Monitoring video" ✓

If you see all these ✓, you're good to go!

---

**Still stuck? Check TROUBLESHOOTING.md for advanced debugging.**
