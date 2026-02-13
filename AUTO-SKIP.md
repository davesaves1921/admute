# ⏭️ Auto-Skip Feature - v1.4.0

## 🎉 NEW: Automatic Ad Skipping!

The extension now automatically clicks the "Skip Ad" button as soon as it becomes available!

## ✨ How It Works

1. **Ad starts playing** → Extension mutes it
2. **Waits for skip button** to appear (usually 5 seconds)
3. **Automatically clicks** "Skip Ad"
4. **Content resumes** → Unmutes

### Example Flow:
```
[Ad starts] 
  → 🔇 Muted
  → ⏱️ Waiting for skip button...
  → ⏭️ Ad Skipped! (clicked automatically)
  → 🔊 Unmuted
```

## 🎮 Controls

### Enable/Disable Auto-Skip

1. Click the extension icon
2. Find **"Auto-Skip Ads ⏭️"** toggle
3. Toggle ON (default) or OFF

### View Statistics

The popup now shows:
- **Ads Muted** - Total ads detected and muted
- **Ads Skipped** - How many ads you skipped automatically
- **Time Saved** - Estimated time saved

## 📊 What Gets Skipped

### YouTube:
- ✅ Skippable pre-roll ads (after 5 seconds)
- ✅ Skippable mid-roll ads
- ✅ Video ads with skip button
- ❌ Non-skippable ads (can't skip, but still muted)
- ❌ Banner/overlay ads (no skip button)

### Other Platforms:
- Currently optimized for YouTube
- May work on other sites with skip buttons
- Will expand support in future versions

## 🔧 Technical Details

### Detection Logic:
```javascript
// Looks for these skip button selectors:
- '.ytp-ad-skip-button-modern'
- '.ytp-ad-skip-button'
- '.ytp-skip-ad-button'

// Only clicks when:
- Button is visible ✓
- Button is not disabled ✓
- Button text contains "skip" ✓
- NOT showing countdown (e.g., "in 3 seconds") ✓
```

### Safety Features:
- **Limit skip attempts** - Max 5 tries per ad (prevents spam clicking)
- **Countdown detection** - Won't click if button shows "Skip in X seconds"
- **Visibility check** - Only clicks actually visible buttons
- **Error handling** - Gracefully handles click failures

## 🎯 Benefits

### Time Saved:
- Skip 5-second ads immediately when button appears
- Skip 15-20 second ads after 5 seconds
- Average savings: **~10 seconds per ad**

### Statistics Tracking:
```
Ads Muted: 47
Ads Skipped: 42  ← 42 ads were skippable
Time Saved: 7m  ← Approximately (42 × 10 seconds)
```

## ⚙️ Settings

### Auto-Skip Toggle
**Location:** Extension popup → "Auto-Skip Ads ⏭️"

**ON (default):**
- Automatically clicks skip button
- Shows notification: "⏭️ Ad Skipped!"
- Tracks skip count

**OFF:**
- Only mutes ads
- Does NOT click skip button
- You manually skip if desired

## 🐛 Troubleshooting

### "Ads aren't being skipped"

**Check:**
1. Auto-skip is enabled in popup ✓
2. Ad is actually skippable (has skip button) ✓
3. Extension detected the ad (should be muted) ✓

**Debug:**
1. Open console (F12)
2. Look for: `⏭️ Auto-skipping ad!`
3. If you see this but ad doesn't skip → Report the issue

### "It's clicking too early"

- The extension waits for the skip button to be clickable
- Won't click countdown buttons ("Skip in 3 seconds")
- If it's clicking during countdown, that's a bug → Report it

### "Skip count doesn't match mute count"

This is **normal**! Here's why:

```
Ads Muted: 50
Ads Skipped: 35

Difference: 15 ads were non-skippable
```

Not all ads have skip buttons:
- Short ads (< 5 seconds) - No skip option
- Non-skippable ads - Mandatory viewing
- Banner ads - No video skip button

## 📈 Privacy & Data

**What's tracked:**
- ✅ Number of ads skipped (locally)
- ✅ Total time saved (estimated)

**What's NOT tracked:**
- ❌ Which videos you watch
- ❌ What ads you see
- ❌ Any personal information
- ❌ Data sent to servers

All stats are stored **locally** in your browser.

## 🔮 Future Enhancements

Planned features:
- [ ] Platform-specific skip for Twitch
- [ ] Configurable skip delay
- [ ] Skip button for other video sites
- [ ] More accurate time saved calculation
- [ ] Export statistics

## ❓ FAQ

**Q: Will this get my account banned?**
A: No. The extension just simulates a normal click on the skip button, the same as if you clicked it manually.

**Q: Does it work on mobile?**
A: Currently desktop only. Mobile browser extensions have limitations.

**Q: Can I skip non-skippable ads?**
A: No. If YouTube doesn't show a skip button, the extension can't create one. But it will still mute the ad!

**Q: What if YouTube changes their skip button?**
A: The extension checks multiple selectors for compatibility. If it breaks, we'll update quickly.

**Q: Can I disable auto-skip but keep auto-mute?**
A: Yes! Just toggle off "Auto-Skip Ads" in the popup. Ads will still be muted.

## 🎊 Statistics Examples

### Light User (few ads):
```
Ads Muted: 12
Ads Skipped: 10
Time Saved: 1m 40s
```

### Heavy User (many ads):
```
Ads Muted: 156
Ads Skipped: 132
Time Saved: 22m
```

### Power User (all day):
```
Ads Muted: 423
Ads Skipped: 380
Time Saved: 1h 3m
```

## 🙏 Feedback

Found a bug or have suggestions?
- Check console logs (F12)
- Click "Show Debug Info"
- Report with details

---

**Enjoy even faster ad-free viewing! ⏭️🎬**
