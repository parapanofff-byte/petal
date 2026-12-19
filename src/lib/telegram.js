/**
 * telegram.js — thin, crash-proof wrapper around window.Telegram.WebApp.
 *
 * The official script (loaded in index.html) does the work; this wrapper makes
 * every call safe outside Telegram (plain browser / local dev) and on older
 * Telegram clients that lack newer methods.
 */

export const tg = typeof window !== 'undefined' ? window.Telegram?.WebApp : undefined;

/** True when running inside a Telegram client (not a plain browser tab). */
export const inTelegram = !!(tg && tg.initData);

const supports = (v) => {
  try { return !!tg?.isVersionAtLeast?.(v); } catch { return false; }
};

export function initTelegram() {
  if (!tg) return;
  try {
    tg.ready();
    tg.expand();
    if (supports('7.7')) tg.disableVerticalSwipes?.();
  } catch { /* ignore */ }
}

export function applyTheme() {
  const dark = tg?.colorScheme === 'dark' ||
    (!inTelegram && window.matchMedia?.('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', !!dark);
  const bg = dark ? '#1F181E' : '#FFF7F3';
  try {
    if (supports('6.1')) { tg.setHeaderColor(bg); tg.setBackgroundColor(bg); }
    if (supports('7.10')) tg.setBottomBarColor?.(bg);
  } catch { /* ignore */ }
  return dark;
}

export function onThemeChange(cb) {
  try { tg?.onEvent?.('themeChanged', cb); } catch { /* ignore */ }
  return () => { try { tg?.offEvent?.('themeChanged', cb); } catch { /* ignore */ } };
}

export function tgUser() {
  return tg?.initDataUnsafe?.user || null;
}

// ── Haptics ──────────────────────────────────────────────
export const haptic = {
  tap: () => { try { tg?.HapticFeedback?.impactOccurred('light'); } catch { /* */ } },
  medium: () => { try { tg?.HapticFeedback?.impactOccurred('medium'); } catch { /* */ } },
  select: () => { try { tg?.HapticFeedback?.selectionChanged(); } catch { /* */ } },
  success: () => { try { tg?.HapticFeedback?.notificationOccurred('success'); } catch { /* */ } },
  warn: () => { try { tg?.HapticFeedback?.notificationOccurred('warning'); } catch { /* */ } },
};

// ── Links ────────────────────────────────────────────────
/** Opens a t.me link inside Telegram (chat with the bot, share sheet...). */
export function openTgLink(url) {
  if (inTelegram && supports('6.1')) {
    try { tg.openTelegramLink(url); return; } catch { /* fall through */ }
  }
  window.open(url, '_blank', 'noopener');
}

/** Opens an external https link in the system browser. */
export function openExternal(url) {
  if (inTelegram) {
    try { tg.openLink(url); return; } catch { /* fall through */ }
  }
  window.open(url, '_blank', 'noopener');
}

/** Telegram's "share to chat" picker with prefilled text. */
export function shareToChat(text, url = '') {
  const link = `https://t.me/share/url?url=${encodeURIComponent(url || ' ')}&text=${encodeURIComponent(text)}`;
  openTgLink(link);
}

// ── Dialogs ──────────────────────────────────────────────
export function confirmDialog(message) {
  return new Promise((resolve) => {
    if (inTelegram && supports('6.2')) {
      try { tg.showConfirm(message, (ok) => resolve(!!ok)); return; } catch { /* fall through */ }
    }
    resolve(window.confirm(message));
  });
}

export function alertDialog(message) {
  return new Promise((resolve) => {
    if (inTelegram && supports('6.2')) {
      try { tg.showAlert(message, () => resolve()); return; } catch { /* fall through */ }
    }
    window.alert(message);
    resolve();
  });
}

// ── Back button (for bottom sheets / sub-screens) ───────
export function bindBackButton(active, onBack) {
  // implemented as a plain function so it can be called from a React effect
  if (!tg?.BackButton || !supports('6.1')) return () => {};
  if (!active) return () => {};
  const handler = () => onBack();
  try {
    tg.BackButton.onClick(handler);
    tg.BackButton.show();
  } catch { /* ignore */ }
  return () => {
    try { tg.BackButton.offClick(handler); tg.BackButton.hide(); } catch { /* ignore */ }
  };
}

// ── CloudStorage (free per-user backup on Telegram's servers) ──
export const cloudAvailable = () => inTelegram && supports('6.9') && !!tg.CloudStorage;

const cs = (method, ...args) => new Promise((resolve, reject) => {
  try {
    tg.CloudStorage[method](...args, (err, res) => (err ? reject(new Error(String(err))) : resolve(res)));
  } catch (e) { reject(e); }
});

export const cloud = {
  set: (key, value) => cs('setItem', key, value),
  get: (key) => cs('getItem', key),
  getMany: (keys) => cs('getItems', keys),
  remove: (keys) => cs('removeItems', keys),
  keys: () => cs('getKeys'),
};

// ── Permission for the bot to message her (needed for her own reminders) ──
export function requestWriteAccess() {
  return new Promise((resolve) => {
    const u = tg?.initDataUnsafe?.user;
    if (!inTelegram || u?.allows_write_to_pm || !supports('6.9') || !tg.requestWriteAccess) { resolve(true); return; }
    try { tg.requestWriteAccess((ok) => resolve(!!ok)); } catch { resolve(false); }
  });
}

/** start_param of the launch link (t.me/<bot>/<app>?startapp=…), if any. */
export const startParam = () => tg?.initDataUnsafe?.start_param || '';
