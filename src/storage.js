const SAVE_KEY = "icebench-gm-save";
const SAVE_VERSION = 1;

function canUseStorage() {
  try {
    return typeof window !== "undefined" && !!window.localStorage;
  } catch {
    return false;
  }
}

export function saveGame(state) {
  if (!canUseStorage()) return { ok: false, message: "Storage unavailable." };
  try {
    const payload = {
      version: SAVE_VERSION,
      savedAt: new Date().toISOString(),
      state
    };
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    return { ok: true, message: "Game saved." };
  } catch {
    return { ok: false, message: "Save failed." };
  }
}

export function loadGame() {
  if (!canUseStorage()) return { ok: false, message: "Storage unavailable.", state: null };

  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return { ok: false, message: "No save found.", state: null };

    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== SAVE_VERSION || !parsed.state) {
      return { ok: false, message: "Save version mismatch.", state: null };
    }

    return { ok: true, message: "Save loaded.", state: parsed.state, savedAt: parsed.savedAt };
  } catch {
    return { ok: false, message: "Load failed.", state: null };
  }
}

export function deleteSave() {
  if (!canUseStorage()) return { ok: false, message: "Storage unavailable." };
  try {
    window.localStorage.removeItem(SAVE_KEY);
    return { ok: true, message: "Save cleared." };
  } catch {
    return { ok: false, message: "Unable to clear save." };
  }
}
