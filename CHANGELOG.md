# Changelog

All notable changes to **Passable Smart Chores Engine** will be documented in this file.

## [1.6.3] - 2026-12-21

### Changed
- **Single-Line Card Footer Strip**: Updated `.engine-footer-strip` in `passable-chores-card.js` to stay on a single horizontal row with horizontally scrollable chips and a compact `Manage ›` link so the Command Center link no longer wraps onto a second line.

## [1.6.2] - 2026-12-11

### Fixed
- **Seamless Nintendo Switch Coordination with Screen Time Engine**: Unlock rules using `target_mode: "nintendo_switch"` and rewards using `nintendo_bonus` now automatically detect when `passable_smart_screen_time_engine` already manages that Nintendo Switch (`device_type: "nintendo_switch"`) and delegate through `set_lockout` / `adjust_bonus_time` (also honoring `respect_screen_time_schedules` and live lock status) so the two integrations never fight over `max_screentime_today`.
- **Standalone Nintendo Switch Hardening**: When used without Screen Time Engine, locking a Nintendo Switch rule now ensures the sibling `suspend_software` switch is turned ON before setting `max_screentime_today` to `0`, and `nintendo_bonus` guards against `-1` (unlimited) so bonus rewards no longer accidentally cap an unlimited console down to `14` minutes (and clamps values at `360`).

## [1.6.1] - 2026-12-10

### Improved
- **Required & Bonus Chore Badges**: Every chore required today now displays an accent/red-tinted **Required** pill (alongside any weekly **Due …** pill when due), flexible weekly chores retain their neutral **Due …** pill, and non-required bonus chores on a child's board show a **Bonus** pill. These badges stay visible alongside **✓ Done** and **⏳ Waiting** so completed chores remain easy to distinguish.
- **Required-First Sorting**: Child chore lists (both popup/inline drawers and Board columns) now sort required-today chores to the top, above flexible weekly and bonus chores, while preserving stable order within each group.
- **Required Progress in Kid Headers**: Child quick-sheet popups (and inline drawers) now display required progress alongside total progress (e.g., `1/2 required · 2/5 total · 85 ⭐`).

## [1.6.0] - 2026-12-08

### Added
- **Kid-Picker Prompt for Bonus Claims & Reward Redemptions**: Tapping **Claim** on an Up-for-Grabs bonus chore or **Redeem** in the Reward Shop now opens a "Who completed / Who is redeeming?" prompt instead of silently pre-selecting the first child, preventing accidental credits to the wrong child.
- **Bonus Chore Timed Undo & Parent Unclaim**: Claimed bonus chores now show a timed **✓ Undo (`Ns`)** countdown (or **⏳ Undo** while waiting approval), followed by a **↺ Unclaim** button for parents/PIN-authorized users that cleanly reverses awarded stars and reopens the chore.
- **Backend Eligibility & Undo Metadata**: `async_complete_chore` now enforces `assigned_kids` eligibility for `up_for_grabs` chores, and `bonus_chores` snapshots include `claimed_by_avatar`, `completed_at`, and `undo_expires_at`.

## [1.5.1] - 2026-12-07

### Fixed
- **UTF-8 Character Encoding**: Restored clean UTF-8 symbols (degree signs, bullets, dashes, arrows, and icons) after a double-encoding regression in the previous release.

## [1.5.0] - 2026-12-07

### Changed
- **Single-Line Summary Strip & detail_mode-Aware Alerts (`alert_layout`)**: Locked `.chores-summary-strip` main bar to a single non-wrapping line with `alert_layout` support (`auto` | `strip` | `compact` | `badge`), moving `Approve`, `Bonus`, and `No School` chips to `.summary-alert-substrip` in `expand` mode or 1 compact priority chip + `+N` in `popup` mode.

## [1.4.0] - 2026-12-06

### ✨ Added
- **Drag-and-Drop Child Photo Avatars**: Added a photo dropzone (drag & drop or click to browse) in the Child Profile editor inside **Kids & Trust**. Images are automatically center-cropped to a `256×256` square in the browser and uploaded via a new `passable_smart_chores_engine/upload_avatar` WebSocket command to `.storage/passable_chores_avatars/` (served at `/passable_chores_avatars/...`).
- **Stars & Daily Streak in Compact Kid Tiles and Rings**: Both the **Compact Kid Tiles** (`tiles`) and **Circular Progress Rings** (`rings`) layouts now display each child's star count (`⭐`) and daily streak (`🔥 Nd`), respecting the integration's Points and Streaks gamification settings.

## [1.3.1] - 2026-12-04

### ✨ Added
- **Configurable Columns for Compact Kid Tiles**: Added `tile_columns` (`auto`, `1`, `2`, `3`, `4`) to `passable-chores-card` and its Visual Editor, defaulting to `auto` (`repeat(auto-fit, minmax(145px, 1fr))`) so phones keep 2 columns while wider wall panels expand to 3+ columns.

### 🐛 Fixed
- **Quick-Sheet Popup Chore Completion Counter**: Fixed the kid header subtitle in `detail_mode: "popup"` showing `0/N done` by matching `status === "completed"` instead of `"done"`/`"approved"`.
- **Custom Kid Avatar Image URL Rendering**: Custom `/local/...` and `http...` kid avatar URLs now render as circular `<img>` thumbnails across quick-sheet popup headers, switcher tabs, rings, inline drawers, and assignment pills, and are omitted as raw URLs in `<option>` dropdowns.

## [1.1.0] - 2026-12-01

### ✨ Material 3 Expressive (M3E) Design Overhaul
- **M3E Token & Surface Hierarchy**: Added full Material 3 Expressive `--m3-*` design tokens (`--m3-surface-low` through `--m3-surface-highest`, accent roles, harmonized semantic tones via `color-mix()`, shape scale, expressive spring motion curves, state layers, and focus rings), updating `ha-card` to `--m3-radius-card` and `--m3-surface-low`.
- **Custom M3 Basic Confirmation Dialog**: Replaced both `window.confirm()` calls (`_deleteKid` and `_deleteChore`) with an in-Shadow-DOM M3 Basic Confirmation Dialog (`28px` radius, `--m3-surface-high`, pill Cancel text button + filled error Confirm button, `Escape` key and scrim dismissal).
- **Leading-Left Dialog Close Button**: Moved the `40×40px` circular `.close-button` to the leading left of both the **Chores Command Center** and **Parent PIN Required** modal headers.
- **Theme-Adaptive Surfaces & Accessibility**: Replaced `--secondary-background-color` on neutral tiles/tracks/tabs and removed `#1c1c1e`, `#1e293b`, `#fff`, and `rgba(255, 255, 255, 0.06)` fallbacks across the card and Visual Editor; added `getGridOptions()`, upgraded icon/approve touch targets (`34–40px`), `:active` corner-radius morphing, `28px 28px 0 0` mobile bottom sheet with `32×4px` drag handle, `:focus-visible` focus rings, and `@media (prefers-reduced-motion: reduce)`.

## [1.0.2] - 2026-11-25

### 🐛 Fixed
- **Unlock Rule Edit Dropdowns Opening Blank**: Fixed Lit `<select>` initial selection timing across all Command Center and Card Editor forms (including **Child**, **Screen Time Device**, **Target Entity**, and **Weekly Due Day**) by binding `?selected` directly on `<option>` elements so saved selections load reliably when editing an existing rule or chore.
- **Immediate Mid-Day Evaluation for New / Edited Unlock Rules**: Newly created or rebound unlock rules now evaluate and apply their initial lock/unlock state immediately on save (without overriding manual parent unlocks on later 60s ticks), and dispatch `SIGNAL_STORAGE_UPDATED` so WebSocket listeners stay synchronized.
- **Unlock Rule List & Validation**: Added validation toasts before saving incomplete rules, resolved friendly kid/device names on rule rows, highlighted incomplete rules needing attention, and exposed live `is_satisfied` + `status_reason` in WebSocket snapshots.

### ✨ Added
- **Command Center Quick Guides & Contextual Field Help**:
  - Added compact, collapsible **How It Works** setup guides at the top of **Kids & Trust**, **Chores**, **Screen Unlocks**, **Rewards Shop**, and **Settings & PIN** (auto-expanded while a section is empty, collapsed cleanly once configured).
  - Added dynamic inline descriptions directly below **Unlock Scope** and **Target Integration / Mode** explaining what **Passable Screen Time Engine**, **Lockout Switch**, **Power Switch / TV**, and **Nintendo Switch Max Time** do, plus a **Unlocked Daily Limit (Minutes)** input for Nintendo Switch rules.

## [1.0.1] - 2026-11-25

### ✨ Improved (Streamlined Command Center & User-Based Admin Visibility)
- **List-First Collapsible Command Center Forms**:
  - **Chores**, **Kids & Trust**, **Screen Unlocks**, and **Rewards Shop** now open directly to clean lists of your configured items with `+ Add` and `✏️ Edit` buttons that auto-collapse on save/cancel.
  - Added a 2-way segmented toggle inside **Unlocks & Rewards** (`Screen Unlocks` | `Rewards Shop`) and full **Edit Reward** support (including Smart Action target configuration).
  - Moved less-used chore options (Trust override, Custom Image URL) under a collapsible **More options** toggle.
- **Dropdown & Native Multi-Select Controls (Fewer Pill Clouds)**:
  - Replaced starter chore template pills with a **`Quick-fill from a starter template…`** dropdown.
  - Replaced inline emoji/avatar pill walls with compact **icon picker popovers** (`[🧹 ▾]` / `[👧 ▾]`) next to the name field.
  - Replaced kid filter and reset button rows with compact dropdown selectors (`All Kids`, `Reset…`), and upgraded **No-School / Holiday Calendars** and **Parent Push Notification Targets** to native Home Assistant multi-select `<ha-selector>` dropdowns.
  - Added **Weekly Rollover Day** and **Weekly Required-By Day** selectors directly inside **Settings & PIN**.
- **User-Based Admin Controls Visibility**:
  - Replaced the single kiosk toggle with **Admin Setup Controls Visibility** (`everyone`, `admins_only`, `selected_users`, `hidden`) plus a Home Assistant user checklist (`admin_users` populated via `config/auth/list`, matching HA's native **Visibility → User** tab while remaining backwards-compatible with `hide_admin_setup`).
  - Also gates inline chore approval buttons (`⏳ Approve`, `✓` / `↺`) behind admin visibility or Parental PIN protection.

### 🐛 Fixed
- **Paused Child Profiles**: Children with `Profile Active = Off` (`enabled: false`) now stay hidden even when `hide_inactive_kids: false` is set, and enabled kids with `0` chores display a clean `"No chores scheduled today"` placeholder in Board mode.

## [1.0.0] - 2026-11-24

### ✨ Added (Initial Release)
- **Native Home Assistant Integration (`passable_smart_chores_engine`)**:
  - Atomic `.storage` persistence (`Store`) for kid profiles, chores, completions, rewards, redemptions, device unlock rules, security PINs, and activity logs—zero manual helper clutter.
  - Configurable daily reset boundary (`05:00` AM default), weekly rollover day (`Monday` default), and weekly due-day promotion (`Saturday` default).
  - Schedule types: `daily`, `school_days` (with optional `calendar.*` holiday/break detection and 1-tap manual No-School override), `weekends`, `weekly` (flexible all-week visibility that promotes to required on due day), and `custom_days`.
  - Assignment modes: `each` (per-kid), `rotate_weekly` (deterministic weekly turn-taking across active kids), and `up_for_grabs` (bonus bounties).
  - Configurable Trust Mode (`honor_system` vs. `parent_approval`) at global, per-kid (`switch.<kid>_require_parent_approval`), and per-chore levels, with a 15s undo window and actionable mobile push notifications (`Approve` / `Try Again`).
  - Two-tier hybrid gamification (`points`, `streaks` preserving days with `0` required chores, and `rewards` shop with instant Smart Home auto-rewards and refund-safe parent-fulfilled requests).
  - Personal & Shared (`any_active_kid` / `all_active_kids`) device unlock engine integrating with `Passable Smart Screen Time Engine`, lockout switches, power switches, and Nintendo Switch `number.*` limits, excluding 0-chore kids from premature unlocks and respecting downtime schedules.
- **Bundled Passable Chores Card (`passable-chores-card.js`)**:
  - Auto-registered Lovelace module resource with Passable Suite design-system parity (`passable-hvac-card`, `passable-vehicle-card`, `passable-lighting-card`, `passable-screen-time-card`).
  - Four layouts (`board` default kid columns with large emoji/picture tiles, `tiles`, `rows`, and `rings`), inline quick-drawer (`approvals`, `bounties`, `rewards`, per-kid), 4-tab Command Center popup (`Chores`, `Kids & Trust`, `Unlocks & Rewards`, `Activity & Setup`), Parental PIN keypad modal, and visual config editor.
- **Full Entity & Service Suite**:
  - Global and per-kid `sensor`, `binary_sensor`, `switch`, and `button` entities, plus 10 native Home Assistant service actions and event bus notifications.
