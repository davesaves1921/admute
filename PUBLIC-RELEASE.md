# Public Release Notes (V1.0)

## Decision: Do Not Use `debugger` Permission in V1.0

For V1.0 public release, keep the permission model conservative and do **not** add Chrome `debugger` permission.

### Why
- Higher trust risk for users.
- Higher store-review risk.
- Adds complexity and potential instability.
- Current core value (auto-mute during ads) is already working.

## Product Positioning for V1.0

- **Primary promise:** reliable ad muting.
- **Secondary promise:** auto-skip is best effort and may vary by platform/player.

## Recommended UI Copy Changes

Use clear wording in popup/docs:

- `Auto-Skip Ads (Best Effort)`
- `Some platforms may block automated skip clicks.`
- `Ad muting remains active even when skip is unavailable.`

## Public Build Toggle

Debug UI is controlled in:
- `/Users/kibur/Downloads/ad-mute-extension 20/popup.js`

Use:
- `const SHOW_DEBUG_PANEL = false;` for public release
- `const SHOW_DEBUG_PANEL = true;` for internal/dev builds

## Release Checklist

1. Keep `safeMode` default `true`.
2. Keep host permissions scoped to known media domains.
3. Keep no network/telemetry calls.
4. Test core flow:
   - YouTube ad mute/unmute.
   - Netflix no-false-mute regression.
   - Hulu/Xfinity ad mute behavior.
5. Verify popup status text and no crash in `Scan Ad DOM`.
6. Verify extension works after reload/update without resetting user settings.

## Post-Launch Plan

Track platform reliability using local debug counters and user reports:
- Skip success rate by platform.
- False positive mute reports.
- Unmute timing regressions.

Only revisit `debugger` permission if:
- skip failures are a top support issue after launch, and
- trust/review tradeoffs are explicitly accepted.
