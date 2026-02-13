# Ad Mute - Browser Extension

Automatically mutes browser tabs during advertisements and unmutes when content resumes!

## 🎯 Features

- ✅ **Automatic Ad Detection** - Intelligently detects ads on video streaming sites
- ✅ **Auto Mute/Unmute** - Seamlessly mutes during ads and unmutes for content
- ✅ **Multi-Platform Support** - Works on YouTube, Twitch, Hulu, and most video sites
- ✅ **Visual Notifications** - Shows when ads are muted
- ✅ **Customizable Sensitivity** - Adjust detection to your preferences
- ✅ **Statistics Tracking** - See how many ads you've muted
- ✅ **Privacy Focused** - All processing happens locally in your browser

## 📦 Installation

### Chrome / Edge / Brave

1. **Download the extension**
   - Download all files in the `ad-mute-extension` folder

2. **Open Extensions page**
   - Chrome: Navigate to `chrome://extensions/`
   - Edge: Navigate to `edge://extensions/`
   - Brave: Navigate to `brave://extensions/`

3. **Enable Developer Mode**
   - Toggle the "Developer mode" switch in the top-right corner

4. **Load the extension**
   - Click "Load unpacked"
   - Select the `ad-mute-extension` folder
   - The extension icon should appear in your toolbar

5. **Pin the extension** (optional)
   - Click the puzzle piece icon in the toolbar
   - Find "Ad Mute" and click the pin icon

### Firefox

1. **Download the extension files**

2. **Open about:debugging**
   - Type `about:debugging` in the address bar

3. **Load Temporary Add-on**
   - Click "This Firefox"
   - Click "Load Temporary Add-on"
   - Navigate to the extension folder and select `manifest.json`

**Note:** For permanent Firefox installation, the extension needs to be signed by Mozilla.

## 🚀 Usage

### Basic Usage

1. **Navigate to a video site** (YouTube, Twitch, Hulu, etc.)
2. **Start playing a video**
3. **The extension automatically:**
   - Monitors for advertisements
   - Mutes when an ad starts
   - Shows a notification: "🔇 Ad Muted"
   - Unmutes when content resumes
   - Shows: "🔊 Content Resumed"

### Extension Popup

Click the extension icon to access:

- **Enable/Disable Toggle** - Turn ad detection on/off
- **Detection Sensitivity** - Choose Low, Medium, or High
- **Show Notifications** - Toggle on-screen notifications
- **Statistics** - View ads muted and time saved
- **Supported Sites** - See which platforms work best

### Settings Explained

**Detection Sensitivity:**
- **Low** - Fewer false positives, might miss some ads
- **Medium** - Balanced (recommended)
- **High** - Catches more ads, might mute non-ad content occasionally

**Show Notifications:**
- Displays on-screen alerts when muting/unmuting
- Disable for a more subtle experience

## 🎬 Supported Platforms

### Fully Tested ✅
- YouTube
- Twitch
- Hulu
- Vimeo

### Partially Supported ⚠️
- Most HTML5 video players
- News sites with video ads
- Social media video players

### Platform-Specific Notes

**YouTube:**
- Detects pre-roll, mid-roll, and banner ads
- Works with both embedded and full-screen videos

**Twitch:**
- Detects stream ads and pre-rolls
- May have slight delay due to ad insertion method

**Hulu:**
- Works with ad-supported tier
- Detection based on ad containers

## 🔧 Troubleshooting

### Extension not detecting ads

1. **Check if enabled**
   - Click extension icon
   - Ensure "Enable Ad Detection" is toggled on

2. **Increase sensitivity**
   - Open popup
   - Change sensitivity to "High"

3. **Refresh the page**
   - Reload the video page after installing

4. **Check console for errors**
   - Press F12 to open DevTools
   - Look for messages starting with "🎬 Ad Mute"

### False positives (muting content)

1. **Lower sensitivity**
   - Set detection to "Low" or "Medium"

2. **Check for conflicting extensions**
   - Disable other ad blockers temporarily
   - Some ad blockers interfere with detection

3. **Report the issue**
   - Note which site and video triggered it
   - This helps improve the detection algorithm

### Video won't unmute after ad

1. **Manually unmute**
   - Click the video's volume icon

2. **Disable and re-enable**
   - Toggle extension off then on in popup

3. **Refresh the page**
   - Reload to reset the video player

### Extension icon not updating

- The icon changes color when ads are muted
- If stuck, try refreshing the page
- Check that the extension has permission for the site

## 🛡️ Privacy & Permissions

### Required Permissions

**tabs** - To monitor video playback in tabs
**storage** - To save your settings and statistics
**scripting** - To inject ad detection code into pages

### What We DON'T Do

- ❌ Record or store any video content
- ❌ Track your browsing history
- ❌ Send any data to external servers
- ❌ Collect personal information
- ❌ Inject ads or modify page content (except muting)

All processing happens **locally in your browser**.

## ⚙️ Advanced Configuration

### Customizing Detection

Edit `content.js` to adjust detection parameters:

```javascript
this.adSelectors = [
  '.your-custom-ad-selector',
  // Add site-specific selectors
];

this.adPatterns = [
  /your-custom-pattern/i,
  // Add regex patterns for ad detection
];
```

### Adding New Platform Support

1. Inspect the target site's HTML structure
2. Identify unique ad container selectors
3. Add selectors to `adSelectors` array
4. Test detection with different sensitivity levels

### Debugging

Enable detailed logging:

```javascript
// In content.js, add at the top:
const DEBUG = true;

// Then add logging throughout:
if (DEBUG) console.log('Detection details:', data);
```

## 📊 Statistics

The extension tracks:
- **Ads Muted** - Total number of ads detected
- **Time Saved** - Estimated time saved (assumes 15s per ad)

Reset statistics anytime via the popup.

## 🤝 Contributing

### Reporting Issues

Found a bug or site where detection doesn't work?

1. Note the website URL
2. Describe the issue
3. Include browser version
4. Screenshot if possible

### Improving Detection

Submit improvements to detection algorithms:
- New site-specific selectors
- Better ad pattern matching
- Performance optimizations

## 📝 Known Limitations

1. **Premium services** - Won't detect ads on ad-free tiers
2. **Dynamic ad insertion** - Some sophisticated ad systems are harder to detect
3. **Audio ads** - Currently focuses on video ads with visual elements
4. **Live streams** - Detection may be delayed due to buffering
5. **Browser permissions** - Requires microphone access for some advanced features

## 🔄 Updates

### Version 1.0.0
- Initial release
- YouTube, Twitch, Hulu support
- Basic ad detection
- Statistics tracking
- Customizable sensitivity

## 📋 FAQ

**Q: Does this replace ad blockers?**
A: No, it complements them. This mutes ads that slip through blockers.

**Q: Will it work on mobile?**
A: Currently desktop browsers only. Mobile support planned.

**Q: Can I whitelist sites?**
A: Not yet, but you can disable the extension per-site in browser settings.

**Q: Does it slow down my browser?**
A: No significant impact - uses minimal resources.

**Q: What about audio-only ads (podcasts)?**
A: Currently optimized for video. Audio-only detection is experimental.

## 🆘 Support

If you encounter issues:

1. Check this README first
2. Look at console logs (F12 → Console)
3. Try disabling other extensions
4. Refresh the page
5. Report persistent issues with details

## 📜 License

Free to use for personal purposes.

## 🙏 Acknowledgments

Built with frustration over loud commercials and love for uninterrupted content!

---

**Enjoy ad-free viewing! 🎬🔇**
