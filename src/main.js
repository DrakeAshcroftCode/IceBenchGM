import {
  createGameStateFromSetup,
  hydrateState,
  simulateDay,
  simulateToNextGame,
  signFreeAgent,
  releasePlayer,
  setLineup,
  setTeamLeadership,
  claimWaiver,
  proposeTrade,
  acceptTradeOffer,
  declineTradeOffer,
  declareRivalry,
  dismissRivalryPrompt,
  endRivalry,
  setTrainingPlan,
  setPlayerTrainingDrill,
  hireStaff,
  setBusinessSettings,
  formatMoney,
  getLeagueTeams,
  getFranchiseTemplates,
  getFranchisePlayerDatabase,
  findPlayerById,
  validateRosterPlayable,
  estimateOverallFromAttributes,
  estimateContractFromProfile,
  RINK_MODEL,
  TRAINING_FOCUS_OPTIONS,
  TRAINING_INTENSITY_OPTIONS,
  TRAINING_TARGET_OPTIONS,
  TRAINING_DRILL_OPTIONS,
  STAFF_ROLES,
  STAFF_LEVEL_LABELS
} from "./engine.js";
import { saveGame, loadGame, deleteSave } from "./storage.js";
import ibgLogo from "./assets/IBG.png";

const app = document.getElementById("app");
const THEME_KEY = "icebench-theme";
const SETTINGS_KEY = "icebench-settings";

const SPEED_OPTIONS = [
  { value: 0.05, label: "0.05x" },
  { value: 0.1, label: "0.1x" },
  { value: 0.25, label: "0.25x" },
  { value: 0.5, label: "0.5x" },
  { value: 1, label: "1x" },
  { value: 2, label: "2x" },
  { value: 4, label: "4x" },
  { value: 8, label: "8x" }
];

const BROADCAST_STYLE_OPTIONS = [
  { value: "neutral", label: "Neutral" },
  { value: "homer", label: "Home Call" },
  { value: "canadian", label: "Old-School Canadian" },
  { value: "analytics", label: "Analytics Desk" }
];

const loaded = loadGame();
let state = loaded.ok ? hydrateState(loaded.state) : null;
let franchiseTemplates = getFranchiseTemplates();
let franchisePool = getFranchisePlayerDatabase();
const storedTheme = (() => {
  try {
    return window.localStorage.getItem(THEME_KEY);
  } catch {
    return null;
  }
})();

function normaliseSpeedSetting(value, fallback = 1) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return SPEED_OPTIONS.some((opt) => opt.value === n) ? n : fallback;
}

const DEFAULT_SETTINGS = {
  defaultSimSpeed: 1,
  broadcastStyle: "neutral",
  autoOpenMatchCentre: true,
  reduceMotion: false,
  confirmRiskyActions: true,
  allowCheating: true
};

function loadSettingsModel() {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return { ...DEFAULT_SETTINGS };
    return {
      defaultSimSpeed: normaliseSpeedSetting(parsed.defaultSimSpeed, DEFAULT_SETTINGS.defaultSimSpeed),
      broadcastStyle: BROADCAST_STYLE_OPTIONS.some((opt) => opt.value === parsed.broadcastStyle)
        ? parsed.broadcastStyle
        : DEFAULT_SETTINGS.broadcastStyle,
      autoOpenMatchCentre: parsed.autoOpenMatchCentre !== false,
      reduceMotion: Boolean(parsed.reduceMotion),
      confirmRiskyActions: parsed.confirmRiskyActions !== false,
      allowCheating: parsed.allowCheating !== false
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function persistSettingsModel(settings) {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage write issues
  }
}

let appSettings = loadSettingsModel();

const TEAM_SYMBOL_OPTIONS = [
  { id: "anchor", label: "Anchor", glyph: "⚓" },
  { id: "bolt", label: "Bolt", glyph: "⚡" },
  { id: "mountain", label: "Mountain", glyph: "▲" },
  { id: "wing", label: "Wing", glyph: "✦" },
  { id: "crown", label: "Crown", glyph: "♛" },
  { id: "trident", label: "Trident", glyph: "🔱" },
  { id: "compass", label: "Compass", glyph: "✧" },
  { id: "flame", label: "Flame", glyph: "🔥" },
  { id: "shield", label: "Shield", glyph: "⬟" },
  { id: "wave", label: "Wave", glyph: "≈" },
  { id: "claw", label: "Claw", glyph: "✢" },
  { id: "star", label: "Star", glyph: "★" },
  { id: "hammer", label: "Hammer", glyph: "⚒" },
  { id: "fox", label: "Fox", glyph: "❖" },
  { id: "moon", label: "Moon", glyph: "☾" },
  { id: "skate", label: "Skate", glyph: "⛸" },
  { id: "blade", label: "Blade", glyph: "✶" }
];

const CUSTOM_PLAYER_TEMPLATES = [
  {
    id: "balanced-forward",
    label: "Balanced Forward",
    values: {
      pos: "C",
      handedness: "L",
      shooting: 71,
      passing: 71,
      skating: 71,
      defense: 68,
      physical: 67,
      faceoff: 72,
      reflexes: 66,
      positioning: 66,
      reboundControl: 64,
      puckTracking: 65
    },
    bio: "Reliable two-way forward template with balanced puck skills."
  },
  {
    id: "strong-shooter",
    label: "Strong Shooter",
    values: {
      pos: "RW",
      handedness: "R",
      shooting: 84,
      passing: 67,
      skating: 76,
      defense: 58,
      physical: 70,
      faceoff: 55
    },
    bio: "Shooter-first winger built to finish quickly from the circles."
  },
  {
    id: "playmaker",
    label: "Playmaker",
    values: {
      pos: "C",
      handedness: "L",
      shooting: 66,
      passing: 84,
      skating: 76,
      defense: 64,
      physical: 60,
      faceoff: 78
    },
    bio: "Creative distributor template suited for line-driving centres."
  },
  {
    id: "power-forward",
    label: "Power Forward",
    values: {
      pos: "LW",
      handedness: "L",
      shooting: 78,
      passing: 65,
      skating: 72,
      defense: 64,
      physical: 86,
      faceoff: 58
    },
    bio: "Heavy puck-protection winger built for net-front play."
  },
  {
    id: "shutdown-defender",
    label: "Shutdown Defender",
    values: {
      pos: "D",
      handedness: "L",
      shooting: 58,
      passing: 67,
      skating: 70,
      defense: 86,
      physical: 82,
      faceoff: 45
    },
    bio: "Defensive specialist template focused on gap control and contact."
  },
  {
    id: "offensive-defender",
    label: "Offensive Defender",
    values: {
      pos: "D",
      handedness: "R",
      shooting: 73,
      passing: 82,
      skating: 79,
      defense: 70,
      physical: 64,
      faceoff: 42
    },
    bio: "Puck-moving defender template built for transition and setup play."
  },
  {
    id: "hybrid-goalie",
    label: "Hybrid Goalie",
    values: {
      pos: "G",
      handedness: "L",
      reflexes: 80,
      positioning: 80,
      reboundControl: 77,
      puckTracking: 79,
      shooting: 45,
      passing: 58,
      skating: 67,
      defense: 65,
      physical: 66,
      faceoff: 35
    },
    bio: "Balanced goalie template with stable positioning and reads."
  },
  {
    id: "athletic-goalie",
    label: "Athletic Goalie",
    values: {
      pos: "G",
      handedness: "R",
      reflexes: 86,
      positioning: 73,
      reboundControl: 72,
      puckTracking: 76,
      shooting: 42,
      passing: 55,
      skating: 76,
      defense: 60,
      physical: 69,
      faceoff: 35
    },
    bio: "Explosive goalie template with high reflex upside."
  }
];

function customPlayerDiscipline(draft) {
  const defense = Math.max(35, Math.min(99, Number(draft.defense) || 62));
  return Math.max(35, Math.min(99, Math.round(defense * (draft.pos === "G" ? 0.92 : 0.9))));
}

function customPlayerEndurance(draft) {
  const skating = Math.max(35, Math.min(99, Number(draft.skating) || 67));
  return Math.max(35, Math.min(99, Math.round(skating * (draft.pos === "G" ? 0.9 : 0.93))));
}

function customPlayerOvrEstimate(draft) {
  const attrs = draft.pos === "G"
    ? {
        reflexes: Number(draft.reflexes) || 66,
        positioning: Number(draft.positioning) || 66,
        reboundControl: Number(draft.reboundControl) || 64,
        puckTracking: Number(draft.puckTracking) || 65,
        discipline: customPlayerDiscipline(draft),
        endurance: customPlayerEndurance(draft)
      }
    : {
        shooting: Number(draft.shooting) || 68,
        passing: Number(draft.passing) || 66,
        skating: Number(draft.skating) || 67,
        defense: Number(draft.defense) || 62,
        physical: Number(draft.physical) || 64,
        faceoff: Number(draft.faceoff) || 63,
        discipline: customPlayerDiscipline(draft),
        endurance: customPlayerEndurance(draft)
      };
  return estimateOverallFromAttributes(draft.pos, attrs);
}

function customPlayerContractEstimate(draft) {
  const ovr = customPlayerOvrEstimate(draft);
  const age = Math.max(18, Math.min(45, Number(draft.age) || 22));
  const morale = Math.max(30, Math.min(99, Number(draft.morale) || 58));
  const potential = Math.max(50, Math.min(99, ovr + (age <= 22 ? 8 : age <= 27 ? 5 : 3)));
  return estimateContractFromProfile({
    pos: draft.pos,
    ovr,
    age,
    morale,
    potential
  });
}

function syncCustomPlayerDraftDerived({ preserveCheatContract = true } = {}) {
  if (!ui?.customPlayerDraft) return;
  const draft = ui.customPlayerDraft;
  draft.ovr = customPlayerOvrEstimate(draft);
  const projected = customPlayerContractEstimate(draft);
  const currentContract = Number(draft.contract);
  if (!appSettings.allowCheating) {
    draft.contract = projected;
    return;
  }
  if (!preserveCheatContract && (!Number.isFinite(currentContract) || currentContract < 650000)) {
    draft.contract = projected;
  }
}

function refreshCustomPlayerDerivedPreview() {
  const ovrInput = document.getElementById("custom-player-ovr");
  if (ovrInput instanceof HTMLInputElement) ovrInput.value = String(ui.customPlayerDraft.ovr);
  const contractInput = document.getElementById("custom-player-contract");
  if (contractInput instanceof HTMLInputElement) contractInput.value = String(Math.round(Number(ui.customPlayerDraft.contract) || 650000));
  const contractPreview = document.getElementById("custom-player-contract-preview");
  if (contractPreview) {
    contractPreview.textContent = appSettings.allowCheating
      ? `Cap hit: $${formatMoney(ui.customPlayerDraft.contract)}`
      : `Auto-scaled cap hit (cheating off): $${formatMoney(ui.customPlayerDraft.contract)}`;
  }
}

const ui = {
  appView: "menu",
  settingsOpen: false,
  simulating: false,
  simPaused: false,
  timeline: [],
  activeWeek: null,
  notice: loaded.ok ? "Loaded saved franchise." : "No save detected. Start a new franchise.",
  selectedPlayerId: state?.roster?.[0]?.id || null,
  selectedTeamId: state?.team?.id || null,
  liveFrame: null,
  simSpeed: appSettings.defaultSimSpeed,
  lineupDraft: null,
  tradeOfferId: null,
  tradeTargetId: null,
  reviewEventIndex: null,
  eventFilterType: "all",
  dailyLogFilterType: "all",
  faFilterPos: "ALL",
  faMinOvr: 40,
  faMaxOvr: 99,
  faPage: 1,
  goalFlashUntil: 0,
  goalFlashText: "",
  goalFlashTeam: null,
  activePage: "dashboard",
  rinkPopupPlayerId: null,
  trainingCustomTargetIds: [],
  setupMode: loaded.ok ? null : "team",
  setupTeamId: franchiseTemplates[0]?.id || null,
  customPlayerTemplateId: "balanced-forward",
  setupPoolFilter: "ALL",
  setupPoolSearch: "",
  setupRoster: [],
  setupCustomTeam: {
    name: "Harbor City Admirals",
    city: "Harbor City",
    arena: "Admiral Ice Hall",
    primaryColor: "#1e4f8f",
    secondaryColor: "#102842",
    accentColor: "#e1762e",
    symbol: "anchor",
    replaceTeamId: franchiseTemplates[0]?.id || null,
    salaryCap: 88000000,
    fanSupport: 52,
    money: 22000000
  },
  theme: storedTheme === "dark" ? "dark" : "light",
  tickerScrollTop: 0,
  preserveTickerScroll: false,
  pauseToggleGuardUntil: 0,
  reviewScrubbing: null,
  pendingTickerAutoScroll: false,
  rosterPopup: null,
  customPlayerDraft: {
    name: "",
    pos: "C",
    age: 22,
    handedness: "L",
    ovr: 68,
    morale: 58,
    contract: 950000,
    bio: "",
    shooting: 68,
    passing: 66,
    skating: 67,
    defense: 62,
    physical: 64,
    faceoff: 63,
    reflexes: 66,
    positioning: 66,
    reboundControl: 64,
    puckTracking: 65
  }
};

syncCustomPlayerDraftDerived({ preserveCheatContract: false });

function resetSetupState() {
  franchiseTemplates = getFranchiseTemplates();
  franchisePool = getFranchisePlayerDatabase();
  ui.setupMode = "team";
  ui.setupTeamId = franchiseTemplates[0]?.id || null;
  ui.customPlayerTemplateId = "balanced-forward";
  ui.setupPoolFilter = "ALL";
  ui.setupPoolSearch = "";
  ui.setupRoster = [];
  ui.setupCustomTeam = {
    name: "Harbor City Admirals",
    city: "Harbor City",
    arena: "Admiral Ice Hall",
    primaryColor: "#1e4f8f",
    secondaryColor: "#102842",
    accentColor: "#e1762e",
    symbol: "anchor",
    replaceTeamId: franchiseTemplates[0]?.id || null,
    salaryCap: 88000000,
    fanSupport: 52,
    money: 22000000
  };
  ui.customPlayerDraft = {
    name: "",
    pos: "C",
    age: 22,
    handedness: "L",
    ovr: 68,
    morale: 58,
    contract: 950000,
    bio: "",
    shooting: 68,
    passing: 66,
    skating: 67,
    defense: 62,
    physical: 64,
    faceoff: 63,
    reflexes: 66,
    positioning: 66,
    reboundControl: 64,
    puckTracking: 65
  };
  syncCustomPlayerDraftDerived({ preserveCheatContract: false });
}

if (!loaded.ok) {
  resetSetupState();
}

const FREE_AGENT_PAGE_SIZE = 5;
const EVENT_FILTER_ORDER = ["all", "goal", "shot", "pass", "faceoff", "penalty", "takeaway", "hit", "block", "carry", "recovery", "stoppage", "overtime"];
const APP_PAGES = [
  { id: "dashboard", label: "Dashboard", icon: "⌂" },
  { id: "calendar", label: "Calendar", icon: "◷" },
  { id: "match", label: "Match Centre", icon: "◉" },
  { id: "roster", label: "Roster & Market", icon: "▦" },
  { id: "lines", label: "Lines & Trades", icon: "⇄" },
  { id: "training", label: "Training", icon: "▲" },
  { id: "business", label: "Business", icon: "$" },
  { id: "staff", label: "Staff", icon: "◎" },
  { id: "league", label: "League", icon: "◇" }
];

const PAGE_DETAILS = {
  dashboard: {
    title: "Franchise Dashboard",
    description: "Season pulse, form, and front-office updates in one view."
  },
  calendar: {
    title: "Schedule & Day Log",
    description: "Track every game day, rivalry dates, and operational activity."
  },
  match: {
    title: "Live Match Centre",
    description: "Watch ice action, inspect moments, and follow complete puck possession."
  },
  roster: {
    title: "Roster & Market",
    description: "Manage cap structure, depth, waivers, and free-agent opportunities."
  },
  lines: {
    title: "Lines & Trades",
    description: "Tune deployments and run roster swaps against league demand."
  },
  training: {
    title: "Training & Development",
    description: "Set drill plans, monitor growth, and balance fitness/injury load."
  },
  business: {
    title: "Business Office",
    description: "Control pricing, attendance economics, and season financial health."
  },
  staff: {
    title: "Staff Operations",
    description: "Hire key personnel and shape long-term franchise performance."
  },
  league: {
    title: "League Hub",
    description: "Standings, playoff race context, and full team/player scouting view."
  }
};

function clampNumber(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function normalizeHex(color, fallback = "#1f5f8b") {
  if (typeof color !== "string") return fallback;
  const trimmed = color.trim();
  const short = /^#([0-9a-fA-F]{3})$/;
  const long = /^#([0-9a-fA-F]{6})$/;
  if (short.test(trimmed)) {
    const [, v] = trimmed.match(short);
    return `#${v[0]}${v[0]}${v[1]}${v[1]}${v[2]}${v[2]}`.toLowerCase();
  }
  if (long.test(trimmed)) return trimmed.toLowerCase();
  return fallback;
}

function hexToRgb(hex) {
  const safe = normalizeHex(hex);
  return {
    r: Number.parseInt(safe.slice(1, 3), 16),
    g: Number.parseInt(safe.slice(3, 5), 16),
    b: Number.parseInt(safe.slice(5, 7), 16)
  };
}

function rgbToHsl(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));

  if (d !== 0) {
    if (max === rn) h = 60 * (((gn - bn) / d) % 6);
    else if (max === gn) h = 60 * ((bn - rn) / d + 2);
    else h = 60 * ((rn - gn) / d + 4);
  }

  return {
    h: (h + 360) % 360,
    s: s * 100,
    l: l * 100
  };
}

function hslToHex(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs((h / 60) % 2 - 1));
  const m = l - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;

  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  const toHex = (v) => Math.round((v + m) * 255).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function contrastRingColor(teamColor, fallback) {
  const safe = normalizeHex(teamColor, fallback);
  const { r, g, b } = hexToRgb(safe);
  const hsl = rgbToHsl(r, g, b);
  const ringHue = (hsl.h + 155) % 360;
  const ringSat = clampNumber(hsl.s * 0.82 + 18, 32, 82);
  const ringLight = hsl.l < 46 ? 64 : 38;
  return hslToHex(ringHue, ringSat / 100, ringLight / 100);
}

function symbolDef(symbolId) {
  return TEAM_SYMBOL_OPTIONS.find((s) => s.id === symbolId) || TEAM_SYMBOL_OPTIONS[0];
}

function symbolGlyph(symbolId) {
  return symbolDef(symbolId).glyph;
}

const ARENA_FLAVOUR_BY_SYMBOL = {
  anchor: { chant: "Foghorn roar", horn: "Dockyard blast" },
  bolt: { chant: "Thunder roll", horn: "Electric siren" },
  mountain: { chant: "Summit boom", horn: "Alpine cannon" },
  wing: { chant: "Wing wave", horn: "Falcon call" },
  crown: { chant: "Royal thunder", horn: "Regal brass" },
  trident: { chant: "Deep sea surge", horn: "Tidebreaker" },
  compass: { chant: "Northbound", horn: "Voyager horn" },
  flame: { chant: "Heat wave", horn: "Forge blast" },
  shield: { chant: "Hold the line", horn: "Steel alarm" },
  wave: { chant: "Tidal swell", horn: "Harbour siren" },
  claw: { chant: "Pack howl", horn: "Claw strike" },
  star: { chant: "Night sky", horn: "Nova blast" },
  hammer: { chant: "Hammer down", horn: "Anvil ring" },
  fox: { chant: "Den noise", horn: "Foxfire horn" },
  moon: { chant: "Blizzard wall", horn: "Cold snap" },
  skate: { chant: "Ice run", horn: "Blade horn" },
  blade: { chant: "Sharpen up", horn: "Razor blast" }
};

function arenaFlavour(team) {
  const symbol = String(team?.symbol || "shield");
  return ARENA_FLAVOUR_BY_SYMBOL[symbol] || { chant: "Home crowd surge", horn: "Classic horn" };
}

function playerPersonality(player) {
  return String(player?.personality || "").trim() || "Balanced";
}

function canadianLexicon(text) {
  return String(text || "")
    .replace(/\bcenter ice\b/gi, "centre ice")
    .replace(/\bcenter\b/gi, "centre")
    .replace(/\bdefense\b/gi, "defence")
    .replace(/\bharbor\b/gi, "harbour")
    .replace(/\bpower play\b/gi, "man advantage");
}

function styleEventText(event, baseText) {
  const style = appSettings.broadcastStyle || "neutral";
  const text = String(baseText || event?.text || "");
  if (!text) return "";
  if (style === "homer") {
    return event?.team === "us" ? `Home push: ${text}` : `Visitors respond: ${text}`;
  }
  if (style === "canadian") {
    const converted = canadianLexicon(text);
    if (event?.type === "goal") return `Lamps on. ${converted}`;
    if (event?.type === "hit") return `Big body check. ${converted}`;
    if (event?.type === "faceoff") return `Back to the dot. ${converted}`;
    return converted;
  }
  if (style === "analytics") {
    const snap = event?.snapshot?.stats;
    if (!snap) return text;
    const shotDiff = (Number(snap.shotsFor) || 0) - (Number(snap.shotsAgainst) || 0);
    const passRateFor = (Number(snap.passAttemptsFor) || 0) > 0
      ? Math.round(((Number(snap.passesFor) || 0) / Number(snap.passAttemptsFor)) * 100)
      : 0;
    return `${text} [xFlow ${shotDiff >= 0 ? "+" : ""}${shotDiff}, Pass ${passRateFor}%]`;
  }
  return text;
}

function applyTheme() {
  const theme = ui.theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", theme);
  document.documentElement.setAttribute("data-reduced-motion", appSettings.reduceMotion ? "true" : "false");
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function delayForEvent(type) {
  const base = type === "goal" ? 360 : type === "penalty" ? 190 : type === "overtime" ? 230 : 115;
  return Math.max(22, Math.round(base / ui.simSpeed));
}

async function waitForPlaybackDelay(type) {
  let remaining = delayForEvent(type);
  while (ui.simulating && remaining > 0) {
    if (ui.simPaused) {
      await sleep(70);
      continue;
    }
    const slice = Math.min(remaining, 70);
    await sleep(slice);
    remaining -= slice;
  }
}

function standingsPct() {
  const games = Number(state.team.gamesPlayed) || (state.team.wins + state.team.losses + (state.team.otLosses || 0));
  if (!games) return ".000";
  return ((state.team.points || 0) / (games * 2)).toFixed(3);
}

function payroll() {
  return state.roster.reduce((sum, p) => sum + p.contract, 0);
}

function seasonLabel() {
  const start = Number(state.seasonStartYear) || new Date().getUTCFullYear();
  const end = String(start + 1).slice(-2);
  return `${start}-${end}`;
}

function seasonDayLabel() {
  const iso = state.currentDate || state.schedule?.[Math.max(0, (state.week || 1) - 1)]?.date;
  if (!iso) return "Unknown day";
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC"
  });
}

function teamRecordString(team) {
  return `${team.wins}-${team.losses}-${team.otLosses || 0}`;
}

function standingsRows() {
  const all = teams();
  return all
    .slice()
    .sort((a, b) => {
      const bPts = Number(b.points) || 0;
      const aPts = Number(a.points) || 0;
      if (bPts !== aPts) return bPts - aPts;
      const bRow = Number(b.row) || 0;
      const aRow = Number(a.row) || 0;
      if (bRow !== aRow) return bRow - aRow;
      const bDiff = (Number(b.goalsFor) || 0) - (Number(b.goalsAgainst) || 0);
      const aDiff = (Number(a.goalsFor) || 0) - (Number(a.goalsAgainst) || 0);
      if (bDiff !== aDiff) return bDiff - aDiff;
      const bGf = Number(b.goalsFor) || 0;
      const aGf = Number(a.goalsFor) || 0;
      if (bGf !== aGf) return bGf - aGf;
      return String(a.name).localeCompare(String(b.name));
    });
}

function conferenceNames() {
  return [...new Set(teams().map((team) => team.conference || "Eastern"))];
}

function conferenceRows(conference) {
  return standingsRows().filter((team) => (team.conference || "Eastern") === conference);
}

function seasonCalendarPanel() {
  const schedule = Array.isArray(state.schedule) ? state.schedule : [];
  const nextIndex = Math.max(0, Math.min(schedule.length, (state.week || 1) - 1));
  const upcoming = schedule.slice(nextIndex, nextIndex + 12);
  if (!upcoming.length) {
    if (state.phase === "Playoffs" && state.playoffs) {
      return `<p class="muted">Regular season complete. Playoff Day ${state.playoffs.day || 1}: ${state.playoffs.roundLabel || "Playoffs"}.</p>`;
    }
    return `<p class="muted">Regular season complete. Advance to roll into next season.</p>`;
  }
  return `
    <div class="table-wrap compact">
      <table class="calendar-table">
        <thead><tr><th>Date</th><th>Type</th><th>Opponent</th><th>Venue</th><th>Status</th></tr></thead>
        <tbody>
          ${upcoming
            .map((game) => {
              const rivalryClass = !game.bye && isUserRival(game.opponentId) ? "calendar-rival" : "";
              if (game.bye) {
                return `<tr><td>${game.date}</td><td>${game.phase || "regular"}</td><td>-</td><td>-</td><td>${game.played ? "BYE" : "Upcoming"}</td></tr>`;
              }
              const opp = findTeam(game.opponentId);
              const venue = game.home ? "Home" : "Away";
              const status = game.played ? `${game.result || ""} ${game.score || ""}`.trim() : "Upcoming";
              return `<tr class="${rivalryClass}"><td>${game.date}</td><td>${game.phase || "regular"}</td><td>${opp?.name || "TBD"}</td><td>${venue}</td><td>${status}</td></tr>`;
            })
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function fullSeasonCalendarPanel() {
  const schedule = Array.isArray(state.schedule) ? state.schedule : [];
  if (!schedule.length) return `<p class="muted">No season calendar available.</p>`;
  const rows = schedule
    .map((game, idx) => {
      const isToday = state.currentDate && game.date === state.currentDate;
      const isNext = (Number(state.week) || 1) - 1 === idx;
      const isRival = !game.bye && isUserRival(game.opponentId);
      const rowClass = `${isToday ? "calendar-current" : ""} ${isNext ? "calendar-next" : ""} ${isRival ? "calendar-rival" : ""}`.trim();
      if (game.bye) {
        return `<tr class="${rowClass}">
          <td>${game.gameNo || idx + 1}</td>
          <td>${game.date}</td>
          <td>BYE</td>
          <td>-</td>
          <td>${game.played ? "BYE" : "Upcoming"}</td>
        </tr>`;
      }
      const opp = findTeam(game.opponentId);
      const status = game.played ? `${game.result || ""} ${game.score || ""}`.trim() : "Upcoming";
      return `<tr class="${rowClass}">
        <td>${game.gameNo || idx + 1}</td>
        <td>${game.date}</td>
        <td>${game.home ? "Home" : "Away"}</td>
        <td>${opp?.name || "TBD"}</td>
        <td>${status}</td>
      </tr>`;
    })
    .join("");

  return `
    <div class="calendar-scroll">
      <table class="calendar-table full">
        <thead><tr><th>#</th><th>Date</th><th>Venue</th><th>Opponent</th><th>Status</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
}

function dailyLogPanel() {
  const entries = Array.isArray(state.dailyLog) ? state.dailyLog : [];
  if (!entries.length) return `<p class="muted">No daily activity logged yet.</p>`;

  const counts = entries.reduce((acc, entry) => {
    const type = String(entry.type || "info");
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {});
  const types = ["all", ...Object.keys(counts).sort((a, b) => a.localeCompare(b))];
  if (!types.includes(ui.dailyLogFilterType || "all")) ui.dailyLogFilterType = "all";
  const filter = ui.dailyLogFilterType || "all";
  const filtered = entries.filter((entry) => filter === "all" || String(entry.type || "info") === filter).slice(0, 70);

  return `
    <div class="event-filter-row">
      <label for="daily-log-filter">Daily Log Filter</label>
      <select id="daily-log-filter">
        ${types.map((type) => {
          const label = type === "all" ? `All (${entries.length})` : `${type.toUpperCase()} (${counts[type] || 0})`;
          return `<option value="${type}" ${type === filter ? "selected" : ""}>${label}</option>`;
        }).join("")}
      </select>
    </div>
    <ul class="daily-log">
      ${filtered.map((entry) => `<li><span class="stamp">${entry.date || "-"} ${String(entry.type || "info").toUpperCase()}</span><span>${entry.text}</span></li>`).join("")}
    </ul>
  `;
}

function standingsPanel() {
  return conferenceNames()
    .map((conference) => {
      const rows = conferenceRows(conference);
      const divisions = [...new Set(rows.map((team) => team.division || "Division"))];
      const divisionWinners = new Set();
      const divisionTop3 = new Set();
      divisions.forEach((division) => {
        const inDivision = rows.filter((team) => (team.division || "Division") === division).slice(0, 3);
        inDivision.forEach((team, idx) => {
          divisionTop3.add(team.id);
          if (idx === 0) divisionWinners.add(team.id);
        });
      });
      const wildcards = rows.filter((team) => !divisionTop3.has(team.id)).slice(0, 2);
      const wildcardSet = new Set(wildcards.map((team) => team.id));
      const playoffSet = new Set([...divisionTop3, ...wildcardSet]);
      const playoffLine = playoffSet.size + 1;

      return `
        <div class="conference-block">
          <h4>${conference} Conference</h4>
          <div class="table-wrap standings-wrap">
            <table class="standings-table">
              <thead><tr><th>#</th><th>Team</th><th>Div</th><th>Tag</th><th>GP</th><th>W-L-OTL</th><th>PTS</th><th>ROW</th><th>GD</th></tr></thead>
              <tbody>
                ${rows
                  .map((team, idx) => {
                    const gp = Number(team.gamesPlayed) || 0;
                    const gd = (Number(team.goalsFor) || 0) - (Number(team.goalsAgainst) || 0);
                    const isDiv = divisionWinners.has(team.id);
                    const isTop3 = divisionTop3.has(team.id);
                    const isWc = wildcardSet.has(team.id);
                    const tag = isDiv ? "DIV" : isWc ? "WC" : isTop3 ? "x" : "";
                    return `<tr class="${team.id === state.team.id ? "us-row" : ""} ${isDiv ? "div-row" : ""} ${isWc ? "wc-row" : ""} ${isTop3 && !isDiv ? "x-row" : ""}">
                      <td>${idx + 1}</td>
                      <td>${team.name}${idx + 1 === playoffLine ? ' <span class="muted">(Cut)</span>' : ""}</td>
                      <td>${team.division || "-"}</td>
                      <td>${tag}</td>
                      <td>${gp}</td>
                      <td>${teamRecordString(team)}</td>
                      <td>${team.points || 0}</td>
                      <td>${team.row || 0}</td>
                      <td>${gd >= 0 ? "+" : ""}${gd}</td>
                    </tr>`;
                  })
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>
      `;
    })
    .join("");
}

function currentGameTick() {
  if (state.phase === "Playoffs") {
    return (state.schedule?.length || 0) + (Number(state.playoffs?.day) || 1);
  }
  return Number(state.week) || 1;
}

function playoffPanel() {
  const po = state.playoffs;
  if (!po) return `<p class="muted">Playoffs have not started yet.</p>`;

  const champion = po.championId ? findTeam(po.championId) : null;
  const runner = po.runnerUpId ? findTeam(po.runnerUpId) : null;
  const activeSeries = Array.isArray(po.activeSeries) ? po.activeSeries : [];
  const completedSeries = Array.isArray(po.completedSeries) ? po.completedSeries : [];
  const allSeries = [...activeSeries, ...completedSeries];

  const seriesCards = allSeries.length
    ? allSeries
        .map((series) => {
          const high = findTeam(series.highTeamId);
          const low = findTeam(series.lowTeamId);
          const status = series.winnerId
            ? `${findTeam(series.winnerId)?.name || "Team"} won ${Math.max(series.winsHigh || 0, series.winsLow || 0)}-${Math.min(series.winsHigh || 0, series.winsLow || 0)}`
            : `Series ${series.winsHigh || 0}-${series.winsLow || 0}`;
          const latest = series.games?.length ? series.games[series.games.length - 1] : null;
          const latestText = latest
            ? `G${latest.gameNumber}: ${(findTeam(latest.homeId)?.name || "Home").split(" ").slice(-1)} ${latest.homeGoals}-${latest.awayGoals} ${(findTeam(latest.awayId)?.name || "Away").split(" ").slice(-1)}${latest.wentOvertime ? " (OT)" : ""}`
            : "No games yet";
          const stageBadge = series.stage === "championship-final"
            ? "Final"
            : `${series.conference || ""}${series.division ? ` • ${series.division}` : ""}`.trim();
          return `<article class="playoff-series-card ${series.winnerId ? "done" : "live"}">
            <p class="muted">${stageBadge}</p>
            <h4>${high?.name || "TBD"} (${series.highSeed}) vs ${low?.name || "TBD"} (${series.lowSeed})</h4>
            <p>${status}</p>
            <p class="muted">${latestText}</p>
          </article>`;
        })
        .join("")
    : `<p class="muted">No playoff series logged yet.</p>`;

  const seedLabel = po.userQualified
    ? `${po.userConference || ""} #${po.userSeed}${po.userWildcard ? " (WC)" : ""}`
    : "Missed playoffs";

  return `
    <div class="playoff-summary">
      <p><strong>Round:</strong> ${po.roundLabel || "Playoffs"} | <strong>Day:</strong> ${po.day || 1} | <strong>Date:</strong> ${po.date || "-"}</p>
      <p><strong>Your Seed:</strong> ${seedLabel} | <strong>Status:</strong> ${po.userFinalFinish || (po.userEliminated ? "Eliminated" : po.userQualified ? "Active" : "Watching")}</p>
      <p><strong>Champion:</strong> ${champion?.name || "TBD"}${runner ? ` | <strong>Runner-Up:</strong> ${runner.name}` : ""}</p>
    </div>
    <div class="playoff-series-grid">${seriesCards}</div>
  `;
}

function saveNow(message = "Game saved.") {
  const res = saveGame(state);
  ui.notice = res.ok ? message : res.message;
}

function teams() {
  return getLeagueTeams(state);
}

function findTeam(teamId) {
  return teams().find((t) => t.id === teamId);
}

function teamLabel(teamId) {
  if (!teamId) return "Free Agent";
  return findTeam(teamId)?.name || "Unknown Team";
}

function leadershipRole(playerId) {
  const id = Number(playerId);
  if (!Number.isFinite(id)) return "";
  if (Number(state?.teamLeadership?.captainId) === id) return "C";
  if ((state?.teamLeadership?.assistantIds || []).some((aid) => Number(aid) === id)) return "A";
  return "";
}

function personalityBadge(player) {
  const trait = playerPersonality(player);
  return `<span class="personality-badge">${trait}</span>`;
}

function leadershipEditorPanel() {
  const skaters = state.roster
    .filter((player) => player.pos !== "G")
    .slice()
    .sort((a, b) => b.ovr - a.ovr || b.morale - a.morale || a.id - b.id);
  if (!skaters.length) return `<p class="muted">No skaters available for leadership assignment.</p>`;
  const captainId = Number(state.teamLeadership?.captainId) || skaters[0].id;
  const assistants = Array.isArray(state.teamLeadership?.assistantIds) ? state.teamLeadership.assistantIds.map((id) => Number(id)).filter((id) => Number.isFinite(id)) : [];
  const assistantA = assistants[0] ?? "";
  const assistantB = assistants[1] ?? "";
  const options = skaters
    .map((player) => `<option value="${player.id}">#${player.number || "-"} ${player.name} (${player.pos} ${player.ovr})</option>`)
    .join("");
  const assistantOptions = `<option value="">None</option>${options}`;
  return `
    <div class="leadership-editor">
      <h4>Captaincy</h4>
      <div class="leadership-grid">
        <label>Captain (C)
          <select id="leadership-captain" ${ui.simulating ? "disabled" : ""}>
            ${options.replaceAll(`value="${captainId}"`, `value="${captainId}" selected`)}
          </select>
        </label>
        <label>Assistant A
          <select id="leadership-assistant-a" ${ui.simulating ? "disabled" : ""}>
            ${assistantOptions.replaceAll(`value="${assistantA}"`, `value="${assistantA}" selected`)}
          </select>
        </label>
        <label>Assistant B
          <select id="leadership-assistant-b" ${ui.simulating ? "disabled" : ""}>
            ${assistantOptions.replaceAll(`value="${assistantB}"`, `value="${assistantB}" selected`)}
          </select>
        </label>
      </div>
      <button id="save-leadership" ${ui.simulating ? "disabled" : ""}>Save Captaincy</button>
      <p class="muted">Captaincy feeds composure and discipline logic during simulation.</p>
    </div>
  `;
}

function postGameStoryPanel() {
  if (ui.simulating) return "";
  const cards = Array.isArray(state.lastGame?.storyCards) ? state.lastGame.storyCards : [];
  if (!cards.length) return "";
  return `
    <section class="story-cards">
      ${cards
        .map((card) => `<article class="story-card ${String(card.tone || "neutral")}">
          <h4>${card.title}</h4>
          <p>${card.text}</p>
        </article>`)
        .join("")}
    </section>
  `;
}

function newsEntityButton(entity) {
  if (!entity || typeof entity !== "object") return "";
  const kind = String(entity.kind || "").toLowerCase();
  const label = String(entity.label || "").trim();
  if (!label) return "";
  if (kind === "player") {
    const id = Number(entity.id);
    if (!Number.isFinite(id)) return "";
    return `<button type="button" class="news-entity-btn player" data-action="open-roster-popup" data-player-id="${id}">${label}</button>`;
  }
  if (kind === "team") {
    const id = String(entity.id || "").trim();
    if (!id) return "";
    return `<button type="button" class="news-entity-btn team" data-action="open-team-profile" data-team-id="${id}">${label}</button>`;
  }
  return "";
}

function decorateNewsHeadline(item) {
  let headline = String(item?.headline || "").trim();
  if (!headline) return { headline: "", extras: [] };
  const extras = [];
  const entities = Array.isArray(item?.entities) ? item.entities : [];
  entities.forEach((entity) => {
    const label = String(entity?.label || "").trim();
    const button = newsEntityButton(entity);
    if (!label || !button) return;
    const idx = headline.indexOf(label);
    if (idx >= 0) {
      headline = `${headline.slice(0, idx)}${button}${headline.slice(idx + label.length)}`;
    } else {
      extras.push(button);
    }
  });
  return { headline, extras };
}

function newsWirePanel(limit = 12) {
  const items = Array.isArray(state.newsFeed) ? state.newsFeed.slice(0, limit) : [];
  if (!items.length) return `<p class="muted">No league headlines yet.</p>`;
  return `
    <ul class="news-wire">
      ${items
        .map((item) => {
          const decorated = decorateNewsHeadline(item);
          const extras = decorated.extras.length ? `<span class="news-entity-row">${decorated.extras.join("")}</span>` : "";
          return `<li>
            <span class="stamp">${item.date || "-"} ${String(item.type || "league").toUpperCase()}</span>
            <span class="news-headline">${decorated.headline}</span>
            ${extras}
          </li>`;
        })
        .join("")}
    </ul>
  `;
}

function lockerPulsePanel(limit = 10) {
  const items = Array.isArray(state.lockerRoomPulse) ? state.lockerRoomPulse.slice(0, limit) : [];
  if (!items.length) return `<p class="muted">No locker-room swings logged yet.</p>`;
  return `
    <ul class="news-wire locker-pulse">
      ${items
        .map((item) => `<li>
          <span class="stamp">${item.date || "-"} MORALE</span>
          <span><button class="name-btn" data-player-id="${item.playerId}">${item.playerName}</button> ${item.deltaMorale >= 0 ? "+" : ""}${item.deltaMorale} (${item.reason})</span>
        </li>`)
        .join("")}
    </ul>
  `;
}

function recordsTickerPanel(limit = 10) {
  const items = Array.isArray(state.recordsTicker) ? state.recordsTicker.slice(0, limit) : [];
  if (!items.length) return `<p class="muted">No milestones triggered yet.</p>`;
  return `
    <ul class="news-wire records-ticker">
      ${items
        .map((item) => `<li>
          <span class="stamp">${item.date || "-"} RECORD</span>
          <span>${item.headline}</span>
        </li>`)
        .join("")}
    </ul>
  `;
}

function userRivalries() {
  return Array.isArray(state?.rivalry?.user?.active) ? state.rivalry.user.active : [];
}

function isUserRival(teamId) {
  const id = String(teamId || "");
  if (!id) return false;
  return userRivalries().some((entry) => String(entry.teamId) === id);
}

function rivalryPrompt() {
  const pending = state?.rivalry?.user?.pending;
  if (!pending || typeof pending !== "object") return null;
  const team = findTeam(pending.teamId);
  if (!team) return null;
  return {
    ...pending,
    team
  };
}

function matchupOpponentId() {
  return ui.activeWeek?.opponentId || state.lastGame?.opponentId || null;
}

function captureTickerScroll() {
  const ticker = document.querySelector(".ticker");
  if (ticker instanceof HTMLElement) {
    ui.tickerScrollTop = ticker.scrollTop;
  }
}

function markPreserveTickerScroll() {
  captureTickerScroll();
  ui.preserveTickerScroll = true;
}

function restoreTickerScrollIfNeeded() {
  if (!ui.preserveTickerScroll) return;
  const top = Number(ui.tickerScrollTop) || 0;
  requestAnimationFrame(() => {
    const ticker = document.querySelector(".ticker");
    if (ticker instanceof HTMLElement) ticker.scrollTop = top;
    ui.preserveTickerScroll = false;
  });
}

function queueTickerEventScroll() {
  ui.pendingTickerAutoScroll = true;
}

function scrollTickerToReviewEventIfNeeded() {
  if (!ui.pendingTickerAutoScroll) return;
  ui.pendingTickerAutoScroll = false;
  const idx = Number(ui.reviewEventIndex);
  if (!Number.isFinite(idx) || idx < 0) return;
  requestAnimationFrame(() => {
    const ticker = document.querySelector(".ticker");
    if (!(ticker instanceof HTMLElement)) return;
    const row = ticker.querySelector(`[data-event-index="${idx}"]`);
    if (!(row instanceof HTMLElement)) return;
    const targetTop = Math.max(0, row.offsetTop - Math.max(0, ticker.clientHeight * 0.42));
    ticker.scrollTop = targetTop;
    ui.tickerScrollTop = ticker.scrollTop;
  });
}

function setReviewEventIndex(nextIndex, preserveScroll = false, autoScrollTicker = false) {
  const events = currentEvents();
  if (!events.length) {
    ui.reviewEventIndex = null;
    ui.liveFrame = null;
    ui.pendingTickerAutoScroll = false;
    return;
  }
  const clamped = Math.max(0, Math.min(events.length - 1, Number(nextIndex) || 0));
  if (preserveScroll) markPreserveTickerScroll();
  if (autoScrollTicker) queueTickerEventScroll();
  ui.reviewEventIndex = clamped;
  ui.liveFrame = null;
}

function reviewSliderElement() {
  const el = document.getElementById("review-scrub");
  return el instanceof HTMLInputElement ? el : null;
}

function reviewIndexFromClientX(clientX) {
  const slider = reviewSliderElement();
  if (!slider) return null;
  const rect = slider.getBoundingClientRect();
  if (!rect.width) return null;
  const min = Number(slider.min) || 0;
  const max = Number(slider.max) || 0;
  if (max <= min) return min;
  const ratio = clampNumber((clientX - rect.left) / rect.width, 0, 1);
  return Math.round(min + ratio * (max - min));
}

function positionRinkPlayerPopup() {
  const rink = document.querySelector(".ice-rink");
  if (!(rink instanceof HTMLElement)) return;
  const popup = rink.querySelector(".rink-player-popover");
  if (!(popup instanceof HTMLElement)) return;
  const markerId = Number(popup.getAttribute("data-rink-popup-player-id"));
  if (!Number.isFinite(markerId)) return;
  const marker = Array.from(rink.querySelectorAll(".player-dot[data-rink-player-id]"))
    .find((dot) => Number(dot.getAttribute("data-rink-player-id")) === markerId);
  if (!(marker instanceof HTMLElement)) return;

  // Reset to a known baseline so measurement and clamping stay deterministic.
  popup.style.left = "0px";
  popup.style.top = "0px";
  popup.style.transform = "none";

  const rinkRect = rink.getBoundingClientRect();
  const markerRect = marker.getBoundingClientRect();
  const popupRect = popup.getBoundingClientRect();
  if (!rinkRect.width || !rinkRect.height || !popupRect.width || !popupRect.height) return;

  const padding = 8;
  const gap = 10;
  const anchorX = markerRect.left - rinkRect.left + markerRect.width / 2;
  const anchorY = markerRect.top - rinkRect.top + markerRect.height / 2;
  const maxX = Math.max(padding, rinkRect.width - popupRect.width - padding);
  const maxY = Math.max(padding, rinkRect.height - popupRect.height - padding);

  let nextX = clampNumber(anchorX - popupRect.width / 2, padding, maxX);
  let nextY = anchorY - popupRect.height - gap;
  if (nextY < padding) nextY = anchorY + gap;
  nextY = clampNumber(nextY, padding, maxY);

  popup.style.left = `${Math.round(nextX)}px`;
  popup.style.top = `${Math.round(nextY)}px`;
}

function rosterPopupPosition(anchorRect) {
  const margin = 16;
  const estimatedWidth = 320;
  const estimatedHeight = 250;
  const viewW = window.innerWidth || 1360;
  const viewH = window.innerHeight || 900;
  let x = anchorRect.left + anchorRect.width / 2;
  const minX = margin + estimatedWidth / 2;
  const maxX = viewW - margin - estimatedWidth / 2;
  if (maxX > minX) {
    x = clampNumber(x, minX, maxX);
  }
  let y = anchorRect.bottom + 10;
  let above = false;
  if (y + estimatedHeight > viewH - margin) {
    y = anchorRect.top - 10;
    above = true;
  }
  y = clampNumber(y, margin + 20, viewH - margin - 20);
  return {
    x: Math.round(x),
    y: Math.round(y),
    above
  };
}

function rosterPopupPositionFromPoint(clientX, clientY) {
  const margin = 14;
  const estimatedWidth = 320;
  const estimatedHeight = 250;
  const viewW = window.innerWidth || 1360;
  const viewH = window.innerHeight || 900;
  const minX = margin + estimatedWidth / 2;
  const maxX = viewW - margin - estimatedWidth / 2;
  const x = maxX > minX
    ? clampNumber(clientX, minX, maxX)
    : Math.round(viewW / 2);
  let y = clientY + 10;
  let above = false;
  if (y + estimatedHeight > viewH - margin) {
    y = clientY - 10;
    above = true;
  }
  y = clampNumber(y, margin + 20, viewH - margin - 20);
  return {
    x: Math.round(x),
    y: Math.round(y),
    above
  };
}

function rivalryDeskPanel() {
  const active = userRivalries();
  const pending = rivalryPrompt();
  const rivalList = active.length
    ? `<ul class="rivalry-list">
        ${active
          .map((entry) => {
            const team = findTeam(entry.teamId);
            const label = team?.name || "Unknown Team";
            return `<li>
              <div>
                <strong>${label}</strong>
                <p class="muted">${entry.reason || "Competitive tension"} | ${entry.wins || 0}-${entry.losses || 0} | Intensity ${entry.intensity || 50}</p>
              </div>
              <button class="ghost" data-action="end-rivalry" data-team-id="${entry.teamId}" ${ui.simulating ? "disabled" : ""}>End Rivalry</button>
            </li>`;
          })
          .join("")}
      </ul>`
    : `<p class="muted">No active rivalries.</p>`;
  const pendingBlock = pending
    ? `<div class="rivalry-prompt">
        <p><strong>${pending.team.name}</strong></p>
        <p>${pending.message || pending.reason || "Rivalry opportunity detected."}</p>
        <div class="rivalry-actions">
          <button data-action="declare-rivalry" data-team-id="${pending.teamId}" ${ui.simulating ? "disabled" : ""}>Declare Rivalry</button>
          <button class="ghost" data-action="dismiss-rivalry-prompt" data-team-id="${pending.teamId}" ${ui.simulating ? "disabled" : ""}>Not Now</button>
        </div>
      </div>`
    : `<p class="muted">No pending rivalry prompts.</p>`;
  return `
    <div class="rivalry-desk">
      <h3>Rivalry Desk</h3>
      <p class="muted">Active ${active.length}/2</p>
      ${rivalList}
      ${pendingBlock}
    </div>
  `;
}

function injurySummary(player) {
  const injury = player?.injury;
  if (!injury || Number(injury.daysRemaining) <= 0) return "Healthy";
  const days = Number(injury.daysRemaining) || 1;
  return `${injury.detail || "Injury"} (${days} day${days === 1 ? "" : "s"})`;
}

function drillLabel(drill) {
  if (!drill) return "Team Plan";
  return String(drill)
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function trainingDrillOptionsForPlayer(player) {
  const allowed = player.pos === "G"
    ? TRAINING_DRILL_OPTIONS.filter((drill) => drill.startsWith("goalie") || drill === "conditioning" || drill === "recovery" || drill === "team-systems")
    : TRAINING_DRILL_OPTIONS.filter((drill) => !drill.startsWith("goalie"));
  return ["", ...allowed];
}

function ensureLineupDraft() {
  if (!ui.lineupDraft) ui.lineupDraft = { ...(state.lineup || {}) };
}

function rosterByPos(pos) {
  return state.roster.filter((p) => p.pos === pos).sort((a, b) => b.ovr - a.ovr);
}

function lineupSelect(slot, posLabel) {
  ensureLineupDraft();
  const pos = slot.includes("G") ? "G" : slot.includes("D") ? "D" : slot.includes("LW") ? "LW" : slot.includes("RW") ? "RW" : "C";
  const options = rosterByPos(pos)
    .map((p) => {
      const unavailable = Boolean(p.injury && Number(p.injury.daysRemaining) > 0);
      const label = unavailable
        ? `#${p.number || "-"} ${p.name} (${p.ovr}) [OUT ${p.injury.daysRemaining}d]`
        : `#${p.number || "-"} ${p.name} (${p.ovr})`;
      return `<option value="${p.id}" ${Number(ui.lineupDraft[slot]) === p.id ? "selected" : ""} ${unavailable ? "disabled" : ""}>${label}</option>`;
    })
    .join("");
  return `<label>${posLabel}<select data-line-slot="${slot}" ${ui.simulating ? "disabled" : ""}>${options}</select></label>`;
}

function matchupTeam() {
  const id = ui.activeWeek?.opponentId || state.lastGame?.opponentId || null;
  if (!id) return null;
  return findTeam(id) || null;
}

function playerRows(roster, releaseable = false, popupEnabled = false) {
  return [...roster]
    .sort((a, b) => b.ovr - a.ovr)
    .map((p) => {
      const name = popupEnabled
        ? `<button class="name-btn" data-player-id="${p.id}" data-action="open-roster-popup">${p.name}</button>`
        : `<button class="name-btn" data-player-id="${p.id}">${p.name}</button>`;
      const release = releaseable
        ? `<button data-action="release" data-id="${p.id}" class="ghost" ${ui.simulating ? "disabled" : ""}>Release</button>`
        : "";

      return `<tr>
        <td>${name}</td>
        <td>${p.number || "-"}</td>
        <td>${p.pos}</td>
        <td>${leadershipRole(p.id) || "-"}</td>
        <td>${p.handedness || "L"}</td>
        <td>${p.age || "?"}</td>
        <td>${p.ovr}</td>
        <td>${p.morale}</td>
        <td>${personalityBadge(p)}</td>
        <td>${Math.round(Number(p.fitness) || 82)}</td>
        <td>${injurySummary(p)}</td>
        <td>$${formatMoney(p.contract)}</td>
        <td>${release}</td>
      </tr>`;
    })
    .join("");
}

function filteredFreeAgents() {
  const pos = ui.faFilterPos || "ALL";
  const min = clampNumber(Number(ui.faMinOvr) || 40, 40, 99);
  const max = clampNumber(Number(ui.faMaxOvr) || 99, min, 99);
  ui.faMinOvr = min;
  ui.faMaxOvr = max;
  return state.freeAgents
    .filter((p) => (pos === "ALL" ? true : p.pos === pos))
    .filter((p) => p.ovr >= min && p.ovr <= max)
    .sort((a, b) => b.ovr - a.ovr || a.age - b.age);
}

function faCards() {
  if (!state.freeAgents.length) return `<p class="muted">No free agents available.</p>`;
  const pool = filteredFreeAgents();
  const totalPages = Math.max(1, Math.ceil(pool.length / FREE_AGENT_PAGE_SIZE));
  ui.faPage = Math.max(1, Math.min(totalPages, Number(ui.faPage) || 1));
  const start = (ui.faPage - 1) * FREE_AGENT_PAGE_SIZE;
  const pagePlayers = pool.slice(start, start + FREE_AGENT_PAGE_SIZE);
  const posOptions = ["ALL", "C", "LW", "RW", "D", "G"];

  return `
    <div class="fa-tools">
      <label>Role
        <select id="fa-filter-pos" ${ui.simulating ? "disabled" : ""}>
          ${posOptions.map((pos) => `<option value="${pos}" ${ui.faFilterPos === pos ? "selected" : ""}>${pos}</option>`).join("")}
        </select>
      </label>
      <label>Min OVR
        <input id="fa-filter-min" type="number" min="40" max="99" value="${ui.faMinOvr}" ${ui.simulating ? "disabled" : ""} />
      </label>
      <label>Max OVR
        <input id="fa-filter-max" type="number" min="40" max="99" value="${ui.faMaxOvr}" ${ui.simulating ? "disabled" : ""} />
      </label>
      <p class="muted">Showing ${pool.length} player${pool.length === 1 ? "" : "s"}.</p>
    </div>
    <div class="fa-grid paged">
      ${
        pagePlayers.length
          ? pagePlayers
            .map(
              (p) => `<article class="fa-card">
            <h4><button class="name-btn" data-player-id="${p.id}">${p.name}</button></h4>
            <p>${p.pos} | #${p.number || "-"} | ${p.handedness || "L"} | Age ${p.age || "?"} | OVR ${p.ovr}${p.rookie ? " | Rookie" : ""}</p>
            <p>${personalityBadge(p)}</p>
            <p class="muted">${p.bio || ""}</p>
            <p>Ask: $${formatMoney(p.contract)} | Term ${p.contractYears || 1}y</p>
            <button data-action="sign" data-id="${p.id}" ${ui.simulating ? "disabled" : ""}>Sign</button>
          </article>`
            )
            .join("")
          : `<p class="muted">No free agents match the current filters.</p>`
      }
    </div>
    <div class="pager">
      <button data-action="fa-page-prev" class="ghost" ${ui.simulating || ui.faPage <= 1 ? "disabled" : ""}>Prev</button>
      <p>Page ${ui.faPage} / ${totalPages}</p>
      <button data-action="fa-page-next" class="ghost" ${ui.simulating || ui.faPage >= totalPages ? "disabled" : ""}>Next</button>
    </div>
  `;
}

function inboxItems() {
  return state.inbox.slice(0, 7).map((msg) => `<li>${msg}</li>`).join("");
}

function timelineScore() {
  if (!ui.simulating && state.lastGame) {
    const [gf, ga] = state.lastGame.score.split("-").map(Number);
    return { gf, ga };
  }

  let gf = 0;
  let ga = 0;
  ui.timeline.forEach((e) => {
    if (e.type !== "goal") return;
    if (e.team === "us") gf += 1;
    else ga += 1;
  });
  return { gf, ga };
}

function currentEvents() {
  return ui.simulating ? ui.timeline : state.lastGame?.events || [];
}

function currentReviewEvent() {
  const events = currentEvents();
  if (!events.length) return null;
  if (ui.simulating) return events[events.length - 1];
  const idx = ui.reviewEventIndex == null ? events.length - 1 : Math.max(0, Math.min(events.length - 1, ui.reviewEventIndex));
  return events[idx] || events[events.length - 1];
}

function currentFrame() {
  if (ui.simulating && ui.liveFrame) return ui.liveFrame;
  return currentReviewEvent()?.frame || null;
}

function clockState(event) {
  if (!event) return { periodLabel: "P1", clock: "20:00", phaseLabel: "Regulation" };
  const period = Number(event.period) || 1;
  const isOt = period >= 4;
  return {
    periodLabel: isOt ? "OT" : `P${period}`,
    clock: event.clock || (isOt ? "05:00" : "20:00"),
    phaseLabel: isOt ? "Sudden Death" : "Regulation"
  };
}

function clampPct(value, fallback = 50) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : fallback;
}

function projectFrame(frame) {
  if (!frame) return null;

  const markers = Array.isArray(frame.markers)
    ? frame.markers.map((m) => ({
        ...m,
        x: clampPct(m.x),
        y: clampPct(m.y)
      }))
    : [];

  return {
    ...frame,
    markers,
    puck: {
      x: clampPct(frame.puck?.x),
      y: clampPct(frame.puck?.y)
    },
    shotPath: frame.shotPath
      ? {
          from: {
            x: clampPct(frame.shotPath.from?.x),
            y: clampPct(frame.shotPath.from?.y)
          },
          to: {
            x: clampPct(frame.shotPath.to?.x),
            y: clampPct(frame.shotPath.to?.y)
          },
          team: frame.shotPath.team === "opp" ? "opp" : "us"
        }
      : null
  };
}

function pctValue(v) {
  return `${Number(v).toFixed(3)}%`;
}

const RINK_STYLE_VARS = [
  `--goal-line-left:${pctValue(RINK_MODEL.goalLineLeftX)}`,
  `--goal-line-right:${pctValue(RINK_MODEL.goalLineRightX)}`,
  `--blue-line-left:${pctValue(RINK_MODEL.blueLineLeftX)}`,
  `--blue-line-right:${pctValue(RINK_MODEL.blueLineRightX)}`,
  `--off-dot-left-x:${pctValue(RINK_MODEL.offensiveFaceoffLeftX)}`,
  `--off-dot-right-x:${pctValue(RINK_MODEL.offensiveFaceoffRightX)}`,
  `--off-dot-top-y:${pctValue(RINK_MODEL.offensiveFaceoffTopY)}`,
  `--off-dot-bottom-y:${pctValue(RINK_MODEL.offensiveFaceoffBottomY)}`,
  `--neutral-dot-left-x:${pctValue(RINK_MODEL.neutralFaceoffLeftX)}`,
  `--neutral-dot-right-x:${pctValue(RINK_MODEL.neutralFaceoffRightX)}`,
  `--neutral-dot-top-y:${pctValue(RINK_MODEL.neutralFaceoffTopY)}`,
  `--neutral-dot-bottom-y:${pctValue(RINK_MODEL.neutralFaceoffBottomY)}`,
  `--center-circle-rx:${pctValue(RINK_MODEL.centerCircleRadiusX)}`,
  `--center-circle-ry:${pctValue(RINK_MODEL.centerCircleRadiusY)}`,
  `--off-circle-rx:${pctValue(RINK_MODEL.faceoffCircleRadiusX)}`,
  `--off-circle-ry:${pctValue(RINK_MODEL.faceoffCircleRadiusY)}`,
  `--crease-depth:${pctValue(RINK_MODEL.creaseDepthX)}`,
  `--crease-width:${pctValue(RINK_MODEL.creaseWidthY)}`,
  `--net-depth:${pctValue(RINK_MODEL.netDepthX)}`,
  `--net-width:${pctValue(RINK_MODEL.netWidthY)}`,
  `--corner-rx:${pctValue(RINK_MODEL.cornerRadiusX)}`,
  `--corner-ry:${pctValue(RINK_MODEL.cornerRadiusY)}`
].join(";");

function homeRinkTeam() {
  if (ui.activeWeek && !ui.activeWeek.bye) {
    return ui.activeWeek.home ? state.team : findTeam(ui.activeWeek.opponentId) || state.team;
  }
  if (!ui.simulating && state.lastGame && !state.lastGame.bye) {
    return state.lastGame.home ? state.team : findTeam(state.lastGame.opponentId) || state.team;
  }
  return state.team;
}

function rinkMarkup() {
  const frame = projectFrame(currentFrame());
  const markers = frame?.markers || [];
  const puck = frame?.puck || { x: 50, y: 50 };
  const shotPath = frame?.shotPath || null;
  const homeTeam = homeRinkTeam();
  const crestGlyph = symbolGlyph(homeTeam?.symbol);
  const crestColor = normalizeHex(homeTeam?.primaryColor || "#1f5f8b", "#1f5f8b");
  const crestInk = normalizeHex(homeTeam?.secondaryColor || "#0f3057", "#0f3057");
  const shotLayer = shotPath
    ? `<svg class="shot-layer ${shotPath.team}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <line x1="${shotPath.from.x.toFixed(2)}" y1="${shotPath.from.y.toFixed(2)}" x2="${shotPath.to.x.toFixed(2)}" y2="${shotPath.to.y.toFixed(2)}"></line>
        <circle cx="${shotPath.to.x.toFixed(2)}" cy="${shotPath.to.y.toFixed(2)}" r="0.95"></circle>
      </svg>`
    : "";
  const popupMarker =
    ui.rinkPopupPlayerId !== null
      ? markers.find((m) => m.id === ui.rinkPopupPlayerId) || null
      : null;
  const popupPlayer = popupMarker ? findPlayerById(state, popupMarker.id) : null;
  const popupMoment = popupPlayer ? currentReviewEvent()?.playerStates?.[popupPlayer.id] : null;
  const popup = popupPlayer && popupMarker
    ? `<div class="rink-player-popover" data-rink-popup-player-id="${popupPlayer.id}">
        <div class="rink-player-popover-head">
          <p><strong>#${popupPlayer.number || "-"} ${popupPlayer.name}</strong></p>
          <button
            class="rink-player-popover-close"
            type="button"
            aria-label="Close player details"
            title="Close"
            data-action="close-rink-popup"
          >×</button>
        </div>
        <p>${popupPlayer.pos} | ${popupPlayer.handedness || "L"} | Age ${popupPlayer.age || "?"} | OVR ${popupPlayer.ovr}</p>
        <p>Morale ${popupPlayer.morale} | Fitness ${Math.round(Number(popupPlayer.fitness) || 82)} | Cap $${formatMoney(popupPlayer.contract)}</p>
        <p>${playerPersonality(popupPlayer)}${leadershipRole(popupPlayer.id) ? ` | ${leadershipRole(popupPlayer.id)}` : ""}</p>
        <p class="${popupPlayer.injury ? "warning-text" : "muted"}">${injurySummary(popupPlayer)}</p>
        ${popupMoment ? `<p class="muted">${popupMoment.action} | ${popupMoment.objective}</p>` : ""}
      </div>`
    : "";

  return `
    <div class="ice-rink ${ui.simulating ? "pulse" : ""}" style="${RINK_STYLE_VARS}">
      <div class="zone left"></div>
      <div class="zone center"></div>
      <div class="zone right"></div>
      <div class="rink-home-crest" style="--crest-color:${crestColor};--crest-ink:${crestInk};"><span>${crestGlyph}</span></div>
      <div class="goal-line left"></div>
      <div class="goal-line right"></div>
      <div class="blue-line left"></div>
      <div class="blue-line right"></div>
      <div class="center-line"></div>
      <div class="center-circle"></div>
      <div class="faceoff-circle zl-t"></div>
      <div class="faceoff-circle zl-b"></div>
      <div class="faceoff-circle zr-t"></div>
      <div class="faceoff-circle zr-b"></div>
      <div class="faceoff-spot zl-t"></div>
      <div class="faceoff-spot zl-b"></div>
      <div class="faceoff-spot zr-t"></div>
      <div class="faceoff-spot zr-b"></div>
      <div class="faceoff-spot center"></div>
      <div class="faceoff-spot nl-t"></div>
      <div class="faceoff-spot nl-b"></div>
      <div class="faceoff-spot nr-t"></div>
      <div class="faceoff-spot nr-b"></div>
      <div class="goal-crease left"></div>
      <div class="goal-crease right"></div>
      <div class="goal-net left"></div>
      <div class="goal-net right"></div>
      ${shotLayer}
      ${markers
        .map(
          (m) => `<button
            class="player-dot ${m.team} ${m.highlight ? "highlight" : ""}"
            style="--x:${m.x}%;--y:${m.y}%;"
            title="#${m.number || "-"} ${m.name} (${m.role})"
            data-player-id="${m.id}"
            data-rink-player-id="${m.id}"
          >${m.number || "?"}</button>`
        )
        .join("")}
      <div class="puck" style="--x:${puck.x}%;--y:${puck.y}%;"></div>
      ${popup}
    </div>
  `;
}

function matchTicker() {
  if (!state.lastGame && !ui.simulating) {
    return `<p class="muted">No game simulated yet. Advance simulation to open Match Centre.</p>`;
  }

  const matchup = ui.activeWeek?.opponent || state.lastGame?.opponent || "TBD";
  const matchupId = matchupOpponentId();
  const isRivalGame = Boolean(matchupId && isUserRival(matchupId));
  const matchupTeamMeta = ui.activeWeek?.opponentId ? findTeam(ui.activeWeek.opponentId) : state.lastGame?.opponentId ? findTeam(state.lastGame.opponentId) : null;
  const usSymbol = symbolGlyph(state.team.symbol);
  const oppSymbol = matchupTeamMeta ? symbolGlyph(matchupTeamMeta.symbol) : "•";
  const events = currentEvents();
  const reviewEvent = currentReviewEvent();
  const reviewIndex = ui.reviewEventIndex == null ? events.length - 1 : Math.max(0, Math.min(events.length - 1, ui.reviewEventIndex));
  const snapshot = reviewEvent?.snapshot || null;
  const gf = snapshot ? snapshot.scoreFor : timelineScore().gf;
  const ga = snapshot ? snapshot.scoreAgainst : timelineScore().ga;
  const stats = snapshot?.stats || state.lastGame?.stats;
  const clock = clockState(reviewEvent);
  const liveModeLabel = ui.simulating ? "Live" : "Review";
  const flashActive = ui.simulating && Date.now() < ui.goalFlashUntil;
  const flavour = arenaFlavour(homeRinkTeam());
  const styleLabel = BROADCAST_STYLE_OPTIONS.find((opt) => opt.value === appSettings.broadcastStyle)?.label || "Neutral";
  const styledReviewText = reviewEvent ? styleEventText(reviewEvent, reviewEvent.text) : "";
  const goalStripText = flashActive
    ? ui.goalFlashText
    : styledReviewText || "Simulation feed ready.";
  const timelineControls = !ui.simulating && events.length
    ? `<div class="review-controls">
        <label for="review-scrub">Review</label>
        <input id="review-scrub" type="range" min="0" max="${events.length - 1}" value="${reviewIndex}" />
        <p>Event ${reviewIndex + 1}/${events.length}: P${reviewEvent?.period || 1} ${reviewEvent?.clock || "20:00"} ${reviewEvent?.type || ""}</p>
        <button id="review-latest" class="ghost">Jump To Latest</button>
      </div>`
    : "";
  const typeCounts = events.reduce((acc, evt) => {
    const type = String(evt.type || "");
    if (!type) return acc;
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {});
  const availableTypes = EVENT_FILTER_ORDER.filter((type) => type === "all" || (typeCounts[type] || 0) > 0);
  if (!availableTypes.includes(ui.eventFilterType)) ui.eventFilterType = "all";
  const eventFilter = ui.simulating ? "all" : (ui.eventFilterType || "all");
  const filteredEvents = events
    .map((e, idx) => ({ e, idx }))
    .filter(({ e }) => eventFilter === "all" || e.type === eventFilter);
  const feedFilterControls = !ui.simulating && events.length
    ? `<div class="event-filter-row">
        <label for="event-filter-type">Event Filter</label>
        <select id="event-filter-type">
          ${availableTypes
            .map((type) => {
              const label = type === "all" ? `All (${events.length})` : `${type.toUpperCase()} (${typeCounts[type] || 0})`;
              return `<option value="${type}" ${eventFilter === type ? "selected" : ""}>${label}</option>`;
            })
            .join("")}
        </select>
      </div>`
    : "";

  return `
    <div class="match-layout">
      <div class="match-primary">
        <div class="match-head">
          <div>
            <p class="eyebrow">Match Centre</p>
            <h3>${usSymbol} ${state.team.name} vs ${oppSymbol} ${matchup}</h3>
            ${isRivalGame ? `<p class="rivalry-badge">Rivalry Game</p>` : ""}
          </div>
          <div class="scorebug">
            <span>${gf}</span>
            <span>-</span>
            <span>${ga}</span>
          </div>
        </div>

        <div class="match-strip ${flashActive ? `goal-flash ${ui.goalFlashTeam || ""}` : ""}">
          <div class="match-clock">
            <span class="mode">${liveModeLabel}</span>
            <strong>${clock.periodLabel}</strong>
            <span>${clock.clock}</span>
            <span class="phase">${clock.phaseLabel}</span>
          </div>
          <div class="match-flavour">
            <span>${flavour.chant}</span>
            <span>${flavour.horn}</span>
            <span>${styleLabel}</span>
          </div>
          <div class="goal-alert">${goalStripText}</div>
        </div>

        ${postGameStoryPanel()}

        ${rivalryPrompt() ? `<div class="match-rivalry-prompt">${rivalryDeskPanel()}</div>` : ""}

        ${rinkMarkup()}

        ${
          stats
            ? `<div class="mini-stats match-stats">
                <p>Shots ${stats.shotsFor}-${stats.shotsAgainst}</p>
                <p>Hits ${stats.hitsFor}-${stats.hitsAgainst}</p>
                <p>Passes ${stats.passesFor || 0}/${stats.passAttemptsFor || 0} - ${stats.passesAgainst || 0}/${stats.passAttemptsAgainst || 0}</p>
                <p>Faceoffs ${stats.faceoffsFor}-${stats.faceoffsAgainst}</p>
                <p>Takeaways ${stats.takeawaysFor}-${stats.takeawaysAgainst}</p>
                <p>Giveaways ${stats.giveawaysFor}-${stats.giveawaysAgainst}</p>
                <p>PP ${stats.ppGoalsFor}/${stats.penaltiesFor} - ${stats.ppGoalsAgainst}/${stats.penaltiesAgainst}</p>
              </div>`
            : ""
        }

        ${timelineControls}
      </div>

      <aside class="match-feed-shell">
        <div class="match-feed-head">
          <h4>Play By Play</h4>
          <p class="muted">${ui.simulating ? "Live event stream updating in real time." : "Click any event to jump rink state to that exact moment."}</p>
        </div>
        ${feedFilterControls}
        <p class="log-order-note">Event feed: newest at top, period clock counts down.</p>
        <ul class="ticker">
          ${filteredEvents
            .reverse()
            .map(({ e, idx }) => {
              const actorText = e.actorId
                ? `<button class="feed-player" data-player-id="${e.actorId}">${e.actorName}</button>`
                : "";
              const secondText = e.secondaryActorId
                ? `<button class="feed-player" data-player-id="${e.secondaryActorId}">${e.secondaryActorName}</button>`
                : "";
              const styled = styleEventText(e, e.text);
              const line = e.actorName ? styled.replace(`${e.actorName} `, "") : styled;
              const lineWithSecondary = secondText ? line.replace(e.secondaryActorName || "", secondText) : line;
              return `<li class="${e.team === "us" ? "us" : "opp"} ${e.type} ${idx === reviewIndex ? "selected" : ""}" data-event-index="${idx}">
                <span class="stamp">P${e.period} ${e.clock} ${String(e.type || "").toUpperCase()}</span>
                <span>${actorText} ${lineWithSecondary}</span>
              </li>`;
            })
            .join("") || `<li class="muted">No events match this filter.</li>`}
        </ul>
      </aside>
    </div>
  `;
}

function attrsBlock(player) {
  const a = player.attrs || {};
  if (player.pos === "G") {
    return `
      <div class="mini-stats player-grid">
        <p>Reflex ${a.reflexes || 0}</p>
        <p>Positioning ${a.positioning || 0}</p>
        <p>Rebound ${a.reboundControl || 0}</p>
        <p>Tracking ${a.puckTracking || 0}</p>
        <p>Discipline ${a.discipline || 0}</p>
        <p>Endurance ${a.endurance || 0}</p>
      </div>
    `;
  }

  return `
    <div class="mini-stats player-grid">
      <p>Shooting ${a.shooting || 0}</p>
      <p>Passing ${a.passing || 0}</p>
      <p>Skating ${a.skating || 0}</p>
      <p>Defense ${a.defense || 0}</p>
      <p>Physical ${a.physical || 0}</p>
      <p>Faceoff ${a.faceoff || 0}</p>
      <p>Discipline ${a.discipline || 0}</p>
      <p>Endurance ${a.endurance || 0}</p>
    </div>
  `;
}

function statsBlock(player) {
  const s = player.stats;

  if (player.pos === "G") {
    const svPct = s.shotsAgainst ? (s.saves / s.shotsAgainst).toFixed(3) : ".000";
    const gaa = s.toi > 0 ? ((s.goalsAgainst * 60) / s.toi).toFixed(2) : "0.00";

    return `
      <div class="mini-stats player-grid">
        <p>GP ${s.gp}</p>
        <p>Starts ${s.starts}</p>
        <p>W-L ${s.w}-${s.l}</p>
        <p>SV% ${svPct}</p>
        <p>GAA ${gaa}</p>
        <p>SO ${s.shutouts}</p>
        <p>Saves ${s.saves}</p>
        <p>SA ${s.shotsAgainst}</p>
      </div>
    `;
  }

  const foPct = s.foWins + s.foLosses > 0 ? ((s.foWins / (s.foWins + s.foLosses)) * 100).toFixed(1) : "0.0";

  return `
    <div class="mini-stats player-grid">
      <p>GP ${s.gp}</p>
      <p>G ${s.g}</p>
      <p>A ${s.a}</p>
      <p>P ${s.p}</p>
      <p>SOG ${s.shots}</p>
      <p>Hits ${s.hits}</p>
      <p>Blocks ${s.blocks}</p>
      <p>Takeaways ${s.takeaways}</p>
      <p>Giveaways ${s.giveaways}</p>
      <p>Passes ${s.passesCompleted}/${s.passesAttempted}</p>
      <p>PIM ${s.pim}</p>
      <p>+/- ${s.plusMinus}</p>
      <p>FO% ${foPct}</p>
      <p>TOI ${s.toi.toFixed(1)}</p>
    </div>
  `;
}

function historyTypeLabel(type) {
  const raw = String(type || "event").trim();
  if (!raw) return "EVENT";
  return raw.replaceAll("-", " ").toUpperCase();
}

function historyListMarkup(entries, emptyText = "No key events logged yet.") {
  const rows = Array.isArray(entries) ? entries : [];
  if (!rows.length) return `<p class="muted">${emptyText}</p>`;
  return `
    <ul class="history-list">
      ${rows
        .map((entry) => `<li>
          <span class="stamp">${entry?.date || "-"} ${historyTypeLabel(entry?.type)}</span>
          <span>${entry?.text || ""}</span>
        </li>`)
        .join("")}
    </ul>
  `;
}

function playerHistoryPanel(playerId, limit = 12) {
  const player = findPlayerById(state, playerId);
  if (!player) return `<p class="muted">Select a player to see key career events.</p>`;
  const rows = Array.isArray(state.playerHistory?.[String(player.id)]) ? state.playerHistory[String(player.id)] : [];
  return `
    <p class="muted"><strong>#${player.number || "-"} ${player.name}</strong> | ${teamLabel(player.teamId)} | ${player.pos} | OVR ${player.ovr}</p>
    ${historyListMarkup(rows.slice(0, limit), `${player.name} has no major career events logged yet.`)}
  `;
}

function franchiseHistoryPanel(teamId, limit = 12) {
  const team = findTeam(teamId);
  if (!team) return `<p class="muted">Select a franchise to view its timeline.</p>`;
  const rows = Array.isArray(state.franchiseHistory?.[String(team.id)]) ? state.franchiseHistory[String(team.id)] : [];
  return historyListMarkup(rows.slice(0, limit), `${team.name} has no major franchise events logged yet.`);
}

function selectedPlayerCard() {
  const player = findPlayerById(state, ui.selectedPlayerId);
  if (!player) return `<p class="muted">Select any player to inspect detailed stats.</p>`;
  const moment = currentReviewEvent();
  const momentState = moment?.playerStates?.[player.id];
  const momentBlock = momentState
    ? `<h4>At Selected Moment</h4>
       <div class="mini-stats player-grid">
         <p>Intent ${momentState.intent}</p>
         <p>Objective ${momentState.objective}</p>
         <p>Action ${momentState.action}</p>
         <p>Role ${momentState.role}</p>
         <p>Zone ${momentState.zone}</p>
       </div>`
    : `<h4>At Selected Moment</h4><p class="muted">No per-play context yet. Scrub game timeline to inspect moments.</p>`;

  return `
    <div class="player-card">
      <h3>${player.name}</h3>
      <p>${teamLabel(player.teamId)} | #${player.number || "-"} | ${player.pos} | ${player.handedness || "L"} shot | Age ${player.age || "?"} | OVR ${player.ovr}</p>
      <p>Morale ${player.morale} | Fitness ${Math.round(Number(player.fitness) || 82)} | Contract $${formatMoney(player.contract)} x ${player.contractYears || 1}y${player.rookie ? " | Rookie" : ""}</p>
      <p>${personalityBadge(player)} ${leadershipRole(player.id) ? `| Leadership ${leadershipRole(player.id)}` : ""}</p>
      <p>${player.heightCm || "-"} cm | ${player.weightKg || "-"} kg | Drill ${drillLabel(player.trainingDrill)}</p>
      <p class="${player.injury ? "warning-text" : "muted"}">${injurySummary(player)}</p>
      <p class="muted">${player.bio || "No player bio yet."}</p>
      ${momentBlock}
      <h4>Attributes</h4>
      ${attrsBlock(player)}
      <h4>Season Stats</h4>
      ${statsBlock(player)}
      <h4>Career Timeline</h4>
      ${playerHistoryPanel(player.id, 8)}
    </div>
  `;
}

function rosterPlayerPopup() {
  if (!ui.rosterPopup) return "";
  const player = findPlayerById(state, ui.rosterPopup.playerId);
  if (!player) return "";
  const viewW = window.innerWidth || 1360;
  const viewH = window.innerHeight || 900;
  const x = Number.isFinite(Number(ui.rosterPopup.x))
    ? clampNumber(Number(ui.rosterPopup.x), 18, Math.max(18, viewW - 18))
    : Math.round(viewW * 0.5);
  const y = Number.isFinite(Number(ui.rosterPopup.y))
    ? clampNumber(Number(ui.rosterPopup.y), 18, Math.max(18, viewH - 18))
    : Math.round(viewH * 0.25);
  const above = Boolean(ui.rosterPopup.above);
  const a = player.attrs || {};
  const s = player.stats || {};
  const toi = Number(s.toi) || 0;
  const statsLine = player.pos === "G"
    ? `GP ${s.gp || 0} | W-L ${s.w || 0}-${s.l || 0} | SV% ${s.shotsAgainst ? (s.saves / s.shotsAgainst).toFixed(3) : ".000"} | GAA ${s.toi > 0 ? ((s.goalsAgainst * 60) / s.toi).toFixed(2) : "0.00"}`
    : `GP ${s.gp || 0} | G ${s.g || 0} A ${s.a || 0} P ${s.p || 0} | SOG ${s.shots || 0} | TOI ${toi.toFixed(1)}`;
  const attrsLine = player.pos === "G"
    ? `Ref ${a.reflexes || 0} | Pos ${a.positioning || 0} | Rebound ${a.reboundControl || 0} | Track ${a.puckTracking || 0}`
    : `Sht ${a.shooting || 0} | Pass ${a.passing || 0} | Skate ${a.skating || 0} | Def ${a.defense || 0} | Phys ${a.physical || 0}`;
  return `
    <div class="roster-player-popover ${above ? "above" : ""}" style="left:${x}px;top:${y}px;">
      <div class="roster-player-popover-head">
        <p><strong>#${player.number || "-"} ${player.name}</strong></p>
        <button class="roster-player-popover-close" type="button" aria-label="Close player popup" data-action="close-roster-popup">×</button>
      </div>
      <p>${teamLabel(player.teamId)} | ${player.pos} | ${player.handedness || "L"} shot | Age ${player.age || "?"} | OVR ${player.ovr}</p>
      <p>Morale ${player.morale} | Fitness ${Math.round(Number(player.fitness) || 82)} | Cap $${formatMoney(player.contract)} x ${player.contractYears || 1}y</p>
      <p>${playerPersonality(player)}${leadershipRole(player.id) ? ` | ${leadershipRole(player.id)}` : ""}</p>
      <p>${attrsLine}</p>
      <p>${statsLine}</p>
      <p class="${player.injury ? "warning-text" : "muted"}">${injurySummary(player)}</p>
    </div>
  `;
}

function leagueTable() {
  const selected = findTeam(ui.selectedTeamId) || teams()[0];
  const options = teams()
    .map((t) => `<option value="${t.id}" ${t.id === selected.id ? "selected" : ""}>${symbolGlyph(t.symbol)} ${t.name} (${t.conference || "-"} ${t.division || "-"} | ${teamRecordString(t)} | ${t.points || 0} pts)</option>`)
    .join("");

  return `
    <div class="db-head">
      <label for="team-select">Team Database</label>
      <select id="team-select">${options}</select>
    </div>
    <p class="muted">${symbolGlyph(selected.symbol)} ${selected.city} | ${selected.arena} | ${selected.conference || "-"} ${selected.division || "-"} | Record ${teamRecordString(selected)} | PTS ${selected.points || 0} | GF/GA ${selected.goalsFor}-${selected.goalsAgainst} | Roster ${selected.roster.length}</p>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Player</th><th>#</th><th>Pos</th><th>Hand</th><th>Age</th><th>OVR</th><th>GP</th><th>Key Stat</th><th>TOI</th></tr></thead>
        <tbody>
          ${selected.roster
            .slice()
            .sort((a, b) => b.stats.p - a.stats.p || b.ovr - a.ovr)
            .map((p) => {
              const key =
                p.pos === "G"
                  ? `SV% ${p.stats.shotsAgainst ? (p.stats.saves / p.stats.shotsAgainst).toFixed(3) : ".000"}`
                  : `${p.stats.p} pts`;
              return `<tr>
                <td><button class="name-btn" data-player-id="${p.id}">${p.name}</button></td>
                <td>${p.number || "-"}</td>
                <td>${p.pos}</td>
                <td>${p.handedness || "L"}</td>
                <td>${p.age || "?"}</td>
                <td>${p.ovr}</td>
                <td>${p.stats.gp}</td>
                <td>${key}</td>
                <td>${p.stats.toi.toFixed(1)}</td>
              </tr>`;
            })
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function lineupPanel() {
  ensureLineupDraft();
  const check = validateRosterPlayable(state.roster);
  const slots = [
    ["line1C", "Line 1 C"],
    ["line1LW", "Line 1 LW"],
    ["line1RW", "Line 1 RW"],
    ["line2C", "Line 2 C"],
    ["line2LW", "Line 2 LW"],
    ["line2RW", "Line 2 RW"],
    ["line3C", "Line 3 C"],
    ["line3LW", "Line 3 LW"],
    ["line3RW", "Line 3 RW"],
    ["line4C", "Line 4 C"],
    ["line4LW", "Line 4 LW"],
    ["line4RW", "Line 4 RW"],
    ["pair1D1", "Pair 1 D1"],
    ["pair1D2", "Pair 1 D2"],
    ["pair2D1", "Pair 2 D1"],
    ["pair2D2", "Pair 2 D2"],
    ["pair3D1", "Pair 3 D1"],
    ["pair3D2", "Pair 3 D2"],
    ["starterG", "Starter G"],
    ["backupG", "Backup G"]
  ];
  return `
    <div class="lineup-grid">
      ${slots.map(([slot, label]) => lineupSelect(slot, label)).join("")}
    </div>
    <p class="muted">${check.ok ? "Roster is game-eligible." : `Missing required roles: ${check.missing}`}</p>
    <button id="save-lineup" ${ui.simulating ? "disabled" : ""}>Save Lines</button>
  `;
}

function waiverPanel() {
  if (!state.waiverWire?.length) return `<p class="muted">No players on waivers this week.</p>`;
  return `
    <div class="waiver-list">
      ${state.waiverWire
        .map((w) => {
          const from = findTeam(w.fromTeamId)?.name || "Unknown";
          return `<article class="waiver-card">
            <p><button class="name-btn" data-player-id="${w.player.id}">${w.player.name}</button> (${w.player.pos}, ${w.player.ovr})</p>
            <p class="muted">From ${from} | Expires on game day ${w.expiresWeek}</p>
            <button data-action="claim-waiver" data-id="${w.player.id}" ${ui.simulating ? "disabled" : ""}>Claim</button>
          </article>`;
        })
        .join("")}
    </div>
  `;
}

function tradePanel() {
  const myOpts = state.roster
    .slice()
    .sort((a, b) => b.ovr - a.ovr)
    .map((p) => `<option value="${p.id}" ${ui.tradeOfferId === p.id ? "selected" : ""}>#${p.number || "-"} ${p.name} (${p.pos} ${p.ovr})</option>`)
    .join("");

  const targets = (state.tradeBlock || [])
    .map((entry) => {
      const team = findTeam(entry.teamId);
      const p = findPlayerById(state, entry.playerId);
      if (!team || !p) return "";
      return `<option value="${p.id}" ${ui.tradeTargetId === p.id ? "selected" : ""}>#${p.number || "-"} ${p.name} (${team.name})</option>`;
    })
    .join("");

  return `
    <div class="trade-panel">
      <label>Offer<select id="trade-offer">${myOpts}</select></label>
      <label>Target<select id="trade-target">${targets}</select></label>
      <button id="submit-trade" ${ui.simulating ? "disabled" : ""}>Propose Trade</button>
      <p class="muted">Trade block refreshes every 2 weeks.</p>
    </div>
  `;
}

function tradeOffersPanel() {
  const offers = Array.isArray(state.tradeOffers) ? state.tradeOffers : [];
  if (!offers.length) {
    return `<p class="muted">No incoming offers right now. AI clubs will send proposals during the season.</p>`;
  }
  const cards = offers
    .map((offer) => {
      const expires = offer.expiresOn || "-";
      const projection = Number(offer.userProjection) || 0;
      const projectionLabel = projection >= 6
        ? "Favorable for your roster"
        : projection <= -6
          ? "Likely expensive for your roster"
          : "Mostly even hockey value";
      return `<article class="offer-card">
        <p><strong>${offer.fromTeamName}</strong> offers <button class="name-btn" data-player-id="${offer.offerPlayerId}">#${offer.offerPlayerName}</button> (${offer.offerPlayerPos} ${offer.offerPlayerOvr}) for <button class="name-btn" data-player-id="${offer.askPlayerId}">#${offer.askPlayerName}</button> (${offer.askPlayerPos} ${offer.askPlayerOvr}).</p>
        <p class="muted">Cap: $${formatMoney(offer.offerPlayerContract)} in / $${formatMoney(offer.askPlayerContract)} out | Expires ${expires}</p>
        <p class="muted">${projectionLabel} (model ${projection >= 0 ? "+" : ""}${projection.toFixed(1)}).</p>
        <div class="offer-actions">
          <button data-action="accept-trade-offer" data-offer-id="${offer.id}" ${ui.simulating ? "disabled" : ""}>Accept Offer</button>
          <button class="ghost" data-action="decline-trade-offer" data-offer-id="${offer.id}" ${ui.simulating ? "disabled" : ""}>Decline</button>
        </div>
      </article>`;
    })
    .join("");
  return `<div class="offer-grid">${cards}</div>`;
}

function speedControl() {
  const pauseButton = ui.simulating
    ? `<button id="toggle-sim-pause" class="ghost">${ui.simPaused ? "Resume" : "Pause"}</button>`
    : "";
  const simState = ui.simulating
    ? `<span class="sim-state ${ui.simPaused ? "paused" : "live"}">${ui.simPaused ? "Paused" : "Running"}</span>`
    : "";
  return `
    <div class="sim-control">
      <label for="sim-speed">Sim Speed</label>
      <select id="sim-speed">
        ${SPEED_OPTIONS.map((opt) => `<option value="${opt.value}" ${ui.simSpeed === opt.value ? "selected" : ""}>${opt.label}</option>`).join("")}
      </select>
      ${simState}
      ${pauseButton}
    </div>
  `;
}

function toggleSimulationPause() {
  if (!ui.simulating) return false;
  ui.simPaused = !ui.simPaused;
  ui.notice = ui.simPaused ? "Simulation paused." : "Simulation resumed.";
  return true;
}

function trainingTargetOptions() {
  const target = state.training?.target || "all";
  const options = TRAINING_TARGET_OPTIONS.map((opt) => {
    const label = opt === "all"
      ? "Entire Roster"
      : opt === "forwards"
        ? "Forwards"
        : opt === "defense"
          ? "Defense"
          : opt === "goalies"
            ? "Goalies"
            : opt === "custom"
              ? "Custom Group"
              : opt.toUpperCase();
    return `<option value="${opt}" ${target === opt ? "selected" : ""}>${label}</option>`;
  }).join("");
  return options;
}

function trainingProgressPanel() {
  const progress = state.training?.progress || {};
  const rows = Object.entries(progress)
    .map(([id, entry]) => {
      const player = findPlayerById(state, Number(id));
      if (!player) return null;
      return {
        player,
        days: Number(entry.days) || 0,
        gains: Number(entry.gains) || 0,
        focus: entry.focus || state.training?.focus || "balanced",
        drill: entry.drill || player.trainingDrill || null,
        lastDelta: Number(entry.lastDelta) || 0,
        lastDate: entry.lastDate || "-"
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.gains - a.gains || b.days - a.days || b.player.ovr - a.player.ovr)
    .slice(0, 12);

  if (!rows.length) return `<p class="muted">No training progress logged yet. Sim tomorrow to start building progress.</p>`;

  return `
    <div class="table-wrap compact">
      <table>
        <thead><tr><th>Player</th><th>Days</th><th>Net Gains</th><th>Last Delta</th><th>Focus</th><th>Drill</th><th>Last Date</th></tr></thead>
        <tbody>
          ${rows
            .map((row) => `<tr>
              <td><button class="name-btn" data-player-id="${row.player.id}">#${row.player.number || "-"} ${row.player.name}</button></td>
              <td>${row.days}</td>
              <td>${row.gains > 0 ? "+" : ""}${row.gains}</td>
              <td>${row.lastDelta > 0 ? "+" : ""}${row.lastDelta}</td>
              <td>${row.focus}</td>
              <td>${drillLabel(row.drill)}</td>
              <td>${row.lastDate}</td>
            </tr>`)
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function trainingRecentPanel() {
  const recent = Array.isArray(state.training?.recent) ? state.training.recent.slice(0, 8) : [];
  if (!recent.length) return `<p class="muted">No recent training events yet.</p>`;
  return `<ul class="inbox">
    ${recent
      .map((entry) => `<li>${entry.date || "-"}: ${entry.playerName || "Player"} ${Number(entry.delta) >= 0 ? "+" : ""}${entry.delta} (${entry.focus || "balanced"} • ${drillLabel(entry.drill)})</li>`)
      .join("")}
  </ul>`;
}

function customTrainingSelector() {
  const target = state.training?.target || "all";
  if (target !== "custom") return "";
  const selected = new Set(Array.isArray(state.training?.customPlayerIds) ? state.training.customPlayerIds : []);
  const cards = state.roster
    .slice()
    .sort((a, b) => b.ovr - a.ovr)
    .map((p) => `<button
      class="ghost training-toggle ${selected.has(p.id) ? "active" : ""}"
      data-action="training-toggle-player"
      data-player-id="${p.id}"
      ${ui.simulating ? "disabled" : ""}
    >#${p.number || "-"} ${p.name} (${p.pos})</button>`)
    .join("");
  return `<div class="training-custom-grid">${cards}</div>`;
}

function trainingDrillAssignments() {
  const rows = state.roster
    .slice()
    .sort((a, b) => b.ovr - a.ovr || a.id - b.id)
    .map((player) => {
      const options = trainingDrillOptionsForPlayer(player)
        .map((drill) => `<option value="${drill}" ${String(player.trainingDrill || "") === drill ? "selected" : ""}>${drillLabel(drill)}</option>`)
        .join("");
      return `<tr>
        <td><button class="name-btn" data-player-id="${player.id}">#${player.number || "-"} ${player.name}</button></td>
        <td>${player.pos}</td>
        <td>${Math.round(Number(player.fitness) || 82)}</td>
        <td class="${player.injury ? "warning-text" : ""}">${injurySummary(player)}</td>
        <td>
          <select data-training-drill-player="${player.id}" ${ui.simulating ? "disabled" : ""}>
            ${options}
          </select>
        </td>
      </tr>`;
    })
    .join("");
  return `
    <div class="table-wrap compact">
      <table>
        <thead><tr><th>Player</th><th>Pos</th><th>Fitness</th><th>Status</th><th>Drill</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
}

function trainingPanel() {
  const focus = state.training?.focus || "balanced";
  const intensity = Number(state.training?.intensity) || 2;
  const target = state.training?.target || "all";
  const affectedCount = state.roster.filter((p, idx) => {
    if (target === "all") return true;
    if (target === "forwards") return p.pos === "C" || p.pos === "LW" || p.pos === "RW";
    if (target === "defense") return p.pos === "D";
    if (target === "goalies") return p.pos === "G";
    if (target === "line1") return idx <= 2;
    if (target === "line2") return idx >= 3 && idx <= 5;
    if (target === "line3") return idx >= 6 && idx <= 8;
    if (target === "line4") return idx >= 9 && idx <= 11;
    if (target === "custom") {
      const set = new Set(Array.isArray(state.training?.customPlayerIds) ? state.training.customPlayerIds : []);
      return set.has(p.id);
    }
    return true;
  }).length;
  return `
    <div class="training-panel">
      <label>Focus
        <select id="training-focus" ${ui.simulating ? "disabled" : ""}>
          ${TRAINING_FOCUS_OPTIONS.map((opt) => `<option value="${opt}" ${focus === opt ? "selected" : ""}>${opt}</option>`).join("")}
        </select>
      </label>
      <label>Intensity
        <select id="training-intensity" ${ui.simulating ? "disabled" : ""}>
          ${TRAINING_INTENSITY_OPTIONS.map((opt) => `<option value="${opt}" ${intensity === opt ? "selected" : ""}>${opt}</option>`).join("")}
        </select>
      </label>
      <label>Target Group
        <select id="training-target" ${ui.simulating ? "disabled" : ""}>
          ${trainingTargetOptions()}
        </select>
      </label>
      <button id="save-training" ${ui.simulating ? "disabled" : ""}>Apply Training Plan</button>
    </div>
    ${customTrainingSelector()}
    <p class="muted">Training applies daily. Current target affects ${affectedCount} player${affectedCount === 1 ? "" : "s"} each day.</p>
    <h4>Drills By Athlete</h4>
    ${trainingDrillAssignments()}
    <h4>Progress Tracker</h4>
    ${trainingProgressPanel()}
    <h4>Recent Development</h4>
    ${trainingRecentPanel()}
  `;
}

function staffPanel() {
  const staff = state.staff || {};
  return `
    <div class="staff-grid">
      ${STAFF_ROLES.map((role) => {
        const level = Number(staff[role.key]?.level) || 2;
        const salary = Number(staff[role.key]?.salary) || role.baseSalary * level;
        return `<article class="staff-card">
          <h4>${role.label}</h4>
          <p class="muted">${STAFF_LEVEL_LABELS[level] || "Standard"} tier | Salary $${formatMoney(salary)}</p>
          <label>Level
            <select data-staff-role="${role.key}" ${ui.simulating ? "disabled" : ""}>
              ${Object.entries(STAFF_LEVEL_LABELS)
                .map(([value, label]) => `<option value="${value}" ${Number(value) === level ? "selected" : ""}>${label}</option>`)
                .join("")}
            </select>
          </label>
          <button data-action="hire-staff" data-role="${role.key}" data-level="${level}" ${ui.simulating ? "disabled" : ""}>Confirm ${role.label}</button>
        </article>`;
      }).join("")}
    </div>
  `;
}

function businessPanel() {
  const b = state.business || {};
  const lw = b.lastWeek || {};
  const guide = b.pricingGuide || {};
  const locks = b.priceLocks || {};
  const ledger = b.seasonLedger || {};
  const tick = currentGameTick();
  const lockLine = `Unlocks - Ticket: ${Math.max(1, Number(locks.ticketUntil) || 1)}, Merch: ${Math.max(1, Number(locks.merchUntil) || 1)}, Concession: ${Math.max(1, Number(locks.concessionUntil) || 1)}, Capacity: ${Math.max(1, Number(locks.capacityUntil) || 1)} (current day ${tick})`;
  return `
    <div class="business-advice">
      <p><strong>Market:</strong> ${Math.round(Number(b.marketSize) || 50)} | <strong>Media Buzz:</strong> ${Math.round(Number(b.mediaBuzz) || 50)} | <strong>Loyalty:</strong> ${Math.round(Number(b.fanLoyalty) || 50)}</p>
      <p><strong>Fair Pricing Guide</strong> Ticket $${Math.round(Number(guide.fairTicketPrice) || 0)} (${Math.round(Number(guide.ticketBand?.min) || 0)}-${Math.round(Number(guide.ticketBand?.max) || 0)}), Merch $${Math.round(Number(guide.fairMerchPrice) || 0)} (${Math.round(Number(guide.merchBand?.min) || 0)}-${Math.round(Number(guide.merchBand?.max) || 0)}), Concession $${Math.round(Number(guide.fairConcessionPrice) || 0)} (${Math.round(Number(guide.concessionBand?.min) || 0)}-${Math.round(Number(guide.concessionBand?.max) || 0)})</p>
      <p class="muted">${lockLine}</p>
    </div>
    <div class="business-grid">
      <label>Ticket Price
        <input id="ticket-price" type="number" min="15" max="145" value="${Math.round(Number(b.ticketPrice) || 48)}" ${ui.simulating ? "disabled" : ""} />
      </label>
      <label>Merch Price
        <input id="merch-price" type="number" min="8" max="110" value="${Math.round(Number(b.merchPrice) || 34)}" ${ui.simulating ? "disabled" : ""} />
      </label>
      <label>Concessions
        <input id="concession-price" type="number" min="4" max="45" value="${Math.round(Number(b.concessionPrice) || 13)}" ${ui.simulating ? "disabled" : ""} />
      </label>
      <label>Arena Capacity
        <input id="arena-capacity" type="number" min="8500" max="25500" value="${Math.round(Number(b.arenaCapacity) || 16800)}" ${ui.simulating ? "disabled" : ""} />
      </label>
      <label>Season Tickets
        <input id="season-ticket-base" type="number" min="1200" max="18000" value="${Math.round(Number(b.seasonTicketBase) || 6200)}" ${ui.simulating ? "disabled" : ""} />
      </label>
      <button id="save-business" ${ui.simulating ? "disabled" : ""}>Apply Business Settings</button>
    </div>
    <div class="mini-stats">
      <p>Attendance ${formatMoney(Math.round(Number(lw.attendance) || 0))}</p>
      <p>Revenue $${formatMoney(Math.round(Number(lw.revenue) || 0))}</p>
      <p>Expenses $${formatMoney(Math.round(Number(lw.expenses) || 0))}</p>
      <p>Net ${Number(lw.net) >= 0 ? "+" : "-"}$${formatMoney(Math.abs(Math.round(Number(lw.net) || 0)))}</p>
      <p>Gate $${formatMoney(Math.round(Number(lw.gateRevenue) || 0))}</p>
      <p>Merch $${formatMoney(Math.round(Number(lw.merchRevenue) || 0))}</p>
      <p>Concession $${formatMoney(Math.round(Number(lw.concessionRevenue) || 0))}</p>
      <p>Sponsor $${formatMoney(Math.round(Number(lw.sponsorRevenue) || 0))}</p>
      <p>Playoff Bonus $${formatMoney(Math.round(Number(lw.playoffBonus) || 0))}</p>
      <p>Merch COGS $${formatMoney(Math.round(Number(lw.merchCogs) || 0))}</p>
      <p>Concession COGS $${formatMoney(Math.round(Number(lw.concessionCogs) || 0))}</p>
      <p>Season Revenue $${formatMoney(Math.round(Number(ledger.revenue) || 0))}</p>
      <p>Season Expenses $${formatMoney(Math.round(Number(ledger.expenses) || 0))}</p>
      <p>Season Net ${Number(ledger.net) >= 0 ? "+" : "-"}$${formatMoney(Math.abs(Math.round(Number(ledger.net) || 0)))}</p>
    </div>
  `;
}

function setupRosterStatus() {
  const check = validateRosterPlayable(ui.setupRoster);
  const counts = check.counts || {};
  const payroll = ui.setupRoster.reduce((sum, p) => sum + (Number(p.contract) || 0), 0);
  const cap = Math.max(50000000, Number(ui.setupCustomTeam.salaryCap) || 88000000);
  return {
    check,
    payroll,
    cap,
    overCap: payroll > cap,
    text: `C ${counts.C || 0}/4, LW ${counts.LW || 0}/4, RW ${counts.RW || 0}/4, D ${counts.D || 0}/6, G ${counts.G || 0}/2 | Payroll $${formatMoney(payroll)} / $${formatMoney(cap)}`
  };
}

function filteredFranchisePool() {
  const query = String(ui.setupPoolSearch || "").trim().toLowerCase();
  const filter = ui.setupPoolFilter || "ALL";
  return franchisePool
    .filter((p) => !ui.setupRoster.some((r) => r.id === p.id))
    .filter((p) => (filter === "ALL" ? true : p.pos === filter))
    .filter((p) => (query ? p.name.toLowerCase().includes(query) : true))
    .slice(0, 50);
}

function setupTeamPicker() {
  const selected = franchiseTemplates.find((t) => t.id === ui.setupTeamId) || franchiseTemplates[0];
  const opts = franchiseTemplates
    .map((t) => `<option value="${t.id}" ${t.id === selected.id ? "selected" : ""}>${symbolGlyph(t.symbol)} ${t.name}</option>`)
    .join("");
  const sampleRoster = (selected.roster || [])
    .slice()
    .sort((a, b) => b.ovr - a.ovr)
    .slice(0, 8)
    .map((p) => `<tr><td>${p.name}</td><td>${p.number || "-"}</td><td>${p.pos}</td><td>${p.handedness || "L"}</td><td>${p.age || "?"}</td><td>${p.ovr}</td></tr>`)
    .join("");
  return `
    <div class="setup-block">
      <label>Choose Franchise
        <select id="setup-team-select">${opts}</select>
      </label>
      <p class="muted">${symbolGlyph(selected.symbol)} ${selected.city} | ${selected.arena} | ${selected.conference || "-"} ${selected.division || "-"} | Fan Support ${selected.fanSupport}</p>
      <div class="table-wrap compact">
        <table>
          <thead><tr><th>Player</th><th>#</th><th>Pos</th><th>Hand</th><th>Age</th><th>OVR</th></tr></thead>
          <tbody>${sampleRoster}</tbody>
        </table>
      </div>
    </div>
  `;
}

function setupCustomCreator() {
  const status = setupRosterStatus();
  const primaryColour = normalizeHex(ui.setupCustomTeam.primaryColor, "#1e4f8f");
  const secondaryColour = normalizeHex(ui.setupCustomTeam.secondaryColor, "#102842");
  const accentColour = normalizeHex(ui.setupCustomTeam.accentColor, "#e1762e");
  const replaceOptions = franchiseTemplates
    .map((t) => `<option value="${t.id}" ${ui.setupCustomTeam.replaceTeamId === t.id ? "selected" : ""}>${symbolGlyph(t.symbol)} ${t.name}</option>`)
    .join("");
  const symbolOptions = TEAM_SYMBOL_OPTIONS
    .map((opt) => `<option value="${opt.id}" ${ui.setupCustomTeam.symbol === opt.id ? "selected" : ""}>${opt.glyph} ${opt.label}</option>`)
    .join("");
  const activeSymbol = symbolDef(ui.setupCustomTeam.symbol);
  const poolCards = filteredFranchisePool()
    .map(
      (p) => `<article class="fa-card">
        <h4>${p.name}</h4>
        <p>#${p.number || "-"} | ${p.pos} | ${p.handedness || "L"} | Age ${p.age || "?"} | OVR ${p.ovr}${p.rookie ? " | Rookie" : ""}</p>
        <p class="muted">$${formatMoney(p.contract)} | ${p.bio || ""}</p>
        <button data-action="setup-add-player" data-player-id="${p.id}">Add To Roster</button>
      </article>`
    )
    .join("");
  const rosterRows = ui.setupRoster
    .slice()
    .sort((a, b) => b.ovr - a.ovr)
    .map((p) => `<tr><td>${p.name}</td><td>${p.number || "-"}</td><td>${p.pos}</td><td>${p.handedness || "L"}</td><td>${p.age || "?"}</td><td>${p.ovr}</td><td><button data-action="setup-remove-player" data-player-id="${p.id}" class="ghost">Remove</button></td></tr>`)
    .join("");
  const c = ui.customPlayerDraft;
  const templateOptions = CUSTOM_PLAYER_TEMPLATES.map(
    (tpl) => `<option value="${tpl.id}" ${ui.customPlayerTemplateId === tpl.id ? "selected" : ""}>${tpl.label}</option>`
  ).join("");
  const projectedLabel = appSettings.allowCheating
    ? `Cap hit: $${formatMoney(c.contract)}`
    : `Auto-scaled cap hit (cheating off): $${formatMoney(c.contract)}`;
  return `
    <div class="setup-grid">
      <article class="setup-block">
        <h3>Franchise Identity</h3>
        <label>Replace Existing Team
          <select id="custom-team-replace">${replaceOptions}</select>
        </label>
        <label>Team Name<input id="custom-team-name" value="${ui.setupCustomTeam.name}" /></label>
        <label>City<input id="custom-team-city" value="${ui.setupCustomTeam.city}" /></label>
        <label>Arena<input id="custom-team-arena" value="${ui.setupCustomTeam.arena}" /></label>
        <label>Primary Colour
          <input id="custom-team-primary" type="color" value="${primaryColour}" />
        </label>
        <label>Secondary Colour
          <input id="custom-team-secondary" type="color" value="${secondaryColour}" />
        </label>
        <label>Accent Colour
          <input id="custom-team-accent" type="color" value="${accentColour}" />
        </label>
        <label>Team Symbol
          <select id="custom-team-symbol">${symbolOptions}</select>
        </label>
        <p class="muted">Symbol Preview <span class="setup-symbol-preview">${activeSymbol.glyph}</span></p>
        <label>Starting Cash<input id="custom-team-money" type="number" min="4000000" value="${ui.setupCustomTeam.money}" /></label>
        <label>Salary Cap<input id="custom-team-cap" type="number" min="50000000" value="${ui.setupCustomTeam.salaryCap}" /></label>
        <label>Fan Support<input id="custom-team-fans" type="number" min="20" max="95" value="${ui.setupCustomTeam.fanSupport}" /></label>
      </article>

      <article class="setup-block">
        <h3>Player Database</h3>
        <div class="training-panel">
          <label>Filter
            <select id="setup-pool-filter">
              ${["ALL", "C", "LW", "RW", "D", "G"].map((pos) => `<option value="${pos}" ${ui.setupPoolFilter === pos ? "selected" : ""}>${pos}</option>`).join("")}
            </select>
          </label>
          <label>Search<input id="setup-pool-search" value="${ui.setupPoolSearch}" placeholder="Player name" /></label>
        </div>
        <div class="fa-grid setup-pool">${poolCards || `<p class="muted">No players match this filter.</p>`}</div>
      </article>
    </div>

    <div class="setup-grid">
      <article class="setup-block">
        <h3>Create Custom Player</h3>
        <div class="setup-mode-row">
          <label>Template
            <select id="custom-player-template">
              ${templateOptions}
            </select>
          </label>
          <button data-action="apply-custom-player-template" class="ghost">Apply Template</button>
        </div>
        <p class="muted">Templates prefill player builds. Adjust as needed.</p>
        <div class="lineup-grid">
          <label>Name<input id="custom-player-name" value="${c.name}" /></label>
          <label>Pos
            <select id="custom-player-pos">${["C", "LW", "RW", "D", "G"].map((pos) => `<option value="${pos}" ${c.pos === pos ? "selected" : ""}>${pos}</option>`).join("")}</select>
          </label>
          <label>Hand
            <select id="custom-player-hand">${["L", "R"].map((h) => `<option value="${h}" ${c.handedness === h ? "selected" : ""}>${h}</option>`).join("")}</select>
          </label>
          <label>Age<input id="custom-player-age" type="number" min="17" max="45" value="${c.age}" /></label>
          <label>OVR<input id="custom-player-ovr" type="number" value="${c.ovr}" readonly /></label>
          <label>Morale<input id="custom-player-morale" type="number" min="30" max="95" value="${c.morale}" /></label>
          <label>Contract
            <input id="custom-player-contract" type="number" min="650000" value="${c.contract}" ${appSettings.allowCheating ? "" : "readonly"} />
          </label>
          <label>Shooting<input id="custom-player-shooting" type="number" min="35" max="99" value="${c.shooting}" /></label>
          <label>Passing<input id="custom-player-passing" type="number" min="35" max="99" value="${c.passing}" /></label>
          <label>Skating<input id="custom-player-skating" type="number" min="35" max="99" value="${c.skating}" /></label>
          <label>Defense<input id="custom-player-defense" type="number" min="35" max="99" value="${c.defense}" /></label>
          <label>Physical<input id="custom-player-physical" type="number" min="35" max="99" value="${c.physical}" /></label>
          <label>Faceoff<input id="custom-player-faceoff" type="number" min="35" max="99" value="${c.faceoff}" /></label>
          <label>Reflexes<input id="custom-player-reflexes" type="number" min="35" max="99" value="${c.reflexes}" /></label>
          <label>Positioning<input id="custom-player-positioning" type="number" min="35" max="99" value="${c.positioning}" /></label>
          <label>Rebound Ctrl<input id="custom-player-rebound" type="number" min="35" max="99" value="${c.reboundControl}" /></label>
          <label>Puck Track<input id="custom-player-tracking" type="number" min="35" max="99" value="${c.puckTracking}" /></label>
          <label>Bio<textarea id="custom-player-bio" rows="2">${c.bio}</textarea></label>
        </div>
        <p id="custom-player-contract-preview" class="muted">${projectedLabel}</p>
        <button id="add-custom-player">Add Custom Player To Roster</button>
      </article>
      <article class="setup-block">
        <h3>Custom Roster (${ui.setupRoster.length})</h3>
        <p class="muted">${status.text}</p>
        <p class="${status.check.ok ? "muted" : "warning-text"}">${status.check.ok ? "Roster is game eligible." : `Missing required roles: ${status.check.missing}`}</p>
        ${!appSettings.allowCheating && status.overCap ? `<p class="warning-text">Payroll exceeds cap. Lower ratings or add value contracts before launch.</p>` : ""}
        <div class="table-wrap compact">
          <table>
            <thead><tr><th>Player</th><th>#</th><th>Pos</th><th>Hand</th><th>Age</th><th>OVR</th><th></th></tr></thead>
            <tbody>${rosterRows || `<tr><td colspan="7" class="muted">No players selected yet.</td></tr>`}</tbody>
          </table>
        </div>
      </article>
    </div>
  `;
}

function formatSavedTimestamp(iso) {
  if (!iso) return "Unknown";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-CA", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
}

function settingsPanel() {
  if (!ui.settingsOpen) return "";
  return `
    <div class="settings-overlay" id="settings-overlay">
      <section class="settings-card" role="dialog" aria-modal="true" aria-label="Settings">
        <header>
          <div>
            <p class="eyebrow">Settings</p>
            <h3>Playtest Preferences</h3>
          </div>
          <button id="settings-close" class="ghost">Close</button>
        </header>
        <div class="settings-grid">
          <label>Theme
            <select id="settings-theme">
              <option value="light" ${ui.theme === "light" ? "selected" : ""}>Light</option>
              <option value="dark" ${ui.theme === "dark" ? "selected" : ""}>Dark</option>
            </select>
          </label>
          <label>Default Sim Speed
            <select id="settings-default-speed">
              ${SPEED_OPTIONS.map((opt) => `<option value="${opt.value}" ${appSettings.defaultSimSpeed === opt.value ? "selected" : ""}>${opt.label}</option>`).join("")}
            </select>
          </label>
          <label>Broadcast Style
            <select id="settings-broadcast-style">
              ${BROADCAST_STYLE_OPTIONS.map((opt) => `<option value="${opt.value}" ${appSettings.broadcastStyle === opt.value ? "selected" : ""}>${opt.label}</option>`).join("")}
            </select>
          </label>
          <label class="settings-toggle">
            <input type="checkbox" id="settings-auto-open-match" ${appSettings.autoOpenMatchCentre ? "checked" : ""} />
            <span>Auto-open Match Centre when a game starts</span>
          </label>
          <label class="settings-toggle">
            <input type="checkbox" id="settings-reduce-motion" ${appSettings.reduceMotion ? "checked" : ""} />
            <span>Reduce motion and flashing effects</span>
          </label>
          <label class="settings-toggle">
            <input type="checkbox" id="settings-confirm-risky" ${appSettings.confirmRiskyActions ? "checked" : ""} />
            <span>Confirm before deleting saves or releasing players</span>
          </label>
          <label class="settings-toggle">
            <input type="checkbox" id="settings-allow-cheating" ${appSettings.allowCheating ? "checked" : ""} />
            <span>Allow cheating (manual custom-player cap hits)</span>
          </label>
        </div>
      </section>
    </div>
  `;
}

function mainMenuScreen() {
  const saveInfo = loadGame();
  const hasSession = Boolean(state);
  const hasSave = saveInfo.ok;
  const canContinue = hasSession || hasSave;
  const primary = normalizeHex(state?.team?.primaryColor || "#1f5f8b", "#1f5f8b");
  const secondary = normalizeHex(state?.team?.secondaryColor || "#0f3057", "#0f3057");
  const savedAt = hasSave ? formatSavedTimestamp(saveInfo.savedAt) : null;
  const subtitle = hasSession
    ? "Active franchise loaded in this session."
    : hasSave
      ? `Save found from ${savedAt}.`
      : "No local save found yet.";
  return `
    <main class="launch-shell" style="--team-primary:${primary};--team-secondary:${secondary};">
      <section class="launch-hero">
        <div class="launch-logo-wrap">
          <img class="launch-logo" src="${ibgLogo}" alt="Icebench GM Logo" />
        </div>
        <div class="launch-copy">
          <p class="eyebrow">Icebench GM Alpha</p>
          <h1>Run the bench. Build the legacy.</h1>
          <p>Deep hockey management simulation with live rink visuals, roster control, and full franchise systems.</p>
          <p class="muted">${subtitle}</p>
        </div>
      </section>
      <section class="launch-actions">
        <button id="menu-continue" ${canContinue ? "" : "disabled"}>${hasSession ? "Continue Franchise" : "Continue From Save"}</button>
        <button id="menu-new" class="ghost">New Franchise</button>
        <button id="menu-load" class="ghost" ${hasSave ? "" : "disabled"}>Load Save</button>
        <button id="menu-settings" class="ghost">Settings</button>
        ${hasSave ? `<button id="menu-clear-save" class="ghost danger">Delete Save</button>` : ""}
      </section>
      ${ui.notice ? `<p class="status launch-status">${ui.notice}</p>` : ""}
    </main>
  `;
}

function setupScreen() {
  const mode = ui.setupMode || "team";
  const customStatus = setupRosterStatus();
  const customLocked = mode === "custom" && (!customStatus.check.ok || (!appSettings.allowCheating && customStatus.overCap));
  return `
    <main class="layout">
      <header class="hero">
        <div>
          <p class="eyebrow">Franchise Setup</p>
          <h1>Build Your Hockey Organization</h1>
          <p>Choose an existing team or launch a fully custom franchise.</p>
        </div>
        <div class="actions">
          <button id="back-to-menu-setup" class="ghost">Main Menu</button>
          <button id="open-settings-setup" class="ghost">Settings</button>
        </div>
      </header>
      <section class="panel">
        <article>
          <div class="setup-mode-row">
            <button data-action="setup-mode-team" class="${mode === "team" ? "" : "ghost"}">Use Existing Team</button>
            <button data-action="setup-mode-custom" class="${mode === "custom" ? "" : "ghost"}">Create Custom Franchise</button>
          </div>
          ${mode === "team" ? setupTeamPicker() : setupCustomCreator()}
          <div class="setup-footer">
            <p class="muted">${
              mode === "team"
                ? "You can still edit lines, training, staff, and business once the save begins."
                : !customStatus.check.ok
                  ? `Custom roster must include: ${customStatus.check.missing}`
                  : !appSettings.allowCheating && customStatus.overCap
                    ? "Custom roster is over the salary cap."
                    : "Custom roster is game-ready."
            }</p>
            <button id="start-franchise" ${customLocked ? "disabled" : ""}>${mode === "team" ? "Start With Selected Team" : "Launch Custom Franchise"}</button>
          </div>
        </article>
      </section>
    </main>
  `;
}

function sideNav() {
  const active = APP_PAGES.find((page) => page.id === ui.activePage) || APP_PAGES[0];
  const teamGlyph = symbolGlyph(state.team.symbol);
  return `
    <aside class="side-nav">
      <div class="side-nav-head">
        <h3>Control Centre</h3>
        <p class="muted">Season ${seasonLabel()}</p>
      </div>
      <div class="side-team-chip">
        <span class="glyph">${teamGlyph}</span>
        <div>
          <strong>${state.team.name}</strong>
          <p>${teamRecordString(state.team)} | ${state.team.points || 0} pts</p>
        </div>
      </div>
      <nav>
        ${APP_PAGES.map((page) => `<button class="nav-btn ${ui.activePage === page.id ? "active" : "ghost"}" data-page="${page.id}" ${ui.activePage === page.id ? 'aria-current="page"' : ""}>
          <span class="nav-icon" aria-hidden="true">${page.icon || "•"}</span>
          <span>${page.label}</span>
        </button>`).join("")}
      </nav>
      <p class="side-nav-foot">Current: ${active.label}</p>
    </aside>
  `;
}

function dashboardPage() {
  return `
    <section class="kpis">
      <article><h3>Record</h3><p>${teamRecordString(state.team)}</p></article>
      <article><h3>Points</h3><p>${state.team.points || 0}</p></article>
      <article><h3>Points %</h3><p>${standingsPct()}</p></article>
      <article><h3>Cash</h3><p>$${formatMoney(state.team.money)}</p></article>
      <article><h3>Payroll / Cap</h3><p>$${formatMoney(payroll())} / $${formatMoney(state.team.salaryCap)}</p></article>
      <article><h3>Fan Support</h3><p>${state.team.fanSupport}</p></article>
      <article><h3>Attendance</h3><p>${formatMoney(Math.round(state.business?.lastWeek?.attendance || 0))}</p></article>
      <article><h3>Goal Diff</h3><p>${state.team.goalsFor - state.team.goalsAgainst}</p></article>
    </section>
    <section class="panel two-col">
      <article>
        <h2>Season Calendar</h2>
        ${seasonCalendarPanel()}
      </article>
      <article>
        <h2>Front Office Feed</h2>
        <ul class="inbox">${inboxItems()}</ul>
      </article>
    </section>
    <section class="panel three-col">
      <article>
        <h2>League News Wire</h2>
        ${newsWirePanel(12)}
      </article>
      <article>
        <h2>Locker Room Pulse</h2>
        ${lockerPulsePanel(10)}
      </article>
      <article>
        <h2>Milestones & Records</h2>
        ${recordsTickerPanel(10)}
      </article>
    </section>
    <section class="panel two-col">
      <article>
        <h2>Standings Snapshot</h2>
        ${standingsPanel()}
      </article>
      <article>
        <h2>Last Game</h2>
        ${
          state.lastGame
            ? `<p>Game Day ${state.lastGame.gameNo || state.lastGame.week}: ${state.lastGame.result} ${state.lastGame.home ? "vs" : "@"} ${state.lastGame.opponent}</p><p>Date: ${state.lastGame.date || "-"}</p><p>Score: ${state.lastGame.score}${state.lastGame.wentOvertime ? " (OT)" : ""}</p>`
            : `<p class="muted">No games played yet.</p>`
        }
        ${rivalryDeskPanel()}
      </article>
    </section>
  `;
}

function calendarPage() {
  return `
    <section class="panel two-col">
      <article>
        <h2>Full Season Calendar</h2>
        ${fullSeasonCalendarPanel()}
      </article>
      <article>
        <h2>Daily Activity Log</h2>
        ${dailyLogPanel()}
      </article>
    </section>
    <section class="panel">
      <article>
        <h2>Incoming Trade Offers</h2>
        ${tradeOffersPanel()}
      </article>
    </section>
    <section class="panel">
      <article>
        <h2>Rivalries</h2>
        ${rivalryDeskPanel()}
      </article>
    </section>
    <section class="panel two-col">
      <article>
        <h2>League News Wire</h2>
        ${newsWirePanel(14)}
      </article>
      <article>
        <h2>Milestones & Records</h2>
        ${recordsTickerPanel(14)}
      </article>
    </section>
  `;
}

function matchPage() {
  return `
    <section class="panel">
      <article>
        ${matchTicker()}
      </article>
    </section>
  `;
}

function rosterPage() {
  return `
    <section class="panel two-col">
      <article class="roster-article">
        <h2>Roster</h2>
        <div class="table-wrap roster-table-wrap">
          <table>
            <thead><tr><th>Name</th><th>#</th><th>Pos</th><th>Role</th><th>Hand</th><th>Age</th><th>OVR</th><th>Morale</th><th>Trait</th><th>Fitness</th><th>Status</th><th>Cap Hit</th><th></th></tr></thead>
            <tbody>${playerRows(state.roster, true, true)}</tbody>
          </table>
        </div>
      </article>
      <article>
        <h2>Free Agents</h2>
        ${faCards()}
      </article>
    </section>
    <section class="panel two-col">
      <article>
        <h2>Player History</h2>
        ${playerHistoryPanel(ui.selectedPlayerId, 14)}
      </article>
      <article>
        <h2>${state.team.name} Franchise History</h2>
        ${franchiseHistoryPanel(state.team.id, 14)}
      </article>
    </section>
    <section class="panel">
      <article>
        <h2>Waiver Wire</h2>
        ${waiverPanel()}
      </article>
    </section>
  `;
}

function linesPage() {
  return `
    <section class="panel two-col">
      <article>
        <h2>Lines & Starter</h2>
        ${lineupPanel()}
        ${leadershipEditorPanel()}
      </article>
      <article class="player-inspector-panel">
        <h2>Player Inspector</h2>
        ${selectedPlayerCard()}
      </article>
    </section>
    <section class="panel">
      <article>
        <h2>Trade Desk</h2>
        ${tradePanel()}
      </article>
    </section>
    <section class="panel">
      <article>
        <h2>Incoming Offers</h2>
        ${tradeOffersPanel()}
      </article>
    </section>
  `;
}

function trainingPage() {
  return `
    <section class="panel two-col">
      <article>
        <h2>Training Centre</h2>
        ${trainingPanel()}
      </article>
      <article class="player-inspector-panel">
        <h2>Player Inspector</h2>
        ${selectedPlayerCard()}
      </article>
    </section>
  `;
}

function businessPage() {
  return `
    <section class="panel">
      <article>
        <h2>Business Office</h2>
        ${businessPanel()}
      </article>
    </section>
  `;
}

function staffPage() {
  return `
    <section class="panel">
      <article>
        <h2>Staff Hiring</h2>
        ${staffPanel()}
      </article>
    </section>
  `;
}

function leaguePage() {
  const selectedTeam = findTeam(ui.selectedTeamId) || teams()[0] || null;
  return `
    <section class="panel two-col">
      <article>
        <h2>Standings</h2>
        ${standingsPanel()}
      </article>
      <article>
        <h2>Playoff Bracket</h2>
        ${playoffPanel()}
      </article>
    </section>
    <section class="panel">
      <article>
        <h2>League Database</h2>
        ${leagueTable()}
      </article>
    </section>
    <section class="panel two-col">
      <article>
        <h2>Player History</h2>
        ${playerHistoryPanel(ui.selectedPlayerId, 14)}
      </article>
      <article>
        <h2>${selectedTeam ? `${selectedTeam.name} Franchise History` : "Franchise History"}</h2>
        ${selectedTeam ? franchiseHistoryPanel(selectedTeam.id, 14) : `<p class="muted">Select a team to view its timeline.</p>`}
      </article>
    </section>
  `;
}

function activePageMarkup() {
  if (ui.activePage === "calendar") return calendarPage();
  if (ui.activePage === "match") return matchPage();
  if (ui.activePage === "roster") return rosterPage();
  if (ui.activePage === "lines") return linesPage();
  if (ui.activePage === "training") return trainingPage();
  if (ui.activePage === "business") return businessPage();
  if (ui.activePage === "staff") return staffPage();
  if (ui.activePage === "league") return leaguePage();
  return dashboardPage();
}

function activePageInfo() {
  const active = APP_PAGES.find((page) => page.id === ui.activePage) || APP_PAGES[0];
  const detail = PAGE_DETAILS[active.id] || {};
  return {
    icon: active.icon || "•",
    title: detail.title || active.label,
    description: detail.description || "Manage your franchise operations from this page."
  };
}

function render() {
  applyTheme();
  if (ui.appView === "menu") {
    app.innerHTML = `${mainMenuScreen()}${settingsPanel()}`;
    return;
  }

  if (ui.appView === "setup") {
    app.innerHTML = `${setupScreen()}${settingsPanel()}`;
    return;
  }

  if (!state) {
    ui.appView = "menu";
    app.innerHTML = `${mainMenuScreen()}${settingsPanel()}`;
    return;
  }

  const opp = matchupTeam();
  const usColor = normalizeHex(state.team.primaryColor || "#1f5f8b", "#1f5f8b");
  const usDark = state.team.secondaryColor || "#0f3057";
  const oppColor = normalizeHex(opp?.primaryColor || "#8a1c2d", "#8a1c2d");
  const oppDark = opp?.secondaryColor || "#5a1320";
  const usRing = contrastRingColor(usColor, "#b9813b");
  const oppRing = contrastRingColor(oppColor, "#67b874");
  const teamSymbol = symbolGlyph(state.team.symbol);
  if (!ui.tradeOfferId) ui.tradeOfferId = state.roster[0]?.id || null;
  if (!ui.tradeTargetId) ui.tradeTargetId = state.tradeBlock?.[0]?.playerId || null;
  if (!ui.simulating && ui.reviewEventIndex == null && state.lastGame?.events?.length) {
    ui.reviewEventIndex = state.lastGame.events.length - 1;
  }
  const totalDays = state.schedule?.length || 0;
  const currentDay = Math.min(state.week || 1, Math.max(1, totalDays));
  const nextGame = state.schedule?.[Math.max(0, (state.week || 1) - 1)] || null;
  const inPlayoffs = state.phase === "Playoffs";
  const playoffDay = Number(state.playoffs?.day) || 1;
  const playoffRound = state.playoffs?.roundLabel || "Playoffs";
  const nextLabel = inPlayoffs
    ? `${state.playoffs?.date || "-"} | ${playoffRound}`
    : nextGame
      ? nextGame.bye
        ? `${nextGame.date} | BYE`
        : `${nextGame.date} | ${nextGame.home ? "vs" : "@"} ${findTeam(nextGame.opponentId)?.name || "TBD"}`
      : state.phase === "Offseason"
        ? "Next season opener"
        : "Season complete";
  const advanceDayLabel = ui.simulating ? "Simulating..." : "Sim Tomorrow";
  const advanceGameLabel = ui.simulating
    ? "Simulating..."
    : state.phase === "Playoffs"
      ? "Sim To Next Playoff Game"
      : state.phase === "Offseason"
        ? "Start Next Season"
        : "Sim To Next Game";
  const progressLabel =
    state.phase === "Playoffs" ? `Playoff Day ${playoffDay}` : `Game Day ${currentDay} / ${totalDays}`;
  const pageInfo = activePageInfo();

  app.innerHTML = `<main class="layout app-shell" style="--team-primary:${usColor};--team-secondary:${usDark};--us:${usColor};--opp:${oppColor};--opp-dark:${oppDark};--us-ring:${usRing};--opp-ring:${oppRing};">
    ${sideNav()}
    <section class="main-pane">
    <header class="hero compact">
      <div>
        <p class="eyebrow">${state.team.city} Franchise Mode</p>
        <h1><span class="team-symbol-inline">${teamSymbol}</span> ${state.team.name}</h1>
        <p>Season ${seasonLabel()} | ${state.phase} | ${progressLabel} | ${seasonDayLabel()} | Next: ${nextLabel}</p>
      </div>
      <div class="actions">
        <button id="advance-day" ${ui.simulating ? "disabled" : ""}>${advanceDayLabel}</button>
        <button id="advance-next-game" ${ui.simulating ? "disabled" : ""}>${advanceGameLabel}</button>
        <button id="open-settings" class="ghost" ${ui.simulating ? "disabled" : ""}>Settings</button>
        <button id="to-main-menu" class="ghost" ${ui.simulating ? "disabled" : ""}>Main Menu</button>
        <button id="save" class="ghost" ${ui.simulating ? "disabled" : ""}>Save</button>
      </div>
    </header>

    <p class="status">${ui.notice}</p>

    ${speedControl()}
    <section class="page-context">
      <div class="page-context-title">
        <span class="page-context-icon" aria-hidden="true">${pageInfo.icon}</span>
        <div>
          <p class="eyebrow">Current View</p>
          <h2>${pageInfo.title}</h2>
        </div>
      </div>
      <p>${pageInfo.description}</p>
    </section>

    ${activePageMarkup()}
    </section>
  </main>${rosterPlayerPopup()}${settingsPanel()}`;
  positionRinkPlayerPopup();
  requestAnimationFrame(positionRinkPlayerPopup);
  restoreTickerScrollIfNeeded();
  scrollTickerToReviewEventIfNeeded();
}

async function playSimAction(mode = "day") {
  if (ui.simulating) return;

  const sim = mode === "next-game" ? simulateToNextGame(state) : simulateDay(state);
  if (!sim) {
    ui.notice = "Season complete. Start a new save for another run.";
    render();
    return;
  }
  if (!sim.ok) {
    ui.notice = sim.error;
    render();
    return;
  }

  if (sim.rollover) {
    ui.simPaused = false;
    ui.timeline = [];
    ui.activeWeek = null;
    ui.liveFrame = null;
    ui.reviewEventIndex = null;
    ui.rinkPopupPlayerId = null;
    ui.goalFlashUntil = 0;
    ui.goalFlashText = "";
    ui.goalFlashTeam = null;
    ui.notice = `Season ${seasonLabel()} opened. Training camp complete and calendar reset.`;
    saveNow(ui.notice);
    render();
    return;
  }

  if (sim.offDay) {
    ui.simPaused = false;
    ui.timeline = [];
    ui.activeWeek = null;
    ui.liveFrame = null;
    ui.reviewEventIndex = null;
    ui.rinkPopupPlayerId = null;
    const skipped = Number(sim.daysSkipped) || 0;
    ui.notice = skipped > 0
      ? `Advanced ${skipped} day${skipped === 1 ? "" : "s"} to ${sim.nextDate || state.currentDate}.`
      : `Off day complete (${sim.date}). Training and league activity processed.`;
    saveNow(ui.notice);
    render();
    return;
  }

  ui.simulating = true;
  ui.simPaused = false;
  ui.timeline = [];
  ui.activeWeek = sim.bye ? null : sim;
  ui.liveFrame = null;
  ui.reviewEventIndex = null;
  ui.rinkPopupPlayerId = null;
  ui.goalFlashUntil = 0;
  ui.goalFlashText = "";
  ui.goalFlashTeam = null;
  if (!sim.bye && appSettings.autoOpenMatchCentre) ui.activePage = "match";
  ui.notice = sim.playoff
    ? sim.bye
      ? `Processing Playoff Day ${sim.day} (${sim.date}) at ${ui.simSpeed}x...`
      : `Simulating Playoff Day ${sim.day} (${sim.date}) ${sim.home ? "vs" : "@"} ${sim.opponent} at ${ui.simSpeed}x...`
    : sim.bye
      ? `Processing Game Day ${sim.gameNo} (${sim.date}) bye at ${ui.simSpeed}x...`
      : `Simulating Game Day ${sim.gameNo} (${sim.date}) ${sim.home ? "vs" : "@"} ${sim.opponent} at ${ui.simSpeed}x...`;
  if (Number(sim.daysSkipped) > 0) {
    ui.notice = `Skipped ${sim.daysSkipped} off-day${sim.daysSkipped === 1 ? "" : "s"}. ${ui.notice}`;
  }
  render();

  for (const evt of sim.events) {
    while (ui.simulating && ui.simPaused) {
      await sleep(70);
    }
    if (!ui.simulating) break;
    ui.timeline.push(evt);
    ui.liveFrame = evt.frame;
    if (evt.actorId) ui.selectedPlayerId = evt.actorId;
    const delay = delayForEvent(evt.type);
    if (evt.type === "goal") {
      const scoringTeamName = evt.team === "us" ? state.team.name : sim.opponent;
      const flavour = arenaFlavour(homeRinkTeam());
      ui.goalFlashText = `${scoringTeamName} GOAL • ${flavour.horn}`;
      ui.goalFlashTeam = evt.team;
      ui.goalFlashUntil = Date.now() + Math.max(1700, delay + 950);
    }
    render();
    await waitForPlaybackDelay(evt.type);
  }

  ui.simulating = false;
  ui.simPaused = false;
  ui.liveFrame = null;
  ui.goalFlashUntil = 0;
  ui.reviewEventIndex = sim.events.length ? sim.events.length - 1 : null;
  ui.notice = sim.playoff
    ? sim.bye
      ? `Playoff Day ${sim.day} complete (${sim.round}). Autosaved.`
      : `Playoff Day ${sim.day} complete: ${sim.won ? "win" : "loss"} ${sim.home ? "vs" : "@"} ${sim.opponent}${sim.wentOvertime ? " (OT)" : ""}. Autosaved.`
    : sim.bye
      ? `Game Day ${sim.gameNo} complete: bye day. Autosaved.`
      : `Game Day ${sim.gameNo} complete: ${sim.won ? "win" : "loss"} ${sim.home ? "vs" : "@"} ${sim.opponent}${sim.wentOvertime ? " (OT)" : ""}. Autosaved.`;
  saveNow(ui.notice);
  render();
}

app.addEventListener("change", (e) => {
  const target = e.target;
  if (!(target instanceof HTMLSelectElement)) return;

  if (target.id === "settings-theme") {
    ui.theme = target.value === "dark" ? "dark" : "light";
    try {
      window.localStorage.setItem(THEME_KEY, ui.theme);
    } catch {
      // ignore storage write issues
    }
    ui.notice = `Theme switched to ${ui.theme} mode.`;
    render();
    return;
  }

  if (target.id === "settings-default-speed") {
    const next = normaliseSpeedSetting(target.value, appSettings.defaultSimSpeed);
    appSettings.defaultSimSpeed = next;
    persistSettingsModel(appSettings);
    if (!ui.simulating) ui.simSpeed = next;
    ui.notice = `Default simulation speed set to ${next}x.`;
    render();
    return;
  }

  if (target.id === "settings-broadcast-style") {
    const next = BROADCAST_STYLE_OPTIONS.some((opt) => opt.value === target.value)
      ? target.value
      : DEFAULT_SETTINGS.broadcastStyle;
    appSettings.broadcastStyle = next;
    persistSettingsModel(appSettings);
    ui.notice = `Broadcast style set to ${BROADCAST_STYLE_OPTIONS.find((opt) => opt.value === next)?.label || "Neutral"}.`;
    render();
    return;
  }

  if (ui.appView === "setup") {
    if (target.id === "setup-team-select") {
      ui.setupTeamId = target.value;
      render();
      return;
    }
    if (target.id === "setup-pool-filter") {
      ui.setupPoolFilter = target.value;
      render();
      return;
    }
    if (target.id === "custom-team-symbol") {
      ui.setupCustomTeam.symbol = target.value;
      render();
      return;
    }
    if (target.id === "custom-team-replace") {
      ui.setupCustomTeam.replaceTeamId = target.value;
      render();
      return;
    }
    if (target.id === "custom-player-template") {
      ui.customPlayerTemplateId = target.value || CUSTOM_PLAYER_TEMPLATES[0]?.id || "";
      return;
    }
    if (target.id === "custom-player-pos") {
      ui.customPlayerDraft.pos = target.value;
      syncCustomPlayerDraftDerived({ preserveCheatContract: true });
      render();
      return;
    }
    if (target.id === "custom-player-hand") {
      ui.customPlayerDraft.handedness = target.value;
      return;
    }
    return;
  }

  if (!state) return;

  if (target.id === "team-select") {
    ui.selectedTeamId = target.value;
    const team = findTeam(target.value);
    if (team?.roster?.length) {
      ui.selectedPlayerId = team.roster[0].id;
    }
    render();
    return;
  }

  if (target.id === "sim-speed") {
    const next = Number(target.value);
    if (Number.isFinite(next) && next > 0) {
      ui.simSpeed = next;
      ui.notice = `Simulation speed set to ${next}x.`;
      render();
    }
    return;
  }

  if (target.id === "fa-filter-pos") {
    ui.faFilterPos = target.value;
    ui.faPage = 1;
    render();
    return;
  }

  if (target.id === "event-filter-type") {
    ui.eventFilterType = target.value || "all";
    render();
    return;
  }

  if (target.id === "daily-log-filter") {
    ui.dailyLogFilterType = target.value || "all";
    render();
    return;
  }

  if (target.dataset.lineSlot) {
    ensureLineupDraft();
    ui.lineupDraft[target.dataset.lineSlot] = Number(target.value);
    return;
  }

  if (target.id === "trade-offer") {
    ui.tradeOfferId = Number(target.value);
    return;
  }

  if (target.id === "trade-target") {
    ui.tradeTargetId = Number(target.value);
    return;
  }

  if (target.id === "training-focus") {
    return;
  }

  if (target.id === "training-intensity") {
    return;
  }

  if (target.id === "training-target") {
    state.training = state.training || {};
    state.training.target = target.value;
    render();
    return;
  }

  if (target.dataset.trainingDrillPlayer) {
    const playerId = Number(target.dataset.trainingDrillPlayer);
    const drill = target.value || null;
    const res = setPlayerTrainingDrill(state, playerId, drill);
    ui.notice = res.message;
    if (res.ok) saveNow("Autosaved after drill assignment.");
    render();
    return;
  }

  if (target.id === "review-scrub") {
    setReviewEventIndex(Number(target.value), false, true);
    render();
    return;
  }

  if (target.dataset.staffRole) {
    const card = target.closest(".staff-card");
    const button = card?.querySelector(`[data-action="hire-staff"]`);
    if (button instanceof HTMLButtonElement) {
      button.dataset.level = String(Number(target.value) || 2);
    }
  }
});

app.addEventListener("input", (e) => {
  const target = e.target;
  if (!target) return;

  if (target instanceof HTMLInputElement && target.id === "settings-auto-open-match") {
    appSettings.autoOpenMatchCentre = target.checked;
    persistSettingsModel(appSettings);
    ui.notice = appSettings.autoOpenMatchCentre
      ? "Match Centre will auto-open on game days."
      : "Auto-open Match Centre disabled.";
    render();
    return;
  }

  if (target instanceof HTMLInputElement && target.id === "settings-reduce-motion") {
    appSettings.reduceMotion = target.checked;
    persistSettingsModel(appSettings);
    ui.notice = appSettings.reduceMotion ? "Reduced motion enabled." : "Reduced motion disabled.";
    render();
    return;
  }

  if (target instanceof HTMLInputElement && target.id === "settings-confirm-risky") {
    appSettings.confirmRiskyActions = target.checked;
    persistSettingsModel(appSettings);
    ui.notice = appSettings.confirmRiskyActions
      ? "Risk confirmation prompts enabled."
      : "Risk confirmation prompts disabled.";
    render();
    return;
  }

  if (target instanceof HTMLInputElement && target.id === "settings-allow-cheating") {
    appSettings.allowCheating = target.checked;
    persistSettingsModel(appSettings);
    syncCustomPlayerDraftDerived({ preserveCheatContract: false });
    ui.notice = appSettings.allowCheating
      ? "Cheating enabled: custom-player cap hit can be edited."
      : "Cheating disabled: cap hit now auto-scales from player ratings.";
    render();
    return;
  }

  if (ui.appView === "setup") {
    if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
      if (target.id === "setup-pool-search") {
        ui.setupPoolSearch = target.value;
        render();
        return;
      }
      if (target.id === "custom-team-name") ui.setupCustomTeam.name = target.value;
      if (target.id === "custom-team-city") ui.setupCustomTeam.city = target.value;
      if (target.id === "custom-team-arena") ui.setupCustomTeam.arena = target.value;
      if (target.id === "custom-team-primary") ui.setupCustomTeam.primaryColor = target.value;
      if (target.id === "custom-team-secondary") ui.setupCustomTeam.secondaryColor = target.value;
      if (target.id === "custom-team-accent") ui.setupCustomTeam.accentColor = target.value;
      if (target.id === "custom-team-money") ui.setupCustomTeam.money = Number(target.value) || 22000000;
      if (target.id === "custom-team-cap") ui.setupCustomTeam.salaryCap = Number(target.value) || 88000000;
      if (target.id === "custom-team-fans") ui.setupCustomTeam.fanSupport = Number(target.value) || 52;
      if (target.id === "custom-player-name") ui.customPlayerDraft.name = target.value;
      if (target.id === "custom-player-age") ui.customPlayerDraft.age = Number(target.value) || 22;
      if (target.id === "custom-player-morale") ui.customPlayerDraft.morale = Number(target.value) || 58;
      if (target.id === "custom-player-contract") ui.customPlayerDraft.contract = Number(target.value) || customPlayerContractEstimate(ui.customPlayerDraft);
      if (target.id === "custom-player-shooting") ui.customPlayerDraft.shooting = Number(target.value) || 68;
      if (target.id === "custom-player-passing") ui.customPlayerDraft.passing = Number(target.value) || 66;
      if (target.id === "custom-player-skating") ui.customPlayerDraft.skating = Number(target.value) || 67;
      if (target.id === "custom-player-defense") ui.customPlayerDraft.defense = Number(target.value) || 62;
      if (target.id === "custom-player-physical") ui.customPlayerDraft.physical = Number(target.value) || 64;
      if (target.id === "custom-player-faceoff") ui.customPlayerDraft.faceoff = Number(target.value) || 63;
      if (target.id === "custom-player-reflexes") ui.customPlayerDraft.reflexes = Number(target.value) || 66;
      if (target.id === "custom-player-positioning") ui.customPlayerDraft.positioning = Number(target.value) || 66;
      if (target.id === "custom-player-rebound") ui.customPlayerDraft.reboundControl = Number(target.value) || 64;
      if (target.id === "custom-player-tracking") ui.customPlayerDraft.puckTracking = Number(target.value) || 65;
      if (target.id === "custom-player-bio") ui.customPlayerDraft.bio = target.value;

      const affectsDerived = new Set([
        "custom-player-age",
        "custom-player-morale",
        "custom-player-contract",
        "custom-player-shooting",
        "custom-player-passing",
        "custom-player-skating",
        "custom-player-defense",
        "custom-player-physical",
        "custom-player-faceoff",
        "custom-player-reflexes",
        "custom-player-positioning",
        "custom-player-rebound",
        "custom-player-tracking"
      ]);
      if (affectsDerived.has(target.id)) {
        syncCustomPlayerDraftDerived({ preserveCheatContract: target.id === "custom-player-contract" });
        refreshCustomPlayerDerivedPreview();
      }
    }
    return;
  }

  if (!state) return;

  if (target instanceof HTMLInputElement && target.id === "fa-filter-min") {
    ui.faMinOvr = clampNumber(Number(target.value) || 40, 40, 99);
    if (ui.faMaxOvr < ui.faMinOvr) ui.faMaxOvr = ui.faMinOvr;
    ui.faPage = 1;
    render();
    return;
  }

  if (target instanceof HTMLInputElement && target.id === "fa-filter-max") {
    ui.faMaxOvr = clampNumber(Number(target.value) || 99, 40, 99);
    if (ui.faMaxOvr < ui.faMinOvr) ui.faMinOvr = ui.faMaxOvr;
    ui.faPage = 1;
    render();
    return;
  }

  if (target instanceof HTMLInputElement && target.id === "review-scrub") {
    if (ui.reviewScrubbing) return;
    setReviewEventIndex(Number(target.value), false, true);
    render();
    return;
  }
});

app.addEventListener("pointerdown", (e) => {
  const target = e.target;
  if (!(target instanceof HTMLElement)) return;
  const pauseButton = target.closest("#toggle-sim-pause");
  if (pauseButton instanceof HTMLButtonElement && ui.simulating) {
    toggleSimulationPause();
    ui.pauseToggleGuardUntil = Date.now() + 260;
    render();
    e.preventDefault();
    return;
  }
  if (!(target instanceof HTMLInputElement)) return;
  if (target.id !== "review-scrub" || ui.simulating) return;
  ui.reviewScrubbing = { pointerId: e.pointerId };
  const idx = reviewIndexFromClientX(e.clientX);
  if (idx != null) {
    setReviewEventIndex(idx, false, true);
    render();
  }
  try {
    target.setPointerCapture(e.pointerId);
  } catch {
    // Pointer capture may fail after redraw; global handlers still manage dragging.
  }
  e.preventDefault();
});

window.addEventListener(
  "pointermove",
  (e) => {
    if (!ui.reviewScrubbing || ui.reviewScrubbing.pointerId !== e.pointerId) return;
    const idx = reviewIndexFromClientX(e.clientX);
    if (idx == null || idx === ui.reviewEventIndex) return;
    setReviewEventIndex(idx, false, true);
    render();
    e.preventDefault();
  },
  { passive: false }
);

const finishReviewScrub = (pointerId) => {
  if (!ui.reviewScrubbing) return;
  if (pointerId != null && ui.reviewScrubbing.pointerId !== pointerId) return;
  ui.reviewScrubbing = null;
};

window.addEventListener("pointerup", (e) => {
  finishReviewScrub(e.pointerId);
});

window.addEventListener("pointercancel", (e) => {
  finishReviewScrub(e.pointerId);
});

app.addEventListener(
  "scroll",
  (e) => {
    const target = e.target;
    if (!(target instanceof HTMLElement)) return;
    if (target.classList.contains("ticker")) {
      ui.tickerScrollTop = target.scrollTop;
    }
  },
  true
);

app.addEventListener("click", async (e) => {
  const target = e.target;
  if (!(target instanceof HTMLElement)) return;

  if (target.id === "settings-overlay") {
    ui.settingsOpen = false;
    render();
    return;
  }

  if (target instanceof HTMLButtonElement && target.id === "settings-close") {
    ui.settingsOpen = false;
    render();
    return;
  }

  if (
    target instanceof HTMLButtonElement &&
    (target.id === "open-settings" ||
      target.id === "open-settings-setup" ||
      target.id === "menu-settings")
  ) {
    ui.settingsOpen = true;
    render();
    return;
  }

  if (target instanceof HTMLButtonElement && target.id === "to-main-menu") {
    ui.appView = "menu";
    ui.settingsOpen = false;
    ui.notice = "Returned to main menu.";
    render();
    return;
  }

  if (ui.appView === "menu") {
    if (!(target instanceof HTMLButtonElement)) return;
    if (target.id === "menu-continue" || target.id === "menu-load") {
      const resume = target.id === "menu-load"
        ? loadGame()
        : state
          ? { ok: true, state }
          : loadGame();
      if (!resume.ok) {
        ui.notice = resume.message || "No save found.";
        render();
        return;
      }
      state = state ? state : hydrateState(resume.state);
      ui.timeline = [];
      ui.activeWeek = null;
      ui.simulating = false;
      ui.simPaused = false;
      ui.liveFrame = null;
      ui.goalFlashUntil = 0;
      ui.goalFlashText = "";
      ui.goalFlashTeam = null;
      ui.selectedTeamId = state.team.id;
      ui.selectedPlayerId = state.roster[0]?.id || null;
      ui.rinkPopupPlayerId = null;
      ui.activePage = "dashboard";
      ui.lineupDraft = { ...(state.lineup || {}) };
      ui.tradeOfferId = state.roster[0]?.id || null;
      ui.tradeTargetId = state.tradeBlock?.[0]?.playerId || null;
      ui.reviewEventIndex = state.lastGame?.events?.length ? state.lastGame.events.length - 1 : null;
      ui.eventFilterType = "all";
      ui.dailyLogFilterType = "all";
      ui.setupMode = null;
      ui.appView = "game";
      ui.settingsOpen = false;
      ui.notice = "Loaded saved game.";
      render();
      return;
    }

    if (target.id === "menu-new") {
      const hasSave = loadGame().ok || Boolean(state);
      if (hasSave && appSettings.confirmRiskyActions) {
        const confirmed = window.confirm("Start a new franchise setup? Your current save remains until you overwrite it.");
        if (!confirmed) return;
      }
      state = null;
      resetSetupState();
      ui.timeline = [];
      ui.activeWeek = null;
      ui.simulating = false;
      ui.simPaused = false;
      ui.liveFrame = null;
      ui.goalFlashUntil = 0;
      ui.goalFlashText = "";
      ui.goalFlashTeam = null;
      ui.selectedTeamId = null;
      ui.selectedPlayerId = null;
      ui.rinkPopupPlayerId = null;
      ui.activePage = "dashboard";
      ui.lineupDraft = null;
      ui.tradeOfferId = null;
      ui.tradeTargetId = null;
      ui.reviewEventIndex = null;
      ui.eventFilterType = "all";
      ui.dailyLogFilterType = "all";
      ui.settingsOpen = false;
      ui.appView = "setup";
      ui.notice = "New franchise setup started.";
      render();
      return;
    }

    if (target.id === "menu-clear-save") {
      if (appSettings.confirmRiskyActions) {
        const confirmed = window.confirm("Delete your local save?");
        if (!confirmed) return;
      }
      const res = deleteSave();
      ui.notice = res.ok ? "Local save deleted." : res.message;
      render();
      return;
    }

    return;
  }

  if (ui.appView === "setup") {
    if (!(target instanceof HTMLButtonElement)) return;
    const setupAction = target.dataset.action;

    if (target.id === "back-to-menu-setup") {
      ui.appView = "menu";
      ui.settingsOpen = false;
      render();
      return;
    }

    if (setupAction === "setup-mode-team") {
      ui.setupMode = "team";
      render();
      return;
    }

    if (setupAction === "setup-mode-custom") {
      ui.setupMode = "custom";
      if (!ui.setupCustomTeam.replaceTeamId) {
        ui.setupCustomTeam.replaceTeamId = franchiseTemplates[0]?.id || null;
      }
      render();
      return;
    }

    if (setupAction === "setup-add-player") {
      const id = Number(target.dataset.playerId);
      const pick = franchisePool.find((p) => p.id === id);
      if (pick) {
        ui.setupRoster.push({ ...pick });
        render();
      }
      return;
    }

    if (setupAction === "setup-remove-player") {
      const id = Number(target.dataset.playerId);
      ui.setupRoster = ui.setupRoster.filter((p) => p.id !== id);
      render();
      return;
    }

    if (setupAction === "apply-custom-player-template") {
      const template = CUSTOM_PLAYER_TEMPLATES.find((tpl) => tpl.id === ui.customPlayerTemplateId) || CUSTOM_PLAYER_TEMPLATES[0];
      ui.customPlayerDraft = {
        ...ui.customPlayerDraft,
        ...template.values,
        bio: String(ui.customPlayerDraft.bio || template.bio || "")
      };
      syncCustomPlayerDraftDerived({ preserveCheatContract: false });
      ui.notice = `${template.label} template applied.`;
      render();
      return;
    }

    if (target.id === "add-custom-player") {
      const c = ui.customPlayerDraft;
      if (!String(c.name || "").trim()) {
        ui.notice = "Custom player needs a name.";
        render();
        return;
      }
      syncCustomPlayerDraftDerived({ preserveCheatContract: false });
      const projectedContract = customPlayerContractEstimate(c);
      const resolvedContract = appSettings.allowCheating
        ? Math.max(650000, Number(c.contract) || projectedContract)
        : projectedContract;
      ui.setupRoster.push({
        id: Date.now() + Math.floor(Math.random() * 10000) + ui.setupRoster.length,
        name: String(c.name).trim(),
        pos: c.pos,
        ovr: Number(c.ovr) || customPlayerOvrEstimate(c),
        contract: resolvedContract,
        morale: Number(c.morale) || 58,
        age: Number(c.age) || 22,
        potential: Math.max(50, Math.min(99, (Number(c.ovr) || customPlayerOvrEstimate(c)) + (Number(c.age) <= 22 ? 8 : 4))),
        handedness: c.handedness === "R" ? "R" : "L",
        bio: String(c.bio || `${c.name} is a custom-created player.`),
        teamId: null,
        attrs:
          c.pos === "G"
            ? {
                reflexes: Number(c.reflexes) || 66,
                positioning: Number(c.positioning) || 66,
                reboundControl: Number(c.reboundControl) || 64,
                puckTracking: Number(c.puckTracking) || 65,
                discipline: Math.round((Number(c.defense) || 62) * 0.92),
                endurance: Math.round((Number(c.skating) || 67) * 0.9)
              }
            : {
                shooting: Number(c.shooting) || 68,
                passing: Number(c.passing) || 66,
                skating: Number(c.skating) || 67,
                defense: Number(c.defense) || 62,
                physical: Number(c.physical) || 64,
                faceoff: Number(c.faceoff) || 63,
                discipline: Math.round((Number(c.defense) || 62) * 0.9),
                endurance: Math.round((Number(c.skating) || 67) * 0.93)
              }
      });
      ui.customPlayerDraft.name = "";
      ui.customPlayerDraft.bio = "";
      syncCustomPlayerDraftDerived({ preserveCheatContract: false });
      render();
      return;
    }

    if (target.id === "start-franchise") {
      try {
        if (ui.setupMode === "custom" && !appSettings.allowCheating) {
          const payroll = ui.setupRoster.reduce((sum, p) => sum + (Number(p.contract) || 0), 0);
          const cap = Math.max(50000000, Number(ui.setupCustomTeam.salaryCap) || 88000000);
          if (payroll > cap) {
            ui.notice = `Custom roster payroll ($${formatMoney(payroll)}) exceeds cap ($${formatMoney(cap)}). Adjust player quality or mix in cheaper players.`;
            render();
            return;
          }
        }
        const nextState =
          ui.setupMode === "custom"
            ? createGameStateFromSetup({
                mode: "custom",
                customTeam: { ...ui.setupCustomTeam },
                customRoster: ui.setupRoster
              })
            : createGameStateFromSetup({ mode: "team", selectedTeamId: ui.setupTeamId });
        state = nextState;
        ui.timeline = [];
        ui.activeWeek = null;
        ui.simulating = false;
        ui.simPaused = false;
        ui.liveFrame = null;
        ui.goalFlashUntil = 0;
        ui.goalFlashText = "";
        ui.goalFlashTeam = null;
        ui.selectedTeamId = state.team.id;
        ui.selectedPlayerId = state.roster[0]?.id || null;
        ui.rinkPopupPlayerId = null;
        ui.activePage = "dashboard";
        ui.lineupDraft = { ...(state.lineup || {}) };
        ui.tradeOfferId = state.roster[0]?.id || null;
        ui.tradeTargetId = state.tradeBlock?.[0]?.playerId || null;
        ui.reviewEventIndex = null;
        ui.eventFilterType = "all";
        ui.dailyLogFilterType = "all";
        ui.faPage = 1;
        ui.setupMode = null;
        ui.appView = "game";
        ui.settingsOpen = false;
        ui.notice = `Franchise ready: ${state.team.name}.`;
        saveNow("New franchise created.");
      } catch (err) {
        ui.notice = err instanceof Error ? err.message : "Unable to start franchise.";
      }
      render();
      return;
    }

    return;
  }

  if (!state) {
    ui.appView = "menu";
    render();
    return;
  }

  const pageTarget = target.closest("[data-page]")?.getAttribute("data-page");
  if (pageTarget && APP_PAGES.some((p) => p.id === pageTarget)) {
    ui.activePage = pageTarget;
    render();
    return;
  }

  const immediateAction = target.closest("[data-action]")?.getAttribute("data-action");
  if (immediateAction === "close-rink-popup") {
    ui.rinkPopupPlayerId = null;
    render();
    return;
  }
  if (immediateAction === "close-roster-popup") {
    ui.rosterPopup = null;
    render();
    return;
  }
  if (immediateAction === "open-roster-popup") {
    const trigger = target.closest("[data-action='open-roster-popup']");
    if (!(trigger instanceof HTMLElement)) return;
    const id = Number(trigger.getAttribute("data-player-id"));
    if (!Number.isFinite(id)) return;
    const rect = trigger.getBoundingClientRect();
    const fallbackX = rect.left + rect.width / 2;
    const fallbackY = rect.top + rect.height / 2;
    const clickX = Number.isFinite(e.clientX) ? e.clientX : fallbackX;
    const clickY = Number.isFinite(e.clientY) ? e.clientY : fallbackY;
    ui.selectedPlayerId = id;
    ui.rinkPopupPlayerId = null;
    ui.rosterPopup = {
      playerId: id,
      ...rosterPopupPositionFromPoint(clickX, clickY)
    };
    render();
    return;
  }
  if (immediateAction === "open-team-profile") {
    const trigger = target.closest("[data-action='open-team-profile']");
    if (!(trigger instanceof HTMLElement)) return;
    const teamId = String(trigger.getAttribute("data-team-id") || "");
    if (!teamId) return;
    const team = findTeam(teamId);
    ui.selectedTeamId = teamId;
    if (team?.roster?.length) {
      ui.selectedPlayerId = team.roster[0].id;
    }
    ui.rinkPopupPlayerId = null;
    ui.rosterPopup = null;
    ui.activePage = "league";
    render();
    return;
  }

  const rinkHit = target.closest(".ice-rink");
  const popupHit = target.closest(".rink-player-popover");
  const rosterPopupHit = target.closest(".roster-player-popover");

  const playerId = target.closest("[data-player-id]")?.getAttribute("data-player-id");
  if (playerId) {
    if (target.closest(".ticker")) markPreserveTickerScroll();
    ui.selectedPlayerId = Number(playerId);
    const rinkPlayer = target.closest("[data-rink-player-id]")?.getAttribute("data-rink-player-id");
    if (rinkPlayer) ui.rinkPopupPlayerId = Number(rinkPlayer);
    ui.rosterPopup = null;
    render();
    return;
  }

  if (popupHit) {
    return;
  }
  if (rosterPopupHit) {
    return;
  }

  if (rinkHit) {
    ui.rinkPopupPlayerId = null;
    render();
    return;
  }
  if (ui.rosterPopup) {
    ui.rosterPopup = null;
    render();
    return;
  }

  const eventIndex = target.closest("[data-event-index]")?.getAttribute("data-event-index");
  if (eventIndex && !ui.simulating) {
    setReviewEventIndex(Number(eventIndex), true);
    render();
    return;
  }

  if (!(target instanceof HTMLButtonElement)) return;

  if (target.id === "review-latest") {
    const events = currentEvents();
    setReviewEventIndex(events.length ? events.length - 1 : null, false, true);
    render();
    return;
  }

  if (target.id === "advance-day") {
    await playSimAction("day");
    return;
  }

  if (target.id === "advance-next-game") {
    await playSimAction("next-game");
    return;
  }

  if (target.id === "toggle-sim-pause" && ui.simulating) {
    if (Date.now() < ui.pauseToggleGuardUntil) return;
    toggleSimulationPause();
    render();
    return;
  }

  if (target.id === "save") {
    saveNow("Manual save complete.");
    render();
    return;
  }

  if (target.id === "save-lineup") {
    const res = setLineup(state, ui.lineupDraft || state.lineup);
    ui.notice = res.message;
    if (res.ok) {
      ui.lineupDraft = { ...(state.lineup || {}) };
      saveNow("Autosaved after lineup changes.");
    }
    render();
    return;
  }

  if (target.id === "save-leadership") {
    const captainEl = document.getElementById("leadership-captain");
    const assistantAEl = document.getElementById("leadership-assistant-a");
    const assistantBEl = document.getElementById("leadership-assistant-b");
    const captainId = captainEl instanceof HTMLSelectElement ? Number(captainEl.value) : NaN;
    const assistants = [
      assistantAEl instanceof HTMLSelectElement ? Number(assistantAEl.value) : NaN,
      assistantBEl instanceof HTMLSelectElement ? Number(assistantBEl.value) : NaN
    ].filter((id) => Number.isFinite(id));
    const res = setTeamLeadership(state, captainId, assistants);
    ui.notice = res.message;
    if (res.ok) saveNow("Autosaved after captaincy update.");
    render();
    return;
  }

  if (target.id === "submit-trade") {
    const res = proposeTrade(state, Number(ui.tradeOfferId), Number(ui.tradeTargetId));
    ui.notice = res.message;
    if (res.ok) {
      ui.lineupDraft = { ...(state.lineup || {}) };
      ui.tradeTargetId = state.tradeBlock?.[0]?.playerId || null;
      saveNow("Autosaved after trade.");
    }
    render();
    return;
  }

  if (target.id === "save-training") {
    const focusEl = document.getElementById("training-focus");
    const intensityEl = document.getElementById("training-intensity");
    const targetEl = document.getElementById("training-target");
    const focus = focusEl instanceof HTMLSelectElement ? focusEl.value : state.training?.focus;
    const intensity = intensityEl instanceof HTMLSelectElement ? Number(intensityEl.value) : state.training?.intensity;
    const targetGroup = targetEl instanceof HTMLSelectElement ? targetEl.value : state.training?.target;
    const res = setTrainingPlan(state, focus, intensity, targetGroup, state.training?.customPlayerIds || []);
    ui.notice = res.message;
    if (res.ok) saveNow("Autosaved after training update.");
    render();
    return;
  }

  if (target.id === "save-business") {
    const ticket = document.getElementById("ticket-price");
    const merch = document.getElementById("merch-price");
    const concession = document.getElementById("concession-price");
    const capacity = document.getElementById("arena-capacity");
    const seasons = document.getElementById("season-ticket-base");
    const res = setBusinessSettings(state, {
      ticketPrice: ticket instanceof HTMLInputElement ? Number(ticket.value) : state.business?.ticketPrice,
      merchPrice: merch instanceof HTMLInputElement ? Number(merch.value) : state.business?.merchPrice,
      concessionPrice: concession instanceof HTMLInputElement ? Number(concession.value) : state.business?.concessionPrice,
      arenaCapacity: capacity instanceof HTMLInputElement ? Number(capacity.value) : state.business?.arenaCapacity,
      seasonTicketBase: seasons instanceof HTMLInputElement ? Number(seasons.value) : state.business?.seasonTicketBase
    });
    ui.notice = res.message;
    if (res.ok) saveNow("Autosaved after business update.");
    render();
    return;
  }

  if (ui.simulating) return;

  const action = target.dataset.action;

  if (action === "fa-page-prev") {
    ui.faPage = Math.max(1, (Number(ui.faPage) || 1) - 1);
    render();
    return;
  }

  if (action === "fa-page-next") {
    ui.faPage = (Number(ui.faPage) || 1) + 1;
    render();
    return;
  }

  if (action === "hire-staff") {
    const role = target.dataset.role;
    const card = target.closest(".staff-card");
    const select = card?.querySelector(`[data-staff-role="${role}"]`);
    const level = select instanceof HTMLSelectElement ? Number(select.value) : Number(target.dataset.level);
    const res = hireStaff(state, role, level);
    ui.notice = res.message;
    if (res.ok) saveNow("Autosaved after staff update.");
    render();
    return;
  }

  if (action === "training-toggle-player") {
    const id = Number(target.dataset.playerId);
    const current = new Set(Array.isArray(state.training?.customPlayerIds) ? state.training.customPlayerIds : []);
    if (current.has(id)) current.delete(id);
    else current.add(id);
    state.training.customPlayerIds = [...current];
    ui.notice = `Custom training group updated (${state.training.customPlayerIds.length} players).`;
    render();
    return;
  }

  if (action === "declare-rivalry") {
    const res = declareRivalry(state, target.dataset.teamId);
    ui.notice = res.message;
    if (res.ok) saveNow("Autosaved after rivalry update.");
    render();
    return;
  }

  if (action === "dismiss-rivalry-prompt") {
    const res = dismissRivalryPrompt(state, target.dataset.teamId || null);
    ui.notice = res.message;
    if (res.ok) saveNow("Autosaved after rivalry update.");
    render();
    return;
  }

  if (action === "end-rivalry") {
    const res = endRivalry(state, target.dataset.teamId);
    ui.notice = res.message;
    if (res.ok) saveNow("Autosaved after rivalry update.");
    render();
    return;
  }

  if (action === "accept-trade-offer") {
    const res = acceptTradeOffer(state, target.dataset.offerId);
    ui.notice = res.message;
    if (res.ok) {
      ui.lineupDraft = { ...(state.lineup || {}) };
      saveNow("Autosaved after accepting trade offer.");
    }
    render();
    return;
  }

  if (action === "decline-trade-offer") {
    const res = declineTradeOffer(state, target.dataset.offerId);
    ui.notice = res.message;
    if (res.ok) saveNow("Autosaved after declining trade offer.");
    render();
    return;
  }

  if (action === "sign") {
    const res = signFreeAgent(state, Number(target.dataset.id));
    ui.notice = res.message;
    if (res.ok) saveNow("Autosaved after signing.");
    render();
    return;
  }

  if (action === "claim-waiver") {
    const res = claimWaiver(state, Number(target.dataset.id));
    ui.notice = res.message;
    if (res.ok) {
      ui.lineupDraft = { ...(state.lineup || {}) };
      saveNow("Autosaved after waiver claim.");
    }
    render();
    return;
  }

  if (action === "release") {
    if (appSettings.confirmRiskyActions) {
      const confirmed = window.confirm("Release this player from your roster?");
      if (!confirmed) return;
    }
    const res = releasePlayer(state, Number(target.dataset.id));
    ui.notice = res.message;
    if (res.ok) {
      ui.lineupDraft = { ...(state.lineup || {}) };
      saveNow("Autosaved after releasing a player.");
    }
    render();
  }
});

render();
