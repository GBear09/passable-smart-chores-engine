/**
 * Passable Chores Card
 * Bundled companion card for Passable Smart Chores Engine
 * https://github.com/GBear09/passable-smart-chores-engine
 *
 * Version 1.0.2 - Unlock Rule Edit Fix, Immediate Rule Eval & Command Center Guides
 */

const CARD_VERSION = "1.6.3";
const ENGINE_DOMAIN = "passable_smart_chores_engine";

const LitElement = Object.getPrototypeOf(
  customElements.get("ha-panel-lovelace") ||
    customElements.get("hui-entities-card") ||
    customElements.get("hui-masonry-view") ||
    customElements.get("hc-main")
);
const html = LitElement.prototype.html;
const css = LitElement.prototype.css;
const svg =
  LitElement.prototype.svg ||
  ((strings, ...values) => {
    const result = html(strings, ...values);
    if (result && typeof result === "object") {
      return Object.assign({}, result, { _$litType$: 2, type: "svg" });
    }
    return result;
  });

console.info(
  `%c PASSABLE-CHORES-CARD %c v${CARD_VERSION} IS LOADED `,
  "color: #ffffff; background: #10b981; font-weight: bold; padding: 2px 6px; border-radius: 4px 0 0 4px;",
  "color: #047857; background: #d1fae5; font-weight: bold; padding: 2px 6px; border-radius: 0 4px 4px 0;"
);

const MODAL_TABS = [
  { id: "chores", label: "Chores", icon: "mdi:clipboard-check-outline" },
  { id: "kids", label: "Kids & Trust", icon: "mdi:account-child-circle" },
  { id: "unlocks", label: "Unlocks & Rewards", icon: "mdi:gift-outline" },
  { id: "setup", label: "Activity & Setup", icon: "mdi:cog-outline" },
];

const DAYS_LIST = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const DAYS_SHORT = ["S", "M", "T", "W", "T", "F", "S"];

const KID_AVATAR_PRESETS = ["👧", "👦", "🧒", "👶", "🦄", "🦖", "🚀", "⚽", "🎨", "🐱"];
const KID_COLOR_PRESETS = [
  "#8E24AA",
  "#039BE5",
  "#4285F4",
  "#009688",
  "#f59e0b",
  "#22c55e",
  "#ec4899",
  "#6366f1",
];

const CHORE_EMOJI_PRESETS = [
  "🛏️", "🪥", "🧹", "🐕", "🍽️", "🎒", "🧺", "🗑️", "📚", "🧸", "🧼", "🫧", "🌱", "🎹", "🚿", "🥣",
];

const CHORE_STARTER_TEMPLATES = [
  { name: "Make Bed", emoji: "🛏️", tier: "required", schedule_type: "daily", assignment_mode: "each", points: 5 },
  { name: "Brush Teeth", emoji: "🪥", tier: "required", schedule_type: "daily", assignment_mode: "each", points: 5 },
  { name: "Pack Backpack", emoji: "🎒", tier: "required", schedule_type: "school_days", assignment_mode: "each", points: 5 },
  { name: "Clear Dishes", emoji: "🍽️", tier: "required", schedule_type: "daily", assignment_mode: "each", points: 5 },
  { name: "Clean Room", emoji: "🧹", tier: "required", schedule_type: "weekly", assignment_mode: "each", points: 15 },
  { name: "Feed Pet", emoji: "🐕", tier: "required", schedule_type: "daily", assignment_mode: "rotate_weekly", points: 10 },
  { name: "Put Away Laundry", emoji: "🧺", tier: "required", schedule_type: "weekends", assignment_mode: "each", points: 10 },
  { name: "Vacuum Playroom", emoji: "🫧", tier: "bonus", schedule_type: "daily", assignment_mode: "up_for_grabs", points: 20 },
];

const REWARD_EMOJI_PRESETS = ["📺", "🎮", "🍦", "🎬", "💵", "🍕", "⏰", "🎉"];

function hexToRgba(hex, alpha) {
  const clean = String(hex || "#039BE5").replace("#", "").trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return `rgba(3, 155, 229, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

class PassableChoresCard extends LitElement {
  static getConfigElement() {
    return document.createElement("passable-chores-card-editor");
  }

  static getStubConfig() {
    return {
      title: "Family Chores",
      subtitle: "Smart Chores, Streaks & Screen Unlocks",
      display_mode: "summary",
      layout: "board",
      tile_columns: "auto",
      tile_size: "large",
      detail_mode: "expand",
      show_header: false,
      show_summary_strip: true,
      show_footer_strip: true,
      hide_inactive_kids: true,
      kids_filter: [],
      require_pin: "auto",
      admin_visibility: "everyone",
      admin_users: [],
      hide_admin_setup: false,
    };
  }

  static get properties() {
    return {
      hass: { attribute: false },
      config: { state: true },
      _wsData: { state: true },
      _wsError: { state: true },
      _drawerMode: { state: true },
      _celebratingKids: { state: true },
      _modalOpen: { state: true },
      _modalTab: { state: true },
      _choreFilterKid: { state: true },
      _choreFormOpen: { state: true },
      _choreMoreOpen: { state: true },
      _editingChoreId: { state: true },
      _choreDraft: { state: true },
      _kidFormOpen: { state: true },
      _kidCustomAvatar: { state: true },
      _avatarDragOver: { state: true },
      _avatarUploading: { state: true },
      _editingKidId: { state: true },
      _kidDraft: { state: true },
      _unlocksSubTab: { state: true },
      _ruleFormOpen: { state: true },
      _editingRuleId: { state: true },
      _ruleDraft: { state: true },
      _rewardFormOpen: { state: true },
      _editingRewardId: { state: true },
      _rewardDraft: { state: true },
      _emojiPickerTarget: { state: true },
      _guideOpen: { state: true },
      _setupSubTab: { state: true },
      _secCurrentPin: { state: true },
      _secNewPin: { state: true },
      _secPinEnabled: { state: true },
      _secReqApprovals: { state: true },
      _secReqSettings: { state: true },
      _pinModalOpen: { state: true },
      _pinInput: { state: true },
      _pinError: { state: true },
      _pinUnlockedUntil: { state: true },
      _confirmDialog: { state: true },
      _kidPickerDialog: { state: true },
      _toastMsg: { state: true },
      _tickNow: { state: true },
    };
  }

  constructor() {
    super();
    this._wsData = null;
    this._wsError = null;
    this._wsUnsub = null;
    this._wsSubscribing = false;
    this._drawerMode = null;
    this._celebratingKids = {};
    this._prevKidAllDone = {};
    this._modalOpen = false;
    this._modalTab = "chores";
    this._choreFilterKid = "all";
    this._choreFormOpen = false;
    this._choreMoreOpen = false;
    this._editingChoreId = null;
    this._choreDraft = this._emptyChoreDraft();
    this._kidFormOpen = false;
    this._kidCustomAvatar = false;
    this._avatarDragOver = false;
    this._avatarUploading = false;
    this._editingKidId = null;
    this._kidDraft = this._emptyKidDraft();
    this._unlocksSubTab = "unlocks";
    this._ruleFormOpen = false;
    this._editingRuleId = null;
    this._ruleDraft = this._emptyRuleDraft();
    this._rewardFormOpen = false;
    this._editingRewardId = null;
    this._rewardDraft = this._emptyRewardDraft();
    this._emojiPickerTarget = null;
    this._guideOpen = {};
    this._setupSubTab = "settings";

    this._secCurrentPin = "";
    this._secNewPin = "";
    this._secPinEnabled = false;
    this._secReqApprovals = true;
    this._secReqSettings = true;
    this._secSynced = false;

    this._pinModalOpen = false;
    this._pinInput = "";
    this._pinError = null;
    this._pinUnlockedUntil = 0;
    this._pendingProtectedFn = null;
    this._confirmDialog = null;
    this._kidPickerDialog = null;

    this._toastMsg = null;
    this._tickNow = Date.now();
    this._countdownInterval = null;
    this._toastTimer = null;
    this._closeModalTimer = null;
    this._celebrationTimers = {};

    this._touchStartY = undefined;
    this._touchStartX = undefined;
    this._touchCurrentY = undefined;
    this._touchTarget = null;
    this._touchInScroll = false;
    this._touchDragging = false;
    this._touchLockedHorizontal = false;
    this._swipeResetTimer = null;
    this._scrollLockedElements = null;
    this._scrollGuardOverlay = null;
    this._guardTouchY = 0;
    this._guardTouchX = 0;
    this._onOverlayWheel = this._onOverlayWheel.bind(this);
    this._onOverlayTouchStart = this._onOverlayTouchStart.bind(this);
    this._onOverlayTouchMove = this._onOverlayTouchMove.bind(this);
    this._onKeyDown = (ev) => {
      if (ev.key === "Escape") {
        if (this._confirmDialog) this._closeConfirmDialog();
        else if (this._kidPickerDialog) this._closeKidPickerDialog();
        else if (this._pinModalOpen) this._closePinModal();
        else if (this._modalOpen) this._closeModal();
        else if (this.config?.detail_mode === "popup" && this._drawerMode) this._closeQuickSheet();
      }
    };
  }

  _emptyKidDraft() {
    return {
      kid_id: null,
      name: "",
      avatar: "👧",
      accent_color: "#8E24AA",
      enabled: true,
      trust_mode: "inherit",
    };
  }

  _emptyChoreDraft() {
    return {
      chore_id: null,
      name: "",
      emoji: "🧹",
      image: "",
      enabled: true,
      tier: "required",
      schedule_type: "daily",
      custom_days: ["mon", "wed", "fri"],
      weekly_due_day: "",
      weekly_flexible: true,
      assignment_mode: "each",
      assigned_kids: [],
      points: 5,
      trust_mode: "inherit",
    };
  }

  _emptyRuleDraft() {
    return {
      rule_id: null,
      name: "",
      enabled: true,
      scope: "shared",
      kid_id: "",
      shared_mode: "any_active_kid",
      target_mode: "passable_screen_time",
      screen_time_device_id: "",
      target_entity: "",
      nintendo_bonus_minutes: 60,
      lock_on_reset: true,
      re_lock_if_uncompleted: true,
      respect_screen_time_schedules: true,
    };
  }

  _emptyRewardDraft() {
    return {
      reward_id: null,
      name: "",
      emoji: "🎁",
      cost: 50,
      reward_type: "parent_fulfilled",
      auto_approve: false,
      action_kind: "screen_time_timer",
      device_id: "all",
      entity_id: "",
      duration_minutes: 20,
      service: "",
    };
  }

  setConfig(config) {
    if (!config) throw new Error("Invalid configuration");
    const displayMode = config.display_mode === "full" ? "full" : "summary";
    const defaultShowHeader = displayMode === "full";
    const layout = ["board", "tiles", "rows", "rings"].includes(config.layout)
      ? config.layout
      : "board";
    const parsedCols = Number(config.tile_columns);
    const tileColumns =
      Number.isInteger(parsedCols) && parsedCols >= 1 && parsedCols <= 4
        ? parsedCols
        : "auto";
    const legacyHide = config.hide_admin_setup === true;
    const hasAdminUsers = Array.isArray(config.admin_users) && config.admin_users.length > 0;
    const adminVisibility = ["everyone", "admins_only", "selected_users", "hidden"].includes(config.admin_visibility)
      ? config.admin_visibility
      : legacyHide
        ? "hidden"
        : hasAdminUsers
          ? "selected_users"
          : "everyone";
    this.config = {
      title: config.title !== undefined ? config.title : "Family Chores",
      subtitle:
        config.subtitle !== undefined
          ? config.subtitle
          : "Smart Chores, Streaks & Screen Unlocks",
      display_mode: displayMode,
      layout,
      tile_columns: tileColumns,
      tile_size: config.tile_size === "compact" ? "compact" : "large",
      detail_mode: config.detail_mode === "popup" ? "popup" : "expand",
      show_header:
        config.show_header !== undefined
          ? config.show_header !== false
          : defaultShowHeader,
      show_summary_strip: config.show_summary_strip !== false,
      show_footer_strip: config.show_footer_strip !== false,
      hide_inactive_kids: config.hide_inactive_kids !== false,
      kids_filter: Array.isArray(config.kids_filter) ? config.kids_filter : [],
      require_pin: config.require_pin !== undefined ? config.require_pin : "auto",
      admin_visibility: adminVisibility,
      admin_users: Array.isArray(config.admin_users) ? config.admin_users : [],
      hide_admin_setup: adminVisibility === "hidden",
      ...config,
      tile_columns: tileColumns,
      detail_mode: config.detail_mode === "popup" ? "popup" : "expand",
      alert_layout: ["auto", "strip", "compact", "badge"].includes(String(config.alert_layout || "auto").toLowerCase())
        ? String(config.alert_layout || "auto").toLowerCase()
        : "auto",
      admin_visibility: adminVisibility,
      admin_users: Array.isArray(config.admin_users) ? config.admin_users : [],
      hide_admin_setup: adminVisibility === "hidden",
    };
    if (this.config.detail_mode === "popup") {
      this._drawerMode = null;
      if (!this._modalOpen && !this._pinModalOpen && !this._confirmDialog && !this._kidPickerDialog) {
        this._unlockBackgroundScroll();
      }
    }
  }

  _resolveAlertLayout() {
    const mode = String(this.config?.alert_layout || "auto").toLowerCase();
    if (mode === "strip" || mode === "compact" || mode === "badge") return mode;
    return this.config?.detail_mode === "popup" ? "compact" : "strip";
  }

  getCardSize() {
    if (this.config?.display_mode === "full") return 8;
    const layout = this.config?.layout || "board";
    if (layout === "rings" || layout === "tiles") return 3;
    return 5;
  }

  getGridOptions() {
    return {
      columns: 12,
      min_columns: 6,
      rows: "auto",
      min_rows: 2,
    };
  }

  connectedCallback() {
    super.connectedCallback();
    window.addEventListener("keydown", this._onKeyDown);
    if (this.hass && !this._wsUnsub && !this._wsSubscribing) {
      this._subscribeEngine();
    }
    this._syncCountdownTimer();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener("keydown", this._onKeyDown);
    this._detachOverlayScrollGuard();
    this._unlockBackgroundScroll();
    this._unsubscribeEngine();
    clearInterval(this._countdownInterval);
    this._countdownInterval = null;
    clearTimeout(this._toastTimer);
    clearTimeout(this._closeModalTimer);
    clearTimeout(this._swipeResetTimer);
    Object.values(this._celebrationTimers).forEach((t) => clearTimeout(t));
  }

  updated(changedProps) {
    super.updated(changedProps);
    if (
      changedProps.has("hass") &&
      this.hass &&
      !this._wsUnsub &&
      !this._wsSubscribing &&
      !this._wsData
    ) {
      this._subscribeEngine();
    }
    if (
      (this._modalOpen && this.config?.display_mode !== "full") ||
      (this.config?.detail_mode === "popup" && this._drawerMode) ||
      this._pinModalOpen ||
      this._confirmDialog ||
      this._kidPickerDialog
    ) {
      this._attachOverlayScrollGuard();
    } else {
      this._detachOverlayScrollGuard();
    }
  }

  shouldUpdate(changedProps) {
    if (!changedProps.has("hass")) return true;
    for (const key of changedProps.keys()) {
      if (key !== "hass") return true;
    }
    const oldHass = changedProps.get("hass");
    const newHass = this.hass;
    if (!oldHass || !newHass || !oldHass.states || !newHass.states) return true;
    return oldHass.states["sensor.passable_chores_summary"] !== newHass.states["sensor.passable_chores_summary"];
  }

  // =========================================================================
  // WEBSOCKET SUBSCRIPTION & COUNTDOWN GATING
  // =========================================================================

  async _subscribeEngine() {
    if (!this.hass || this._wsSubscribing) return;
    this._wsSubscribing = true;
    try {
      this._wsUnsub = await this.hass.connection.subscribeMessage(
        (snapshot) => this._handleSnapshot(snapshot),
        { type: `${ENGINE_DOMAIN}/subscribe` }
      );
      this._wsError = null;
    } catch (err) {
      this._wsError = err?.message || "Failed to connect to Passable Smart Chores Engine";
    } finally {
      this._wsSubscribing = false;
    }
  }

  _unsubscribeEngine() {
    if (typeof this._wsUnsub === "function") {
      try {
        this._wsUnsub();
      } catch (_e) {}
    }
    this._wsUnsub = null;
  }

  _handleSnapshot(snapshot) {
    if (!snapshot) return;

    // Detect newly completed 100% kids for celebration burst
    const nextKids = snapshot.kids || [];
    const hadBaseline = Object.keys(this._prevKidAllDone).length > 0;
    nextKids.forEach((kid) => {
      const wasDone = this._prevKidAllDone[kid.kid_id];
      if (
        hadBaseline &&
        wasDone === false &&
        kid.is_all_done_today &&
        snapshot.settings?.celebrations_enabled !== false
      ) {
        this._triggerCelebration(kid.kid_id);
      }
      this._prevKidAllDone[kid.kid_id] = Boolean(kid.is_all_done_today);
    });

    this._wsData = snapshot;
    this._wsError = null;

    if (!this._secSynced && snapshot.security) {
      this._secPinEnabled = Boolean(snapshot.security.pin_enabled);
      this._secReqApprovals = snapshot.security.require_pin_for_approvals !== false;
      this._secReqSettings = snapshot.security.require_pin_for_settings !== false;
      this._secSynced = true;
    }

    this._syncCountdownTimer();
  }

  _triggerCelebration(kidId) {
    clearTimeout(this._celebrationTimers[kidId]);
    this._celebratingKids = { ...this._celebratingKids, [kidId]: true };
    this._celebrationTimers[kidId] = setTimeout(() => {
      const next = { ...this._celebratingKids };
      delete next[kidId];
      this._celebratingKids = next;
    }, 2600);
  }

  _hasActiveUndoCountdown() {
    const now = Date.now();
    for (const kid of this._wsData?.kids || []) {
      for (const item of kid.board || []) {
        if (item.undo_expires_at && new Date(item.undo_expires_at).getTime() > now) {
          return true;
        }
      }
    }
    for (const b of this._wsData?.bonus_chores || []) {
      if (b.undo_expires_at && new Date(b.undo_expires_at).getTime() > now) {
        return true;
      }
    }
    return false;
  }

  _syncCountdownTimer() {
    const needsTick = this._hasActiveUndoCountdown();
    if (needsTick && !this._countdownInterval) {
      this._tickNow = Date.now();
      this._countdownInterval = setInterval(() => {
        this._tickNow = Date.now();
        if (!this._hasActiveUndoCountdown()) {
          clearInterval(this._countdownInterval);
          this._countdownInterval = null;
        }
      }, 1000);
    } else if (!needsTick && this._countdownInterval) {
      clearInterval(this._countdownInterval);
      this._countdownInterval = null;
    }
  }

  _getUndoRemainingSecs(item) {
    if (!item?.undo_expires_at) return 0;
    const diff = Math.ceil((new Date(item.undo_expires_at).getTime() - this._tickNow) / 1000);
    return diff > 0 ? diff : 0;
  }

  // =========================================================================
  // HELPERS, HAPTICS, TOASTS & PARENTAL PIN
  // =========================================================================

  _fireHaptic(type = "light") {
    this.dispatchEvent(
      new CustomEvent("haptic", { detail: type, bubbles: true, composed: true })
    );
  }

  _showToast(msg) {
    this._toastMsg = msg;
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      this._toastMsg = null;
    }, 2600);
  }

  _isPinSessionUnlocked() {
    return Date.now() < this._pinUnlockedUntil;
  }

  _requiresPin(actionKind) {
    if (this.config?.require_pin === false) return false;
    const sec = this._wsData?.security;
    if (!sec?.pin_enabled) return false;
    if (sec.bypass_for_ha_admins && this.hass?.user?.is_admin && this.config?.require_pin !== true) {
      return false;
    }
    if (this._isPinSessionUnlocked()) return false;
    if (actionKind === "approvals") return sec.require_pin_for_approvals !== false;
    if (actionKind === "settings") return sec.require_pin_for_settings !== false;
    return true;
  }

  _runProtectedAction(actionKind, fn) {
    if (!this._requiresPin(actionKind)) {
      return fn();
    }
    this._pendingProtectedFn = fn;
    this._pinInput = "";
    this._pinError = null;
    this._pinModalOpen = true;
    this._lockBackgroundScroll();
  }

  _closePinModal() {
    this._pinModalOpen = false;
    this._pinInput = "";
    this._pinError = null;
    this._pendingProtectedFn = null;
    if (!this._modalOpen && !this._confirmDialog && !this._kidPickerDialog && !(this.config?.detail_mode === "popup" && this._drawerMode)) this._unlockBackgroundScroll();
  }

  _openConfirmDialog({ title, message, confirmLabel = "Delete", danger = true, onConfirm }) {
    this._fireHaptic("light");
    this._confirmDialog = { title, message, confirmLabel, danger, onConfirm };
    this._lockBackgroundScroll();
  }

  _closeConfirmDialog() {
    this._confirmDialog = null;
    if (!this._modalOpen && !this._pinModalOpen && !this._kidPickerDialog && !(this.config?.detail_mode === "popup" && this._drawerMode)) this._unlockBackgroundScroll();
  }

  _openBountyClaimPicker(bounty) {
    const enabledKids = (this._wsData?.kids || []).filter((k) => k.enabled);
    const assigned = Array.isArray(bounty.assigned_kids) ? bounty.assigned_kids : [];
    const eligibleKids = assigned.length > 0
      ? enabledKids.filter((k) => assigned.includes(k.kid_id))
      : enabledKids;
    if (eligibleKids.length === 0) {
      this._showToast("No eligible kids available");
      return;
    }
    this._fireHaptic("light");
    this._kidPickerDialog = {
      kind: "bounty",
      choreId: bounty.chore_id,
      title: bounty.name,
      emoji: bounty.emoji || "⭐",
      points: bounty.points || 0,
      assignedKids: assigned,
    };
    this._lockBackgroundScroll();
  }

  _openRewardRedeemPicker(reward) {
    const enabledKids = (this._wsData?.kids || []).filter((k) => k.enabled);
    if (enabledKids.length === 0) {
      this._showToast("No active kids available");
      return;
    }
    this._fireHaptic("light");
    this._kidPickerDialog = {
      kind: "reward",
      rewardId: reward.reward_id,
      title: reward.name,
      emoji: reward.emoji || "🎁",
      cost: reward.cost || 0,
      rewardType: reward.reward_type,
    };
    this._lockBackgroundScroll();
  }

  _closeKidPickerDialog() {
    this._kidPickerDialog = null;
    if (!this._modalOpen && !this._pinModalOpen && !this._confirmDialog && !(this.config?.detail_mode === "popup" && this._drawerMode)) {
      this._unlockBackgroundScroll();
    }
  }

  _lockPinSession() {
    this._pinUnlockedUntil = 0;
    this._showToast("Parent PIN locked");
  }

  async _submitPinModal() {
    if (!this._pinInput || this._pinInput.length < 4) {
      this._pinError = "Enter 4–6 digits";
      return;
    }
    try {
      const res = await this.hass.callWS({
        type: `${ENGINE_DOMAIN}/verify_pin`,
        pin: this._pinInput,
      });
      if (!res?.valid) {
        this._fireHaptic("failure");
        this._pinError = "Incorrect PIN";
        this._pinInput = "";
        return;
      }
      this._fireHaptic("success");
      this._pinUnlockedUntil = Date.now() + 60000;
      const fn = this._pendingProtectedFn;
      this._closePinModal();
      if (fn) await fn();
    } catch (err) {
      this._pinError = err?.message || "PIN check failed";
    }
  }

  // =========================================================================
  // CHORE, APPROVAL, REWARD & RULE ACTIONS
  // =========================================================================

  async _onChoreTileClick(kid, item, ev) {
    if (ev) ev.stopPropagation();
    if (!this.hass) return;
    this._fireHaptic("light");

    if (item.status === "pending") {
      try {
        const res = await this.hass.callWS({
          type: `${ENGINE_DOMAIN}/complete_chore`,
          chore_id: item.chore_id,
          kid_id: kid.kid_id,
          by_parent: false,
        });
        this._fireHaptic("success");
        if (res?.status === "waiting_approval") {
          this._showToast(`Sent to parents for approval ⏳`);
        }
      } catch (err) {
        this._showToast(err?.message || "Could not complete chore");
      }
      return;
    }

    // Completed or Waiting Approval: allow undo during undo window, or parent override
    const undoLeft = this._getUndoRemainingSecs(item);
    if (undoLeft > 0 || item.status === "waiting_approval") {
      try {
        await this.hass.callWS({
          type: `${ENGINE_DOMAIN}/uncomplete_chore`,
          chore_id: item.chore_id,
          kid_id: kid.kid_id,
        });
        this._showToast(`Reset "${item.name}"`);
      } catch (err) {
        this._showToast(err?.message || "Could not undo");
      }
      return;
    }

    // After undo window expires, require parent PIN if configured to uncheck
    return this._runProtectedAction("approvals", async () => {
      try {
        await this.hass.callWS({
          type: `${ENGINE_DOMAIN}/uncomplete_chore`,
          chore_id: item.chore_id,
          kid_id: kid.kid_id,
        });
        this._showToast(`Unchecked "${item.name}"`);
      } catch (err) {
        this._showToast(err?.message || "Could not uncheck");
      }
    });
  }

  _approveChore(choreId, kidId, ev = null) {
    if (ev) ev.stopPropagation();
    return this._runProtectedAction("approvals", async () => {
      try {
        await this.hass.callWS({
          type: `${ENGINE_DOMAIN}/approve_chore`,
          chore_id: choreId,
          kid_id: kidId,
        });
        this._fireHaptic("success");
        this._showToast("Chore approved!");
      } catch (err) {
        this._showToast(err?.message || "Approval failed");
      }
    });
  }

  _rejectChore(choreId, kidId, ev = null) {
    if (ev) ev.stopPropagation();
    return this._runProtectedAction("approvals", async () => {
      try {
        await this.hass.callWS({
          type: `${ENGINE_DOMAIN}/reject_chore`,
          chore_id: choreId,
          kid_id: kidId,
        });
        this._fireHaptic("warning");
        this._showToast("Sent back to Try Again");
      } catch (err) {
        this._showToast(err?.message || "Reject failed");
      }
    });
  }

  _approveAllPending(kidId = null) {
    return this._runProtectedAction("approvals", async () => {
      try {
        const res = await this.hass.callWS({
          type: `${ENGINE_DOMAIN}/approve_all_pending`,
          kid_id: kidId,
        });
        this._fireHaptic("success");
        this._showToast(`Approved ${res?.approved_count || 0} chore(s)`);
      } catch (err) {
        this._showToast(err?.message || "Approve all failed");
      }
    });
  }

  async _claimBounty(choreId, kidId, kidName = null) {
    if (!kidId) {
      this._showToast("Select a kid first");
      return;
    }
    this._fireHaptic("light");
    try {
      const res = await this.hass.callWS({
        type: `${ENGINE_DOMAIN}/complete_chore`,
        chore_id: choreId,
        kid_id: kidId,
      });
      this._fireHaptic("success");
      const who = kidName ? ` by ${kidName}` : "";
      this._showToast(
        res?.status === "waiting_approval"
          ? `Bonus claimed${who} — waiting parent approval`
          : `Bonus chore claimed${who}!`
      );
    } catch (err) {
      this._showToast(err?.message || "Could not claim bonus");
    }
  }

  _unclaimBounty(bounty) {
    if (!this.hass || !bounty?.claimed_by_kid_id) return;
    this._fireHaptic("light");
    const undoLeft = this._getUndoRemainingSecs(bounty);
    const doUnclaim = async () => {
      try {
        await this.hass.callWS({
          type: `${ENGINE_DOMAIN}/uncomplete_chore`,
          chore_id: bounty.chore_id,
          kid_id: bounty.claimed_by_kid_id,
        });
        this._fireHaptic("light");
        const who = bounty.claimed_by_name ? ` (${bounty.claimed_by_name})` : "";
        this._showToast(`Unclaimed "${bounty.name}"${who}`);
      } catch (err) {
        this._showToast(err?.message || "Could not unclaim bonus");
      }
    };
    if (undoLeft > 0 || bounty.claimed_status === "waiting_approval") {
      return doUnclaim();
    }
    return this._runProtectedAction("approvals", doUnclaim);
  }

  async _redeemReward(rewardId, kidId, kidName = null) {
    if (!kidId) {
      this._showToast("Select a kid first");
      return;
    }
    this._fireHaptic("light");
    try {
      const res = await this.hass.callWS({
        type: `${ENGINE_DOMAIN}/redeem_reward`,
        reward_id: rewardId,
        kid_id: kidId,
      });
      this._fireHaptic("success");
      const who = kidName ? ` for ${kidName}` : "";
      this._showToast(
        res?.redemption?.status === "approved"
          ? `Reward redeemed${who} & activated!`
          : `Reward requested${who} — waiting parent approval`
      );
    } catch (err) {
      this._showToast(err?.message || "Could not redeem reward");
    }
  }

  _resolveRedemption(redemptionId, approved) {
    return this._runProtectedAction("approvals", async () => {
      try {
        await this.hass.callWS({
          type: `${ENGINE_DOMAIN}/resolve_redemption`,
          redemption_id: redemptionId,
          approved,
        });
        this._fireHaptic(approved ? "success" : "warning");
        this._showToast(approved ? "Reward fulfilled!" : "Reward refunded");
      } catch (err) {
        this._showToast(err?.message || "Failed to resolve request");
      }
    });
  }

  _adjustPoints(kidId, delta) {
    return this._runProtectedAction("settings", async () => {
      try {
        await this.hass.callWS({
          type: `${ENGINE_DOMAIN}/adjust_points`,
          kid_id: kidId,
          delta,
          reason: delta > 0 ? "Parent Star Bonus" : "Parent Star Deduction",
        });
        this._fireHaptic("light");
        this._showToast(`${delta > 0 ? "+" : ""}${delta} ⭐ updated`);
      } catch (err) {
        this._showToast(err?.message || "Failed to adjust stars");
      }
    });
  }

  // =========================================================================
  // CRUD ACTIONS (KIDS, CHORES, REWARDS, UNLOCK RULES, SETTINGS)
  // =========================================================================

  _saveKid() {
    if (!this._kidDraft.name.trim()) {
      this._showToast("Enter a child's name");
      return;
    }
    return this._runProtectedAction("settings", async () => {
      try {
        await this.hass.callWS({
          type: `${ENGINE_DOMAIN}/save_kid`,
          kid_id: this._kidDraft.kid_id,
          name: this._kidDraft.name.trim(),
          avatar: this._kidDraft.avatar || "🧒",
          accent_color: this._kidDraft.accent_color || "#039BE5",
          enabled: this._kidDraft.enabled !== false,
          trust_mode: this._kidDraft.trust_mode || "inherit",
        });
        this._editingKidId = null;
        this._kidFormOpen = false;
        this._kidCustomAvatar = false;
        this._avatarDragOver = false;
        this._avatarUploading = false;
        this._emojiPickerTarget = null;
        this._kidDraft = this._emptyKidDraft();
        this._fireHaptic("success");
        this._showToast("Child profile saved");
      } catch (err) {
        this._showToast(err?.message || "Failed to save child");
      }
    });
  }

  _processAvatarImage(file) {
    return new Promise((resolve, reject) => {
      if (!file || !String(file.type || "").startsWith("image/")) {
        reject(new Error("Please drop an image file (PNG, JPG, WebP, or GIF)"));
        return;
      }
      if (file.size > 15 * 1024 * 1024) {
        reject(new Error("Image is too large (max 15 MB)"));
        return;
      }

      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read image file"));
      reader.onload = () => {
        const dataUrl = String(reader.result || "");
        if (file.type === "image/gif" && file.size <= 1024 * 1024) {
          resolve(dataUrl);
          return;
        }
        const img = new Image();
        img.onerror = () => reject(new Error("Invalid image file"));
        img.onload = () => {
          const size = 256;
          const side = Math.min(img.width, img.height);
          const sx = Math.max(0, (img.width - side) / 2);
          const sy = Math.max(0, (img.height - side) / 2);
          const canvas = document.createElement("canvas");
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Canvas unavailable"));
            return;
          }
          ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
          let out = canvas.toDataURL("image/webp", 0.86);
          if (!out.startsWith("data:image/webp")) {
            out = canvas.toDataURL("image/jpeg", 0.86);
          }
          resolve(out);
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  async _handleAvatarFile(file) {
    if (!file || this._avatarUploading) return;
    if (!this.hass) {
      this._showToast("Home Assistant connection not ready");
      return;
    }
    this._avatarUploading = true;
    try {
      const dataUrl = await this._processAvatarImage(file);
      const res = await this.hass.callWS({
        type: `${ENGINE_DOMAIN}/upload_avatar`,
        image_data: dataUrl,
        kid_id: this._kidDraft?.kid_id || null,
      });
      if (res?.url) {
        this._kidDraft = { ...this._kidDraft, avatar: res.url };
        this._kidCustomAvatar = false;
        this._fireHaptic("success");
        this._showToast("Avatar photo uploaded — tap Save to apply");
      }
    } catch (err) {
      this._showToast(err?.message || "Could not upload avatar image");
    } finally {
      this._avatarUploading = false;
    }
  }

  _onAvatarDragOver(ev) {
    ev.preventDefault();
    ev.stopPropagation();
    if (!this._avatarDragOver) this._avatarDragOver = true;
  }

  _onAvatarDragLeave(ev) {
    ev.preventDefault();
    ev.stopPropagation();
    this._avatarDragOver = false;
  }

  _onAvatarDrop(ev) {
    ev.preventDefault();
    ev.stopPropagation();
    this._avatarDragOver = false;
    const file = ev.dataTransfer?.files?.[0];
    if (file) this._handleAvatarFile(file);
  }

  _onAvatarFileInput(ev) {
    const file = ev.target?.files?.[0];
    if (ev.target) ev.target.value = "";
    if (file) this._handleAvatarFile(file);
  }

  _triggerAvatarFileInput(ev) {
    const input = ev.currentTarget?.querySelector(".avatar-file-input");
    if (input) input.click();
  }

  _deleteKid(kidId, name) {
    this._openConfirmDialog({
      title: "Remove child profile?",
      message: `Delete "${name}" and remove their chore assignments?`,
      confirmLabel: "Delete",
      danger: true,
      onConfirm: () => {
        this._runProtectedAction("settings", async () => {
          try {
            await this.hass.callWS({ type: `${ENGINE_DOMAIN}/delete_kid`, kid_id: kidId });
            if (this._drawerMode === kidId) this._drawerMode = null;
            this._showToast("Child removed");
          } catch (err) {
            this._showToast(err?.message || "Delete failed");
          }
        });
      },
    });
  }

  _saveChore() {
    if (!this._choreDraft.name.trim()) {
      this._showToast("Enter a chore name");
      return;
    }
    return this._runProtectedAction("settings", async () => {
      try {
        const d = this._choreDraft;
        await this.hass.callWS({
          type: `${ENGINE_DOMAIN}/save_chore`,
          chore_id: d.chore_id,
          name: d.name.trim(),
          emoji: d.emoji || "🧹",
          image: d.image ? d.image.trim() : null,
          enabled: d.enabled !== false,
          tier: d.tier || "required",
          schedule_type: d.schedule_type || "daily",
          custom_days: d.custom_days || [],
          weekly_due_day: d.weekly_due_day || null,
          weekly_flexible: d.weekly_flexible !== false,
          assignment_mode: d.assignment_mode || "each",
          assigned_kids: d.assigned_kids || [],
          points: Number(d.points) || 0,
          trust_mode: d.trust_mode || "inherit",
        });
        this._editingChoreId = null;
        this._choreFormOpen = false;
        this._choreMoreOpen = false;
        this._emojiPickerTarget = null;
        this._choreDraft = this._emptyChoreDraft();
        this._fireHaptic("success");
        this._showToast("Chore saved");
      } catch (err) {
        this._showToast(err?.message || "Failed to save chore");
      }
    });
  }

  _deleteChore(choreId, name) {
    this._openConfirmDialog({
      title: "Delete chore?",
      message: `Delete chore "${name}"?`,
      confirmLabel: "Delete",
      danger: true,
      onConfirm: () => {
        this._runProtectedAction("settings", async () => {
          try {
            await this.hass.callWS({ type: `${ENGINE_DOMAIN}/delete_chore`, chore_id: choreId });
            this._showToast("Chore deleted");
          } catch (err) {
            this._showToast(err?.message || "Delete failed");
          }
        });
      },
    });
  }

  _rotateChore(choreId) {
    return this._runProtectedAction("settings", async () => {
      try {
        await this.hass.callWS({
          type: `${ENGINE_DOMAIN}/rotate_chore`,
          chore_id: choreId,
          steps: 1,
        });
        this._showToast("Turn rotated");
      } catch (err) {
        this._showToast(err?.message || "Rotate failed");
      }
    });
  }

  _saveUnlockRule() {
    const r = this._ruleDraft;
    if (!r.name.trim()) {
      this._showToast("Enter a rule name");
      return;
    }
    if (r.scope === "personal" && !r.kid_id) {
      this._showToast("Select a child for this personal rule");
      return;
    }
    if (r.target_mode === "passable_screen_time" && !r.screen_time_device_id) {
      this._showToast("Select a Screen Time device");
      return;
    }
    if (r.target_mode !== "passable_screen_time" && !r.target_entity) {
      this._showToast("Select a target entity");
      return;
    }
    return this._runProtectedAction("settings", async () => {
      try {
        await this.hass.callWS({
          type: `${ENGINE_DOMAIN}/save_unlock_rule`,
          rule_id: r.rule_id,
          name: r.name.trim(),
          enabled: r.enabled !== false,
          scope: r.scope || "shared",
          kid_id: r.scope === "personal" ? r.kid_id || null : null,
          shared_mode: r.shared_mode || "any_active_kid",
          target_mode: r.target_mode || "passable_screen_time",
          screen_time_device_id: r.target_mode === "passable_screen_time" ? r.screen_time_device_id || null : null,
          target_entity: r.target_mode !== "passable_screen_time" ? r.target_entity || null : null,
          nintendo_bonus_minutes: Number(r.nintendo_bonus_minutes) || 60,
          lock_on_reset: r.lock_on_reset !== false,
          re_lock_if_uncompleted: r.re_lock_if_uncompleted !== false,
          respect_screen_time_schedules: r.respect_screen_time_schedules !== false,
        });
        this._editingRuleId = null;
        this._ruleFormOpen = false;
        this._ruleDraft = this._emptyRuleDraft();
        this._fireHaptic("success");
        this._showToast("Device unlock rule saved");
      } catch (err) {
        this._showToast(err?.message || "Failed to save rule");
      }
    });
  }

  _deleteUnlockRule(ruleId) {
    return this._runProtectedAction("settings", async () => {
      try {
        await this.hass.callWS({ type: `${ENGINE_DOMAIN}/delete_unlock_rule`, rule_id: ruleId });
        this._showToast("Rule deleted");
      } catch (err) {
        this._showToast(err?.message || "Delete failed");
      }
    });
  }

  _saveReward() {
    const d = this._rewardDraft;
    if (!d.name.trim()) {
      this._showToast("Enter a reward name");
      return;
    }
    if (d.reward_type === "smart_action" && d.action_kind === "nintendo_bonus" && !d.entity_id) {
      this._showToast("Select a Nintendo Switch limit entity");
      return;
    }
    return this._runProtectedAction("settings", async () => {
      try {
        const smartAction =
          d.reward_type === "smart_action"
            ? {
                action_kind: d.action_kind || "screen_time_timer",
                device_id: d.device_id || "all",
                entity_id: d.entity_id || null,
                duration_minutes: Number(d.duration_minutes) || 20,
                service: d.service || null,
              }
            : null;
        await this.hass.callWS({
          type: `${ENGINE_DOMAIN}/save_reward`,
          reward_id: d.reward_id,
          name: d.name.trim(),
          emoji: d.emoji || "🎁",
          cost: Number(d.cost) || 25,
          reward_type: d.reward_type || "parent_fulfilled",
          auto_approve: d.reward_type === "smart_action" ? d.auto_approve !== false : false,
          smart_action: smartAction,
          enabled: true,
        });
        this._editingRewardId = null;
        this._rewardFormOpen = false;
        this._emojiPickerTarget = null;
        this._rewardDraft = this._emptyRewardDraft();
        this._fireHaptic("success");
        this._showToast("Reward saved");
      } catch (err) {
        this._showToast(err?.message || "Failed to save reward");
      }
    });
  }

  _deleteReward(rewardId) {
    return this._runProtectedAction("settings", async () => {
      try {
        await this.hass.callWS({ type: `${ENGINE_DOMAIN}/delete_reward`, reward_id: rewardId });
        this._showToast("Reward deleted");
      } catch (err) {
        this._showToast(err?.message || "Delete failed");
      }
    });
  }

  _saveSettingsPatch(patch, toast = "Settings saved") {
    return this._runProtectedAction("settings", async () => {
      try {
        await this.hass.callWS({ type: `${ENGINE_DOMAIN}/save_settings`, ...patch });
        this._fireHaptic("light");
        if (toast) this._showToast(toast);
      } catch (err) {
        this._showToast(err?.message || "Failed to save settings");
      }
    });
  }

  _resetChores(scope) {
    return this._runProtectedAction("settings", async () => {
      try {
        const res = await this.hass.callWS({
          type: `${ENGINE_DOMAIN}/reset_chores`,
          scope,
        });
        this._fireHaptic("success");
        this._showToast(`Reset ${res?.cleared || 0} ${scope} chore(s)`);
      } catch (err) {
        this._showToast(err?.message || "Reset failed");
      }
    });
  }

  _seedSampleData() {
    return this._runProtectedAction("settings", async () => {
      try {
        const res = await this.hass.callWS({ type: `${ENGINE_DOMAIN}/seed_sample_data` });
        this._fireHaptic("success");
        this._showToast(`Added ${res?.chores_added || 0} chores & ${res?.rewards_added || 0} rewards`);
      } catch (err) {
        this._showToast(err?.message || "Seed failed");
      }
    });
  }

  async _saveSecuritySettings() {
    return this._runProtectedAction("settings", async () => {
      try {
        const payload = {
          type: `${ENGINE_DOMAIN}/save_security_settings`,
          pin_enabled: this._secPinEnabled,
          require_pin_for_approvals: this._secReqApprovals,
          require_pin_for_settings: this._secReqSettings,
        };
        if (this._wsData?.security?.pin_enabled) {
          payload.current_pin = this._secCurrentPin;
        }
        if (this._secNewPin.trim() !== "") {
          payload.new_pin = this._secNewPin.trim();
        }
        const res = await this.hass.callWS(payload);
        this._secCurrentPin = "";
        this._secNewPin = "";
        if (res?.security) {
          this._secPinEnabled = Boolean(res.security.pin_enabled);
        }
        this._fireHaptic("success");
        this._showToast("Parental PIN settings saved");
      } catch (err) {
        this._showToast(err?.message || "Failed to save PIN settings");
      }
    });
  }

  // =========================================================================
  // DRAWER, MODAL & SCROLL GUARD (Passable Design Parity)
  // =========================================================================

  _toggleDrawer(mode, ev = null) {
    if (ev) ev.stopPropagation();
    this._fireHaptic("light");
    if (this.config?.detail_mode === "popup") {
      if (this._drawerMode === mode) {
        this._closeQuickSheet();
      } else {
        clearTimeout(this._closeQuickSheetTimer);
        this._drawerMode = mode;
        this._lockBackgroundScroll();
      }
      return;
    }
    this._drawerMode = this._drawerMode === mode ? null : mode;
  }

  _closeQuickSheet() {
    if (!this._drawerMode) return;
    this._fireHaptic("light");
    const overlay = this.shadowRoot?.querySelector(".popup-overlay.quick-sheet-overlay");
    const content = overlay?.querySelector(".popup-content");
    if (overlay && content) {
      overlay.classList.add("closing");
      content.classList.add("closing");
      clearTimeout(this._closeQuickSheetTimer);
      this._closeQuickSheetTimer = setTimeout(() => {
        this._drawerMode = null;
        if (!this._modalOpen && !this._pinModalOpen && !this._confirmDialog && !this._kidPickerDialog) {
          this._unlockBackgroundScroll();
        }
      }, 150);
    } else {
      this._drawerMode = null;
      if (!this._modalOpen && !this._pinModalOpen && !this._confirmDialog && !this._kidPickerDialog) {
        this._unlockBackgroundScroll();
      }
    }
  }

  _openModal(tab = "chores", ev = null) {
    if (ev) ev.stopPropagation();
    this._fireHaptic("light");
    clearTimeout(this._closeModalTimer);
    clearTimeout(this._closeQuickSheetTimer);
    clearTimeout(this._swipeResetTimer);
    this._drawerMode = null;
    this._modalTab = tab;
    this._modalOpen = true;
    this._lockBackgroundScroll();
    this.requestUpdate();
  }

  _closeModal() {
    if (!this._modalOpen) return;
    this._fireHaptic("light");
    const overlay = this.shadowRoot?.querySelector(".popup-overlay:not(.pin-overlay):not(.quick-sheet-overlay):not(.confirm-overlay)");
    const content = overlay?.querySelector(".popup-content");
    if (overlay && content) {
      overlay.classList.add("closing");
      content.classList.add("closing");
      this._closeModalTimer = setTimeout(() => {
        this._modalOpen = false;
        if (!this._pinModalOpen && !this._confirmDialog && !this._kidPickerDialog && !(this.config?.detail_mode === "popup" && this._drawerMode)) {
          this._unlockBackgroundScroll();
        }
      }, 150);
    } else {
      this._modalOpen = false;
      if (!this._pinModalOpen && !this._confirmDialog && !this._kidPickerDialog && !(this.config?.detail_mode === "popup" && this._drawerMode)) {
        this._unlockBackgroundScroll();
      }
    }
  }

  _lockBackgroundScroll() {
    if (this._scrollLockedElements) return;
    const locked = [];
    let el = this;
    while (el) {
      if (el instanceof HTMLElement && el !== document.documentElement) {
        const oy = window.getComputedStyle(el).overflowY;
        if ((oy === "auto" || oy === "scroll" || oy === "overlay") && el.scrollHeight > el.clientHeight) {
          locked.push({ el, prevOverflowY: el.style.overflowY });
          el.style.overflowY = "hidden";
        }
      }
      if (el.parentElement) el = el.parentElement;
      else if (el.getRootNode && el.getRootNode() instanceof ShadowRoot) el = el.getRootNode().host;
      else break;
    }
    const docEl = document.documentElement;
    if (docEl) {
      locked.push({ el: docEl, prevOverflowY: docEl.style.overflowY });
      docEl.style.overflowY = "hidden";
    }
    this._scrollLockedElements = locked;
  }

  _unlockBackgroundScroll() {
    if (!this._scrollLockedElements) return;
    for (const item of this._scrollLockedElements) item.el.style.overflowY = item.prevOverflowY;
    this._scrollLockedElements = null;
  }

  _attachOverlayScrollGuard() {
    const overlay = this.shadowRoot?.querySelector(".popup-overlay");
    if (!overlay || this._scrollGuardOverlay === overlay) return;
    this._detachOverlayScrollGuard();
    overlay.addEventListener("wheel", this._onOverlayWheel, { passive: false });
    overlay.addEventListener("touchstart", this._onOverlayTouchStart, { passive: true });
    overlay.addEventListener("touchmove", this._onOverlayTouchMove, { passive: false });
    this._scrollGuardOverlay = overlay;
  }

  _detachOverlayScrollGuard() {
    const overlay = this._scrollGuardOverlay;
    if (!overlay) return;
    overlay.removeEventListener("wheel", this._onOverlayWheel);
    overlay.removeEventListener("touchstart", this._onOverlayTouchStart);
    overlay.removeEventListener("touchmove", this._onOverlayTouchMove);
    this._scrollGuardOverlay = null;
  }

  _findScrollableInEventPath(ev) {
    const path = ev.composedPath ? ev.composedPath() : [];
    for (const node of path) {
      if (!(node instanceof HTMLElement)) continue;
      if (node.classList?.contains("popup-overlay")) break;
      const st = window.getComputedStyle(node);
      if ((st.overflowY === "auto" || st.overflowY === "scroll") && node.scrollHeight > node.clientHeight + 1) {
        return node;
      }
    }
    return null;
  }

  _onOverlayWheel(ev) {
    const scroller = this._findScrollableInEventPath(ev);
    if (!scroller) {
      if (ev.cancelable) ev.preventDefault();
      return;
    }
    const dy = ev.deltaY;
    if ((dy < 0 && scroller.scrollTop <= 0) || (dy > 0 && scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1)) {
      if (ev.cancelable) ev.preventDefault();
    }
  }

  _onOverlayTouchStart(ev) {
    if (!ev.touches || ev.touches.length !== 1) return;
    this._guardTouchY = ev.touches[0].clientY;
    this._guardTouchX = ev.touches[0].clientX;
  }

  _onOverlayTouchMove(ev) {
    if (!ev.touches || ev.touches.length !== 1) return;
    const scroller = this._findScrollableInEventPath(ev);
    if (!scroller) {
      if (ev.cancelable) ev.preventDefault();
      return;
    }
    const dy = this._guardTouchY - ev.touches[0].clientY;
    const dx = Math.abs(this._guardTouchX - ev.touches[0].clientX);
    if (dx > Math.abs(dy)) return;
    if ((dy < 0 && scroller.scrollTop <= 0) || (dy > 0 && scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1)) {
      if (ev.cancelable) ev.preventDefault();
    }
  }

  _handlePopupTouchStart(ev) {
    if (ev.touches.length !== 1) return;
    const scrollArea = ev.currentTarget.querySelector(".modal-scroll-area");
    this._touchInScroll = Boolean(scrollArea && scrollArea.contains(ev.target) && scrollArea.scrollTop > 2);
    if (this._touchInScroll) return;
    this._touchStartY = ev.touches[0].clientY;
    this._touchStartX = ev.touches[0].clientX;
    this._touchCurrentY = this._touchStartY;
    this._touchTarget = ev.currentTarget;
    this._touchDragging = false;
    this._touchLockedHorizontal = false;
  }

  _handlePopupTouchMove(ev) {
    if (this._touchInScroll || this._touchStartY === undefined || this._touchLockedHorizontal) return;
    const curY = ev.touches[0].clientY;
    const curX = ev.touches[0].clientX;
    const dy = curY - this._touchStartY;
    const dx = curX - this._touchStartX;
    if (!this._touchDragging) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
        this._touchLockedHorizontal = true;
        return;
      }
      if (dy > 10) {
        this._touchDragging = true;
        this._touchTarget.style.transition = "none";
      } else {
        return;
      }
    }
    this._touchCurrentY = curY;
    const offset = Math.max(0, dy);
    this._touchTarget.style.transform = `translateY(${offset}px)`;
    const overlay = this.shadowRoot?.querySelector(".popup-overlay");
    if (overlay) overlay.style.opacity = String(Math.max(0.25, 1 - offset / 380));
  }

  _handlePopupTouchEnd() {
    const target = this._touchTarget;
    const dy = this._touchDragging && this._touchCurrentY !== undefined ? this._touchCurrentY - this._touchStartY : 0;
    const wasDragging = this._touchDragging;
    this._touchStartY = undefined;
    this._touchStartX = undefined;
    this._touchCurrentY = undefined;
    this._touchTarget = null;
    this._touchDragging = false;
    this._touchInScroll = false;
    this._touchLockedHorizontal = false;
    if (!wasDragging || !target) return;
    const overlay = this.shadowRoot?.querySelector(".popup-overlay");
    if (dy > 110) {
      this._closeModal();
      return;
    }
    target.style.transition = "transform 220ms cubic-bezier(0.2, 0, 0, 1)";
    target.style.transform = "";
    if (overlay) overlay.style.opacity = "";
    this._swipeResetTimer = setTimeout(() => {
      if (target) target.style.transition = "";
    }, 240);
  }

  // =========================================================================
  // DATA COMPUTATION & SUMMARY METRICS
  // =========================================================================

  _canViewAdminControls() {
    if (!this.hass) return false;
    const mode = this.config?.admin_visibility || (this.config?.hide_admin_setup ? "hidden" : "everyone");
    if (mode === "hidden") return false;
    if (mode === "admins_only") return this.hass.user?.is_admin === true;
    if (mode === "selected_users") {
      const allowed = Array.isArray(this.config?.admin_users) ? this.config.admin_users : [];
      const uid = this.hass.user?.id;
      const uname = this.hass.user?.name;
      return Boolean((uid && allowed.includes(uid)) || (uname && allowed.includes(uname)));
    }
    return true;
  }

  _canApproveOnCard() {
    return this._canViewAdminControls() || Boolean(this._wsData?.security?.pin_enabled);
  }

  _getVisibleKids() {
    const allKids = this._wsData?.kids || [];
    const filterIds = Array.isArray(this.config?.kids_filter) && this.config.kids_filter.length > 0
      ? new Set(this.config.kids_filter)
      : null;

    return allKids.filter((kid) => {
      if (!kid.enabled) return false;
      if (filterIds && !filterIds.has(kid.kid_id)) return false;
      if (this.config?.hide_inactive_kids !== false && (kid.board || []).length === 0) {
        return false;
      }
      return true;
    });
  }

  _getSummaryMetrics(visibleKids) {
    const pending = this._wsData?.pending_approvals || [];
    const bounties = this._wsData?.bonus_chores || [];
    const rules = (this._wsData?.unlock_rules || []).filter((r) => r.enabled !== false);
    const activeKids = visibleKids.filter((k) => k.required_due_total > 0);
    const totalReq = activeKids.reduce((sum, k) => sum + k.required_due_total, 0);
    const doneReq = activeKids.reduce((sum, k) => sum + k.required_due_completed, 0);
    const allDone = activeKids.length > 0 && doneReq >= totalReq;
    const unlockedRules = rules.filter((r) => r.is_currently_locked === false).length;
    const openBounties = bounties.filter((b) => !b.claimed_by_kid_id).length;

    return {
      totalReq,
      doneReq,
      allDone,
      pendingCount: pending.length,
      openBounties,
      rulesTotal: rules.length,
      unlockedRules,
    };
  }

  // =========================================================================
  // RENDERING: SUMMARY STRIP, 4 LAYOUTS, INLINE DRAWER & FOOTER
  // =========================================================================

  _renderSummaryStrip(visibleKids, metrics) {
    const cycle = this._wsData?.cycle || {};
    const settings = this._wsData?.settings || {};
    const gamified = settings.gamification_enabled !== false;

    const toneClass = metrics.pendingCount > 0
      ? "amber"
      : metrics.allDone
        ? "done"
        : metrics.totalReq > 0
          ? "active"
          : "idle";

    const pillLabel =
      visibleKids.length === 0
        ? "Setup Needed"
        : metrics.totalReq === 0
          ? "No Required Chores"
          : metrics.allDone
            ? `All ${metrics.doneReq}/${metrics.totalReq} Done 🎉`
            : `${metrics.doneReq}/${metrics.totalReq} Done`;

    const alertLayout = this._resolveAlertLayout();
    const summaryAlerts = [];
    if (metrics.pendingCount > 0 && this._canApproveOnCard()) {
      summaryAlerts.push({
        severity: 2,
        cls: "warning",
        label: `⏳ ${metrics.pendingCount} Approve`,
        shortLabel: `⏳ ${metrics.pendingCount}`,
        title: `${metrics.pendingCount} pending approval${metrics.pendingCount === 1 ? "" : "s"} — tap to review`,
        onClick: () => this._toggleDrawer("approvals"),
      });
    }
    if (metrics.openBounties > 0) {
      summaryAlerts.push({
        severity: 1,
        cls: "info",
        label: `⭐ ${metrics.openBounties} Bonus`,
        shortLabel: `⭐ ${metrics.openBounties}`,
        title: `${metrics.openBounties} open bonus chore${metrics.openBounties === 1 ? "" : "s"}`,
        onClick: () => this._toggleDrawer("bounties"),
      });
    }
    if (cycle.is_no_school_override) {
      summaryAlerts.push({
        severity: 1,
        cls: "info",
        label: "No School",
        shortLabel: "No Sch",
        title: "No School schedule override active",
      });
    }
    summaryAlerts.sort((a, b) => b.severity - a.severity);
    const topAlert = summaryAlerts[0] || null;
    const badgeCls = topAlert ? (topAlert.cls === "warning" ? "warning" : "info") : "neutral";
    const badgeTitle = summaryAlerts.map((a) => a.label).join(" • ");
    const badgeText = summaryAlerts.length > 1 ? String(summaryAlerts.length) : "!";

    const renderSummaryAlertChip = (a, extraCls = "", useShort = false) => a.onClick
      ? html`
          <button
            type="button"
            class="zone-inline-chip ${a.cls} clickable ${extraCls}"
            @click=${a.onClick}
            title="${a.title}"
          >
            ${useShort ? a.shortLabel : a.label}
          </button>
        `
      : html`
          <span class="zone-inline-chip ${a.cls} ${extraCls}" title="${a.title}">
            ${useShort ? a.shortLabel : a.label}
          </span>
        `;

    return html`
      <div class="chores-summary-strip ${toneClass}">
        <div class="summary-strip-main">
          <div class="summary-strip-left">
            <span class="summary-status-dot ${toneClass}"></span>
            <span class="strip-active-pill ${toneClass}">${pillLabel}</span>
            ${metrics.rulesTotal > 0
              ? html`
                  <span class="zone-inline-chip ${metrics.unlockedRules > 0 ? "success" : "neutral"}">
                    <ha-icon icon="${metrics.unlockedRules > 0 ? "mdi:television-play" : "mdi:television-lock"}" style="--mdc-icon-size:12px;"></ha-icon>
                    <span>${metrics.unlockedRules}/${metrics.rulesTotal}</span>
                    <span class="strip-secondary-metric">Unlocked</span>
                  </span>
                `
              : ""}
          </div>

          <div class="summary-strip-right">
            ${alertLayout === "compact" && topAlert
              ? html`
                  ${renderSummaryAlertChip(topAlert, "compact-inline", true)}
                  ${summaryAlerts.length > 1
                    ? html`<span class="zone-inline-chip neutral compact-inline" title="${badgeTitle}">+${summaryAlerts.length - 1}</span>`
                    : ""}
                `
              : ""}

            ${this._isPinSessionUnlocked()
              ? html`
                  <button
                    type="button"
                    class="icon-circle-btn pin-unlocked"
                    @click=${() => this._lockPinSession()}
                    title="Parent session unlocked — tap to lock"
                  >
                    <ha-icon icon="mdi:lock-open-check-outline" style="--mdc-icon-size:15px;"></ha-icon>
                  </button>
                `
              : ""}

            ${gamified && settings.rewards_enabled !== false && (this._wsData?.rewards || []).length > 0
              ? html`
                  <button
                    type="button"
                    class="icon-circle-btn ${this._drawerMode === "rewards" ? "active" : ""}"
                    @click=${() => this._toggleDrawer("rewards")}
                    title="Reward Shop"
                  >
                    <ha-icon icon="mdi:gift-outline" style="--mdc-icon-size:16px;"></ha-icon>
                  </button>
                `
              : ""}

            ${this._canViewAdminControls()
              ? html`
                  <button
                    type="button"
                    class="icon-circle-btn badge-anchor"
                    @click=${() => this._openModal("chores")}
                    title="${summaryAlerts.length > 0 ? `Open Chores Command Center (${badgeTitle})` : "Open Chores Command Center"}"
                  >
                    <ha-icon icon="mdi:tune-variant" style="--mdc-icon-size:16px;"></ha-icon>
                    ${topAlert && alertLayout === "badge"
                      ? html`<span class="icon-corner-badge ${badgeCls}" title="${badgeTitle}">${badgeText}</span>`
                      : topAlert && alertLayout === "compact"
                      ? html`<span class="icon-corner-badge narrow-fallback ${badgeCls}" title="${badgeTitle}">${badgeText}</span>`
                      : ""}
                  </button>
                `
              : ""}
          </div>
        </div>

        ${alertLayout === "strip" && summaryAlerts.length > 0
          ? html`
              <div class="summary-alert-substrip">
                ${summaryAlerts.map((a) => renderSummaryAlertChip(a))}
              </div>
            `
          : ""}
      </div>
    `;
  }

  _isAvatarUrl(av) {
    const s = String(av || "");
    return Boolean(s && (s.startsWith("/") || s.startsWith("http") || s.startsWith("data:image/")));
  }

  _renderInlineAvatar(av, name = "", size = 18) {
    if (this._isAvatarUrl(av)) {
      return html`<img class="inline-avatar-img" src="${av}" alt="${name}" style="width:${size}px;height:${size}px;" />`;
    }
    return av || "🧒";
  }

  _avatarTextPrefix(av) {
    if (!av || this._isAvatarUrl(av)) return "";
    return `${av} `;
  }

  _renderAvatar(kid, size = 34) {
    const av = kid.avatar || "🧒";
    const isUrl = this._isAvatarUrl(av);
    return html`
      <div
        class="kid-avatar"
        style="width:${size}px;height:${size}px;border-color:${kid.accent_color};background:${hexToRgba(kid.accent_color, 0.16)};"
      >
        ${isUrl
          ? html`<img src="${av}" alt="${kid.name}" />`
          : html`<span>${av}</span>`}
      </div>
    `;
  }

  _getSortedBoard(board) {
    const items = Array.isArray(board) ? [...board] : [];
    const rank = (item) => {
      if (item.is_due_today_for_unlock) return 0;
      if (item.tier === "bonus") return 2;
      return 1;
    };
    return items.sort((a, b) => rank(a) - rank(b));
  }

  _formatKidProgressSub(kid, includePoints = true) {
    const board = kid?.board || [];
    const doneCount = board.filter((c) => c.status === "completed").length;
    const reqTotal = Number(kid?.required_due_total ?? 0);
    const reqDone = Number(kid?.required_due_completed ?? 0);
    const settings = this._wsData?.settings || {};
    const showPoints =
      includePoints &&
      settings.gamification_enabled !== false &&
      settings.points_enabled !== false;

    const parts = [];
    if (reqTotal > 0) {
      parts.push(`${reqDone}/${reqTotal} required`);
      if (board.length > reqTotal) {
        parts.push(`${doneCount}/${board.length} total`);
      }
    } else {
      parts.push(`${doneCount}/${board.length} done`);
    }
    if (showPoints) {
      parts.push(`${kid?.points ?? 0} ⭐`);
    }
    return parts.join(" · ");
  }

  _renderChoreTile(kid, item, isLarge = true) {
    const undoLeft = this._getUndoRemainingSecs(item);
    const isDone = item.status === "completed";
    const isWaiting = item.status === "waiting_approval";
    const isRequiredToday = Boolean(item.is_due_today_for_unlock);
    const isBonus = item.tier === "bonus";
    const showPoints =
      this._wsData?.settings?.gamification_enabled !== false &&
      this._wsData?.settings?.points_enabled !== false &&
      item.points > 0;

    return html`
      <div
        class="chore-tile ${isLarge ? "large" : "compact"} ${item.status} ${isRequiredToday ? "required-today" : "flexible"}"
        style="--kid-accent:${kid.accent_color};--kid-accent-soft:${hexToRgba(kid.accent_color, 0.14)};"
        @click=${(ev) => this._onChoreTileClick(kid, item, ev)}
        title=${isDone ? (undoLeft > 0 ? `Tap within ${undoLeft}s to undo` : "Completed") : "Tap to complete"}
      >
        <div class="chore-tile-visual">
          ${item.image
            ? html`<img class="chore-img" src="${item.image}" alt="${item.name}" />`
            : html`<span class="chore-emoji">${item.emoji || "🧹"}</span>`}
        </div>

        <div class="chore-tile-body">
          <div class="chore-tile-name">${item.name}</div>
          <div class="chore-tile-meta">
            ${isWaiting
              ? html`<span class="meta-pill waiting">⏳ Waiting</span>`
              : isDone
                ? html`<span class="meta-pill done">${undoLeft > 0 ? `✓ Undo (${undoLeft}s)` : "✓ Done"}</span>`
                : ""}
            ${isRequiredToday
              ? html`
                  <span class="meta-pill due">Required</span>
                  ${item.due_label
                    ? html`<span class="meta-pill neutral">${item.due_label}</span>`
                    : ""}
                `
              : item.due_label
                ? html`<span class="meta-pill neutral">${item.due_label}</span>`
                : isBonus
                  ? html`<span class="meta-pill bonus">Bonus</span>`
                  : ""}
            ${!isWaiting && !isDone
              ? html`
                  ${item.is_rotation_turn
                    ? html`<span class="meta-pill turn">🔄 Turn</span>`
                    : ""}
                  ${showPoints
                    ? html`<span class="meta-pill stars">+${item.points} ⭐</span>`
                    : ""}
                `
              : ""}
          </div>
        </div>

        <div class="chore-tile-right">
          ${isWaiting
            ? this._canApproveOnCard()
              ? html`
                  <div class="inline-approve-pair" @click=${(ev) => ev.stopPropagation()}>
                    <button
                      type="button"
                      class="mini-approve-btn ok"
                      @click=${(ev) => this._approveChore(item.chore_id, kid.kid_id, ev)}
                      title="Approve chore"
                    >✓</button>
                    <button
                      type="button"
                      class="mini-approve-btn no"
                      @click=${(ev) => this._rejectChore(item.chore_id, kid.kid_id, ev)}
                      title="Send back (Try Again)"
                    >↺</button>
                  </div>
                `
              : html`
                  <div class="chore-check-circle waiting" title="Waiting for parent approval">
                    <ha-icon icon="mdi:clock-outline" style="--mdc-icon-size:18px;"></ha-icon>
                  </div>
                `
            : html`
                <div class="chore-check-circle ${item.status}">
                  <ha-icon
                    icon="${isDone ? "mdi:check-bold" : "mdi:circle-outline"}"
                    style="--mdc-icon-size:18px;"
                  ></ha-icon>
                </div>
              `}
        </div>
      </div>
    `;
  }

  _renderBoardLayout(visibleKids) {
    const settings = this._wsData?.settings || {};
    const showPoints = settings.gamification_enabled !== false && settings.points_enabled !== false;
    const showStreaks = settings.gamification_enabled !== false && settings.streaks_enabled !== false;
    const isLarge = this.config?.tile_size !== "compact";

    return html`
      <div class="kid-board-grid">
        ${visibleKids.map((kid) => {
          const celebrating = Boolean(this._celebratingKids[kid.kid_id]);
          return html`
            <div
              class="kid-column-card ${kid.is_all_done_today ? "all-done" : ""} ${celebrating ? "celebrating" : ""}"
              style="--kid-accent:${kid.accent_color};--kid-accent-soft:${hexToRgba(kid.accent_color, 0.1)};--kid-accent-border:${hexToRgba(kid.accent_color, 0.36)};"
            >
              ${celebrating
                ? html`
                    <div class="confetti-layer" aria-hidden="true">
                      <span>🎉</span><span>⭐</span><span>✨</span><span>🎊</span><span>🌟</span>
                    </div>
                  `
                : ""}
              <div class="kid-col-header">
                <div class="kid-col-identity">
                  ${this._renderAvatar(kid, 36)}
                  <div class="kid-col-titles">
                    <div class="kid-col-name">${kid.name}</div>
                    <div class="kid-col-sub">
                      ${kid.is_all_done_today
                        ? html`<span class="done-text">All Done! 🎉</span>`
                        : kid.required_due_total > 0
                          ? html`<span>${kid.required_due_completed}/${kid.required_due_total} required</span>`
                          : html`<span>${kid.visible_completed}/${kid.visible_total} optional</span>`}
                    </div>
                  </div>
                </div>

                <div class="kid-col-badges">
                  ${showStreaks && kid.streak_current > 0
                    ? html`<span class="kid-badge fire" title="Current streak">🔥 ${kid.streak_current}</span>`
                    : ""}
                  ${showPoints
                    ? html`
                        <button
                          type="button"
                          class="kid-badge stars clickable"
                          @click=${() => this._toggleDrawer("rewards")}
                          title="Tap to open Reward Shop"
                        >⭐ ${kid.points}</button>
                      `
                    : ""}
                </div>
              </div>

              <div class="kid-progress-track">
                <div
                  class="kid-progress-fill"
                  style="width:${kid.progress_pct}%;background:${kid.is_all_done_today ? "#22c55e" : kid.accent_color};"
                ></div>
              </div>

              <div class="kid-chore-list">
                ${(kid.board || []).length > 0
                  ? this._getSortedBoard(kid.board).map((item) => this._renderChoreTile(kid, item, isLarge))
                  : html`<div class="kid-empty-board">No chores scheduled today</div>`}
              </div>
            </div>
          `;
        })}
      </div>
    `;
  }

  _renderTilesLayout(visibleKids) {
    const settings = this._wsData?.settings || {};
    const showPoints = settings.gamification_enabled !== false && settings.points_enabled !== false;
    const showStreaks = settings.gamification_enabled !== false && settings.streaks_enabled !== false;
    const cfgCols = this.config?.tile_columns;
    const isFixedCols = Number.isInteger(cfgCols) && cfgCols >= 1 && cfgCols <= 4;
    const gridCols = isFixedCols
      ? `repeat(${cfgCols}, minmax(0, 1fr))`
      : "repeat(auto-fit, minmax(145px, 1fr))";
    const canSpanLast = isFixedCols && cfgCols === 2 && visibleKids.length % 2 === 1;

    return html`
      <div class="kid-tiles-grid" style="grid-template-columns:${gridCols};">
        ${visibleKids.map((kid, idx) => {
          const isSelected = this._drawerMode === kid.kid_id;
          const spanClass = canSpanLast && idx === visibleKids.length - 1 ? "span-2" : "";
          return html`
            <div
              class="kid-summary-tile ${spanClass} ${kid.is_all_done_today ? "all-done" : ""} ${isSelected ? "selected" : ""}"
              style="--kid-accent:${kid.accent_color};"
              @click=${() => this._toggleDrawer(kid.kid_id)}
            >
              <div class="tile-main">
                <div class="tile-identity">
                  ${this._renderAvatar(kid, 34)}
                  <div class="tile-text">
                    <div class="tile-name">${kid.name}</div>
                    <div class="tile-sub">
                      ${kid.is_all_done_today
                        ? "All Done! 🎉"
                        : kid.required_due_total > 0
                          ? `${kid.required_due_completed}/${kid.required_due_total} required`
                          : `${kid.visible_completed}/${kid.visible_total} optional`}
                    </div>
                  </div>
                </div>
                <div class="tile-stat" style="color:${kid.is_all_done_today ? "#16a34a" : kid.accent_color};">
                  ${kid.progress_pct}%
                </div>
              </div>
              ${showPoints || showStreaks
                ? html`
                    <div class="tile-metrics">
                      ${showPoints
                        ? html`<span class="tile-metric-chip stars ${(kid.points || 0) > 0 ? "active" : ""}" title="Stars earned">⭐ ${kid.points ?? 0}</span>`
                        : ""}
                      ${showStreaks
                        ? html`<span class="tile-metric-chip streak ${(kid.streak_current || 0) > 0 ? "active" : ""}" title="Daily streak">🔥 ${kid.streak_current ?? 0}d</span>`
                        : ""}
                    </div>
                  `
                : ""}
              <div class="tile-hairline">
                <div
                  class="tile-hairline-fill"
                  style="width:${kid.progress_pct}%;background:${kid.is_all_done_today ? "#22c55e" : kid.accent_color};"
                ></div>
              </div>
            </div>
          `;
        })}
      </div>
    `;
  }

  _renderRowsLayout(visibleKids) {
    return html`
      <div class="kid-rows-stack">
        ${visibleKids.map((kid) => {
          const isSelected = this._drawerMode === kid.kid_id;
          return html`
            <div
              class="kid-summary-row ${kid.is_all_done_today ? "all-done" : ""} ${isSelected ? "selected" : ""}"
              @click=${() => this._toggleDrawer(kid.kid_id)}
            >
              <div class="tile-identity">
                ${this._renderAvatar(kid, 34)}
                <div class="tile-text">
                  <div class="tile-name">${kid.name}</div>
                  <div class="tile-sub">
                    ${kid.required_due_completed}/${kid.required_due_total} required
                    ${kid.streak_current > 0 ? ` · 🔥 ${kid.streak_current}` : ""}
                    ${kid.points > 0 ? ` · ⭐ ${kid.points}` : ""}
                  </div>
                </div>
              </div>
              <div class="row-right">
                <span class="tile-stat" style="color:${kid.is_all_done_today ? "#16a34a" : kid.accent_color};">
                  ${kid.progress_pct}%
                </span>
                <ha-icon icon="${isSelected ? "mdi:chevron-up" : "mdi:chevron-down"}" style="--mdc-icon-size:16px;"></ha-icon>
              </div>
            </div>
          `;
        })}
      </div>
    `;
  }

  _renderRingsLayout(visibleKids) {
    const settings = this._wsData?.settings || {};
    const showPoints = settings.gamification_enabled !== false && settings.points_enabled !== false;
    const showStreaks = settings.gamification_enabled !== false && settings.streaks_enabled !== false;
    const r = 16;
    const c = 2 * Math.PI * r;
    return html`
      <div class="kid-rings-grid" style="grid-template-columns:repeat(${Math.max(1, visibleKids.length)}, minmax(0, 1fr));">
        ${visibleKids.map((kid) => {
          const isSelected = this._drawerMode === kid.kid_id;
          const pct = Math.max(0, Math.min(100, kid.progress_pct || 0));
          const dash = (pct / 100) * c;
          const stroke = kid.is_all_done_today ? "#22c55e" : kid.accent_color;
          const countText = kid.required_due_total > 0
            ? `${kid.required_due_completed}/${kid.required_due_total}`
            : `${kid.visible_completed}/${kid.visible_total}`;
          return html`
            <button
              type="button"
              class="ring-tile-btn ${isSelected ? "selected" : ""}"
              @click=${() => this._toggleDrawer(kid.kid_id)}
            >
              <div class="ring-wrap">
                ${svg`<svg class="ring-svg" viewBox="0 0 40 40">
                  <circle cx="20" cy="20" r="${r}" fill="none" stroke="rgba(148,163,184,0.18)" stroke-width="3.2"></circle>
                  <circle cx="20" cy="20" r="${r}" fill="none" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round"
                    stroke-opacity="${pct > 0 ? 1 : 0}" stroke-dasharray="${dash} ${c}"></circle>
                </svg>`}
                <span class="ring-val">
                  ${this._isAvatarUrl(kid.avatar)
                    ? html`<img class="ring-avatar-img" src="${kid.avatar}" alt="${kid.name}" />`
                    : (kid.avatar || `${pct}%`)}
                </span>
              </div>
              <span class="ring-name">${kid.name}</span>
              <span class="ring-sub">${countText}</span>
              ${showPoints || showStreaks
                ? html`
                    <div class="ring-metrics">
                      ${showPoints
                        ? html`<span class="ring-metric-chip stars ${(kid.points || 0) > 0 ? "active" : ""}" title="Stars earned">⭐ ${kid.points ?? 0}</span>`
                        : ""}
                      ${showStreaks
                        ? html`<span class="ring-metric-chip streak ${(kid.streak_current || 0) > 0 ? "active" : ""}" title="Daily streak">🔥 ${kid.streak_current ?? 0}d</span>`
                        : ""}
                    </div>
                  `
                : ""}
            </button>
          `;
        })}
      </div>
    `;
  }

  _renderInlineDrawer(visibleKids, inPopup = false) {
    if (!this._drawerMode) return "";
    if (!inPopup && this.config?.detail_mode === "popup") return "";

    const wrapClass = inPopup ? "chores-drawer chores-drawer-popup" : "chores-drawer";

    if (this._drawerMode === "approvals") {
      const pending = this._wsData?.pending_approvals || [];
      return html`
        <div class="${wrapClass}">
          ${inPopup
            ? pending.some((p) => p.kind === "chore")
              ? html`
                  <div class="drawer-header" style="justify-content:flex-end;">
                    <button type="button" class="drawer-manage-btn" @click=${() => this._approveAllPending()}>Approve All Chores</button>
                  </div>
                `
              : ""
            : html`
                <div class="drawer-header">
                  <span class="drawer-title">Pending Approvals (${pending.length})</span>
                  <div class="drawer-actions">
                    ${pending.some((p) => p.kind === "chore")
                      ? html`<button type="button" class="drawer-manage-btn" @click=${() => this._approveAllPending()}>Approve All Chores</button>`
                      : ""}
                    <button type="button" class="drawer-close-btn" @click=${() => (this._drawerMode = null)}>
                      <ha-icon icon="mdi:close" style="--mdc-icon-size:16px;"></ha-icon>
                    </button>
                  </div>
                </div>
              `}
          <div class="drawer-list thin-scroll">
            ${pending.length === 0
              ? html`<div class="drawer-empty">Nothing waiting for approval!</div>`
              : pending.map((p) =>
                  p.kind === "chore"
                    ? html`
                        <div class="drawer-row">
                          <div class="drawer-row-left">
                            <span class="drawer-emoji">${p.emoji}</span>
                            <div>
                              <div class="drawer-row-title">${p.title}</div>
                              <div class="drawer-row-sub">${this._renderInlineAvatar(p.kid_avatar, p.kid_name, 14)} ${p.kid_name} · +${p.points} ⭐</div>
                            </div>
                          </div>
                          <div class="drawer-actions">
                            <button type="button" class="quick-chip green" @click=${() => this._approveChore(p.chore_id, p.kid_id)}>Approve</button>
                            <button type="button" class="quick-chip amber" @click=${() => this._rejectChore(p.chore_id, p.kid_id)}>Try Again</button>
                          </div>
                        </div>
                      `
                    : html`
                        <div class="drawer-row">
                          <div class="drawer-row-left">
                            <span class="drawer-emoji">${p.emoji}</span>
                            <div>
                              <div class="drawer-row-title">${p.title}</div>
                              <div class="drawer-row-sub">${this._renderInlineAvatar(p.kid_avatar, p.kid_name, 14)} ${p.kid_name} · ${p.cost} ⭐</div>
                            </div>
                          </div>
                          <div class="drawer-actions">
                            <button type="button" class="quick-chip green" @click=${() => this._resolveRedemption(p.redemption_id, true)}>Fulfill</button>
                            <button type="button" class="quick-chip danger" @click=${() => this._resolveRedemption(p.redemption_id, false)}>Refund</button>
                          </div>
                        </div>
                      `
                )}
          </div>
        </div>
      `;
    }

    if (this._drawerMode === "bounties") {
      const bounties = this._wsData?.bonus_chores || [];
      return html`
        <div class="${wrapClass}">
          ${inPopup
            ? ""
            : html`
                <div class="drawer-header">
                  <span class="drawer-title">⭐ Bonus Chores Up for Grabs</span>
                  <button type="button" class="drawer-close-btn" @click=${() => (this._drawerMode = null)}>
                    <ha-icon icon="mdi:close" style="--mdc-icon-size:16px;"></ha-icon>
                  </button>
                </div>
              `}
          <div class="drawer-list thin-scroll">
            ${bounties.length === 0
              ? html`<div class="drawer-empty">No bonus chores available today.</div>`
              : bounties.map((b) => {
                  const undoLeft = this._getUndoRemainingSecs(b);
                  const isWaiting = b.claimed_status === "waiting_approval";
                  return html`
                    <div class="drawer-row">
                      <div class="drawer-row-left">
                        <span class="drawer-emoji">${b.emoji}</span>
                        <div>
                          <div class="drawer-row-title">${b.name}</div>
                          <div class="drawer-row-sub">
                            +${b.points} ⭐
                            ${b.claimed_by_kid_id
                              ? isWaiting
                                ? ` · Waiting approval (${b.claimed_by_name})`
                                : ` · Claimed by ${b.claimed_by_name}`
                              : " · Open"}
                          </div>
                        </div>
                      </div>
                      ${!b.claimed_by_kid_id
                        ? html`
                            <button
                              type="button"
                              class="quick-chip sky"
                              @click=${() => this._openBountyClaimPicker(b)}
                            >Claim +${b.points} ⭐</button>
                          `
                        : isWaiting
                          ? html`
                              <button
                                type="button"
                                class="quick-chip amber"
                                @click=${() => this._unclaimBounty(b)}
                                title="Tap to cancel claim"
                              >⏳ Undo</button>
                            `
                          : undoLeft > 0
                            ? html`
                                <button
                                  type="button"
                                  class="quick-chip green"
                                  @click=${() => this._unclaimBounty(b)}
                                  title="Tap within ${undoLeft}s to undo"
                                >✓ Undo (${undoLeft}s)</button>
                              `
                            : this._canApproveOnCard()
                              ? html`
                                  <button
                                    type="button"
                                    class="quick-chip"
                                    @click=${() => this._unclaimBounty(b)}
                                    title="Unclaim and reverse stars"
                                  >↺ Unclaim</button>
                                `
                              : html`<span class="meta-pill done">Claimed</span>`}
                    </div>
                  `;
                })}
          </div>
        </div>
      `;
    }

    if (this._drawerMode === "rewards") {
      const rewards = (this._wsData?.rewards || []).filter((r) => r.enabled !== false);
      const kids = (this._wsData?.kids || []).filter((k) => k.enabled);
      return html`
        <div class="${wrapClass}">
          ${inPopup
            ? ""
            : html`
                <div class="drawer-header">
                  <span class="drawer-title">🎁 Reward Shop</span>
                  <button type="button" class="drawer-close-btn" @click=${() => (this._drawerMode = null)}>
                    <ha-icon icon="mdi:close" style="--mdc-icon-size:16px;"></ha-icon>
                  </button>
                </div>
              `}
          <div class="drawer-list thin-scroll">
            ${rewards.length === 0
              ? html`<div class="drawer-empty">No rewards configured yet.</div>`
              : rewards.map((rw) => {
                  const anyCanAfford = kids.some((k) => (k.points ?? 0) >= rw.cost);
                  return html`
                    <div class="drawer-row">
                      <div class="drawer-row-left">
                        <span class="drawer-emoji">${rw.emoji}</span>
                        <div>
                          <div class="drawer-row-title">${rw.name}</div>
                          <div class="drawer-row-sub">${rw.cost} ⭐ · ${rw.reward_type === "smart_action" ? "Instant Smart Action" : "Parent Fulfilled"}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        class="quick-chip ${anyCanAfford ? "green" : ""}"
                        ?disabled=${!anyCanAfford || kids.length === 0}
                        title=${anyCanAfford ? "Choose who is redeeming this reward" : "No child has enough stars yet"}
                        @click=${() => this._openRewardRedeemPicker(rw)}
                      >Redeem</button>
                    </div>
                  `;
                })}
          </div>
        </div>
      `;
    }

    // Per-kid drawer (used for tiles / rows / rings layouts)
    const kid = visibleKids.find((k) => k.kid_id === this._drawerMode);
    if (!kid) return "";
    return html`
      <div class="${wrapClass}">
        ${inPopup
          ? ""
          : html`
              <div class="drawer-header">
                <div class="drawer-title-stack">
                  <span class="drawer-title">${this._renderInlineAvatar(kid.avatar, kid.name, 20)} ${kid.name}'s Chores</span>
                  <span class="drawer-sub">${this._formatKidProgressSub(kid, false)}</span>
                </div>
                <button type="button" class="drawer-close-btn" @click=${() => (this._drawerMode = null)}>
                  <ha-icon icon="mdi:close" style="--mdc-icon-size:16px;"></ha-icon>
                </button>
              </div>
            `}
        <div class="kid-chore-list">
          ${this._getSortedBoard(kid.board).map((item) => this._renderChoreTile(kid, item, this.config?.tile_size !== "compact"))}
        </div>
      </div>
    `;
  }

  _renderQuickSheetPopup(visibleKids) {
    if (!this._drawerMode || this.config?.detail_mode !== "popup") return "";
    const settings = this._wsData?.settings || {};
    const pending = this._wsData?.pending_approvals || [];
    const bounties = this._wsData?.bonus_chores || [];
    const activeKid = visibleKids.find((k) => k.kid_id === this._drawerMode);

    let sheetTitle = "";
    let sheetSub = "";
    if (this._drawerMode === "approvals") {
      sheetTitle = `Pending Approvals (${pending.length})`;
      sheetSub = "Review completed chores & rewards";
    } else if (this._drawerMode === "bounties") {
      sheetTitle = "⭐ Bonus Chores";
      sheetSub = `${bounties.length} bonus chore${bounties.length === 1 ? "" : "s"} available`;
    } else if (this._drawerMode === "rewards") {
      sheetTitle = "🎁 Reward Shop";
      sheetSub = "Redeem earned stars";
    } else if (activeKid) {
      sheetTitle = html`${this._renderInlineAvatar(activeKid.avatar, activeKid.name, 22)} ${activeKid.name}'s Chores`;
      sheetSub = this._formatKidProgressSub(activeKid, true);
    } else {
      return "";
    }

    const switcherItems = [
      ...visibleKids.map((k) => ({ id: k.kid_id, label: html`${this._renderInlineAvatar(k.avatar, k.name, 16)} ${k.name}` })),
      ...(bounties.length > 0 || this._drawerMode === "bounties"
        ? [{ id: "bounties", label: "⭐ Bounties" }]
        : []),
      ...((settings.gamification_enabled !== false && settings.rewards_enabled !== false) ||
      this._drawerMode === "rewards"
        ? [{ id: "rewards", label: "🎁 Rewards" }]
        : []),
      ...(this._canApproveOnCard() || this._drawerMode === "approvals"
        ? [{ id: "approvals", label: `⏳ Approvals${pending.length > 0 ? ` (${pending.length})` : ""}` }]
        : []),
    ];

    return html`
      <div class="popup-overlay quick-sheet-overlay" @click=${() => this._closeQuickSheet()}>
        <div class="popup-content quick-sheet-content" @click=${(ev) => ev.stopPropagation()}>
          <div class="drag-handle"></div>
          <div class="popup-header quick-sheet-header">
            <div class="popup-header-left">
              <button
                type="button"
                class="close-button"
                @click=${() => this._closeQuickSheet()}
                aria-label="Close"
                title="Close"
              >
                <ha-icon icon="mdi:close"></ha-icon>
              </button>
              <div>
                <h3>${sheetTitle}</h3>
                <div class="popup-header-sub">${sheetSub}</div>
              </div>
            </div>
            ${this._canViewAdminControls()
              ? html`
                  <button
                    type="button"
                    class="close-button quick-sheet-manage-btn"
                    @click=${() => {
                      this._drawerMode = null;
                      this._openModal("chores");
                    }}
                    aria-label="Manage"
                    title="Manage"
                  >
                    <ha-icon icon="mdi:cog-outline"></ha-icon>
                  </button>
                `
              : ""}
          </div>

          <div class="quick-sheet-switcher thin-scroll" role="tablist">
            ${switcherItems.map(
              (item) => html`
                <button
                  type="button"
                  role="tab"
                  aria-selected=${this._drawerMode === item.id ? "true" : "false"}
                  class="quick-sheet-tab ${this._drawerMode === item.id ? "active-tab" : ""}"
                  @click=${() => {
                    this._fireHaptic("light");
                    this._drawerMode = item.id;
                  }}
                >
                  <ha-ripple></ha-ripple>
                  <span>${item.label}</span>
                </button>
              `
            )}
          </div>

          <div class="modal-scroll-area thin-scroll">
            ${this._renderInlineDrawer(visibleKids, true)}
          </div>
        </div>
      </div>
    `;
  }

  _renderFooterStrip(metrics) {
    if (this.config?.show_footer_strip === false) return "";
    const settings = this._wsData?.settings || {};
    const cycle = this._wsData?.cycle || {};
    return html`
      <div class="engine-footer-strip">
        <div class="footer-chips">
          ${metrics.openBounties > 0
            ? html`
                <button type="button" class="footer-chip sky" @click=${() => this._toggleDrawer("bounties")}>
                  ⭐ ${metrics.openBounties} Bonus
                </button>
              `
            : ""}
          ${settings.gamification_enabled !== false && settings.rewards_enabled !== false
            ? html`
                <button type="button" class="footer-chip" @click=${() => this._toggleDrawer("rewards")}>
                  🎁 Rewards
                </button>
              `
            : ""}
          ${metrics.pendingCount > 0 && this._canApproveOnCard()
            ? html`
                <button type="button" class="footer-chip amber" @click=${() => this._toggleDrawer("approvals")}>
                  ⏳ ${metrics.pendingCount} Waiting
                </button>
              `
            : ""}
          ${cycle.manual_no_school_active
            ? html`<span class="footer-chip sky">No-School Active</span>`
            : ""}
        </div>

        ${this._canViewAdminControls()
          ? html`
              <button
                type="button"
                class="footer-command-link"
                @click=${() => this._openModal("chores")}
                title="Open Chores Command Center"
                aria-label="Open Chores Command Center"
              >
                Manage ›
              </button>
            `
          : ""}
      </div>
    `;
  }

  // =========================================================================
  // 4-TAB COMMAND CENTER MODAL (STREAMLINED LIST-FIRST + DROPDOWNS)
  // =========================================================================

  _renderEmojiPopoverButton(targetKey, currentValue, presets, onSelect, allowCustomUrl = false) {
    const isOpen = this._emojiPickerTarget === targetKey;
    const isUrl = this._isAvatarUrl(currentValue);
    const displayEmoji = isUrl
      ? html`<img class="inline-avatar-img" src="${currentValue}" alt="" style="width:24px;height:24px;" />`
      : currentValue || presets[0];

    return html`
      <div class="emoji-picker-wrap" @click=${(ev) => ev.stopPropagation()}>
        <button
          type="button"
          class="emoji-trigger-btn ${isOpen ? "open" : ""}"
          @click=${(ev) => {
            ev.stopPropagation();
            this._emojiPickerTarget = isOpen ? null : targetKey;
          }}
          title="Choose icon"
        >
          <span class="emoji-trigger-val">${displayEmoji}</span>
          <span class="emoji-trigger-caret">▾</span>
        </button>

        ${isOpen
          ? html`
              <div class="emoji-popover" @click=${(ev) => ev.stopPropagation()}>
                <div class="emoji-popover-grid">
                  ${presets.map(
                    (em) => html`
                      <button
                        type="button"
                        class="emoji-chip ${currentValue === em ? "active" : ""}"
                        @click=${() => {
                          onSelect(em);
                          this._emojiPickerTarget = null;
                        }}
                      >${em}</button>
                    `
                  )}
                </div>
                <div class="emoji-popover-custom">
                  <input
                    class="field-input"
                    type="text"
                    placeholder=${allowCustomUrl ? "Emoji or /local/img.png" : "Custom emoji"}
                    .value=${currentValue || ""}
                    @input=${(ev) => onSelect(ev.target.value)}
                  />
                </div>
              </div>
            `
          : ""}
      </div>
    `;
  }

  _renderModal() {
    if (!this._modalOpen && this.config?.display_mode !== "full") return "";
    if (this.config?.display_mode === "full") return "";

    return html`
      <div class="popup-overlay" @click=${() => this._closeModal()}>
        <div
          class="popup-content"
          @click=${(ev) => {
            ev.stopPropagation();
            if (this._emojiPickerTarget) this._emojiPickerTarget = null;
          }}
          @touchstart=${(ev) => this._handlePopupTouchStart(ev)}
          @touchmove=${(ev) => this._handlePopupTouchMove(ev)}
          @touchend=${() => this._handlePopupTouchEnd()}
          @touchcancel=${() => this._handlePopupTouchEnd()}
        >
          <div class="drag-handle"></div>
          <div class="popup-header">
            <div class="popup-header-left">
              <button type="button" class="close-button" @click=${() => this._closeModal()} aria-label="Close" title="Close">
                <ha-icon icon="mdi:close"></ha-icon>
              </button>
              <ha-icon icon="mdi:clipboard-check-multiple-outline" style="color:var(--m3-good);--mdc-icon-size:24px;"></ha-icon>
              <div>
                <h3>Chores Command Center</h3>
                <div class="popup-header-sub">Cycle ${this._wsData?.cycle?.cycle_date || ""} · Reset ${this._wsData?.cycle?.daily_reset_time || "05:00"}</div>
              </div>
            </div>
          </div>

          <div class="popup-tabs">
            ${MODAL_TABS.map(
              (t) => html`
                <button
                  type="button"
                  class="popup-tab ${this._modalTab === t.id ? "active-tab" : ""}"
                  @click=${() => {
                    this._fireHaptic("light");
                    this._emojiPickerTarget = null;
                    this._modalTab = t.id;
                  }}
                >
                  <ha-ripple></ha-ripple>
                  <ha-icon icon="${t.icon}"></ha-icon>
                  <span>${t.label}</span>
                </button>
              `
            )}
          </div>

          <div class="modal-scroll-area thin-scroll">
            ${this._renderTabContent()}
          </div>
        </div>
      </div>
    `;
  }

  _renderQuickGuide(guideKey, title, summary, bullets, isEmpty = false) {
    const isOpen = this._guideOpen?.[guideKey] !== undefined ? this._guideOpen[guideKey] : isEmpty;
    return html`
      <div class="guide-banner">
        <button
          type="button"
          class="guide-header"
          @click=${() => {
            this._guideOpen = { ...(this._guideOpen || {}), [guideKey]: !isOpen };
          }}
        >
          <div class="guide-title-wrap">
            <span>💡 <strong>${title}:</strong> ${summary}</span>
          </div>
          <span class="guide-toggle">${isOpen ? "Hide ▴" : "Guide ▾"}</span>
        </button>
        ${isOpen
          ? html`
              <ul class="guide-bullets">
                ${bullets.map((b) => html`<li>${b}</li>`)}
              </ul>
            `
          : ""}
      </div>
    `;
  }

  _renderTabContent() {
    if (this._modalTab === "chores") return this._renderChoresTab();
    if (this._modalTab === "kids") return this._renderKidsTab();
    if (this._modalTab === "unlocks") return this._renderUnlocksRewardsTab();
    return this._renderSetupActivityTab();
  }

  _renderChoresTab() {
    const kids = this._wsData?.kids || [];
    const chores = this._wsData?.chores || [];
    const d = this._choreDraft;
    const filtered = chores.filter(
      (c) => this._choreFilterKid === "all" || (c.assigned_kids || []).includes(this._choreFilterKid)
    );
    const defaultDueDay = (this._wsData?.cycle?.weekly_due_day || "sat").toUpperCase();

    return html`
      <div class="modal-tab-body">
        ${this._renderQuickGuide(
          "chores",
          "Step 2 · Chores",
          "Assign daily, school-day, weekend, or rotating weekly tasks.",
          [
            html`<strong>Required Chores</strong> unlock devices and earn daily 🔥 streaks + the all-done ⭐ bonus.`,
            html`<strong>Flexible Weekly Chores</strong> show all week so kids can work ahead, and only block unlocks on/after the <em>Required-By Day</em> (${defaultDueDay}).`,
            html`<strong>Bonus / Up for Grabs</strong> chores never block screen unlocks—anyone eligible can claim them for extra ⭐.`,
          ],
          chores.length === 0
        )}

        ${this._choreFormOpen
          ? html`
              <div class="passable-section-card editor-card">
                <div class="passable-section-header">
                  <span class="passable-section-title">${d.chore_id ? "Edit Chore" : "New Chore"}</span>
                  <button
                    type="button"
                    class="inline-link-btn muted"
                    @click=${() => {
                      this._choreFormOpen = false;
                      this._choreMoreOpen = false;
                      this._emojiPickerTarget = null;
                      this._choreDraft = this._emptyChoreDraft();
                    }}
                  >Cancel</button>
                </div>

                ${!d.chore_id
                  ? html`
                      <div class="field-group">
                        <select
                          class="field-input"
                          @change=${(ev) => {
                            const idx = ev.target.value;
                            if (idx === "") return;
                            const tpl = CHORE_STARTER_TEMPLATES[Number(idx)];
                            if (tpl) {
                              this._choreDraft = {
                                ...this._emptyChoreDraft(),
                                ...tpl,
                                assigned_kids: kids.filter((k) => k.enabled).map((k) => k.kid_id),
                              };
                            }
                            ev.target.value = "";
                          }}
                        >
                          <option value="">Quick-fill from a starter template…</option>
                          ${CHORE_STARTER_TEMPLATES.map(
                            (tpl, idx) => html`
                              <option value="${idx}">${tpl.emoji} ${tpl.name} (${tpl.schedule_type.replace("_", " ")} · ${tpl.points} ⭐)</option>
                            `
                          )}
                        </select>
                      </div>
                    `
                  : ""}

                <div class="icon-name-row">
                  <div class="field-group">
                    <label class="field-label">Icon</label>
                    ${this._renderEmojiPopoverButton(
                      "chore",
                      d.emoji,
                      CHORE_EMOJI_PRESETS,
                      (val) => (this._choreDraft = { ...d, emoji: val })
                    )}
                  </div>
                  <div class="field-group">
                    <label class="field-label">Chore Name</label>
                    <input
                      class="field-input"
                      type="text"
                      placeholder="e.g. Brush Teeth"
                      .value=${d.name}
                      @input=${(ev) => (this._choreDraft = { ...d, name: ev.target.value })}
                    />
                  </div>
                </div>

                <div class="two-col-grid">
                  <div class="field-group">
                    <label class="field-label">Schedule</label>
                    <select
                      class="field-input"
                      .value=${d.schedule_type}
                      @change=${(ev) => (this._choreDraft = { ...d, schedule_type: ev.target.value })}
                    >
                      <option value="daily" ?selected=${d.schedule_type === "daily"}>Daily</option>
                      <option value="school_days" ?selected=${d.schedule_type === "school_days"}>School Days (Mon–Fri)</option>
                      <option value="weekends" ?selected=${d.schedule_type === "weekends"}>Weekends (+ No-School)</option>
                      <option value="weekly" ?selected=${d.schedule_type === "weekly"}>Weekly</option>
                      <option value="custom_days" ?selected=${d.schedule_type === "custom_days"}>Custom Days</option>
                    </select>
                  </div>
                  <div class="field-group">
                    <label class="field-label">Assignment</label>
                    <select
                      class="field-input"
                      .value=${d.assignment_mode}
                      @change=${(ev) => (this._choreDraft = { ...d, assignment_mode: ev.target.value })}
                    >
                      <option value="each" ?selected=${d.assignment_mode === "each"}>Each Selected Kid</option>
                      <option value="rotate_weekly" ?selected=${d.assignment_mode === "rotate_weekly"}>Take Turns Weekly</option>
                      <option value="up_for_grabs" ?selected=${d.assignment_mode === "up_for_grabs"}>Up for Grabs (Bonus)</option>
                    </select>
                  </div>
                </div>

                ${d.schedule_type === "custom_days"
                  ? html`
                      <div class="day-chips">
                        ${DAYS_LIST.map((day, idx) => {
                          const sel = (d.custom_days || []).includes(day);
                          return html`
                            <button
                              type="button"
                              class="day-chip ${sel ? "selected" : ""}"
                              @click=${() => {
                                const set = new Set(d.custom_days || []);
                                if (set.has(day)) set.delete(day);
                                else set.add(day);
                                this._choreDraft = { ...d, custom_days: DAYS_LIST.filter((x) => set.has(x)) };
                              }}
                            >${DAYS_SHORT[idx]}</button>
                          `;
                        })}
                      </div>
                    `
                  : ""}

                ${d.schedule_type === "weekly"
                  ? html`
                      <div class="two-col-grid">
                        <div class="field-group">
                          <label class="field-label">Required By Day</label>
                          <select
                            class="field-input"
                            .value=${d.weekly_due_day || ""}
                            @change=${(ev) => (this._choreDraft = { ...d, weekly_due_day: ev.target.value })}
                          >
                            <option value="" ?selected=${!(d.weekly_due_day || "")}>Default (${defaultDueDay})</option>
                            ${DAYS_LIST.map((day) => html`<option value="${day}" ?selected=${d.weekly_due_day === day}>${day.toUpperCase()}</option>`)}
                          </select>
                        </div>
                        <div class="switch-control-row" style="align-self:end;padding-bottom:6px;">
                          <span class="switch-title">Show All Week</span>
                          <button
                            type="button"
                            class="m3-switch small ${d.weekly_flexible ? "on" : ""}"
                            @click=${() => (this._choreDraft = { ...d, weekly_flexible: !d.weekly_flexible })}
                          ><span class="m3-knob"></span></button>
                        </div>
                      </div>
                    `
                  : ""}

                <div class="two-col-grid">
                  <div class="field-group">
                    <label class="field-label">Type</label>
                    <select
                      class="field-input"
                      .value=${d.tier}
                      @change=${(ev) => (this._choreDraft = { ...d, tier: ev.target.value })}
                    >
                      <option value="required" ?selected=${d.tier === "required"}>Required (Gates Unlocks)</option>
                      <option value="bonus" ?selected=${d.tier === "bonus"}>Bonus (Extra Stars)</option>
                    </select>
                  </div>
                  <div class="field-group">
                    <label class="field-label">Star Points (⭐)</label>
                    <input
                      class="field-input"
                      type="number"
                      min="0"
                      max="500"
                      .value=${String(d.points)}
                      @input=${(ev) => (this._choreDraft = { ...d, points: Number(ev.target.value) })}
                    />
                  </div>
                </div>

                <div class="field-group">
                  <label class="field-label">${d.assignment_mode === "up_for_grabs" ? "Eligible Kids (leave empty for anyone)" : "Assigned Kids"}</label>
                  <div class="kid-selector-pills">
                    ${kids.map((k) => {
                      const sel = (d.assigned_kids || []).includes(k.kid_id);
                      return html`
                        <button
                          type="button"
                          class="kid-pick-pill ${sel ? "active" : ""}"
                          style="--kid-accent:${k.accent_color};"
                          @click=${() => {
                            const set = new Set(d.assigned_kids || []);
                            if (set.has(k.kid_id)) set.delete(k.kid_id);
                            else set.add(k.kid_id);
                            this._choreDraft = { ...d, assigned_kids: Array.from(set) };
                          }}
                        >${this._renderInlineAvatar(k.avatar, k.name, 16)} ${k.name}</button>
                      `;
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  class="inline-link-btn"
                  style="align-self:flex-start;"
                  @click=${() => (this._choreMoreOpen = !this._choreMoreOpen)}
                >
                  ${this._choreMoreOpen ? "Hide advanced options ▴" : "More options (Approval override, Custom image) ▾"}
                </button>

                ${this._choreMoreOpen
                  ? html`
                      <div class="two-col-grid">
                        <div class="field-group">
                          <label class="field-label">Trust / Approval Override</label>
                          <select
                            class="field-input"
                            .value=${d.trust_mode}
                            @change=${(ev) => (this._choreDraft = { ...d, trust_mode: ev.target.value })}
                          >
                            <option value="inherit" ?selected=${d.trust_mode === "inherit"}>Inherit Kid / Global Default</option>
                            <option value="honor_system" ?selected=${d.trust_mode === "honor_system"}>Always Honor System</option>
                            <option value="parent_approval" ?selected=${d.trust_mode === "parent_approval"}>Always Parent Approval</option>
                          </select>
                        </div>
                        <div class="field-group">
                          <label class="field-label">Custom Image URL (Optional)</label>
                          <input
                            class="field-input"
                            type="text"
                            placeholder="/local/chores/bed.png"
                            .value=${d.image || ""}
                            @input=${(ev) => (this._choreDraft = { ...d, image: ev.target.value })}
                          />
                        </div>
                      </div>
                    `
                  : ""}

                <button type="button" class="primary-cta-btn" @click=${() => this._saveChore()}>
                  ${d.chore_id ? "Update Chore" : "Save Chore"}
                </button>
              </div>
            `
          : ""}

        <div class="passable-section-card">
          <div class="passable-section-header wrap">
            <div class="header-left-group">
              <span class="passable-section-title">Chores (${filtered.length})</span>
              <select
                class="compact-select"
                .value=${this._choreFilterKid}
                @change=${(ev) => (this._choreFilterKid = ev.target.value)}
                aria-label="Filter chores by child"
              >
                <option value="all" ?selected=${this._choreFilterKid === "all"}>All Kids</option>
                ${kids.map((k) => html`<option value="${k.kid_id}" ?selected=${this._choreFilterKid === k.kid_id}>${this._avatarTextPrefix(k.avatar)}${k.name}</option>`)}
              </select>
            </div>
            <div class="drawer-actions">
              <select
                class="compact-select"
                @change=${(ev) => {
                  const scope = ev.target.value;
                  if (scope) this._resetChores(scope);
                  ev.target.value = "";
                }}
                aria-label="Reset chores"
              >
                <option value="">Reset…</option>
                <option value="daily">Reset Daily</option>
                <option value="weekly">Reset Weekly</option>
                <option value="all">Reset All</option>
              </select>
              ${!this._choreFormOpen
                ? html`
                    <button
                      type="button"
                      class="mini-primary-btn"
                      @click=${() => {
                        this._choreDraft = {
                          ...this._emptyChoreDraft(),
                          assigned_kids: kids.filter((k) => k.enabled).map((k) => k.kid_id),
                        };
                        this._choreMoreOpen = false;
                        this._choreFormOpen = true;
                      }}
                    >+ Add</button>
                  `
                : ""}
            </div>
          </div>

          ${filtered.length === 0
            ? html`<div class="muted-hint">No chores configured yet. Tap "+ Add" to create your first chore.</div>`
            : filtered.map(
                (c) => html`
                  <div class="drawer-row">
                    <div class="drawer-row-left">
                      <span class="drawer-emoji">${c.emoji}</span>
                      <div>
                        <div class="drawer-row-title">${c.name}</div>
                        <div class="drawer-row-sub">${c.schedule_type} · ${c.assignment_mode} · ${c.points} ⭐</div>
                      </div>
                    </div>
                    <div class="drawer-actions">
                      ${c.assignment_mode === "rotate_weekly"
                        ? html`<button type="button" class="icon-mini-btn" @click=${() => this._rotateChore(c.chore_id)} title="Rotate turn"><ha-icon icon="mdi:rotate-right" style="--mdc-icon-size:15px;"></ha-icon></button>`
                        : ""}
                      <button
                        type="button"
                        class="icon-mini-btn"
                        @click=${() => {
                          this._choreDraft = { ...c, weekly_due_day: c.weekly_due_day || "" };
                          this._choreMoreOpen = Boolean(c.image || (c.trust_mode && c.trust_mode !== "inherit"));
                          this._choreFormOpen = true;
                        }}
                        title="Edit"
                      ><ha-icon icon="mdi:pencil-outline" style="--mdc-icon-size:15px;"></ha-icon></button>
                      <button
                        type="button"
                        class="icon-mini-btn danger"
                        @click=${() => this._deleteChore(c.chore_id, c.name)}
                        title="Delete"
                      ><ha-icon icon="mdi:trash-can-outline" style="--mdc-icon-size:15px;"></ha-icon></button>
                    </div>
                  </div>
                `
              )}
        </div>
      </div>
    `;
  }

  _renderKidsTab() {
    const kids = this._wsData?.kids || [];
    const k = this._kidDraft;
    return html`
      <div class="modal-tab-body">
        ${this._renderQuickGuide(
          "kids",
          "Step 1 · Kids & Trust",
          "Create child profiles and choose instant completion or parent approval.",
          [
            html`<strong>Honor System:</strong> Tapping a chore finishes it right away (with a 15s tap-again undo window) and awards ⭐.`,
            html`<strong>Parent Approval:</strong> Tapping marks it ⏳ Waiting and alerts parent phones with <em>Approve / Try Again</em> before awarding ⭐ or unlocking screens.`,
            html`<strong>Board Visibility:</strong> Kids with 0 chores scheduled today stay hidden on the card until assigned (or toggle <em>Hide Kids With 0 Chores</em> in Card Settings).`,
          ],
          kids.length === 0
        )}

        ${this._kidFormOpen
          ? html`
              <div class="passable-section-card editor-card">
                <div class="passable-section-header">
                  <span class="passable-section-title">${k.kid_id ? "Edit Child Profile" : "Add Child"}</span>
                  <button
                    type="button"
                    class="inline-link-btn muted"
                    @click=${() => {
                      this._kidFormOpen = false;
                      this._kidCustomAvatar = false;
                      this._avatarDragOver = false;
                      this._avatarUploading = false;
                      this._emojiPickerTarget = null;
                      this._kidDraft = this._emptyKidDraft();
                    }}
                  >Cancel</button>
                </div>

                <div class="icon-name-row">
                  <div class="field-group">
                    <label class="field-label">Avatar</label>
                    ${this._renderEmojiPopoverButton(
                      "kid",
                      k.avatar,
                      KID_AVATAR_PRESETS,
                      (val) => (this._kidDraft = { ...k, avatar: val }),
                      true
                    )}
                  </div>
                  <div class="field-group">
                    <label class="field-label">Child Name</label>
                    <input
                      class="field-input"
                      type="text"
                      placeholder="e.g. Madeleine"
                      .value=${k.name}
                      @input=${(ev) => (this._kidDraft = { ...k, name: ev.target.value })}
                    />
                  </div>
                </div>

                <div class="field-group">
                  <label class="field-label">Photo Avatar</label>
                  <div
                    class="avatar-dropzone ${this._avatarDragOver ? "drag-over" : ""} ${this._avatarUploading ? "uploading" : ""}"
                    @dragenter=${(ev) => this._onAvatarDragOver(ev)}
                    @dragover=${(ev) => this._onAvatarDragOver(ev)}
                    @dragleave=${(ev) => this._onAvatarDragLeave(ev)}
                    @drop=${(ev) => this._onAvatarDrop(ev)}
                    @click=${(ev) => this._triggerAvatarFileInput(ev)}
                  >
                    <input
                      type="file"
                      class="avatar-file-input"
                      accept="image/*"
                      style="display:none;"
                      @change=${(ev) => this._onAvatarFileInput(ev)}
                    />
                    <div
                      class="avatar-dropzone-preview"
                      style="border-color:${k.accent_color || "#039BE5"};background:${hexToRgba(k.accent_color || "#039BE5", 0.14)};"
                    >
                      ${this._isAvatarUrl(k.avatar)
                        ? html`<img src="${k.avatar}" alt="${k.name || "Avatar"}" />`
                        : html`<span>${k.avatar || "🧒"}</span>`}
                    </div>
                    <div class="avatar-dropzone-text">
                      <div class="avatar-dropzone-title">
                        ${this._avatarUploading
                          ? "Uploading photo…"
                          : this._avatarDragOver
                            ? "Drop photo to set avatar"
                            : "Drop a photo here or click to browse"}
                      </div>
                      <div class="avatar-dropzone-sub">PNG, JPG, WebP, or GIF — auto-cropped to a square</div>
                    </div>
                    ${this._isAvatarUrl(k.avatar) && !this._avatarUploading
                      ? html`
                          <button
                            type="button"
                            class="avatar-remove-btn"
                            @click=${(ev) => {
                              ev.stopPropagation();
                              this._kidDraft = { ...k, avatar: "🧒" };
                              this._kidCustomAvatar = false;
                            }}
                          >Remove</button>
                        `
                      : ""}
                  </div>
                </div>

                ${this._kidCustomAvatar
                  ? html`
                      <div class="field-group">
                        <label class="field-label">Avatar Image URL (/local/...)</label>
                        <input
                          class="field-input"
                          type="text"
                          placeholder="/local/avatars/madeleine.jpg"
                          .value=${k.avatar}
                          @input=${(ev) => (this._kidDraft = { ...k, avatar: ev.target.value })}
                        />
                      </div>
                    `
                  : html`
                      <button
                        type="button"
                        class="inline-link-btn"
                        style="align-self:flex-start;"
                        @click=${() => (this._kidCustomAvatar = true)}
                      >Use custom /local/ image URL</button>
                    `}

                <div class="field-group">
                  <label class="field-label">Accent Color</label>
                  <div class="color-swatches-row">
                    ${KID_COLOR_PRESETS.map(
                      (col) => html`
                        <button
                          type="button"
                          class="color-swatch ${k.accent_color === col ? "active" : ""}"
                          style="background:${col};"
                          @click=${() => (this._kidDraft = { ...k, accent_color: col })}
                        ></button>
                      `
                    )}
                  </div>
                </div>

                <div class="two-col-grid">
                  <div class="field-group">
                    <label class="field-label">Trust Mode</label>
                    <select
                      class="field-input"
                      .value=${k.trust_mode}
                      @change=${(ev) => (this._kidDraft = { ...k, trust_mode: ev.target.value })}
                    >
                      <option value="inherit" ?selected=${k.trust_mode === "inherit"}>Inherit Global Setting</option>
                      <option value="honor_system" ?selected=${k.trust_mode === "honor_system"}>Honor System (Instant)</option>
                      <option value="parent_approval" ?selected=${k.trust_mode === "parent_approval"}>Require Parent Approval</option>
                    </select>
                  </div>
                  <div class="switch-control-row" style="align-self:end;padding-bottom:6px;">
                    <span class="switch-title">Profile Active</span>
                    <button
                      type="button"
                      class="m3-switch small ${k.enabled !== false ? "on" : ""}"
                      @click=${() => (this._kidDraft = { ...k, enabled: !(k.enabled !== false) })}
                    ><span class="m3-knob"></span></button>
                  </div>
                </div>

                <button type="button" class="primary-cta-btn" @click=${() => this._saveKid()}>
                  ${k.kid_id ? "Update Child" : "Save Child"}
                </button>
              </div>
            `
          : ""}

        <div class="passable-section-card">
          <div class="passable-section-header">
            <span class="passable-section-title">Children (${kids.length})</span>
            ${!this._kidFormOpen
              ? html`
                  <button
                    type="button"
                    class="mini-primary-btn"
                    @click=${() => {
                      this._kidDraft = this._emptyKidDraft();
                      this._kidCustomAvatar = false;
                      this._avatarDragOver = false;
                      this._avatarUploading = false;
                      this._kidFormOpen = true;
                    }}
                  >+ Add Child</button>
                `
              : ""}
          </div>
          ${kids.length === 0
            ? html`<div class="muted-hint">Tap "+ Add Child" to create your kids' profiles.</div>`
            : kids.map(
                (kid) => html`
                  <div class="drawer-row">
                    <div class="drawer-row-left">
                      ${this._renderAvatar(kid, 32)}
                      <div>
                        <div class="drawer-row-title">${kid.name} ${!kid.enabled ? "(Paused)" : ""}</div>
                        <div class="drawer-row-sub">⭐ ${kid.points} · 🔥 ${kid.streak_current}d · ${kid.effective_trust_mode === "parent_approval" ? "Approval Req" : "Honor System"}</div>
                      </div>
                    </div>
                    <div class="drawer-actions">
                      <button type="button" class="tiny-preset-btn" @click=${() => this._adjustPoints(kid.kid_id, 5)}>+5⭐</button>
                      <button type="button" class="tiny-preset-btn" @click=${() => this._adjustPoints(kid.kid_id, -5)}>-5⭐</button>
                      <button
                        type="button"
                        class="icon-mini-btn"
                        @click=${() => {
                          this._kidDraft = { ...kid };
                          const av = String(kid.avatar || "");
                          this._kidCustomAvatar = Boolean(
                            av && !av.startsWith("/passable_chores_avatars/") && (av.startsWith("/") || av.startsWith("http"))
                          );
                          this._avatarDragOver = false;
                          this._avatarUploading = false;
                          this._kidFormOpen = true;
                        }}
                      ><ha-icon icon="mdi:pencil-outline" style="--mdc-icon-size:15px;"></ha-icon></button>
                      <button
                        type="button"
                        class="icon-mini-btn danger"
                        @click=${() => this._deleteKid(kid.kid_id, kid.name)}
                      ><ha-icon icon="mdi:trash-can-outline" style="--mdc-icon-size:15px;"></ha-icon></button>
                    </div>
                  </div>
                `
              )}
        </div>
      </div>
    `;
  }

  _renderUnlocksRewardsTab() {
    const kids = this._wsData?.kids || [];
    const rules = this._wsData?.unlock_rules || [];
    const rewards = this._wsData?.rewards || [];
    const cands = this._wsData?.candidates || {};
    const stDevices = cands.screen_time_devices || [];
    const r = this._ruleDraft;
    const rw = this._rewardDraft;

    const scopeHelp =
      r.scope === "personal"
        ? "Unlocks when this specific child finishes 100% of their required chores due today."
        : "Unlocks a shared device (like a living room TV) when either the first active child finishes or all kids with chores today finish.";

    const targetModeHelp = {
      passable_screen_time:
        "Recommended: Calls Passable Screen Time Engine (set_lockout) to pause Wi-Fi or lock TVs, and waits until morning if downtime/bedtime is active.",
      lockout_switch:
        "Directly flips a standalone switch entity where ON = blocked/paused and OFF = allowed (for switches not in Screen Time Engine).",
      power_switch:
        "Directly turns a smart plug or media_player OFF while locked and ON when chores finish.",
      nintendo_switch:
        "Sets a Nintendo Switch parental-control daily limit entity to 0 min while locked, then restores your chosen minutes when unlocked.",
    }[r.target_mode] || "";

    const getFriendlyTargetName = (rule) => {
      const mode = rule.target_mode || "passable_screen_time";
      if (mode === "passable_screen_time") {
        if (!rule.screen_time_device_id) return null;
        if (rule.screen_time_device_id === "all") return "All Screen Time Devices";
        return stDevices.find((d) => d.device_id === rule.screen_time_device_id)?.name || rule.screen_time_device_id;
      }
      if (!rule.target_entity) return null;
      const pool = mode === "nintendo_switch" ? cands.nintendo_numbers || [] : cands.switches || [];
      return pool.find((e) => e.entity_id === rule.target_entity)?.name || rule.target_entity;
    };

    const getFriendlyScopeLabel = (rule) => {
      if (rule.scope === "personal") {
        if (!rule.kid_id) return "Personal (No child selected)";
        const kname = kids.find((kid) => kid.kid_id === rule.kid_id)?.name || rule.kid_id;
        return `Personal (${kname})`;
      }
      return rule.shared_mode === "all_active_kids" ? "Shared (All active kids)" : "Shared (Any active kid)";
    };

    return html`
      <div class="modal-tab-body">
        <div class="segmented-tabs two-up">
          <button
            type="button"
            class="seg-tab ${this._unlocksSubTab === "unlocks" ? "active sky" : ""}"
            @click=${() => (this._unlocksSubTab = "unlocks")}
          ><ha-ripple></ha-ripple>Screen Unlocks (${rules.length})</button>
          <button
            type="button"
            class="seg-tab ${this._unlocksSubTab === "rewards" ? "active sky" : ""}"
            @click=${() => (this._unlocksSubTab = "rewards")}
          ><ha-ripple></ha-ripple>Rewards Shop (${rewards.length})</button>
        </div>

        ${this._unlocksSubTab === "unlocks"
          ? html`
              ${this._renderQuickGuide(
                "unlocks",
                "Step 3 · Screen Unlocks",
                "Automatically lock tablets, TVs, or switches until required chores are 100% done.",
                [
                  html`<strong>Auto-Lock & Unlock:</strong> Locks at morning reset (and right when saved if chores are incomplete today), then unlocks as soon as required chores reach 100%.`,
                  html`<strong>0-Chore Safeguard & Latch:</strong> Kids with 0 chores today are ignored. Unlocks happen once per day so manual evening locks won't be overwritten.`,
                  html`<strong>Passable Screen Time Engine:</strong> Best choice for tablets/TVs already managed there—it handles anti-bypass and respects bedtime downtime automatically.`,
                ],
                rules.length === 0
              )}

              ${this._ruleFormOpen
                ? html`
                    <div class="passable-section-card editor-card">
                      <div class="passable-section-header">
                        <span class="passable-section-title">${r.rule_id ? "Edit Unlock Rule" : "New Device Unlock Rule"}</span>
                        <button
                          type="button"
                          class="inline-link-btn muted"
                          @click=${() => {
                            this._ruleFormOpen = false;
                            this._ruleDraft = this._emptyRuleDraft();
                          }}
                        >Cancel</button>
                      </div>

                      <div class="two-col-grid">
                        <div class="field-group">
                          <label class="field-label">Rule Name</label>
                          <input
                            class="field-input"
                            type="text"
                            placeholder="e.g. Madeleine's Tablet"
                            .value=${r.name}
                            @input=${(ev) => (this._ruleDraft = { ...r, name: ev.target.value })}
                          />
                        </div>
                        <div class="field-group">
                          <label class="field-label">Unlock Scope</label>
                          <select
                            class="field-input"
                            .value=${r.scope}
                            @change=${(ev) => (this._ruleDraft = { ...r, scope: ev.target.value })}
                          >
                            <option value="shared" ?selected=${r.scope === "shared"}>Shared Family Device</option>
                            <option value="personal" ?selected=${r.scope === "personal"}>Personal Child Device</option>
                          </select>
                        </div>
                      </div>

                      <div class="field-help">${scopeHelp}</div>

                      ${r.scope === "personal"
                        ? html`
                            <div class="field-group">
                              <label class="field-label">Child</label>
                              <select
                                class="field-input"
                                .value=${r.kid_id || ""}
                                @change=${(ev) => (this._ruleDraft = { ...r, kid_id: ev.target.value })}
                              >
                                <option value="" ?selected=${!r.kid_id}>Select Child...</option>
                                ${kids.map((kid) => html`<option value="${kid.kid_id}" ?selected=${r.kid_id === kid.kid_id}>${this._avatarTextPrefix(kid.avatar)}${kid.name}</option>`)}
                              </select>
                            </div>
                          `
                        : html`
                            <div class="field-group">
                              <label class="field-label">Shared Unlock Condition (0-Chore Kids Ignored)</label>
                              <select
                                class="field-input"
                                .value=${r.shared_mode}
                                @change=${(ev) => (this._ruleDraft = { ...r, shared_mode: ev.target.value })}
                              >
                                <option value="any_active_kid" ?selected=${r.shared_mode === "any_active_kid"}>Any Active Kid Finishes</option>
                                <option value="all_active_kids" ?selected=${r.shared_mode === "all_active_kids"}>All Active Kids Finish</option>
                              </select>
                            </div>
                          `}

                      <div class="two-col-grid">
                        <div class="field-group">
                          <label class="field-label">Target Integration / Mode</label>
                          <select
                            class="field-input"
                            .value=${r.target_mode}
                            @change=${(ev) => (this._ruleDraft = { ...r, target_mode: ev.target.value })}
                          >
                            <option value="passable_screen_time" ?selected=${r.target_mode === "passable_screen_time"}>Passable Screen Time Engine</option>
                            <option value="lockout_switch" ?selected=${r.target_mode === "lockout_switch"}>Lockout Switch (ON = Locked)</option>
                            <option value="power_switch" ?selected=${r.target_mode === "power_switch"}>Power Switch / TV (OFF = Locked)</option>
                            <option value="nintendo_switch" ?selected=${r.target_mode === "nintendo_switch"}>Nintendo Switch Max Time</option>
                          </select>
                        </div>

                        ${r.target_mode === "passable_screen_time"
                          ? html`
                              <div class="field-group">
                                <label class="field-label">Screen Time Device</label>
                                <select
                                  class="field-input"
                                  .value=${r.screen_time_device_id || ""}
                                  @change=${(ev) => (this._ruleDraft = { ...r, screen_time_device_id: ev.target.value })}
                                >
                                  <option value="" ?selected=${!r.screen_time_device_id}>Select Device...</option>
                                  <option value="all" ?selected=${r.screen_time_device_id === "all"}>All Screen Time Devices</option>
                                  ${stDevices.map(
                                    (dev) => html`<option value="${dev.device_id}" ?selected=${r.screen_time_device_id === dev.device_id}>${dev.name}</option>`
                                  )}
                                </select>
                              </div>
                            `
                          : html`
                              <div class="field-group">
                                <label class="field-label">Target Entity</label>
                                <select
                                  class="field-input"
                                  .value=${r.target_entity || ""}
                                  @change=${(ev) => (this._ruleDraft = { ...r, target_entity: ev.target.value })}
                                >
                                  <option value="" ?selected=${!r.target_entity}>Select Entity...</option>
                                  ${((r.target_mode === "nintendo_switch" ? cands.nintendo_numbers : cands.switches) || []).map(
                                    (ent) => html`<option value="${ent.entity_id}" ?selected=${r.target_entity === ent.entity_id}>${ent.name}</option>`
                                  )}
                                </select>
                              </div>
                            `}
                      </div>

                      ${targetModeHelp ? html`<div class="field-help">${targetModeHelp}</div>` : ""}

                      ${r.target_mode === "nintendo_switch"
                        ? html`
                            <div class="field-group">
                              <label class="field-label">Unlocked Daily Limit (Minutes)</label>
                              <input
                                class="field-input"
                                type="number"
                                min="5"
                                max="480"
                                .value=${String(r.nintendo_bonus_minutes || 60)}
                                @input=${(ev) => (this._ruleDraft = { ...r, nintendo_bonus_minutes: Number(ev.target.value) })}
                              />
                            </div>
                          `
                        : ""}

                      <div class="switch-control-row">
                        <span class="switch-sub">Lock on morning reset & respect Screen Time bedtime schedules</span>
                        <button
                          type="button"
                          class="m3-switch small ${r.respect_screen_time_schedules !== false ? "on" : ""}"
                          @click=${() => (this._ruleDraft = { ...r, respect_screen_time_schedules: !(r.respect_screen_time_schedules !== false) })}
                        ><span class="m3-knob"></span></button>
                      </div>

                      <button type="button" class="primary-cta-btn" @click=${() => this._saveUnlockRule()}>
                        ${r.rule_id ? "Update Unlock Rule" : "Save Unlock Rule"}
                      </button>
                    </div>
                  `
                : ""}

              <div class="passable-section-card">
                <div class="passable-section-header">
                  <span class="passable-section-title">Device Unlock Rules (${rules.length})</span>
                  ${!this._ruleFormOpen
                    ? html`
                        <button
                          type="button"
                          class="mini-primary-btn"
                          @click=${() => {
                            this._ruleDraft = this._emptyRuleDraft();
                            this._ruleFormOpen = true;
                          }}
                        >+ Add Rule</button>
                      `
                    : ""}
                </div>
                ${rules.length === 0
                  ? html`<div class="muted-hint">Tap "+ Add Rule" to lock tablets, TVs, or consoles each morning until required chores are complete.</div>`
                  : rules.map((rule) => {
                      const targetName = getFriendlyTargetName(rule);
                      const missingKid = rule.scope === "personal" && !rule.kid_id;
                      const isIncomplete = missingKid || !targetName;
                      const isLocked = rule.is_currently_locked !== false;
                      return html`
                        <div class="drawer-row">
                          <div class="drawer-row-left">
                            <ha-icon
                              icon="${isIncomplete ? "mdi:alert-circle-outline" : isLocked ? "mdi:lock" : "mdi:lock-open-variant"}"
                              style="--mdc-icon-size:18px;color:${isIncomplete ? "#ef4444" : isLocked ? "#d97706" : "#16a34a"};"
                            ></ha-icon>
                            <div>
                              <div class="drawer-row-title">${rule.name}</div>
                              <div class="drawer-row-sub">
                                ${getFriendlyScopeLabel(rule)} · ${targetName || "No device selected"}
                                ${isIncomplete
                                  ? html` · <span style="color:#ef4444;font-weight:700;">Tap ✏️ to select ${missingKid ? "Child" : "Device"}</span>`
                                  : rule.status_reason
                                    ? ` · ${isLocked ? "Locked" : "Unlocked"} (${rule.status_reason})`
                                    : ""}
                              </div>
                            </div>
                          </div>
                          <div class="drawer-actions">
                            <button
                              type="button"
                              class="icon-mini-btn"
                              @click=${() => {
                                this._ruleDraft = {
                                  ...this._emptyRuleDraft(),
                                  ...rule,
                                  kid_id: rule.kid_id || "",
                                  screen_time_device_id: rule.screen_time_device_id || "",
                                  target_entity: rule.target_entity || "",
                                };
                                this._ruleFormOpen = true;
                              }}
                              title="Edit"
                            ><ha-icon icon="mdi:pencil-outline" style="--mdc-icon-size:15px;"></ha-icon></button>
                            <button type="button" class="icon-mini-btn danger" @click=${() => this._deleteUnlockRule(rule.rule_id)} title="Delete"><ha-icon icon="mdi:trash-can-outline" style="--mdc-icon-size:15px;"></ha-icon></button>
                          </div>
                        </div>
                      `;
                    })}
              </div>
            `
          : html`
              ${this._renderQuickGuide(
                "rewards",
                "Optional · Rewards Shop",
                "Let kids spend earned ⭐ stars in the main card's 🎁 Rewards drawer.",
                [
                  html`<strong>Parent-Fulfilled:</strong> Deducts stars into ⏳ Waiting and sends an <em>Approve / Refund</em> push alert (denying refunds 100% of stars).`,
                  html`<strong>Smart Home Auto-Reward:</strong> Deducts stars and immediately starts a Screen Time viewing timer, adds bonus minutes, or adds Nintendo Switch time.`,
                ],
                rewards.length === 0
              )}

              ${this._rewardFormOpen
                ? html`
                    <div class="passable-section-card editor-card">
                      <div class="passable-section-header">
                        <span class="passable-section-title">${rw.reward_id ? "Edit Reward" : "New Reward"}</span>
                        <button
                          type="button"
                          class="inline-link-btn muted"
                          @click=${() => {
                            this._rewardFormOpen = false;
                            this._emojiPickerTarget = null;
                            this._rewardDraft = this._emptyRewardDraft();
                          }}
                        >Cancel</button>
                      </div>

                      <div class="icon-name-row">
                        <div class="field-group">
                          <label class="field-label">Icon</label>
                          ${this._renderEmojiPopoverButton(
                            "reward",
                            rw.emoji,
                            REWARD_EMOJI_PRESETS,
                            (val) => (this._rewardDraft = { ...rw, emoji: val })
                          )}
                        </div>
                        <div class="field-group">
                          <label class="field-label">Reward Name</label>
                          <input class="field-input" type="text" placeholder="e.g. +20m Bonus TV" .value=${rw.name} @input=${(ev) => (this._rewardDraft = { ...rw, name: ev.target.value })} />
                        </div>
                      </div>

                      <div class="two-col-grid">
                        <div class="field-group">
                          <label class="field-label">Star Cost (⭐)</label>
                          <input class="field-input" type="number" min="1" .value=${String(rw.cost)} @input=${(ev) => (this._rewardDraft = { ...rw, cost: Number(ev.target.value) })} />
                        </div>
                        <div class="field-group">
                          <label class="field-label">Reward Type</label>
                          <select class="field-input" .value=${rw.reward_type} @change=${(ev) => (this._rewardDraft = { ...rw, reward_type: ev.target.value })}>
                            <option value="parent_fulfilled" ?selected=${rw.reward_type === "parent_fulfilled"}>Parent-Fulfilled (Push Alert)</option>
                            <option value="smart_action" ?selected=${rw.reward_type === "smart_action"}>Smart Home Auto-Reward</option>
                          </select>
                        </div>
                      </div>

                      ${rw.reward_type === "smart_action"
                        ? html`
                            <div class="two-col-grid">
                              <div class="field-group">
                                <label class="field-label">Smart Action</label>
                                <select class="field-input" .value=${rw.action_kind} @change=${(ev) => (this._rewardDraft = { ...rw, action_kind: ev.target.value })}>
                                  <option value="screen_time_timer" ?selected=${rw.action_kind === "screen_time_timer"}>Screen Time Viewing Timer</option>
                                  <option value="screen_time_bonus" ?selected=${rw.action_kind === "screen_time_bonus"}>Screen Time +Daily Bonus</option>
                                  <option value="nintendo_bonus" ?selected=${rw.action_kind === "nintendo_bonus"}>Nintendo Switch +Minutes</option>
                                </select>
                              </div>
                              <div class="field-group">
                                <label class="field-label">Duration (Minutes)</label>
                                <input class="field-input" type="number" min="5" max="240" .value=${String(rw.duration_minutes || 20)} @input=${(ev) => (this._rewardDraft = { ...rw, duration_minutes: Number(ev.target.value) })} />
                              </div>
                            </div>
                            ${rw.action_kind === "nintendo_bonus"
                              ? html`
                                  <div class="field-group">
                                    <label class="field-label">Nintendo Switch Limit Entity</label>
                                    <select class="field-input" .value=${rw.entity_id || ""} @change=${(ev) => (this._rewardDraft = { ...rw, entity_id: ev.target.value })}>
                                      <option value="" ?selected=${!(rw.entity_id || "")}>Select Entity...</option>
                                      ${(cands.nintendo_numbers || []).map((ent) => html`<option value="${ent.entity_id}" ?selected=${rw.entity_id === ent.entity_id}>${ent.name}</option>`)}
                                    </select>
                                  </div>
                                `
                              : html`
                                  <div class="field-group">
                                    <label class="field-label">Target Screen Time Device</label>
                                    <select class="field-input" .value=${rw.device_id || "all"} @change=${(ev) => (this._rewardDraft = { ...rw, device_id: ev.target.value })}>
                                      <option value="all" ?selected=${(rw.device_id || "all") === "all"}>All Screen Time Devices</option>
                                      ${stDevices.map((dev) => html`<option value="${dev.device_id}" ?selected=${rw.device_id === dev.device_id}>${dev.name}</option>`)}
                                    </select>
                                  </div>
                                `}
                          `
                        : ""}

                      <button type="button" class="primary-cta-btn" @click=${() => this._saveReward()}>
                        ${rw.reward_id ? "Update Reward" : "Save Reward"}
                      </button>
                    </div>
                  `
                : ""}

              <div class="passable-section-card">
                <div class="passable-section-header">
                  <span class="passable-section-title">Rewards Shop (${rewards.length})</span>
                  ${!this._rewardFormOpen
                    ? html`
                        <button
                          type="button"
                          class="mini-primary-btn"
                          @click=${() => {
                            this._rewardDraft = this._emptyRewardDraft();
                            this._rewardFormOpen = true;
                          }}
                        >+ Add Reward</button>
                      `
                    : ""}
                </div>
                ${rewards.length === 0
                  ? html`<div class="muted-hint">Tap "+ Add Reward" to offer extra TV time or family treats for stars.</div>`
                  : rewards.map(
                      (item) => html`
                        <div class="drawer-row">
                          <div class="drawer-row-left">
                            <span class="drawer-emoji">${item.emoji}</span>
                            <div>
                              <div class="drawer-row-title">${item.name}</div>
                              <div class="drawer-row-sub">${item.cost} ⭐ · ${item.reward_type === "smart_action" ? "Auto Smart Action" : "Parent Fulfilled"}</div>
                            </div>
                          </div>
                          <div class="drawer-actions">
                            <button
                              type="button"
                              class="icon-mini-btn"
                              @click=${() => {
                                const sa = item.smart_action || {};
                                this._rewardDraft = {
                                  ...this._emptyRewardDraft(),
                                  ...item,
                                  action_kind: sa.action_kind || "screen_time_timer",
                                  device_id: sa.device_id || "all",
                                  entity_id: sa.entity_id || "",
                                  duration_minutes: sa.duration_minutes || 20,
                                };
                                this._rewardFormOpen = true;
                              }}
                              title="Edit"
                            ><ha-icon icon="mdi:pencil-outline" style="--mdc-icon-size:15px;"></ha-icon></button>
                            <button type="button" class="icon-mini-btn danger" @click=${() => this._deleteReward(item.reward_id)} title="Delete"><ha-icon icon="mdi:trash-can-outline" style="--mdc-icon-size:15px;"></ha-icon></button>
                          </div>
                        </div>
                      `
                    )}
              </div>
            `}
      </div>
    `;
  }

  _renderSetupActivityTab() {
    const settings = this._wsData?.settings || {};
    const cycle = this._wsData?.cycle || {};
    const cands = this._wsData?.candidates || {};
    const activity = this._wsData?.activity_log || [];

    return html`
      <div class="modal-tab-body">
        <div class="segmented-tabs two-up">
          <button type="button" class="seg-tab ${this._setupSubTab === "settings" ? "active sky" : ""}" @click=${() => (this._setupSubTab = "settings")}><ha-ripple></ha-ripple>Settings & PIN</button>
          <button type="button" class="seg-tab ${this._setupSubTab === "activity" ? "active sky" : ""}" @click=${() => (this._setupSubTab = "activity")}><ha-ripple></ha-ripple>Activity Log (${activity.length})</button>
        </div>

        ${this._setupSubTab === "activity"
          ? html`
              <div class="passable-section-card">
                ${activity.length === 0
                  ? html`<div class="muted-hint">No chore or reward activity recorded yet.</div>`
                  : activity.slice(0, 30).map(
                      (ev) => html`
                        <div class="drawer-row">
                          <div class="drawer-row-left">
                            <span class="drawer-emoji">${ev.emoji || "✅"}</span>
                            <div>
                              <div class="drawer-row-title">${ev.kid_name}: ${ev.title}</div>
                              <div class="drawer-row-sub">${new Date(ev.timestamp).toLocaleString()}</div>
                            </div>
                          </div>
                          ${ev.points_delta
                            ? html`<span class="meta-pill stars">${ev.points_delta > 0 ? "+" : ""}${ev.points_delta} ⭐</span>`
                            : ""}
                        </div>
                      `
                    )}
              </div>
            `
          : html`
              ${this._renderQuickGuide(
                "setup",
                "Schedules, Alerts & PIN",
                "Configure daily resets, school calendars, mobile approvals, and wall-tablet PINs.",
                [
                  html`<strong>Daily Reset Time:</strong> Clears daily completions and re-locks chore-gated devices each morning (default 05:00).`,
                  html`<strong>No-School Calendars:</strong> Automatically pauses School-Day chores and turns on Weekend chores on holidays.`,
                  html`<strong>Parent Push & PIN:</strong> Choose mobile notify targets for Approve/Try Again phone buttons, and set a 4–6 digit PIN for kiosks.`,
                ],
                false
              )}

              <div class="passable-section-card">
                <div class="passable-section-header">
                  <span class="passable-section-title">Schedules & Trust Mode</span>
                  <button type="button" class="inline-link-btn" @click=${() => this._seedSampleData()}>Seed Sample Templates</button>
                </div>

                <div class="two-col-grid">
                  <div class="field-group">
                    <label class="field-label">Daily Reset Time</label>
                    <input
                      class="field-input"
                      type="time"
                      .value=${settings.daily_reset_time || "05:00"}
                      @change=${(ev) => this._saveSettingsPatch({ daily_reset_time: ev.target.value })}
                    />
                  </div>
                  <div class="field-group">
                    <label class="field-label">Default Trust Mode</label>
                    <select
                      class="field-input"
                      .value=${settings.default_trust_mode || "honor_system"}
                      @change=${(ev) => this._saveSettingsPatch({ default_trust_mode: ev.target.value })}
                    >
                      <option value="honor_system" ?selected=${(settings.default_trust_mode || "honor_system") === "honor_system"}>Honor System (Instant)</option>
                      <option value="parent_approval" ?selected=${settings.default_trust_mode === "parent_approval"}>Parent Approval Required</option>
                    </select>
                  </div>
                </div>

                <div class="two-col-grid">
                  <div class="field-group">
                    <label class="field-label">Weekly Rollover Day</label>
                    <select
                      class="field-input"
                      .value=${settings.weekly_reset_day || "mon"}
                      @change=${(ev) => this._saveSettingsPatch({ weekly_reset_day: ev.target.value })}
                    >
                      ${DAYS_LIST.map((day) => html`<option value="${day}" ?selected=${(settings.weekly_reset_day || "mon") === day}>${day.toUpperCase()}</option>`)}
                    </select>
                  </div>
                  <div class="field-group">
                    <label class="field-label">Weekly Required-By Day</label>
                    <select
                      class="field-input"
                      .value=${settings.weekly_due_day || "sat"}
                      @change=${(ev) => this._saveSettingsPatch({ weekly_due_day: ev.target.value })}
                    >
                      ${DAYS_LIST.map((day) => html`<option value="${day}" ?selected=${(settings.weekly_due_day || "sat") === day}>${day.toUpperCase()}</option>`)}
                    </select>
                  </div>
                </div>

                <div class="switch-control-row">
                  <div>
                    <div class="switch-title">Treat Today as No-School Day</div>
                    <div class="switch-sub">Pauses school-day chores today; auto-clears tomorrow</div>
                  </div>
                  <button
                    type="button"
                    class="m3-switch small ${cycle.manual_no_school_active ? "on" : ""}"
                    @click=${() => this._saveSettingsPatch({ toggle_manual_no_school: !cycle.manual_no_school_active })}
                  ><span class="m3-knob"></span></button>
                </div>

                <div class="switch-control-row">
                  <div>
                    <div class="switch-title">Points, Streaks & Rewards Shop</div>
                    <div class="switch-sub">Toggle off for pure pass/fail checklist mode</div>
                  </div>
                  <button
                    type="button"
                    class="m3-switch small ${settings.gamification_enabled !== false ? "on" : ""}"
                    @click=${() => this._saveSettingsPatch({ gamification_enabled: !(settings.gamification_enabled !== false) })}
                  ><span class="m3-knob"></span></button>
                </div>

                ${(cands.calendars || []).length > 0
                  ? html`
                      <ha-selector
                        .hass=${this.hass}
                        .selector=${{
                          select: {
                            multiple: true,
                            mode: "dropdown",
                            options: (cands.calendars || []).map((cal) => ({
                              value: cal.entity_id,
                              label: cal.name,
                            })),
                          },
                        }}
                        .value=${settings.no_school_calendars || []}
                        .label=${"No-School / Holiday Calendars"}
                        @value-changed=${(ev) =>
                          this._saveSettingsPatch({ no_school_calendars: ev.detail.value || [] })}
                      ></ha-selector>
                    `
                  : ""}

                ${(cands.notify_services || []).length > 0
                  ? html`
                      <ha-selector
                        .hass=${this.hass}
                        .selector=${{
                          select: {
                            multiple: true,
                            mode: "dropdown",
                            options: (cands.notify_services || []).map((svc) => ({
                              value: svc,
                              label: svc.replace("notify.", ""),
                            })),
                          },
                        }}
                        .value=${settings.parent_notify_services || []}
                        .label=${"Parent Push Notification Targets"}
                        @value-changed=${(ev) =>
                          this._saveSettingsPatch({ parent_notify_services: ev.detail.value || [] })}
                      ></ha-selector>
                    `
                  : ""}
              </div>

              <div class="passable-section-card">
                <div class="passable-section-header">
                  <span class="passable-section-title">Wall-Panel Parental PIN</span>
                </div>
                <div class="switch-control-row">
                  <span class="switch-title">Enable 4–6 Digit Parental PIN</span>
                  <button
                    type="button"
                    class="m3-switch small ${this._secPinEnabled ? "on" : ""}"
                    @click=${() => (this._secPinEnabled = !this._secPinEnabled)}
                  ><span class="m3-knob"></span></button>
                </div>
                ${this._wsData?.security?.pin_enabled
                  ? html`
                      <div class="field-group">
                        <label class="field-label">Current PIN</label>
                        <input class="field-input" type="password" inputmode="numeric" maxlength="6" .value=${this._secCurrentPin} @input=${(ev) => (this._secCurrentPin = ev.target.value)} />
                      </div>
                    `
                  : ""}
                <div class="field-group">
                  <label class="field-label">${this._wsData?.security?.pin_enabled ? "New PIN (optional)" : "Set 4–6 Digit PIN"}</label>
                  <input class="field-input" type="password" inputmode="numeric" maxlength="6" .value=${this._secNewPin} @input=${(ev) => (this._secNewPin = ev.target.value)} />
                </div>
                <button type="button" class="primary-cta-btn" @click=${() => this._saveSecuritySettings()}>
                  Save PIN Settings
                </button>
              </div>
            `}
      </div>
    `;
  }

  _renderPinModal() {
    if (!this._pinModalOpen) return "";
    const dots = [0, 1, 2, 3, 4, 5].map((i) => i < this._pinInput.length);
    return html`
      <div class="popup-overlay pin-overlay" @click=${() => this._closePinModal()}>
        <div class="popup-content pin-dialog" @click=${(ev) => ev.stopPropagation()}>
          <div class="popup-header">
            <div class="popup-header-left">
              <button type="button" class="close-button" @click=${() => this._closePinModal()} aria-label="Close" title="Close">
                <ha-icon icon="mdi:close"></ha-icon>
              </button>
              <ha-icon icon="mdi:shield-lock" style="color:var(--m3-primary);--mdc-icon-size:22px;"></ha-icon>
              <h3>Parent PIN Required</h3>
            </div>
          </div>
          <div class="pin-dots-row">
            ${dots.map((filled, idx) =>
              idx < 4 || filled ? html`<span class="pin-dot ${filled ? "filled" : ""}"></span>` : ""
            )}
          </div>
          ${this._pinError ? html`<div class="pin-error-text">${this._pinError}</div>` : ""}
          <div class="pin-keypad">
            ${["1", "2", "3", "4", "5", "6", "7", "8", "9"].map(
              (d) => html`
                <button
                  type="button"
                  class="pin-key"
                  @click=${() => {
                    this._fireHaptic("light");
                    if (this._pinInput.length < 6) {
                      this._pinInput += d;
                      this._pinError = null;
                    }
                  }}
                >${d}</button>
              `
            )}
            <button
              type="button"
              class="pin-key fn"
              @click=${() => {
                this._pinInput = this._pinInput.slice(0, -1);
                this._pinError = null;
              }}
            >⌫</button>
            <button
              type="button"
              class="pin-key"
              @click=${() => {
                if (this._pinInput.length < 6) this._pinInput += "0";
              }}
            >0</button>
            <button type="button" class="pin-key submit" @click=${() => this._submitPinModal()}>Unlock</button>
          </div>
        </div>
      </div>
    `;
  }

  _renderConfirmDialog() {
    const d = this._confirmDialog;
    if (!d) return "";
    return html`
      <div class="popup-overlay confirm-overlay" @click=${() => this._closeConfirmDialog()}>
        <div
          class="m3-confirm-dialog"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="m3-confirm-title"
          aria-describedby="m3-confirm-body"
          @click=${(ev) => ev.stopPropagation()}
        >
          <h3 id="m3-confirm-title" class="m3-confirm-title">${d.title}</h3>
          <p id="m3-confirm-body" class="m3-confirm-body">${d.message}</p>
          <div class="m3-confirm-actions">
            <button
              type="button"
              class="m3-btn-text"
              @click=${() => {
                this._fireHaptic("light");
                this._closeConfirmDialog();
              }}
            >Cancel</button>
            <button
              type="button"
              class="m3-btn-filled ${d.danger !== false ? "danger" : ""}"
              @click=${() => {
                this._fireHaptic("medium");
                const fn = d.onConfirm;
                this._closeConfirmDialog();
                if (fn) fn();
              }}
            >${d.confirmLabel || "Confirm"}</button>
          </div>
        </div>
      </div>
    `;
  }

  _renderKidPickerDialog() {
    const d = this._kidPickerDialog;
    if (!d) return "";
    const enabledKids = (this._wsData?.kids || []).filter((k) => k.enabled);
    const isBounty = d.kind === "bounty";
    const eligibleKids = isBounty && Array.isArray(d.assignedKids) && d.assignedKids.length > 0
      ? enabledKids.filter((k) => d.assignedKids.includes(k.kid_id))
      : enabledKids;

    const titleText = isBounty
      ? `${d.emoji} Who completed "${d.title}"?`
      : `${d.emoji} Who is redeeming "${d.title}"?`;
    const subText = isBounty
      ? `Tap a name to claim +${d.points} ⭐`
      : `Costs ${d.cost} ⭐ · Tap a name to redeem`;

    return html`
      <div class="popup-overlay confirm-overlay kid-picker-overlay" @click=${() => this._closeKidPickerDialog()}>
        <div
          class="m3-confirm-dialog m3-kid-picker-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="m3-kid-picker-title"
          aria-describedby="m3-kid-picker-body"
          @click=${(ev) => ev.stopPropagation()}
        >
          <h3 id="m3-kid-picker-title" class="m3-confirm-title">${titleText}</h3>
          <p id="m3-kid-picker-body" class="m3-confirm-body">${subText}</p>
          <div class="kid-picker-list thin-scroll">
            ${eligibleKids.map((k) => {
              const pts = k.points ?? 0;
              const canAfford = isBounty || pts >= d.cost;
              const shortfall = Math.max(0, (d.cost || 0) - pts);
              return html`
                <button
                  type="button"
                  class="kid-picker-btn"
                  style="--kid-accent:${k.accent_color || "var(--m3-primary)"};"
                  ?disabled=${!canAfford}
                  @click=${() => {
                    this._closeKidPickerDialog();
                    if (isBounty) {
                      this._claimBounty(d.choreId, k.kid_id, k.name);
                    } else {
                      this._redeemReward(d.rewardId, k.kid_id, k.name);
                    }
                  }}
                >
                  <div class="kid-picker-left">
                    ${this._renderAvatar(k, 34)}
                    <span class="kid-picker-name">${k.name}</span>
                  </div>
                  <span class="kid-picker-meta ${canAfford ? "" : "shortfall"}">
                    ${isBounty
                      ? `+${d.points} ⭐`
                      : canAfford
                        ? `${pts} ⭐`
                        : `Needs ${shortfall} more ⭐`}
                  </span>
                </button>
              `;
            })}
          </div>
          <div class="m3-confirm-actions">
            <button
              type="button"
              class="m3-btn-text"
              @click=${() => {
                this._fireHaptic("light");
                this._closeKidPickerDialog();
              }}
            >Cancel</button>
          </div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // MAIN RENDER
  // =========================================================================

  render() {
    if (!this.hass || !this.config) return html``;
    const c = this.config;
    const visibleKids = this._getVisibleKids();
    const metrics = this._getSummaryMetrics(visibleKids);
    const isFull = c.display_mode === "full";
    const layout = c.layout || "board";

    return html`
      <ha-card>
        ${c.show_header !== false
          ? html`
              <div class="header">
                <div class="header-top-row">
                  <h1 class="title">
                    <ha-icon icon="mdi:clipboard-check-multiple-outline" style="margin-right:8px;color:var(--m3-good);"></ha-icon>
                    ${c.title || "Family Chores"}
                  </h1>
                </div>
                <div class="header-subtitle-row">
                  <p class="subtitle">${c.subtitle || "Smart Chores, Streaks & Screen Unlocks"}</p>
                </div>
              </div>
            `
          : ""}

        ${isFull
          ? html`
              <div class="card-content ${c.show_header === false ? "no-header" : ""}">
                <div class="popup-tabs">
                  ${MODAL_TABS.map(
                    (t) => html`
                      <button
                        type="button"
                        class="popup-tab ${this._modalTab === t.id ? "active-tab" : ""}"
                        @click=${() => (this._modalTab = t.id)}
                      >
                        <ha-ripple></ha-ripple>
                        <ha-icon icon="${t.icon}"></ha-icon>
                        <span>${t.label}</span>
                      </button>
                    `
                  )}
                </div>
                ${this._renderTabContent()}
              </div>
            `
          : html`
              <div class="card-content ${c.show_header === false ? "no-header" : ""}">
                ${c.show_summary_strip !== false ? this._renderSummaryStrip(visibleKids, metrics) : ""}

                ${this._wsError
                  ? html`<div class="drawer-empty">${this._wsError}</div>`
                  : visibleKids.length === 0
                    ? html`
                        <div class="drawer-empty">
                          No active chores configured for today.
                          ${this._canViewAdminControls()
                            ? html`<button type="button" class="inline-link-btn" @click=${() => this._openModal("kids")}>Setup Kids & Chores →</button>`
                            : ""}
                        </div>
                      `
                    : layout === "rings"
                      ? this._renderRingsLayout(visibleKids)
                      : layout === "rows"
                        ? this._renderRowsLayout(visibleKids)
                        : layout === "tiles"
                          ? this._renderTilesLayout(visibleKids)
                          : this._renderBoardLayout(visibleKids)}

                ${c.detail_mode !== "popup" ? this._renderInlineDrawer(visibleKids) : ""}
                ${this._renderFooterStrip(metrics)}
              </div>
            `}

        ${this._toastMsg ? html`<div class="card-toast">${this._toastMsg}</div>` : ""}
        ${c.detail_mode === "popup" && this.config?.display_mode !== "full"
          ? this._renderQuickSheetPopup(visibleKids)
          : ""}
        ${this._renderModal()}
        ${this._renderPinModal()}
        ${this._renderConfirmDialog()}
        ${this._renderKidPickerDialog()}
      </ha-card>
    `;
  }

  // =========================================================================
  // PASSABLE DESIGN SYSTEM STYLES
  // =========================================================================

  static get styles() {
    return css`
      :host {
        display: block;
        font-family: var(--ha-font-family-body, var(--font-family, inherit));

        /* Material 3 Expressive Surface Hierarchy (Nerwyn Material You v5 + HA fallbacks) */
        --m3-surface-low: var(--md-sys-color-surface-container-low, var(--card-background-color, #fff));
        --m3-surface: var(--md-sys-color-surface-container, rgba(128, 128, 128, 0.08));
        --m3-surface-high: var(--md-sys-color-surface-container-high, rgba(128, 128, 128, 0.12));
        --m3-surface-highest: var(--md-sys-color-surface-container-highest, rgba(128, 128, 128, 0.16));
        --m3-on-surface: var(--md-sys-color-on-surface, var(--primary-text-color));
        --m3-on-surface-variant: var(--md-sys-color-on-surface-variant, var(--secondary-text-color));
        --m3-outline-variant: var(--md-sys-color-outline-variant, var(--divider-color, rgba(128, 128, 128, 0.22)));

        /* Material 3 Accent Roles */
        --m3-primary: var(--md-sys-color-primary, var(--primary-color, #03a9f4));
        --m3-on-primary: var(--md-sys-color-on-primary, var(--text-primary-color, #fff));
        --m3-primary-container: var(--md-sys-color-primary-container, color-mix(in srgb, var(--m3-primary) 18%, transparent));
        --m3-on-primary-container: var(--md-sys-color-on-primary-container, var(--m3-primary));
        --m3-secondary-container: var(--md-sys-color-secondary-container, color-mix(in srgb, var(--m3-primary) 14%, var(--m3-surface-high)));
        --m3-on-secondary-container: var(--md-sys-color-on-secondary-container, var(--m3-on-surface));
        --m3-tertiary: var(--md-sys-color-tertiary, #9333ea);
        --m3-tertiary-container: var(--md-sys-color-tertiary-container, color-mix(in srgb, var(--m3-tertiary) 18%, transparent));
        --m3-on-tertiary-container: var(--md-sys-color-on-tertiary-container, var(--m3-tertiary));
        --m3-error: var(--md-sys-color-error, var(--error-color, #dc2626));
        --m3-error-container: var(--md-sys-color-error-container, color-mix(in srgb, var(--m3-error) 18%, transparent));
        --m3-on-error-container: var(--md-sys-color-on-error-container, var(--m3-error));

        /* Harmonized Semantic Colors */
        --m3-good: var(--success-color, #16a34a);
        --m3-warn: var(--warning-color, #d97706);
        --m3-danger: var(--error-color, #dc2626);
        --m3-info: var(--info-color, #0284c7);

        /* Material 3 Expressive Shape Scale */
        --m3-radius-card: var(--ha-card-border-radius, var(--md-sys-shape-corner-extra-large, 28px));
        --m3-radius-inner: clamp(16px, calc(var(--ha-card-border-radius, 28px) - 8px), 20px);
        --m3-radius-lg: var(--md-sys-shape-corner-large, 16px);
        --m3-radius-md: var(--md-sys-shape-corner-medium, 12px);
        --m3-radius-sm: var(--md-sys-shape-corner-small, 8px);
        --m3-radius-full: var(--md-sys-shape-corner-full, 9999px);

        /* Material 3 Expressive Spring Motion */
        --m3-spatial-fast: var(--md-sys-motion-expressive-spatial-fast, 350ms cubic-bezier(0.42, 1.67, 0.21, 0.90));
        --m3-spatial-default: var(--md-sys-motion-expressive-spatial-default, 500ms cubic-bezier(0.38, 1.21, 0.22, 1.00));
        --m3-effects-fast: var(--md-sys-motion-expressive-effects-fast, 150ms cubic-bezier(0.31, 0.94, 0.34, 1.00));
        --m3-effects-default: var(--md-sys-motion-expressive-effects-default, 200ms cubic-bezier(0.34, 0.80, 0.34, 1.00));

        /* State Layers & Focus */
        --m3-state-hover: color-mix(in srgb, var(--m3-on-surface) 8%, transparent);
        --m3-state-press: color-mix(in srgb, var(--m3-on-surface) 12%, transparent);
        --m3-focus-ring: var(--wa-focus-ring, 3px solid var(--md-sys-color-secondary, var(--m3-primary)));
      }

      button:focus-visible,
      .chore-tile:focus-visible,
      .kid-summary-tile:focus-visible,
      .kid-summary-row:focus-visible,
      input:focus-visible,
      select:focus-visible {
        outline: var(--m3-focus-ring);
        outline-offset: 2px;
      }

      ha-card {
        border-radius: var(--m3-radius-card);
        background: var(--ha-card-background, var(--m3-surface-low));
        box-shadow: var(--ha-card-box-shadow, var(--md-sys-elevation-level1, 0 2px 4px rgba(0, 0, 0, 0.1)));
        overflow: hidden;
        color: var(--m3-on-surface);
        position: relative;
      }
      .header {
        padding: 16px 16px 14px;
        display: flex;
        flex-direction: column;
        border-bottom: 1px solid var(--m3-outline-variant);
        margin-bottom: 12px;
        gap: 4px;
      }
      .title {
        font-family: var(--ha-font-family-heading, var(--font-family, inherit));
        font-size: var(--md-sys-typescale-emphasized-headline-small-size, 22px);
        font-weight: var(--md-sys-typescale-emphasized-headline-small-weight, 600);
        line-height: var(--md-sys-typescale-headline-small-line-height, 28px);
        letter-spacing: var(--md-sys-typescale-headline-small-tracking, -0.01em);
        margin: 0;
        display: flex;
        align-items: center;
        color: var(--m3-on-surface);
      }
      .subtitle {
        color: var(--m3-on-surface-variant);
        font-size: var(--md-sys-typescale-body-medium-size, 14px);
        line-height: var(--md-sys-typescale-body-medium-line-height, 20px);
        font-weight: var(--md-sys-typescale-body-medium-weight, 400);
        margin: 2px 0 0;
      }
      .card-content {
        padding: 10px 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        container-type: inline-size;
      }
      .card-content.no-header { padding: 10px; }

      /* SUMMARY STRIP */
      .chores-summary-strip {
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding: 7px 10px;
        border-radius: var(--m3-radius-inner);
        min-height: 40px;
        background: var(--m3-surface);
        border: 1px solid color-mix(in srgb, var(--m3-outline-variant) 55%, transparent);
        box-sizing: border-box;
      }
      .summary-strip-main {
        display: flex;
        flex-wrap: nowrap;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        min-height: 30px;
        min-width: 0;
        width: 100%;
      }
      .chores-summary-strip.done {
        background: color-mix(in srgb, var(--m3-good) 12%, var(--m3-surface));
        border-color: color-mix(in srgb, var(--m3-good) 32%, transparent);
      }
      .chores-summary-strip.amber {
        background: color-mix(in srgb, var(--m3-warn) 12%, var(--m3-surface));
        border-color: color-mix(in srgb, var(--m3-warn) 34%, transparent);
      }
      .chores-summary-strip.active {
        background: color-mix(in srgb, var(--m3-info) 10%, var(--m3-surface));
        border-color: color-mix(in srgb, var(--m3-info) 28%, transparent);
      }
      .summary-strip-left { display: flex; align-items: center; flex-wrap: nowrap; gap: 6px; min-width: 0; overflow: hidden; }
      .summary-strip-right { display: flex; align-items: center; flex-wrap: nowrap; gap: 5px; flex-shrink: 0; }
      .summary-alert-substrip {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 5px;
        padding-top: 6px;
        margin-top: 1px;
        border-top: 1px solid color-mix(in srgb, var(--m3-outline-variant) 42%, transparent);
      }
      .icon-circle-btn.badge-anchor { position: relative; overflow: visible; }
      .icon-corner-badge {
        position: absolute;
        top: -4px;
        right: -4px;
        min-width: 17px;
        height: 17px;
        padding: 0 4px;
        border-radius: var(--m3-radius-full);
        font-size: 10.5px;
        font-weight: 800;
        line-height: 17px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 0 0 2px var(--m3-surface);
        pointer-events: none;
        z-index: 2;
      }
      .icon-corner-badge.danger { background: var(--m3-danger); color: var(--m3-on-error, #fff); }
      .icon-corner-badge.warning { background: var(--m3-warn); color: var(--m3-on-surface, #111); }
      .icon-corner-badge.info { background: var(--m3-info, var(--m3-primary)); color: var(--m3-on-primary, #fff); }
      .icon-corner-badge.neutral { background: var(--m3-surface-highest); color: var(--m3-on-surface); }
      .icon-corner-badge.narrow-fallback { display: none; }
      @container (max-width: 420px) {
        .strip-secondary-metric { display: none; }
      }
      @container (max-width: 340px) {
        .zone-inline-chip.compact-inline { display: none; }
        .icon-corner-badge.narrow-fallback { display: inline-flex; }
      }
      .summary-status-dot { width: 8px; height: 8px; border-radius: var(--m3-radius-full); background: var(--m3-on-surface-variant); opacity: 0.5; }
      .summary-status-dot.done { background: var(--m3-good); opacity: 1; box-shadow: 0 0 6px color-mix(in srgb, var(--m3-good) 55%, transparent); }
      .summary-status-dot.amber { background: var(--m3-warn); opacity: 1; box-shadow: 0 0 6px color-mix(in srgb, var(--m3-warn) 55%, transparent); }
      .summary-status-dot.active { background: var(--m3-info); opacity: 1; box-shadow: 0 0 6px color-mix(in srgb, var(--m3-info) 55%, transparent); }
      .strip-active-pill {
        padding: 4px 10px;
        min-height: 28px;
        border-radius: var(--m3-radius-full);
        font-size: 12px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        border: 1px solid color-mix(in srgb, var(--m3-outline-variant) 65%, transparent);
        background: var(--m3-surface-high);
        color: var(--m3-on-surface);
      }
      .strip-active-pill.done {
        background: color-mix(in srgb, var(--m3-good) 16%, transparent);
        border-color: color-mix(in srgb, var(--m3-good) 40%, transparent);
        color: var(--m3-good);
      }
      .zone-inline-chip {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 4px 10px;
        min-height: 28px;
        border-radius: var(--m3-radius-full);
        font-family: inherit;
        font-size: 11.5px;
        font-weight: 700;
        border: 1px solid transparent;
        transition: border-radius var(--m3-spatial-fast), transform var(--m3-spatial-fast), background var(--m3-effects-fast);
      }
      .zone-inline-chip.info {
        background: color-mix(in srgb, var(--m3-info) 16%, transparent);
        color: var(--m3-info);
        border-color: color-mix(in srgb, var(--m3-info) 32%, transparent);
      }
      .zone-inline-chip.warning {
        background: color-mix(in srgb, var(--m3-warn) 16%, transparent);
        color: var(--m3-warn);
        border-color: color-mix(in srgb, var(--m3-warn) 35%, transparent);
      }
      .zone-inline-chip.success {
        background: color-mix(in srgb, var(--m3-good) 16%, transparent);
        color: var(--m3-good);
        border-color: color-mix(in srgb, var(--m3-good) 35%, transparent);
      }
      .zone-inline-chip.neutral {
        background: var(--m3-surface-high);
        color: var(--m3-on-surface-variant);
        border-color: color-mix(in srgb, var(--m3-outline-variant) 60%, transparent);
      }
      .zone-inline-chip.clickable { cursor: pointer; }
      .zone-inline-chip.clickable:active { border-radius: var(--m3-radius-sm); transform: scale(0.95); }
      .icon-circle-btn {
        width: 36px;
        height: 36px;
        border-radius: var(--m3-radius-full);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: var(--m3-surface-high);
        border: 1px solid color-mix(in srgb, var(--m3-outline-variant) 60%, transparent);
        color: var(--m3-on-surface);
        cursor: pointer;
        padding: 0;
        transition: border-radius var(--m3-spatial-fast), transform var(--m3-spatial-fast), background var(--m3-effects-fast), border-color var(--m3-effects-fast);
      }
      .icon-circle-btn:hover { background: var(--m3-state-hover); border-color: var(--m3-primary); }
      .icon-circle-btn:active { background: var(--m3-state-press); border-radius: var(--m3-radius-md); transform: scale(0.92); }
      .icon-circle-btn.active { border-color: var(--m3-primary); color: var(--m3-primary); }
      .icon-circle-btn.pin-unlocked {
        color: var(--m3-good);
        border-color: color-mix(in srgb, var(--m3-good) 40%, transparent);
        background: color-mix(in srgb, var(--m3-good) 14%, transparent);
      }

      /* KID BOARD COLUMNS (DEFAULT) */
      .kid-board-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(215px, 1fr));
        gap: 10px;
      }
      @container (max-width: 440px) {
        .kid-board-grid { grid-template-columns: 1fr; }
      }
      .kid-column-card {
        position: relative;
        overflow: hidden;
        border-radius: var(--m3-radius-inner);
        background: var(--m3-surface);
        border: 1px solid var(--kid-accent-border, color-mix(in srgb, var(--m3-outline-variant) 55%, transparent));
        border-top: 3px solid var(--kid-accent, var(--m3-primary));
        padding: 10px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .kid-column-card.all-done {
        border-top-color: var(--m3-good);
        background: color-mix(in srgb, var(--m3-good) 8%, var(--m3-surface));
      }
      .kid-col-header { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .kid-col-identity { display: flex; align-items: center; gap: 8px; min-width: 0; }
      .kid-avatar {
        border-radius: var(--m3-radius-full);
        border: 2px solid;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 20px;
        flex-shrink: 0;
        overflow: hidden;
      }
      .kid-avatar img { width: 100%; height: 100%; object-fit: cover; }
      .kid-col-titles { min-width: 0; }
      .kid-col-name { font-size: 14.5px; font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--m3-on-surface); }
      .kid-col-sub { font-size: 11.5px; color: var(--m3-on-surface-variant); font-weight: 600; font-variant-numeric: tabular-nums; }
      .kid-col-sub .done-text { color: var(--m3-good); font-weight: 700; }
      .kid-col-badges { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }
      .kid-badge {
        padding: 3px 8px;
        border-radius: var(--m3-radius-full);
        font-size: 11.5px;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
        border: 1px solid transparent;
        font-family: inherit;
        transition: border-radius var(--m3-spatial-fast), transform var(--m3-spatial-fast);
      }
      .kid-badge.fire {
        background: color-mix(in srgb, var(--m3-warn) 16%, transparent);
        color: var(--m3-warn);
        border-color: color-mix(in srgb, var(--m3-warn) 35%, transparent);
      }
      .kid-badge.stars {
        background: color-mix(in srgb, #eab308 18%, transparent);
        color: var(--m3-warn);
        border-color: color-mix(in srgb, #eab308 38%, transparent);
      }
      .kid-badge.clickable { cursor: pointer; }
      .kid-badge.clickable:active { border-radius: var(--m3-radius-sm); transform: scale(0.94); }
      .kid-progress-track { position: relative; width: 100%; height: 6px; border-radius: var(--m3-radius-full); background: var(--md-sys-color-secondary-container, var(--m3-surface-highest)); overflow: visible; }
      .kid-progress-track::after { content: ""; position: absolute; right: 2px; top: 50%; transform: translateY(-50%); width: 4px; height: 4px; border-radius: 50%; background: var(--m3-primary); pointer-events: none; }
      .kid-progress-fill { height: 100%; border-radius: var(--m3-radius-full); box-shadow: 4px 0 0 0 var(--m3-surface-low, var(--card-background-color, #fff)); transition: width var(--m3-effects-default); }

      /* CHORE TILES */
      .kid-chore-list { display: flex; flex-direction: column; gap: 6px; }
      .chore-tile {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 8px 10px;
        border-radius: var(--m3-radius-md);
        cursor: pointer;
        background: var(--m3-surface-high);
        border: 1px solid color-mix(in srgb, var(--m3-outline-variant) 55%, transparent);
        transition: transform var(--m3-spatial-fast), background var(--m3-effects-default), border-color var(--m3-effects-fast);
        user-select: none;
      }
      .chore-tile.large { min-height: 54px; padding: 10px 12px; }
      .chore-tile:hover { background: color-mix(in srgb, var(--m3-surface-high) 92%, var(--m3-on-surface)); }
      .chore-tile:active { transform: scale(0.985); }
      .chore-tile.completed {
        background: color-mix(in srgb, var(--m3-good) 14%, var(--m3-surface));
        border-color: color-mix(in srgb, var(--m3-good) 40%, transparent);
      }
      .chore-tile.waiting_approval {
        background: color-mix(in srgb, var(--m3-warn) 14%, var(--m3-surface));
        border-color: color-mix(in srgb, var(--m3-warn) 42%, transparent);
      }
      .chore-tile-visual {
        width: 40px;
        height: 40px;
        border-radius: var(--m3-radius-md);
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        background: var(--kid-accent-soft, var(--m3-surface-highest));
        overflow: hidden;
      }
      .chore-tile.large .chore-emoji { font-size: 26px; line-height: 1; }
      .chore-tile.compact .chore-emoji { font-size: 20px; line-height: 1; }
      .chore-img { width: 100%; height: 100%; object-fit: cover; }
      .chore-tile-body { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 3px; }
      .chore-tile-name { font-size: 13.5px; font-weight: 700; line-height: 1.25; color: var(--m3-on-surface); }
      .chore-tile.completed .chore-tile-name { text-decoration: line-through; opacity: 0.78; }
      .chore-tile-meta { display: flex; flex-wrap: wrap; gap: 4px; }
      .meta-pill {
        font-size: 10.5px;
        font-weight: 700;
        padding: 1px 6px;
        border-radius: 6px;
        background: var(--m3-surface-highest);
        color: var(--m3-on-surface-variant);
      }
      .meta-pill.done { background: color-mix(in srgb, var(--m3-good) 18%, transparent); color: var(--m3-good); }
      .meta-pill.waiting { background: color-mix(in srgb, var(--m3-warn) 18%, transparent); color: var(--m3-warn); }
      .meta-pill.due { background: color-mix(in srgb, var(--m3-danger) 16%, transparent); color: var(--m3-danger); }
      .meta-pill.bonus { background: color-mix(in srgb, var(--m3-info) 14%, transparent); color: var(--m3-info); }
      .meta-pill.turn { background: color-mix(in srgb, var(--m3-info) 16%, transparent); color: var(--m3-info); }
      .meta-pill.stars { background: color-mix(in srgb, #eab308 18%, transparent); color: var(--m3-warn); }
      .chore-tile.completed .meta-pill:not(.done) { opacity: 0.82; }
      .chore-check-circle {
        width: 32px;
        height: 32px;
        border-radius: var(--m3-radius-full);
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--m3-on-surface-variant);
        background: var(--m3-surface-highest);
      }
      .chore-check-circle.completed { background: var(--m3-good); color: #ffffff; }
      .chore-check-circle.waiting { background: color-mix(in srgb, var(--m3-warn) 20%, transparent); color: var(--m3-warn); }
      .kid-empty-board {
        padding: 12px 8px;
        text-align: center;
        font-size: 12px;
        color: var(--m3-on-surface-variant);
        border: 1px dashed var(--m3-outline-variant);
        border-radius: var(--m3-radius-md);
      }
      .inline-approve-pair { display: flex; gap: 4px; }
      .mini-approve-btn {
        width: 34px;
        height: 34px;
        border-radius: var(--m3-radius-sm);
        border: none;
        font-weight: 800;
        cursor: pointer;
        transition: border-radius var(--m3-spatial-fast), transform var(--m3-spatial-fast);
      }
      .mini-approve-btn:active { border-radius: var(--m3-radius-md); transform: scale(0.92); }
      .mini-approve-btn.ok { background: var(--m3-good); color: #fff; }
      .mini-approve-btn.no { background: var(--m3-warn); color: #fff; }

      /* CONFETTI CELEBRATION */
      @keyframes confettiBurst {
        0% { opacity: 0; transform: translateY(14px) scale(0.7); }
        25% { opacity: 1; transform: translateY(-6px) scale(1.1); }
        100% { opacity: 0; transform: translateY(-34px) scale(0.95); }
      }
      .confetti-layer {
        position: absolute; inset: 0; pointer-events: none; display: flex; justify-content: space-around; align-items: center; font-size: 22px; z-index: 2;
      }
      .confetti-layer span { animation: confettiBurst 2.2s ease-out forwards; }

      /* TILES / ROWS / RINGS ALTERNATE LAYOUTS */
      .inline-avatar-img {
        border-radius: 50%;
        object-fit: cover;
        vertical-align: middle;
        flex-shrink: 0;
      }
      .ring-avatar-img {
        width: 28px;
        height: 28px;
        border-radius: 50%;
        object-fit: cover;
      }
      .kid-tiles-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(145px, 1fr)); gap: 7px; }
      .kid-summary-tile {
        position: relative;
        overflow: hidden;
        padding: 10px 10px 12px;
        border-radius: var(--m3-radius-md);
        cursor: pointer;
        background: var(--m3-surface);
        border: 1px solid color-mix(in srgb, var(--m3-outline-variant) 55%, transparent);
        transition: background var(--m3-effects-fast), border-color var(--m3-effects-fast), transform var(--m3-spatial-fast);
      }
      .kid-summary-tile:active { transform: scale(0.98); }
      .kid-summary-tile.span-2 { grid-column: span 2; }
      .kid-summary-tile.selected { border-color: var(--kid-accent, var(--m3-primary)); }
      .tile-main { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
      .tile-identity { display: flex; align-items: center; gap: 8px; min-width: 0; flex: 1; }
      .tile-text { min-width: 0; }
      .tile-name { font-size: 13.5px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--m3-on-surface); }
      .tile-sub { font-size: 11.5px; color: var(--m3-on-surface-variant); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .tile-stat { font-size: 13px; font-weight: 800; font-variant-numeric: tabular-nums; color: var(--m3-on-surface); }
      .tile-metrics { display: flex; align-items: center; gap: 5px; margin-top: 6px; flex-wrap: wrap; }
      .tile-metric-chip {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        font-size: 11px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        padding: 2px 7px;
        border-radius: var(--m3-radius-full);
        background: var(--m3-surface-high);
        color: var(--m3-on-surface-variant);
      }
      .tile-metric-chip.stars.active { background: var(--m3-warn-soft); color: var(--m3-warn); }
      .tile-metric-chip.streak.active { background: color-mix(in srgb, #f97316 14%, transparent); color: #ea580c; }
      .tile-hairline { position: absolute; left: 0; right: 0; bottom: 0; height: 2.5px; background: var(--m3-surface-highest); }
      .tile-hairline-fill { height: 100%; transition: width var(--m3-effects-default); }

      .kid-rows-stack { display: flex; flex-direction: column; gap: 6px; }
      .kid-summary-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 9px 10px;
        border-radius: var(--m3-radius-md);
        cursor: pointer;
        background: var(--m3-surface);
        border: 1px solid color-mix(in srgb, var(--m3-outline-variant) 55%, transparent);
        transition: background var(--m3-effects-fast), border-color var(--m3-effects-fast), transform var(--m3-spatial-fast);
      }
      .kid-summary-row:active { transform: scale(0.985); }
      .row-right { display: flex; align-items: center; gap: 6px; }

      .kid-rings-grid { display: grid; gap: 4px; }
      .ring-tile-btn {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 2px;
        padding: 6px 2px;
        border-radius: var(--m3-radius-md);
        background: transparent;
        border: 1px solid transparent;
        font-family: inherit;
        cursor: pointer;
        transition: background var(--m3-effects-fast), border-color var(--m3-effects-fast), transform var(--m3-spatial-fast);
      }
      .ring-tile-btn:active { transform: scale(0.95); }
      .ring-tile-btn.selected { background: var(--m3-surface-high); border-color: var(--m3-primary); }
      .ring-wrap { position: relative; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; }
      .ring-svg { width: 100%; height: 100%; transform: rotate(-90deg); }
      .ring-val { position: absolute; font-size: 16px; }
      .ring-name { font-size: 12px; font-weight: 700; color: var(--m3-on-surface); }
      .ring-sub { font-size: 11px; color: var(--m3-on-surface-variant); font-variant-numeric: tabular-nums; }
      .ring-metrics { display: flex; align-items: center; justify-content: center; gap: 4px; flex-wrap: wrap; margin-top: 2px; }
      .ring-metric-chip {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        font-size: 10.5px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        padding: 1px 5px;
        border-radius: var(--m3-radius-full);
        background: var(--m3-surface-high);
        color: var(--m3-on-surface-variant);
      }
      .ring-metric-chip.stars.active { background: var(--m3-warn-soft); color: var(--m3-warn); }
      .ring-metric-chip.streak.active { background: color-mix(in srgb, #f97316 14%, transparent); color: #ea580c; }

      /* INLINE DRAWER */
      .chores-drawer {
        border-top: 1px dashed var(--m3-outline-variant);
        padding-top: 8px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .drawer-header { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .drawer-title-stack { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
      .drawer-title { font-size: 13px; font-weight: 700; color: var(--m3-on-surface); display: inline-flex; align-items: center; gap: 6px; }
      .drawer-sub { font-size: 11px; font-weight: 600; color: var(--m3-on-surface-variant); font-variant-numeric: tabular-nums; }
      .drawer-actions { display: flex; align-items: center; gap: 5px; }
      .drawer-manage-btn {
        padding: 5px 11px;
        min-height: 30px;
        border-radius: var(--m3-radius-full);
        border: 1px solid color-mix(in srgb, var(--m3-outline-variant) 65%, transparent);
        background: var(--m3-surface);
        color: var(--m3-on-surface);
        font-family: inherit;
        font-size: 11.5px;
        font-weight: 600;
        cursor: pointer;
        transition: border-radius var(--m3-spatial-fast), transform var(--m3-spatial-fast);
      }
      .drawer-manage-btn:active { border-radius: var(--m3-radius-sm); transform: scale(0.95); }
      .drawer-close-btn {
        background: transparent;
        border: none;
        width: 34px;
        height: 34px;
        border-radius: var(--m3-radius-full);
        padding: 0;
        color: var(--m3-on-surface-variant);
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition: border-radius var(--m3-spatial-fast), transform var(--m3-spatial-fast), background var(--m3-effects-fast);
      }
      .drawer-close-btn:hover { background: var(--m3-state-hover); color: var(--m3-on-surface); }
      .drawer-close-btn:active { background: var(--m3-state-press); border-radius: var(--m3-radius-md); transform: scale(0.92); }
      .drawer-list { max-height: 240px; overflow-y: auto; display: flex; flex-direction: column; gap: 6px; }
      .drawer-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 8px 10px;
        border-radius: var(--m3-radius-md);
        border: 1px solid color-mix(in srgb, var(--m3-outline-variant) 55%, transparent);
        background: var(--m3-surface);
      }
      .drawer-row-left { display: flex; align-items: center; gap: 8px; min-width: 0; }
      .drawer-emoji { font-size: 20px; flex-shrink: 0; }
      .drawer-row-title { font-size: 12.5px; font-weight: 700; color: var(--m3-on-surface); }
      .drawer-row-sub { font-size: 11px; color: var(--m3-on-surface-variant); }
      .drawer-empty { padding: 14px 8px; text-align: center; font-size: 12.5px; color: var(--m3-on-surface-variant); }

      /* CHIPS, PILLS & FOOTER */
      .kid-selector-pills { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; }
      .selector-label { font-size: 11.5px; font-weight: 700; color: var(--m3-on-surface-variant); }
      .kid-pick-pill {
        position: relative;
        overflow: hidden;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 6px 12px;
        min-height: 34px;
        border-radius: var(--m3-radius-full);
        font-family: inherit;
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
        border: 1px solid color-mix(in srgb, var(--m3-outline-variant) 65%, transparent);
        background: var(--m3-surface-high);
        color: var(--m3-on-surface);
        transition: border-radius var(--m3-spatial-fast), transform var(--m3-spatial-fast);
      }
      .kid-pick-pill:active { border-radius: var(--m3-radius-sm); transform: scale(0.95); }
      .kid-pick-pill.active { background: var(--kid-accent, var(--m3-primary)); border-color: var(--kid-accent, var(--m3-primary)); color: #ffffff; }
      .quick-chip {
        position: relative;
        overflow: hidden;
        padding: 6px 12px;
        min-height: 34px;
        border-radius: var(--m3-radius-full);
        font-family: inherit;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        border: 1px solid color-mix(in srgb, var(--m3-outline-variant) 65%, transparent);
        background: var(--m3-surface-high);
        color: var(--m3-on-surface);
        transition: border-radius var(--m3-spatial-fast), transform var(--m3-spatial-fast), background var(--m3-effects-fast);
      }
      .quick-chip:active:not(:disabled) { border-radius: var(--m3-radius-sm); transform: scale(0.95); }
      .quick-chip:disabled { opacity: 0.4; cursor: default; }
      .quick-chip.green { background: color-mix(in srgb, var(--m3-good) 16%, transparent); border-color: color-mix(in srgb, var(--m3-good) 40%, transparent); color: var(--m3-good); }
      .quick-chip.amber { background: color-mix(in srgb, var(--m3-warn) 16%, transparent); border-color: color-mix(in srgb, var(--m3-warn) 40%, transparent); color: var(--m3-warn); }
      .quick-chip.sky { background: color-mix(in srgb, var(--m3-info) 16%, transparent); border-color: color-mix(in srgb, var(--m3-info) 40%, transparent); color: var(--m3-info); }
      .quick-chip.danger { background: color-mix(in srgb, var(--m3-danger) 16%, transparent); border-color: color-mix(in srgb, var(--m3-danger) 40%, transparent); color: var(--m3-danger); }

      .engine-footer-strip {
        padding-top: 6px;
        border-top: 1px solid color-mix(in srgb, var(--m3-outline-variant) 60%, transparent);
        display: flex;
        flex-wrap: nowrap;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        min-width: 0;
      }
      .footer-chips {
        display: flex;
        align-items: center;
        flex-wrap: nowrap;
        gap: 5px;
        min-width: 0;
        flex: 1;
        overflow-x: auto;
        scrollbar-width: none;
        -ms-overflow-style: none;
      }
      .footer-chips::-webkit-scrollbar {
        display: none;
      }
      .footer-chip {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 4px 10px;
        min-height: 28px;
        border-radius: var(--m3-radius-full);
        border: 1px solid color-mix(in srgb, var(--m3-outline-variant) 60%, transparent);
        background: var(--m3-surface);
        color: var(--m3-on-surface-variant);
        font-family: inherit;
        font-size: 12px;
        font-weight: 600;
        white-space: nowrap;
        flex-shrink: 0;
        cursor: pointer;
        transition: border-radius var(--m3-spatial-fast), transform var(--m3-spatial-fast);
      }
      .footer-chip:active { border-radius: var(--m3-radius-sm); transform: scale(0.95); }
      .footer-chip.sky { background: color-mix(in srgb, var(--m3-info) 15%, transparent); border-color: color-mix(in srgb, var(--m3-info) 35%, transparent); color: var(--m3-info); }
      .footer-chip.amber { background: color-mix(in srgb, var(--m3-warn) 15%, transparent); border-color: color-mix(in srgb, var(--m3-warn) 38%, transparent); color: var(--m3-warn); }
      .footer-command-link {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        flex-shrink: 0;
        white-space: nowrap;
      }
      .footer-command-link, .inline-link-btn {
        background: none;
        border: none;
        padding: 4px 6px;
        border-radius: var(--m3-radius-sm);
        font-family: inherit;
        font-size: 12px;
        font-weight: 700;
        color: var(--m3-primary);
        cursor: pointer;
      }

      /* TOAST (M3 SNACKBAR), MODALS & M3 BASIC CONFIRM DIALOG */
      .card-toast {
        position: fixed;
        bottom: 16px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 10003;
        padding: 10px 16px;
        border-radius: 4px;
        background: var(--md-sys-color-inverse-surface, #303030);
        color: var(--md-sys-color-inverse-on-surface, #f5f5f5);
        font-size: 13px;
        font-weight: 500;
        max-width: calc(100vw - 32px);
        box-sizing: border-box;
        box-shadow: var(--md-sys-elevation-level3, 0 8px 24px rgba(0, 0, 0, 0.35));
        pointer-events: none;
      }
      @keyframes ha-popup-backdrop-fade-in { from { opacity: 0; } to { opacity: 1; } }
      @keyframes ha-popup-backdrop-fade-out { from { opacity: 1; } to { opacity: 0; } }
      @keyframes ha-popup-dialog-in { from { opacity: 0; transform: translateY(20px) scale(0.96); } to { opacity: 1; transform: translateY(0) scale(1); } }
      @keyframes ha-popup-dialog-out { from { opacity: 1; transform: translateY(0) scale(1); } to { opacity: 0; transform: translateY(12px) scale(0.97); } }
      @keyframes ha-popup-sheet-in { from { transform: translateY(100%); opacity: 0.5; } to { transform: translateY(0); opacity: 1; } }
      @keyframes ha-popup-sheet-out { from { transform: translateY(0); opacity: 1; } to { transform: translateY(100%); opacity: 0; } }

      .popup-overlay {
        position: fixed;
        inset: 0;
        background-color: var(--mdc-dialog-scrim-color, var(--dialog-backdrop-background, rgba(0, 0, 0, 0.32)));
        backdrop-filter: var(--ha-dialog-scrim-backdrop-filter, var(--dialog-backdrop-filter, none));
        -webkit-backdrop-filter: var(--ha-dialog-scrim-backdrop-filter, var(--dialog-backdrop-filter, none));
        display: flex;
        justify-content: center;
        align-items: center;
        padding: 16px;
        box-sizing: border-box;
        overscroll-behavior: contain;
        z-index: 9999;
        animation: ha-popup-backdrop-fade-in var(--m3-effects-default) forwards;
      }
      .popup-overlay.pin-overlay { z-index: 10001; }
      .popup-overlay.confirm-overlay { z-index: 10002; align-items: center; justify-content: center; padding: 16px; }
      .popup-overlay.closing { animation: ha-popup-backdrop-fade-out var(--m3-effects-fast) forwards; }
      .popup-content {
        background-color: var(--ha-dialog-surface-background, var(--m3-surface-high));
        padding: 16px 18px 20px;
        border-radius: var(--ha-dialog-border-radius, var(--m3-radius-card));
        width: 100%;
        max-width: 560px;
        max-height: 90vh;
        overflow: hidden;
        color: var(--m3-on-surface);
        display: flex;
        flex-direction: column;
        gap: 10px;
        box-shadow: var(--md-sys-elevation-level3, 0 16px 40px rgba(0, 0, 0, 0.35));
        border: none;
        box-sizing: border-box;
        animation: ha-popup-dialog-in var(--m3-spatial-default) forwards;
      }
      .popup-content.pin-dialog { max-width: 360px; }
      .popup-content.closing { animation: ha-popup-dialog-out var(--m3-effects-fast) forwards; }
      .drag-handle { display: none; }

      .m3-confirm-dialog {
        background-color: var(--ha-dialog-surface-background, var(--m3-surface-high));
        color: var(--m3-on-surface);
        border-radius: 28px;
        width: 100%;
        max-width: 340px;
        padding: 24px;
        box-sizing: border-box;
        box-shadow: var(--md-sys-elevation-level3, 0 16px 40px rgba(0, 0, 0, 0.35));
        display: flex;
        flex-direction: column;
        gap: 12px;
        animation: ha-popup-dialog-in var(--m3-spatial-default) forwards;
      }
      .m3-confirm-title {
        margin: 0;
        font-family: var(--ha-font-family-heading, var(--font-family, inherit));
        font-size: var(--md-sys-typescale-headline-small-size, 20px);
        font-weight: var(--md-sys-typescale-headline-small-weight, 600);
        color: var(--m3-on-surface);
      }
      .m3-confirm-body {
        margin: 0;
        font-size: var(--md-sys-typescale-body-medium-size, 14px);
        line-height: 1.45;
        color: var(--m3-on-surface-variant);
      }
      .m3-confirm-actions {
        display: flex;
        justify-content: flex-end;
        align-items: center;
        gap: 8px;
        margin-top: 6px;
      }
      .m3-btn-text {
        min-height: 40px;
        padding: 0 16px;
        border-radius: var(--m3-radius-full);
        border: none;
        background: transparent;
        color: var(--m3-primary);
        font-family: inherit;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        transition: border-radius var(--m3-spatial-fast), transform var(--m3-spatial-fast), background var(--m3-effects-fast);
      }
      .m3-btn-text:hover { background: var(--m3-state-hover); }
      .m3-btn-text:active { border-radius: var(--m3-radius-sm); transform: scale(0.96); }
      .m3-btn-filled {
        min-height: 40px;
        padding: 0 20px;
        border-radius: var(--m3-radius-full);
        border: none;
        background: var(--m3-primary);
        color: var(--m3-on-primary);
        font-family: inherit;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        transition: border-radius var(--m3-spatial-fast), transform var(--m3-spatial-fast), opacity var(--m3-effects-fast);
      }
      .m3-btn-filled.danger {
        background: var(--m3-error);
        color: #ffffff;
      }
      .m3-btn-filled:active { border-radius: var(--m3-radius-sm); transform: scale(0.96); }

      .m3-kid-picker-dialog { max-width: 380px; }
      .kid-picker-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
        max-height: 55vh;
        overflow-y: auto;
        padding: 2px;
      }
      .kid-picker-btn {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        width: 100%;
        min-height: 52px;
        padding: 8px 14px;
        border-radius: var(--m3-radius-md, 16px);
        background: var(--m3-surface);
        border: 1.5px solid color-mix(in srgb, var(--kid-accent, var(--m3-primary)) 32%, var(--m3-outline-variant));
        color: var(--m3-on-surface);
        font-family: inherit;
        cursor: pointer;
        text-align: left;
        transition: border-radius var(--m3-spatial-fast), transform var(--m3-spatial-fast), background var(--m3-effects-fast);
      }
      .kid-picker-btn:hover:not(:disabled) {
        background: color-mix(in srgb, var(--kid-accent, var(--m3-primary)) 12%, var(--m3-surface));
      }
      .kid-picker-btn:active:not(:disabled) {
        border-radius: var(--m3-radius-sm);
        transform: scale(0.98);
      }
      .kid-picker-btn:focus-visible {
        outline: 2px solid var(--m3-primary);
        outline-offset: 2px;
      }
      .kid-picker-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .kid-picker-left {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
      }
      .kid-picker-name {
        font-size: 15px;
        font-weight: 600;
        color: var(--m3-on-surface);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .kid-picker-meta {
        font-size: 12px;
        font-weight: 600;
        color: var(--m3-primary);
        background: color-mix(in srgb, var(--m3-primary) 12%, transparent);
        padding: 4px 10px;
        border-radius: var(--m3-radius-full);
        white-space: nowrap;
        flex-shrink: 0;
      }
      .kid-picker-meta.shortfall {
        color: var(--m3-on-surface-variant);
        background: var(--m3-surface-highest);
      }

      @media (max-width: 768px) {
        .popup-overlay:not(.confirm-overlay) { align-items: flex-end; padding: 0; }
        .popup-content {
          max-width: 100%;
          border-radius: var(--ha-dialog-border-radius, 28px) var(--ha-dialog-border-radius, 28px) 0 0;
          padding-bottom: max(24px, env(safe-area-inset-bottom, 24px));
          animation: ha-popup-sheet-in var(--m3-spatial-default) forwards;
        }
        .popup-content.closing { animation: ha-popup-sheet-out var(--m3-effects-fast) forwards; }
        .drag-handle {
          display: block;
          width: 32px;
          height: 4px;
          border-radius: var(--m3-radius-full);
          background: var(--ha-bottom-sheet-handle-color, var(--m3-on-surface-variant));
          opacity: 0.4;
          margin: -4px auto 10px;
          flex-shrink: 0;
        }
      }
      .popup-header {
        display: flex;
        align-items: center;
        justify-content: flex-start;
        gap: 10px;
        padding-bottom: 10px;
        border-bottom: 1px solid var(--m3-outline-variant);
        flex-shrink: 0;
      }
      .popup-header-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
      .popup-header h3 {
        margin: 0;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-family: var(--ha-font-family-heading, var(--font-family, inherit));
        font-size: var(--md-sys-typescale-title-large-size, 1.15rem);
        font-weight: var(--md-sys-typescale-emphasized-title-large-weight, 600);
        color: var(--ha-dialog-header-title-color, var(--m3-on-surface));
      }
      .popup-header-sub { font-size: 12px; color: var(--m3-on-surface-variant); font-variant-numeric: tabular-nums; }
      .close-button {
        background: transparent;
        border: none;
        width: 40px;
        height: 40px;
        padding: 0;
        cursor: pointer;
        color: var(--m3-on-surface-variant);
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: var(--m3-radius-full);
        flex-shrink: 0;
        transition: border-radius var(--m3-spatial-fast), transform var(--m3-spatial-fast), background var(--m3-effects-fast), color var(--m3-effects-fast);
      }
      .close-button:hover { background-color: var(--m3-state-hover); color: var(--m3-on-surface); }
      .close-button:active { background-color: var(--m3-state-press); border-radius: var(--m3-radius-md); transform: scale(0.92); }
      .close-button ha-icon { --mdc-icon-size: 20px; }

      .popup-tabs {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        background: transparent;
        padding: 0;
        gap: 2px;
        width: 100%;
        box-sizing: border-box;
      }
      .popup-tab {
        position: relative;
        overflow: hidden;
        min-width: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 3px;
        padding: 8px 4px;
        min-height: 40px;
        border-radius: 8px;
        background: var(--m3-surface-highest);
        border: 1px solid color-mix(in srgb, var(--m3-outline-variant) 45%, transparent);
        color: var(--m3-on-surface-variant);
        font-family: inherit;
        font-size: 0.72rem;
        line-height: 1.15;
        font-weight: 600;
        text-align: center;
        cursor: pointer;
        user-select: none;
        box-sizing: border-box;
        transition: border-radius var(--m3-spatial-fast), transform var(--m3-spatial-fast), background var(--m3-effects-fast), color var(--m3-effects-fast), border-color var(--m3-effects-fast);
      }
      .popup-tab:first-child {
        border-start-start-radius: var(--m3-radius-full);
        border-end-start-radius: var(--m3-radius-full);
      }
      .popup-tab:last-child {
        border-start-end-radius: var(--m3-radius-full);
        border-end-end-radius: var(--m3-radius-full);
      }
      .popup-tab:hover {
        color: var(--m3-on-surface);
        background: var(--m3-state-hover);
      }
      .popup-tab:active {
        border-radius: 10px;
        transform: scale(0.96);
      }
      .popup-tab ha-icon {
        --mdc-icon-size: 16px;
        flex-shrink: 0;
      }
      .popup-tab.active-tab {
        border-radius: var(--m3-radius-full);
        background: var(--m3-secondary-container);
        color: var(--m3-on-secondary-container);
        border-color: color-mix(in srgb, var(--m3-primary) 40%, transparent);
        font-weight: 700;
        box-shadow: var(--md-sys-elevation-level1, 0 2px 6px rgba(0, 0, 0, 0.14));
      }
      .quick-sheet-header {
        justify-content: space-between;
      }
      .quick-sheet-manage-btn {
        color: var(--m3-on-surface-variant);
      }
      .quick-sheet-switcher {
        display: flex;
        align-items: center;
        gap: 2px;
        overflow-x: auto;
        flex-shrink: 0;
        padding: 2px 0;
        width: 100%;
        box-sizing: border-box;
      }
      .quick-sheet-tab {
        position: relative;
        overflow: hidden;
        flex: 1 0 auto;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        padding: 8px 12px;
        min-height: 36px;
        border-radius: 8px;
        background: var(--m3-surface-highest);
        border: 1px solid color-mix(in srgb, var(--m3-outline-variant) 45%, transparent);
        color: var(--m3-on-surface-variant);
        font-family: inherit;
        font-size: 0.76rem;
        line-height: 1.15;
        font-weight: 600;
        white-space: nowrap;
        cursor: pointer;
        user-select: none;
        box-sizing: border-box;
        transition: border-radius var(--m3-spatial-fast), transform var(--m3-spatial-fast), background var(--m3-effects-fast), color var(--m3-effects-fast), border-color var(--m3-effects-fast);
      }
      .quick-sheet-tab > span {
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }
      .quick-sheet-tab:first-child {
        border-start-start-radius: var(--m3-radius-full);
        border-end-start-radius: var(--m3-radius-full);
      }
      .quick-sheet-tab:last-child {
        border-start-end-radius: var(--m3-radius-full);
        border-end-end-radius: var(--m3-radius-full);
      }
      .quick-sheet-tab:hover {
        color: var(--m3-on-surface);
        background: var(--m3-state-hover);
      }
      .quick-sheet-tab:active {
        border-radius: 10px;
        transform: scale(0.96);
      }
      .quick-sheet-tab.active-tab {
        border-radius: var(--m3-radius-full);
        background: var(--m3-secondary-container);
        color: var(--m3-on-secondary-container);
        border-color: color-mix(in srgb, var(--m3-primary) 40%, transparent);
        font-weight: 700;
        box-shadow: var(--md-sys-elevation-level1, 0 2px 6px rgba(0, 0, 0, 0.14));
      }
      .chores-drawer.chores-drawer-popup {
        margin-top: 0;
        padding: 0;
        border: none;
        background: transparent;
        box-shadow: none;
      }
      .popup-tab.active-tab ha-icon {
        color: var(--m3-on-secondary-container);
      }
      @media (max-width: 460px) {
        .popup-tabs {
          grid-template-columns: repeat(4, minmax(0, 1fr));
        }
        .popup-tab {
          padding: 7px 3px;
          font-size: 0.68rem;
        }
        .popup-tab ha-icon {
          --mdc-icon-size: 15px;
        }
      }
      .modal-scroll-area { overflow-y: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; max-height: 62vh; padding-right: 2px; }
      .modal-tab-body { display: flex; flex-direction: column; gap: 10px; }

      .passable-section-card {
        background: var(--m3-surface);
        border: 1px solid color-mix(in srgb, var(--m3-outline-variant) 55%, transparent);
        border-radius: var(--m3-radius-lg);
        padding: 11px 12px;
        display: flex;
        flex-direction: column;
        gap: 9px;
      }
      .passable-section-header { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
      .passable-section-header.wrap { flex-wrap: wrap; }
      .header-left-group { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
      .passable-section-title { font-size: 12px; font-weight: 800; letter-spacing: 0.04em; text-transform: uppercase; color: var(--m3-on-surface); }
      .editor-card { border-color: color-mix(in srgb, var(--m3-primary) 35%, transparent); background: color-mix(in srgb, var(--m3-primary) 6%, var(--m3-surface)); }
      .muted-hint { margin: 0; font-size: 12px; color: var(--m3-on-surface-variant); }
      .guide-banner {
        border-radius: var(--m3-radius-md);
        border: 1px solid color-mix(in srgb, var(--m3-info) 28%, transparent);
        background: color-mix(in srgb, var(--m3-info) 9%, var(--m3-surface));
        overflow: hidden;
      }
      .guide-header {
        width: 100%;
        background: none;
        border: none;
        padding: 9px 11px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        text-align: left;
        color: var(--m3-on-surface);
        font-family: inherit;
        font-size: 12px;
        line-height: 1.35;
        cursor: pointer;
      }
      .guide-title-wrap { flex: 1; min-width: 0; }
      .guide-toggle { font-size: 11.5px; font-weight: 700; color: var(--m3-primary); white-space: nowrap; }
      .guide-bullets {
        margin: 0;
        padding: 0 12px 9px 26px;
        display: flex;
        flex-direction: column;
        gap: 4px;
        font-size: 11.5px;
        line-height: 1.4;
        color: var(--m3-on-surface-variant);
      }
      .field-help {
        font-size: 11.5px;
        line-height: 1.38;
        color: var(--m3-on-surface-variant);
        padding: 6px 8px;
        border-radius: var(--m3-radius-sm);
        background: var(--m3-surface-high);
      }
      .two-col-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
      .icon-name-row { display: grid; grid-template-columns: 62px 1fr; gap: 8px; align-items: end; }
      .field-group { display: flex; flex-direction: column; gap: 4px; position: relative; }
      .field-label { font-size: 11.5px; font-weight: 700; color: var(--m3-on-surface-variant); }
      .field-input, .compact-select {
        width: 100%;
        min-height: 40px;
        box-sizing: border-box;
        padding: 8px 12px;
        border-radius: 4px;
        border: 1px solid var(--md-sys-color-outline, var(--m3-outline-variant, #79747e));
        background: transparent;
        color: var(--m3-on-surface);
        font-family: inherit;
        font-size: 13px;
        transition: border-color var(--m3-effects-fast), border-width var(--m3-effects-fast);
      }
      .field-input:focus, .compact-select:focus,
      .field-input:focus-visible, .compact-select:focus-visible {
        outline: none;
        border-color: var(--m3-primary);
        border-width: 2px;
        padding: 7px 11px;
      }
      .compact-select { width: auto; min-height: 36px; padding: 6px 12px; font-size: 12px; font-weight: 600; border-radius: 4px; }
      .compact-select:focus, .compact-select:focus-visible { padding: 5px 11px; }
      .mini-primary-btn {
        position: relative;
        overflow: hidden;
        padding: 6px 14px;
        min-height: 36px;
        border-radius: var(--m3-radius-full);
        border: none;
        background: var(--m3-primary);
        color: var(--m3-on-primary);
        font-family: inherit;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        transition: border-radius var(--m3-spatial-fast), transform var(--m3-spatial-fast);
      }
      .mini-primary-btn:active { border-radius: var(--m3-radius-sm); transform: scale(0.95); }
      .inline-link-btn.muted { color: var(--m3-on-surface-variant); }
      .emoji-picker-wrap { position: relative; }
      .emoji-trigger-btn {
        width: 100%;
        height: 36px;
        border-radius: var(--m3-radius-sm);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        border: 1px solid color-mix(in srgb, var(--m3-outline-variant) 70%, transparent);
        background: var(--m3-surface-highest);
        color: var(--m3-on-surface);
        font-size: 18px;
        cursor: pointer;
        padding: 0 6px;
      }
      .emoji-trigger-btn.open { border-color: var(--m3-primary); }
      .emoji-trigger-caret { font-size: 10px; color: var(--m3-on-surface-variant); }
      .emoji-popover {
        position: absolute;
        top: 40px;
        left: 0;
        z-index: 30;
        width: 224px;
        padding: 8px;
        border-radius: var(--m3-radius-md);
        background: var(--m3-surface-highest);
        border: 1px solid var(--m3-outline-variant);
        box-shadow: var(--md-sys-elevation-level3, 0 10px 28px rgba(0, 0, 0, 0.32));
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .emoji-popover-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 4px; }
      .emoji-popover-custom input { font-size: 12px; padding: 5px 8px; }
      ha-selector { display: block; width: 100%; }
      .preset-chips-row { display: flex; flex-wrap: wrap; gap: 5px; }
      .preset-chip, .emoji-chip, .tiny-preset-btn {
        padding: 5px 10px;
        min-height: 30px;
        border-radius: var(--m3-radius-full);
        border: 1px solid color-mix(in srgb, var(--m3-outline-variant) 65%, transparent);
        background: var(--m3-surface-high);
        color: var(--m3-on-surface);
        font-family: inherit;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        transition: border-radius var(--m3-spatial-fast), transform var(--m3-spatial-fast);
      }
      .preset-chip:active, .emoji-chip:active, .tiny-preset-btn:active { border-radius: var(--m3-radius-sm); transform: scale(0.95); }
      .emoji-chip.active { border-color: var(--m3-primary); background: var(--m3-primary-container); color: var(--m3-on-primary-container); }
      .color-swatches-row { display: flex; flex-wrap: wrap; gap: 7px; }
      .avatar-dropzone {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 12px;
        border-radius: var(--m3-radius-md);
        border: 1.5px dashed color-mix(in srgb, var(--m3-outline-variant) 85%, transparent);
        background: var(--m3-surface);
        cursor: pointer;
        transition: border-color var(--m3-effects-fast), background var(--m3-effects-fast), transform var(--m3-spatial-fast);
      }
      .avatar-dropzone:hover {
        border-color: var(--m3-primary);
        background: var(--m3-surface-high);
      }
      .avatar-dropzone.drag-over {
        border-color: var(--m3-primary);
        background: var(--m3-primary-container);
        transform: scale(0.99);
      }
      .avatar-dropzone.uploading { opacity: 0.7; pointer-events: none; }
      .avatar-dropzone-preview {
        width: 44px;
        height: 44px;
        border-radius: var(--m3-radius-full);
        border: 2px solid var(--m3-primary);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 22px;
        overflow: hidden;
        flex-shrink: 0;
      }
      .avatar-dropzone-preview img { width: 100%; height: 100%; object-fit: cover; }
      .avatar-dropzone-text { flex: 1; min-width: 0; }
      .avatar-dropzone-title { font-size: 13px; font-weight: 600; color: var(--m3-on-surface); }
      .avatar-dropzone-sub { font-size: 11.5px; color: var(--m3-on-surface-variant); margin-top: 2px; }
      .avatar-remove-btn {
        padding: 4px 10px;
        border-radius: var(--m3-radius-full);
        border: 1px solid color-mix(in srgb, var(--m3-outline-variant) 65%, transparent);
        background: var(--m3-surface-high);
        color: var(--m3-on-surface-variant);
        font-family: inherit;
        font-size: 11.5px;
        font-weight: 600;
        cursor: pointer;
        flex-shrink: 0;
      }
      .avatar-remove-btn:hover { color: var(--m3-danger); border-color: var(--m3-danger); }
      .color-swatch {
        width: 30px;
        height: 30px;
        border-radius: var(--m3-radius-full);
        border: 2px solid transparent;
        cursor: pointer;
        transition: transform var(--m3-spatial-fast);
      }
      .color-swatch.active { border-color: var(--m3-on-surface); transform: scale(1.12); }
      .day-chips { display: flex; justify-content: space-between; gap: 6px; }
      .day-chip {
        flex: 1;
        height: 36px;
        border-radius: var(--m3-radius-full);
        border: 1px solid color-mix(in srgb, var(--m3-outline-variant) 65%, transparent);
        background: var(--m3-surface-high);
        color: var(--m3-on-surface-variant);
        font-family: inherit;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        transition: border-radius var(--m3-spatial-fast), transform var(--m3-spatial-fast), background var(--m3-effects-fast);
      }
      .day-chip:active { border-radius: var(--m3-radius-sm); transform: scale(0.93); }
      .day-chip.selected { background: var(--m3-primary); border-color: var(--m3-primary); color: var(--m3-on-primary); }
      .primary-cta-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 10px 16px;
        min-height: 40px;
        border-radius: var(--m3-radius-full);
        font-family: inherit;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        border: none;
        background: var(--m3-primary);
        color: var(--m3-on-primary);
        transition: border-radius var(--m3-spatial-fast), transform var(--m3-spatial-fast);
      }
      .primary-cta-btn:active { border-radius: var(--m3-radius-sm); transform: scale(0.97); }
      .icon-mini-btn {
        width: 34px;
        height: 34px;
        border-radius: var(--m3-radius-full);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border: 1px solid color-mix(in srgb, var(--m3-outline-variant) 65%, transparent);
        background: var(--m3-surface-high);
        color: var(--m3-on-surface-variant);
        cursor: pointer;
        padding: 0;
        transition: border-radius var(--m3-spatial-fast), transform var(--m3-spatial-fast), background var(--m3-effects-fast);
      }
      .icon-mini-btn:hover { background: var(--m3-surface-highest); color: var(--m3-on-surface); }
      .icon-mini-btn:active { border-radius: var(--m3-radius-sm); transform: scale(0.92); }
      .icon-mini-btn.danger { color: var(--m3-danger); }
      .switch-control-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
      .switch-title { font-size: 13px; font-weight: 700; color: var(--m3-on-surface); }
      .switch-sub { font-size: 11.5px; color: var(--m3-on-surface-variant); }
      .m3-switch {
        width: 52px;
        height: 32px;
        border-radius: var(--m3-radius-full);
        border: 2px solid var(--md-sys-color-outline, var(--m3-outline-variant, #79747e));
        background: var(--m3-surface-highest);
        position: relative;
        cursor: pointer;
        padding: 0;
        box-sizing: border-box;
        flex-shrink: 0;
        transition: background var(--m3-effects-fast), border-color var(--m3-effects-fast);
      }
      .m3-switch.on { background: var(--m3-primary); border-color: var(--m3-primary); }
      .m3-knob {
        position: absolute;
        top: 50%;
        left: 6px;
        width: 16px;
        height: 16px;
        border-radius: var(--m3-radius-full);
        background: var(--md-sys-color-outline, var(--m3-outline-variant, #79747e));
        transform: translateY(-50%);
        transition: transform var(--m3-spatial-fast), width var(--m3-spatial-fast), height var(--m3-spatial-fast), background var(--m3-effects-fast);
      }
      .m3-switch:active .m3-knob { width: 28px; height: 28px; left: 0; }
      .m3-switch.on .m3-knob {
        width: 24px;
        height: 24px;
        background: var(--m3-on-primary, #ffffff);
        transform: translate(18px, -50%);
      }
      .m3-switch.on:active .m3-knob {
        width: 28px;
        height: 28px;
        left: 6px;
        transform: translate(16px, -50%);
      }
      .segmented-tabs {
        display: flex;
        gap: 2px;
        padding: 0;
        border-radius: 0;
        background: transparent;
        width: 100%;
      }
      .seg-tab {
        position: relative;
        overflow: hidden;
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 8px 10px;
        min-height: 40px;
        border-radius: 8px;
        border: none;
        background: var(--m3-surface-high);
        color: var(--m3-on-surface-variant);
        font-family: inherit;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        transition: border-radius var(--m3-spatial-fast), transform var(--m3-spatial-fast), background var(--m3-effects-fast), color var(--m3-effects-fast);
      }
      .seg-tab:first-child {
        border-top-left-radius: var(--m3-radius-full);
        border-bottom-left-radius: var(--m3-radius-full);
      }
      .seg-tab:last-child {
        border-top-right-radius: var(--m3-radius-full);
        border-bottom-right-radius: var(--m3-radius-full);
      }
      .seg-tab:active { transform: scale(0.96); }
      .seg-tab.active.sky {
        border-radius: var(--m3-radius-full);
        background: var(--m3-primary);
        color: var(--m3-on-primary);
      }

      /* PIN KEYPAD */
      .pin-dots-row { display: flex; justify-content: center; gap: 10px; padding: 10px 0 4px; }
      .pin-dot { width: 12px; height: 12px; border-radius: var(--m3-radius-full); border: 1.5px solid var(--m3-on-surface-variant); }
      .pin-dot.filled { background: var(--m3-primary); border-color: var(--m3-primary); }
      .pin-error-text { text-align: center; color: var(--m3-danger); font-size: 12px; font-weight: 700; }
      .pin-keypad { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
      .pin-key {
        height: 48px;
        border-radius: var(--m3-radius-md);
        border: 1px solid color-mix(in srgb, var(--m3-outline-variant) 65%, transparent);
        background: var(--m3-surface);
        color: var(--m3-on-surface);
        font-family: inherit;
        font-size: 18px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        cursor: pointer;
        transition: border-radius var(--m3-spatial-fast), transform var(--m3-spatial-fast), background var(--m3-effects-fast);
      }
      .pin-key:hover { background: var(--m3-surface-highest); }
      .pin-key:active { border-radius: var(--m3-radius-sm); transform: scale(0.94); }
      .pin-key.submit { background: var(--m3-primary); border-color: var(--m3-primary); color: var(--m3-on-primary); font-size: 14px; }
      .pin-key.fn { font-size: 16px; }

      @media (prefers-reduced-motion: reduce) {
        *,
        *::before,
        *::after {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
        }
        .confetti-layer { display: none; }
      }
    `;
  }
}

class PassableChoresCardEditor extends LitElement {
  static get properties() {
    return {
      hass: { attribute: false },
      config: { state: true },
      _users: { state: true },
    };
  }

  constructor() {
    super();
    this._users = [];
    this._usersLoaded = false;
  }

  connectedCallback() {
    super.connectedCallback();
    this._fetchUsers();
  }

  updated(changedProps) {
    super.updated && super.updated(changedProps);
    if (changedProps.has("hass") && this.hass && !this._usersLoaded) {
      this._fetchUsers();
    }
  }

  async _fetchUsers() {
    if (!this.hass || this._usersLoaded) return;
    this._usersLoaded = true;
    try {
      const users = await this.hass.connection.sendMessagePromise({
        type: "config/auth/list",
      });
      if (Array.isArray(users)) {
        this._users = users
          .filter((u) => !u.system_generated && u.is_active !== false)
          .map((u) => ({
            id: u.id,
            name: u.name || u.id,
            is_admin: Boolean(u.is_admin),
          }));
      }
    } catch (_err) {
      if (this.hass.user?.id) {
        this._users = [
          {
            id: this.hass.user.id,
            name: this.hass.user.name || "Current User",
            is_admin: Boolean(this.hass.user.is_admin),
          },
        ];
      }
    }
  }

  setConfig(config) {
    this.config = { ...config };
  }

  _updateConfig(patch) {
    const next = { ...(this.config || {}), ...patch };
    this.config = next;
    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: next },
        bubbles: true,
        composed: true,
      })
    );
  }

  _toggleAdminUser(userId, enabled) {
    const current = new Set(Array.isArray(this.config?.admin_users) ? this.config.admin_users : []);
    if (enabled) current.add(userId);
    else current.delete(userId);
    this._updateConfig({ admin_users: Array.from(current) });
  }

  render() {
    if (!this.hass || !this.config) return html``;
    const c = this.config;
    const adminVis =
      ["everyone", "admins_only", "selected_users", "hidden"].includes(c.admin_visibility)
        ? c.admin_visibility
        : c.hide_admin_setup
          ? "hidden"
          : Array.isArray(c.admin_users) && c.admin_users.length > 0
            ? "selected_users"
            : "everyone";
    const selectedUsers = Array.isArray(c.admin_users) ? c.admin_users : [];

    return html`
      <div class="editor-container">
        <div class="section-box">
          <h3>Appearance & Layout</h3>
          <ha-textfield
            label="Card Title"
            .value=${c.title ?? "Family Chores"}
            @input=${(ev) => this._updateConfig({ title: ev.target.value })}
          ></ha-textfield>
          <ha-textfield
            label="Card Subtitle"
            .value=${c.subtitle ?? "Smart Chores, Streaks & Screen Unlocks"}
            @input=${(ev) => this._updateConfig({ subtitle: ev.target.value })}
          ></ha-textfield>

          <div class="form-group">
            <label class="form-label">Display Mode</label>
            <select class="custom-select" .value=${c.display_mode || "summary"} @change=${(ev) => this._updateConfig({ display_mode: ev.target.value })}>
              <option value="summary" ?selected=${(c.display_mode || "summary") === "summary"}>Summary Card + Popup Command Center (Recommended)</option>
              <option value="full" ?selected=${c.display_mode === "full"}>Full Embedded Command Center</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Layout Style</label>
            <select class="custom-select" .value=${c.layout || "board"} @change=${(ev) => this._updateConfig({ layout: ev.target.value })}>
              <option value="board" ?selected=${(c.layout || "board") === "board"}>Kid Columns Board (Recommended)</option>
              <option value="tiles" ?selected=${c.layout === "tiles"}>Compact Kid Tiles</option>
              <option value="rows" ?selected=${c.layout === "rows"}>Stacked Kid Rows</option>
              <option value="rings" ?selected=${c.layout === "rings"}>Circular Progress Rings</option>
            </select>
          </div>

          ${c.layout === "tiles"
            ? html`
                <div class="form-group">
                  <label class="form-label">Tile Columns</label>
                  <select
                    class="custom-select"
                    .value=${String(c.tile_columns ?? "auto")}
                    @change=${(ev) => {
                      const val = ev.target.value;
                      this._updateConfig({ tile_columns: val === "auto" ? "auto" : Number(val) });
                    }}
                  >
                    <option value="auto" ?selected=${(c.tile_columns ?? "auto") === "auto"}>Auto (Responsive — 2 on phones, 3+ on wall panels)</option>
                    <option value="2" ?selected=${Number(c.tile_columns) === 2}>2 Columns</option>
                    <option value="3" ?selected=${Number(c.tile_columns) === 3}>3 Columns</option>
                    <option value="4" ?selected=${Number(c.tile_columns) === 4}>4 Columns</option>
                    <option value="1" ?selected=${Number(c.tile_columns) === 1}>1 Column</option>
                  </select>
                </div>
              `
            : ""}

          <div class="form-group">
            <label class="form-label">Chore Tile Size</label>
            <select class="custom-select" .value=${c.tile_size || "large"} @change=${(ev) => this._updateConfig({ tile_size: ev.target.value })}>
              <option value="large" ?selected=${(c.tile_size || "large") === "large"}>Large Picture / Emoji Tiles (Kid-Friendly)</option>
              <option value="compact" ?selected=${c.tile_size === "compact"}>Compact Rows</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Item Click Behavior</label>
            <select class="custom-select" .value=${c.detail_mode || "expand"} @change=${(ev) => this._updateConfig({ detail_mode: ev.target.value })}>
              <option value="expand" ?selected=${(c.detail_mode || "expand") === "expand"}>Expand Inline (Best for Phones)</option>
              <option value="popup" ?selected=${c.detail_mode === "popup"}>Open Popup (Best for Wall Dashboards)</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Alert Chips Layout</label>
            <select class="custom-select" .value=${["auto", "strip", "compact", "badge"].includes(String(c.alert_layout || "auto").toLowerCase()) ? String(c.alert_layout || "auto").toLowerCase() : "auto"} @change=${(ev) => this._updateConfig({ alert_layout: ev.target.value })}>
              <option value="auto">Auto (Follows Detail Mode)</option>
              <option value="strip">Full-Width Alert Strip</option>
              <option value="compact">Compact Priority Chip (+N)</option>
              <option value="badge">Icon Corner Badge</option>
            </select>
          </div>

          <div class="switch-row">
            <label class="form-label">Show Card Header</label>
            <ha-switch .checked=${c.show_header === true} @change=${(ev) => this._updateConfig({ show_header: ev.target.checked })}></ha-switch>
          </div>
          <div class="switch-row">
            <label class="form-label">Show Top Summary Strip</label>
            <ha-switch .checked=${c.show_summary_strip !== false} @change=${(ev) => this._updateConfig({ show_summary_strip: ev.target.checked })}></ha-switch>
          </div>
          <div class="switch-row">
            <label class="form-label">Show Bottom Footer Strip</label>
            <ha-switch .checked=${c.show_footer_strip !== false} @change=${(ev) => this._updateConfig({ show_footer_strip: ev.target.checked })}></ha-switch>
          </div>
          <div class="switch-row">
            <label class="form-label">Hide Kids With 0 Chores Today</label>
            <ha-switch .checked=${c.hide_inactive_kids !== false} @change=${(ev) => this._updateConfig({ hide_inactive_kids: ev.target.checked })}></ha-switch>
          </div>
        </div>

        <div class="section-box">
          <h3>Wall Panel & Access Control</h3>
          <div class="form-group">
            <label class="form-label">Parental PIN Requirement</label>
            <select
              class="custom-select"
              .value=${String(c.require_pin ?? "auto")}
              @change=${(ev) => {
                const v = ev.target.value;
                this._updateConfig({ require_pin: v === "true" ? true : v === "false" ? false : "auto" });
              }}
            >
              <option value="auto" ?selected=${String(c.require_pin ?? "auto") === "auto"}>Auto (Use Integration PIN Settings)</option>
              <option value="true" ?selected=${String(c.require_pin ?? "auto") === "true"}>Always Enforce on This Card</option>
              <option value="false" ?selected=${String(c.require_pin ?? "auto") === "false"}>Bypass on This Card (Trusted Parent View)</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Admin Setup Controls Visibility</label>
            <select
              class="custom-select"
              .value=${adminVis}
              @change=${(ev) => {
                const val = ev.target.value;
                this._updateConfig({ admin_visibility: val, hide_admin_setup: val === "hidden" });
              }}
            >
              <option value="everyone" ?selected=${adminVis === "everyone"}>Everyone</option>
              <option value="admins_only" ?selected=${adminVis === "admins_only"}>Home Assistant Admins Only</option>
              <option value="selected_users" ?selected=${adminVis === "selected_users"}>Selected Users Only</option>
              <option value="hidden" ?selected=${adminVis === "hidden"}>Hidden (Always Kiosk)</option>
            </select>
          </div>

          ${adminVis === "selected_users"
            ? html`
                <div class="users-checklist">
                  <div class="users-help">Select users who can view Command Center & admin controls (like HA's Visibility → User tab):</div>
                  ${this._users.length === 0
                    ? html`<div class="users-help">No active users loaded.</div>`
                    : this._users.map(
                        (u) => html`
                          <div class="user-check-row">
                            <div class="user-check-info">
                              <ha-icon icon="mdi:account-circle-outline" style="--mdc-icon-size:18px;"></ha-icon>
                              <span>${u.name}</span>
                              ${u.is_admin ? html`<span class="user-role-tag">Admin</span>` : ""}
                            </div>
                            <ha-switch
                              .checked=${selectedUsers.includes(u.id) || selectedUsers.includes(u.name)}
                              @change=${(ev) => this._toggleAdminUser(u.id, ev.target.checked)}
                            ></ha-switch>
                          </div>
                        `
                      )}
                </div>
              `
            : ""}
        </div>
      </div>
    `;
  }

  static get styles() {
    return css`
      :host {
        display: block;
        font-family: var(--ha-font-family-body, var(--font-family, inherit));
      }
      .editor-container { display: flex; flex-direction: column; gap: 14px; padding: 8px 0; }
      .section-box {
        background: var(--md-sys-color-surface-container, rgba(128, 128, 128, 0.08));
        border: 1px solid var(--md-sys-color-outline-variant, var(--divider-color, rgba(128, 128, 128, 0.18)));
        border-radius: var(--md-sys-shape-corner-large, 16px);
        padding: 14px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .section-box h3 {
        margin: 0;
        font-family: var(--ha-font-family-heading, var(--font-family, inherit));
        font-size: 0.95rem;
        font-weight: 700;
        color: var(--md-sys-color-primary, var(--primary-color));
      }
      .switch-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
      .form-group { display: flex; flex-direction: column; gap: 6px; }
      .form-label { font-size: 0.9rem; font-weight: 600; color: var(--md-sys-color-on-surface, var(--primary-text-color)); }
      .custom-select {
        width: 100%;
        padding: 10px 12px;
        border-radius: var(--md-sys-shape-corner-small, 8px);
        border: 1px solid var(--md-sys-color-outline-variant, var(--divider-color, rgba(128, 128, 128, 0.25)));
        background: var(--md-sys-color-surface-container-highest, var(--card-background-color, rgba(128, 128, 128, 0.12)));
        color: var(--md-sys-color-on-surface, var(--primary-text-color));
        font-family: inherit;
        font-size: 0.95rem;
      }
      .custom-select:focus-visible {
        outline: var(--wa-focus-ring, 3px solid var(--md-sys-color-secondary, var(--primary-color)));
        outline-offset: 2px;
      }
      .users-checklist {
        border-top: 1px solid var(--md-sys-color-outline-variant, var(--divider-color, rgba(128, 128, 128, 0.2)));
        padding-top: 8px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .users-help { font-size: 12px; color: var(--md-sys-color-on-surface-variant, var(--secondary-text-color)); }
      .user-check-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 4px 2px; }
      .user-check-info { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 500; color: var(--md-sys-color-on-surface, var(--primary-text-color)); }
      .user-role-tag {
        font-size: 10.5px;
        font-weight: 700;
        padding: 2px 8px;
        border-radius: var(--md-sys-shape-corner-full, 9999px);
        background: var(--md-sys-color-primary-container, color-mix(in srgb, var(--primary-color, #0284c7) 16%, transparent));
        color: var(--md-sys-color-on-primary-container, var(--primary-color, #0284c7));
      }
    `;
  }
}

if (!customElements.get("passable-chores-card")) {
  customElements.define("passable-chores-card", PassableChoresCard);
}
if (!customElements.get("passable-chores-card-editor")) {
  customElements.define("passable-chores-card-editor", PassableChoresCardEditor);
}

window.customCards = window.customCards || [];
window.customCards.push({
  type: "passable-chores-card",
  name: "Passable Chores Card",
  description:
    "Passable design-system kids chore board with large emoji tiles, streaks, star rewards, parent approval, and Screen Time Engine unlocks.",
  preview: true,
  documentationURL: "https://github.com/GBear09/passable-smart-chores-engine",
});
