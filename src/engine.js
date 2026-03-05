import {
  INITIAL_PLAYERS,
  INITIAL_TEAM,
  AI_TEAMS,
  FREE_AGENTS,
  USER_TEAM_ID,
  FIRST_NAMES,
  LAST_NAMES
} from "./data.js";

const clone = (obj) => JSON.parse(JSON.stringify(obj));
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const rand = () => Math.random();
let runtimePlayerId = 100000;
const nextRuntimePlayerId = () => runtimePlayerId++;

const SKATER_ATTR_KEYS = ["shooting", "passing", "skating", "defense", "physical", "faceoff", "discipline", "endurance"];
const GOALIE_ATTR_KEYS = ["reflexes", "positioning", "reboundControl", "puckTracking", "discipline", "endurance"];
const NHL_DIVISION_ORDER = ["Atlantic", "Metropolitan", "Central", "Pacific"];
const REGULAR_SEASON_GAMES = 82;

const BLANK_STATS = {
  gp: 0,
  g: 0,
  a: 0,
  p: 0,
  shots: 0,
  hits: 0,
  pim: 0,
  plusMinus: 0,
  blocks: 0,
  takeaways: 0,
  giveaways: 0,
  passesAttempted: 0,
  passesCompleted: 0,
  foWins: 0,
  foLosses: 0,
  toi: 0,
  starts: 0,
  w: 0,
  l: 0,
  otl: 0,
  saves: 0,
  shotsAgainst: 0,
  goalsAgainst: 0,
  shutouts: 0
};

const MIN_CONTRACT = 650000;
const CONTRACT_ROUND = 50000;

const EVENT_VERBS = {
  carry: ["carries through neutral ice", "enters the zone with speed", "chips it deep and chases"],
  hit: ["finishes a heavy check", "pins his man on the wall", "steps up at centre ice"],
  block: ["drops to block a drive", "gets a stick in the lane", "deflects it wide"],
  save: ["snaps a wrister", "drives a one-timer", "rips a shot from the slot"],
  takeaway: ["strips the puck", "wins the board battle", "pokes it free"]
};

const STOPPAGE_REASONS = [
  "Icing is called. Faceoff coming up.",
  "The puck is frozen by the goalie for a whistle.",
  "Offside stops play and sends the teams to the dot.",
  "The puck deflects out of play for a stoppage."
];

const MINOR_PENALTY_INFRACTIONS = [
  "hooking",
  "tripping",
  "holding",
  "high-sticking",
  "interference",
  "cross-checking"
];

const MAJOR_PENALTY_INFRACTIONS = [
  "charging",
  "boarding",
  "checking from behind",
  "kneeing",
  "elbowing"
];

// Scoring model targets modern pro scoring bands without hard-coding outcomes.
const SHOT_GOAL_BASE_CHANCE = 0.028;
const SHOT_GOAL_DIFF_SCALE = 0.0031;
const SHOT_GOAL_MIN = 0.015;
const SHOT_GOAL_MAX = 0.27;
const PP_GOAL_BASE_CHANCE = 0.068;
const PP_GOAL_QUALITY_SCALE = 0.0021;
const PP_GOAL_MIN = 0.055;
const PP_GOAL_MAX = 0.36;

const LINE_SLOTS = {
  line1C: "C",
  line1LW: "LW",
  line1RW: "RW",
  line2C: "C",
  line2LW: "LW",
  line2RW: "RW",
  line3C: "C",
  line3LW: "LW",
  line3RW: "RW",
  line4C: "C",
  line4LW: "LW",
  line4RW: "RW",
  pair1D1: "D",
  pair1D2: "D",
  pair2D1: "D",
  pair2D2: "D",
  pair3D1: "D",
  pair3D2: "D",
  starterG: "G",
  backupG: "G"
};

const PRO_ROSTER_MIN = {
  C: 4,
  LW: 4,
  RW: 4,
  D: 6,
  G: 2
};

const TARGET_ROSTER_BY_POS = {
  C: 5,
  LW: 5,
  RW: 5,
  D: 6,
  G: 2
};

const TARGET_ACTIVE_ROSTER_SIZE = 23;
const MIN_RELEASE_ROSTER_SIZE = 20;
const MAX_DAILY_LOG_ENTRIES = 500;
const MAX_TRADE_OFFER_AGE_DAYS = 7;
const MAX_PENDING_TRADE_OFFERS = 8;
const MAX_ACTIVE_RIVALS = 2;
const MAX_NEWS_ITEMS = 220;
const MAX_STORY_CARDS = 6;
const MAX_LOCKER_PULSE_ITEMS = 220;
const MAX_RECORD_TICKER_ITEMS = 220;
const MAX_PLAYER_HISTORY_ITEMS = 80;
const MAX_FRANCHISE_HISTORY_ITEMS = 120;
const HISTORY_MILESTONE_AGES = new Set([18, 21, 25, 30, 35, 40]);

const INJURY_TYPES = {
  minor: ["Bruised shoulder", "Minor sprain", "Day-to-day upper body injury", "Lower-body tweak"],
  moderate: ["Ankle sprain", "Shoulder strain", "Pulled groin", "Wrist sprain"],
  major: ["Knee ligament tear", "Separated shoulder", "Concussion protocol", "Fractured hand"]
};

const PERSONALITY_TYPES = ["Leader", "Clutch", "Hothead", "Quiet Pro", "Mercenary", "Loyal"];

const ARENA_IDENTITY_BY_SYMBOL = {
  anchor: { chant: "Foghorn roar", horn: "Dockyard blast", energy: 1.02 },
  bolt: { chant: "Thunder roll", horn: "Electric siren", energy: 1.03 },
  mountain: { chant: "Summit boom", horn: "Alpine cannon", energy: 1.01 },
  wing: { chant: "Wing wave", horn: "Falcon call", energy: 1.02 },
  crown: { chant: "Royal thunder", horn: "Regal brass", energy: 1.01 },
  trident: { chant: "Deep sea surge", horn: "Tidebreaker", energy: 1.03 },
  compass: { chant: "Northbound", horn: "Voyager horn", energy: 1.01 },
  flame: { chant: "Heat wave", horn: "Forge blast", energy: 1.03 },
  shield: { chant: "Hold the line", horn: "Steel alarm", energy: 1.02 },
  wave: { chant: "Tidal swell", horn: "Harbor siren", energy: 1.02 },
  claw: { chant: "Pack howl", horn: "Claw strike", energy: 1.02 },
  star: { chant: "Night sky", horn: "Nova blast", energy: 1.01 },
  hammer: { chant: "Hammer down", horn: "Anvil ring", energy: 1.02 },
  fox: { chant: "Den noise", horn: "Foxfire horn", energy: 1.01 },
  moon: { chant: "Blizzard wall", horn: "Cold snap", energy: 1.01 },
  skate: { chant: "Ice run", horn: "Blade horn", energy: 1.01 },
  blade: { chant: "Sharpen up", horn: "Razor blast", energy: 1.02 }
};

export const TRAINING_DRILL_OPTIONS = [
  "team-systems",
  "skill-shooting",
  "skill-passing",
  "skill-skating",
  "skill-defense",
  "strength-contact",
  "conditioning",
  "recovery",
  "goalie-tech",
  "goalie-athletic"
];

export const TRAINING_FOCUS_OPTIONS = [
  "balanced",
  "shooting",
  "passing",
  "skating",
  "defense",
  "conditioning",
  "goaltending"
];

export const TRAINING_INTENSITY_OPTIONS = [1, 2, 3, 4];
export const TRAINING_TARGET_OPTIONS = ["all", "forwards", "defense", "goalies", "line1", "line2", "line3", "line4", "custom"];

export const STAFF_ROLES = [
  { key: "headCoach", label: "Head Coach", baseSalary: 1250000 },
  { key: "assistantCoach", label: "Assistant Coach", baseSalary: 900000 },
  { key: "goalieCoach", label: "Goalie Coach", baseSalary: 780000 },
  { key: "scoutingDirector", label: "Scouting Director", baseSalary: 840000 },
  { key: "marketingDirector", label: "Marketing Director", baseSalary: 760000 },
  { key: "medicalLead", label: "Medical Lead", baseSalary: 700000 }
];

export const STAFF_LEVEL_LABELS = {
  1: "Budget",
  2: "Standard",
  3: "Premium",
  4: "Elite"
};

const RINK_SPEC_FT = Object.freeze({
  length: 200,
  width: 100,
  cornerRadius: 28,
  goalLineFromEnd: 13,
  blueLineFromEnd: 75,
  offensiveFaceoffFromEnd: 31,
  offensiveFaceoffFromSide: 22,
  neutralFaceoffFromCenter: 13.5,
  neutralFaceoffFromSide: 30,
  centerCircleRadius: 15,
  faceoffCircleRadius: 15,
  creaseDepth: 8,
  creaseWidth: 12,
  netDepth: 4,
  netWidth: 6
});

const toXPct = (feet) => (feet / RINK_SPEC_FT.length) * 100;
const toYPct = (feet) => (feet / RINK_SPEC_FT.width) * 100;

export const RINK_MODEL = Object.freeze({
  lengthFt: RINK_SPEC_FT.length,
  widthFt: RINK_SPEC_FT.width,
  cornerRadiusX: toXPct(RINK_SPEC_FT.cornerRadius),
  cornerRadiusY: toYPct(RINK_SPEC_FT.cornerRadius),
  centerLineX: 50,
  goalLineLeftX: toXPct(RINK_SPEC_FT.goalLineFromEnd),
  goalLineRightX: 100 - toXPct(RINK_SPEC_FT.goalLineFromEnd),
  blueLineLeftX: toXPct(RINK_SPEC_FT.blueLineFromEnd),
  blueLineRightX: 100 - toXPct(RINK_SPEC_FT.blueLineFromEnd),
  offensiveFaceoffLeftX: toXPct(RINK_SPEC_FT.offensiveFaceoffFromEnd),
  offensiveFaceoffRightX: 100 - toXPct(RINK_SPEC_FT.offensiveFaceoffFromEnd),
  offensiveFaceoffTopY: toYPct(RINK_SPEC_FT.offensiveFaceoffFromSide),
  offensiveFaceoffBottomY: 100 - toYPct(RINK_SPEC_FT.offensiveFaceoffFromSide),
  neutralFaceoffLeftX: 50 - toXPct(RINK_SPEC_FT.neutralFaceoffFromCenter),
  neutralFaceoffRightX: 50 + toXPct(RINK_SPEC_FT.neutralFaceoffFromCenter),
  neutralFaceoffTopY: toYPct(RINK_SPEC_FT.neutralFaceoffFromSide),
  neutralFaceoffBottomY: 100 - toYPct(RINK_SPEC_FT.neutralFaceoffFromSide),
  centerCircleRadiusX: toXPct(RINK_SPEC_FT.centerCircleRadius),
  centerCircleRadiusY: toYPct(RINK_SPEC_FT.centerCircleRadius),
  faceoffCircleRadiusX: toXPct(RINK_SPEC_FT.faceoffCircleRadius),
  faceoffCircleRadiusY: toYPct(RINK_SPEC_FT.faceoffCircleRadius),
  creaseDepthX: toXPct(RINK_SPEC_FT.creaseDepth),
  creaseWidthY: toYPct(RINK_SPEC_FT.creaseWidth),
  netDepthX: toXPct(RINK_SPEC_FT.netDepth),
  netWidthY: toYPct(RINK_SPEC_FT.netWidth)
});

function weightedAverage(values) {
  if (!values.length) return 0;
  return values.reduce((s, v) => s + v, 0) / values.length;
}

function hashString(value) {
  const text = String(value || "");
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash << 5) - hash + text.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function normalizePersonality(value) {
  const match = PERSONALITY_TYPES.find((trait) => String(value || "").toLowerCase() === trait.toLowerCase());
  return match || null;
}

function personalityFromPlayer(player) {
  const explicit = normalizePersonality(player?.personality);
  if (explicit) return explicit;
  const ovr = clamp(Number(player?.ovr) || 65, 40, 99);
  const morale = clamp(Number(player?.morale) || 55, 30, 99);
  const age = clamp(Number(player?.age) || 25, 18, 45);
  const attrs = player?.attrs || {};
  const discipline = clamp(Number(attrs.discipline) || 60, 35, 99);
  const shooting = clamp(Number(attrs.shooting ?? attrs.reflexes) || 60, 35, 99);
  const passing = clamp(Number(attrs.passing ?? attrs.positioning) || 60, 35, 99);
  const seed = hashString(`${player?.name || ""}|${player?.pos || "C"}|${age}|${ovr}|${morale}|${discipline}`);

  const bag = [];
  const weight = (trait, count) => {
    for (let i = 0; i < count; i += 1) bag.push(trait);
  };

  weight("Leader", morale >= 68 ? 4 : 2);
  weight("Clutch", shooting >= 74 ? 4 : 2);
  weight("Hothead", discipline <= 58 ? 4 : 1);
  weight("Quiet Pro", age >= 27 ? 3 : 2);
  weight("Mercenary", ovr >= 80 ? 3 : 1);
  weight("Loyal", morale >= 62 && passing >= 68 ? 4 : 2);
  PERSONALITY_TYPES.forEach((trait) => weight(trait, 1));

  return bag[seed % bag.length] || PERSONALITY_TYPES[seed % PERSONALITY_TYPES.length];
}

function personalityContractMultiplier(player) {
  const trait = normalizePersonality(player?.personality);
  if (trait === "Mercenary") return 1.14;
  if (trait === "Loyal") return 0.9;
  if (trait === "Leader") return 1.03;
  if (trait === "Quiet Pro") return 0.97;
  return 1;
}

function personalityDisciplineModifier(player) {
  const trait = normalizePersonality(player?.personality);
  if (trait === "Hothead") return 1.24;
  if (trait === "Leader" || trait === "Quiet Pro") return 0.92;
  return 1;
}

function personalityPressureBonus(player, pressureLevel = 0) {
  const trait = normalizePersonality(player?.personality);
  if (pressureLevel <= 0) return 0;
  if (trait === "Clutch") return 2.8 * pressureLevel;
  if (trait === "Hothead") return -1.4 * pressureLevel;
  if (trait === "Leader") return 1.2 * pressureLevel;
  return 0.35 * pressureLevel;
}

function arenaIdentityForTeam(team) {
  const symbol = String(team?.symbol || "shield");
  return ARENA_IDENTITY_BY_SYMBOL[symbol] || { chant: "Home crowd surge", horn: "Classic horn", energy: 1 };
}

function leadershipScore(player) {
  if (!player || player.pos === "G") return -1000;
  const attrs = player.attrs || {};
  const discipline = Number(attrs.discipline) || 60;
  const composure = Number(attrs.passing) || Number(attrs.defense) || 60;
  let score =
    (Number(player.morale) || 55) * 0.42 +
    discipline * 0.3 +
    composure * 0.14 +
    (Number(player.ovr) || 65) * 0.1 +
    (Number(player.age) || 25) * 0.2;
  const trait = normalizePersonality(player.personality);
  if (trait === "Leader") score += 12;
  if (trait === "Quiet Pro") score += 6;
  if (trait === "Hothead") score -= 7;
  if (player.injury && Number(player.injury.daysRemaining) > 0) score -= 8;
  return score;
}

function defaultTeamLeadership(roster) {
  const skaters = Array.isArray(roster) ? roster.filter((p) => p.pos !== "G") : [];
  const pool = skaters.length ? skaters : Array.isArray(roster) ? roster : [];
  const sorted = pool
    .slice()
    .sort((a, b) => leadershipScore(b) - leadershipScore(a) || b.ovr - a.ovr || b.morale - a.morale || a.id - b.id);
  const captain = sorted[0] || null;
  const assistants = sorted
    .slice(1)
    .filter((player) => !captain || player.id !== captain.id)
    .slice(0, 2)
    .map((player) => player.id);
  return {
    captainId: captain?.id || null,
    assistantIds: assistants
  };
}

function normalizeTeamLeadership(raw, roster) {
  const fallback = defaultTeamLeadership(roster);
  if (!raw || typeof raw !== "object") return fallback;
  const validSkaters = new Set((Array.isArray(roster) ? roster : []).filter((p) => p.pos !== "G").map((p) => p.id));
  const pickFromRoster = (id) => {
    const n = Number(id);
    return Number.isFinite(n) && validSkaters.has(n) ? n : null;
  };

  let captainId = pickFromRoster(raw.captainId);
  let assistantIds = Array.isArray(raw.assistantIds)
    ? raw.assistantIds.map((id) => pickFromRoster(id)).filter((id) => id != null)
    : [];
  assistantIds = assistantIds.filter((id, idx, arr) => arr.indexOf(id) === idx);

  if (captainId == null && assistantIds.length) {
    captainId = assistantIds[0];
    assistantIds = assistantIds.slice(1);
  }
  if (captainId == null) captainId = fallback.captainId;
  assistantIds = assistantIds.filter((id) => id !== captainId).slice(0, 2);
  if (!assistantIds.length) {
    assistantIds = fallback.assistantIds.filter((id) => id !== captainId).slice(0, 2);
  }
  return {
    captainId: captainId || null,
    assistantIds
  };
}

function leadershipContext(roster, leadership) {
  const byPlayerId = new Map((Array.isArray(roster) ? roster : []).map((player) => [player.id, player]));
  const cap = byPlayerId.get(leadership?.captainId) || null;
  const assistants = (Array.isArray(leadership?.assistantIds) ? leadership.assistantIds : [])
    .map((id) => byPlayerId.get(id))
    .filter(Boolean);
  const allLeaders = [cap, ...assistants].filter(Boolean);
  const discipline = weightedAverage(allLeaders.map((player) => Number(player.attrs?.discipline) || 60)) || 60;
  const morale = weightedAverage(allLeaders.map((player) => Number(player.morale) || 55)) || 55;
  const traitEdge = allLeaders.reduce((sum, player) => {
    const trait = normalizePersonality(player.personality);
    if (trait === "Leader") return sum + 1.5;
    if (trait === "Hothead") return sum - 1;
    if (trait === "Quiet Pro") return sum + 0.6;
    return sum;
  }, 0);
  const composure = clamp((discipline - 60) * 0.42 + (morale - 55) * 0.32 + traitEdge, -12, 12);
  return {
    captain: cap,
    assistants,
    discipline,
    morale,
    composure
  };
}

function normalizeStoryCard(card) {
  if (!card || typeof card !== "object") return null;
  const title = String(card.title || "").trim();
  const text = String(card.text || "").trim();
  if (!title || !text) return null;
  return {
    title,
    text,
    tone: String(card.tone || "neutral")
  };
}

function normalizeNewsEntity(entity) {
  if (!entity || typeof entity !== "object") return null;
  const kind = String(entity.kind || entity.type || "").toLowerCase();
  if (kind !== "player" && kind !== "team") return null;
  const id = kind === "player" ? Number(entity.id) : String(entity.id || "").trim();
  if ((kind === "player" && !Number.isFinite(id)) || (kind === "team" && !id)) return null;
  const label = String(entity.label || entity.name || "").trim();
  if (!label) return null;
  return {
    kind,
    id,
    label
  };
}

function normalizeNewsItem(item) {
  if (!item || typeof item !== "object") return null;
  const headline = String(item.headline || item.text || "").trim();
  if (!headline) return null;
  const legacyEntities = [];
  if (Number.isFinite(Number(item.playerId)) && String(item.playerName || "").trim()) {
    legacyEntities.push({
      kind: "player",
      id: Number(item.playerId),
      label: String(item.playerName || "").trim()
    });
  }
  if (item.teamId && String(item.teamName || "").trim()) {
    legacyEntities.push({
      kind: "team",
      id: String(item.teamId),
      label: String(item.teamName || "").trim()
    });
  }
  if (item.opponentTeamId && String(item.opponentTeamName || "").trim()) {
    legacyEntities.push({
      kind: "team",
      id: String(item.opponentTeamId),
      label: String(item.opponentTeamName || "").trim()
    });
  }
  const entities = [...(Array.isArray(item.entities) ? item.entities : []), ...legacyEntities]
    .map((entry) => normalizeNewsEntity(entry))
    .filter(Boolean)
    .filter((entry, idx, arr) => arr.findIndex((probe) => `${probe.kind}:${String(probe.id)}` === `${entry.kind}:${String(entry.id)}`) === idx)
    .slice(0, 6);
  return {
    date: typeof item.date === "string" ? item.date : null,
    type: String(item.type || "league"),
    headline,
    importance: clamp(Math.round(Number(item.importance) || 2), 1, 5),
    entities
  };
}

function normalizeHistoryEntry(entry) {
  if (!entry || typeof entry !== "object") return null;
  const text = String(entry.text || entry.headline || "").trim();
  if (!text) return null;
  return {
    date: typeof entry.date === "string" ? entry.date : null,
    type: String(entry.type || "event"),
    text,
    importance: clamp(Math.round(Number(entry.importance) || 2), 1, 5),
    teamId: entry.teamId ? String(entry.teamId) : null,
    opponentTeamId: entry.opponentTeamId ? String(entry.opponentTeamId) : null,
    playerId: Number.isFinite(Number(entry.playerId)) ? Number(entry.playerId) : null
  };
}

function ensureHistoryState(state) {
  if (!state || typeof state !== "object") return;
  if (!state.playerHistory || typeof state.playerHistory !== "object") state.playerHistory = {};
  if (!state.franchiseHistory || typeof state.franchiseHistory !== "object") state.franchiseHistory = {};

  Object.keys(state.playerHistory).forEach((playerId) => {
    const rows = Array.isArray(state.playerHistory[playerId]) ? state.playerHistory[playerId] : [];
    state.playerHistory[playerId] = rows
      .map((entry) => normalizeHistoryEntry(entry))
      .filter(Boolean)
      .slice(0, MAX_PLAYER_HISTORY_ITEMS);
  });
  Object.keys(state.franchiseHistory).forEach((teamId) => {
    const rows = Array.isArray(state.franchiseHistory[teamId]) ? state.franchiseHistory[teamId] : [];
    state.franchiseHistory[teamId] = rows
      .map((entry) => normalizeHistoryEntry(entry))
      .filter(Boolean)
      .slice(0, MAX_FRANCHISE_HISTORY_ITEMS);
  });

  const teamIds = [state.team?.id, ...(Array.isArray(state.aiTeams) ? state.aiTeams.map((team) => team.id) : [])]
    .filter(Boolean)
    .map((id) => String(id));
  teamIds.forEach((teamId) => {
    if (!Array.isArray(state.franchiseHistory[teamId])) state.franchiseHistory[teamId] = [];
  });

  const playerIds = [
    ...rosterForEveryTeam(state).map((player) => Number(player?.id)).filter((id) => Number.isFinite(id)),
    ...(Array.isArray(state.freeAgents) ? state.freeAgents.map((player) => Number(player?.id)).filter((id) => Number.isFinite(id)) : [])
  ];
  playerIds.forEach((playerId) => {
    const key = String(playerId);
    if (!Array.isArray(state.playerHistory[key])) state.playerHistory[key] = [];
  });
}

function seedFranchiseHistoriesIfEmpty(state, date = null) {
  ensureHistoryState(state);
  const seedDate = typeof date === "string" ? date : state.currentDate || null;
  const seasonLabel = seasonTagLabel(state);
  [state.team, ...(Array.isArray(state.aiTeams) ? state.aiTeams : [])]
    .filter(Boolean)
    .forEach((team) => {
      const key = String(team.id);
      if (Array.isArray(state.franchiseHistory[key]) && state.franchiseHistory[key].length) return;
      pushFranchiseHistory(
        state,
        team.id,
        seedDate,
        "season",
        `${team.name} opened the ${seasonLabel} season.`,
        { importance: 2 }
      );
    });
}

function normalizeLockerPulseItem(item) {
  if (!item || typeof item !== "object") return null;
  const playerName = String(item.playerName || "").trim();
  const reason = String(item.reason || "").trim();
  if (!playerName || !reason) return null;
  return {
    date: typeof item.date === "string" ? item.date : null,
    playerId: Number.isFinite(Number(item.playerId)) ? Number(item.playerId) : null,
    playerName,
    deltaMorale: Math.round(Number(item.deltaMorale) || 0),
    reason
  };
}

function defaultRecordsBook() {
  return {
    bestSeasonWins: 0,
    bestSeasonPoints: 0,
    longestWinStreak: 0,
    currentWinStreak: 0,
    playerMilestones: {}
  };
}

function normalizeRecordsBook(raw) {
  const base = defaultRecordsBook();
  if (!raw || typeof raw !== "object") return base;
  return {
    bestSeasonWins: Math.max(0, Number(raw.bestSeasonWins) || 0),
    bestSeasonPoints: Math.max(0, Number(raw.bestSeasonPoints) || 0),
    longestWinStreak: Math.max(0, Number(raw.longestWinStreak) || 0),
    currentWinStreak: Math.max(0, Number(raw.currentWinStreak) || 0),
    playerMilestones: raw.playerMilestones && typeof raw.playerMilestones === "object" ? raw.playerMilestones : {}
  };
}

function ensureImmersionState(state) {
  if (!Array.isArray(state.newsFeed)) state.newsFeed = [];
  state.newsFeed = state.newsFeed.map((item) => normalizeNewsItem(item)).filter(Boolean).slice(0, MAX_NEWS_ITEMS);
  if (!Array.isArray(state.lockerRoomPulse)) state.lockerRoomPulse = [];
  state.lockerRoomPulse = state.lockerRoomPulse.map((item) => normalizeLockerPulseItem(item)).filter(Boolean).slice(0, MAX_LOCKER_PULSE_ITEMS);
  if (!Array.isArray(state.recordsTicker)) state.recordsTicker = [];
  state.recordsTicker = state.recordsTicker.map((entry) => normalizeNewsItem(entry)).filter(Boolean).slice(0, MAX_RECORD_TICKER_ITEMS);
  state.recordsBook = normalizeRecordsBook(state.recordsBook);
  state.teamLeadership = normalizeTeamLeadership(state.teamLeadership, state.roster);
  state.aiTeams = (state.aiTeams || []).map((team) => ({
    ...team,
    leadership: normalizeTeamLeadership(team.leadership, team.roster)
  }));
  ensureHistoryState(state);
}

function pushPlayerHistory(state, playerId, date, type, text, meta = {}) {
  const id = Number(playerId);
  if (!Number.isFinite(id) || !text) return;
  ensureHistoryState(state);
  const key = String(id);
  if (!Array.isArray(state.playerHistory[key])) state.playerHistory[key] = [];
  const next = normalizeHistoryEntry({
    date: typeof date === "string" ? date : state.currentDate || null,
    type: String(type || "event"),
    text: String(text),
    importance: Number(meta.importance) || 2,
    teamId: meta.teamId ?? null,
    opponentTeamId: meta.opponentTeamId ?? null,
    playerId: id
  });
  if (!next) return;
  const prior = state.playerHistory[key][0];
  if (prior && prior.date === next.date && prior.type === next.type && prior.text === next.text) return;
  state.playerHistory[key].unshift(next);
  if (state.playerHistory[key].length > MAX_PLAYER_HISTORY_ITEMS) {
    state.playerHistory[key] = state.playerHistory[key].slice(0, MAX_PLAYER_HISTORY_ITEMS);
  }
}

function pushFranchiseHistory(state, teamId, date, type, text, meta = {}) {
  const id = String(teamId || "");
  if (!id || !text) return;
  ensureHistoryState(state);
  if (!Array.isArray(state.franchiseHistory[id])) state.franchiseHistory[id] = [];
  const next = normalizeHistoryEntry({
    date: typeof date === "string" ? date : state.currentDate || null,
    type: String(type || "event"),
    text: String(text),
    importance: Number(meta.importance) || 2,
    teamId: id,
    opponentTeamId: meta.opponentTeamId ?? null
  });
  if (!next) return;
  const prior = state.franchiseHistory[id][0];
  if (prior && prior.date === next.date && prior.type === next.type && prior.text === next.text) return;
  state.franchiseHistory[id].unshift(next);
  if (state.franchiseHistory[id].length > MAX_FRANCHISE_HISTORY_ITEMS) {
    state.franchiseHistory[id] = state.franchiseHistory[id].slice(0, MAX_FRANCHISE_HISTORY_ITEMS);
  }
}

function pushNewsHeadline(state, date, type, headline, meta = null) {
  if (!headline) return;
  ensureImmersionState(state);
  const entities = [
    ...(Array.isArray(meta?.entities) ? meta.entities : []),
    Number.isFinite(Number(meta?.playerId)) && String(meta?.playerName || "").trim()
      ? { kind: "player", id: Number(meta.playerId), label: String(meta.playerName).trim() }
      : null,
    meta?.teamId && String(meta?.teamName || "").trim()
      ? { kind: "team", id: String(meta.teamId), label: String(meta.teamName).trim() }
      : null,
    meta?.opponentTeamId && String(meta?.opponentTeamName || "").trim()
      ? { kind: "team", id: String(meta.opponentTeamId), label: String(meta.opponentTeamName).trim() }
      : null
  ]
    .map((entry) => normalizeNewsEntity(entry))
    .filter(Boolean)
    .filter((entry, idx, arr) => arr.findIndex((probe) => `${probe.kind}:${String(probe.id)}` === `${entry.kind}:${String(entry.id)}`) === idx)
    .slice(0, 6);
  state.newsFeed.unshift({
    date: typeof date === "string" ? date : state.currentDate || null,
    type: String(type || "league"),
    headline: String(headline),
    importance: clamp(Math.round(Number(meta?.importance) || 2), 1, 5),
    entities
  });
  if (state.newsFeed.length > MAX_NEWS_ITEMS) {
    state.newsFeed = state.newsFeed.slice(0, MAX_NEWS_ITEMS);
  }
}

function pushRecordTicker(state, date, headline) {
  if (!headline) return;
  ensureImmersionState(state);
  state.recordsTicker.unshift({
    date: typeof date === "string" ? date : state.currentDate || null,
    type: "milestone",
    headline: String(headline)
  });
  if (state.recordsTicker.length > MAX_RECORD_TICKER_ITEMS) {
    state.recordsTicker = state.recordsTicker.slice(0, MAX_RECORD_TICKER_ITEMS);
  }
}

function pushLockerPulse(state, date, player, deltaMorale, reason) {
  if (!player || !reason) return;
  ensureImmersionState(state);
  state.lockerRoomPulse.unshift({
    date: typeof date === "string" ? date : state.currentDate || null,
    playerId: player.id,
    playerName: player.name,
    deltaMorale: Math.round(Number(deltaMorale) || 0),
    reason: String(reason)
  });
  if (state.lockerRoomPulse.length > MAX_LOCKER_PULSE_ITEMS) {
    state.lockerRoomPulse = state.lockerRoomPulse.slice(0, MAX_LOCKER_PULSE_ITEMS);
  }
}

function seasonTagLabel(state) {
  const start = Number(state?.seasonStartYear) || BASE_SEASON_START_YEAR;
  return `${start}-${String(start + 1).slice(-2)}`;
}

function teamNameById(state, teamId) {
  if (!teamId) return "Free Agent";
  return findTeamRecord(state, teamId)?.name || "Unknown Team";
}

function logFranchiseGameHistory(state, gameSummary, meta = {}) {
  const date = typeof meta.date === "string" ? meta.date : state.currentDate || null;
  const homeTeam = findTeamRecord(state, gameSummary.homeId);
  const awayTeam = findTeamRecord(state, gameSummary.awayId);
  if (!homeTeam || !awayTeam) return;
  const homeWon = gameSummary.homeGoals > gameSummary.awayGoals;
  const suffix = gameSummary.wentOvertime ? " (OT)" : "";
  const homeText = homeWon
    ? `Beat ${awayTeam.name} ${gameSummary.homeGoals}-${gameSummary.awayGoals}${suffix}.`
    : `Lost to ${awayTeam.name} ${gameSummary.homeGoals}-${gameSummary.awayGoals}${suffix}.`;
  const awayText = homeWon
    ? `Lost to ${homeTeam.name} ${gameSummary.awayGoals}-${gameSummary.homeGoals}${suffix}.`
    : `Beat ${homeTeam.name} ${gameSummary.awayGoals}-${gameSummary.homeGoals}${suffix}.`;
  pushFranchiseHistory(state, homeTeam.id, date, "game", homeText, {
    importance: homeWon ? 3 : 2,
    opponentTeamId: awayTeam.id
  });
  pushFranchiseHistory(state, awayTeam.id, date, "game", awayText, {
    importance: homeWon ? 2 : 3,
    opponentTeamId: homeTeam.id
  });
}

function logInjuryHistory(state, injuryEntry, date, options = {}) {
  if (!injuryEntry) return;
  const playerId = Number(injuryEntry.playerId);
  const teamId = String(injuryEntry.teamId || "");
  const days = Math.max(1, Number(injuryEntry.days) || 1);
  const severity = String(injuryEntry.type || "minor");
  const detail = String(injuryEntry.detail || "injury").toLowerCase();
  const source = String(injuryEntry.source || "game");
  const playerName = String(injuryEntry.playerName || "A player");
  const teamName = teamNameById(state, teamId);
  const keyOnly = Boolean(options.keyOnly);
  const isKey = days >= 5 || severity === "major" || severity === "moderate";
  if (keyOnly && !isKey) return;
  pushPlayerHistory(
    state,
    playerId,
    date,
    "injury",
    `${detail.charAt(0).toUpperCase() + detail.slice(1)} (${severity}) after ${source}. Out ${days} day${days === 1 ? "" : "s"}.`,
    {
      importance: severity === "major" ? 5 : severity === "moderate" ? 4 : 3,
      teamId
    }
  );
  pushFranchiseHistory(
    state,
    teamId,
    date,
    "injury",
    `${playerName} suffered ${detail} after ${source}. Expected absence: ${days} day${days === 1 ? "" : "s"}.`,
    {
      importance: severity === "major" ? 5 : severity === "moderate" ? 4 : 3
    }
  );
  if (severity === "major" || days >= 10) {
    pushNewsHeadline(
      state,
      date,
      "injury",
      `${playerName} (${teamName}) is out ${days} day${days === 1 ? "" : "s"} with ${detail}.`,
      {
        importance: severity === "major" ? 5 : 4,
        playerId,
        playerName,
        teamId,
        teamName
      }
    );
  }
}

function periodStamp(event) {
  if (!event) return "";
  const period = Number(event.period) || 1;
  const clock = String(event.clock || "");
  if (period >= 4) return `OT ${clock}`.trim();
  return `P${period} ${clock}`.trim();
}

function gameContributionMap(events, teamTag = "us") {
  const map = new Map();
  const touch = (playerId, name = null) => {
    const id = Number(playerId);
    if (!Number.isFinite(id)) return null;
    if (!map.has(id)) {
      map.set(id, {
        playerId: id,
        playerName: name || null,
        goals: 0,
        assists: 0,
        points: 0,
        shots: 0,
        hits: 0,
        takeaways: 0,
        blocks: 0,
        penalties: 0
      });
    }
    const row = map.get(id);
    if (!row.playerName && name) row.playerName = name;
    return row;
  };

  (Array.isArray(events) ? events : []).forEach((event) => {
    if (event.team !== teamTag) return;
    const actor = touch(event.actorId, event.actorName);
    if (!actor) return;
    if (event.type === "goal") {
      actor.goals += 1;
      actor.points += 1;
      if (Number.isFinite(Number(event.secondaryActorId))) {
        const helper = touch(event.secondaryActorId, event.secondaryActorName);
        if (helper) {
          helper.assists += 1;
          helper.points += 1;
        }
      }
      return;
    }
    if (event.type === "shot") actor.shots += 1;
    if (event.type === "hit") actor.hits += 1;
    if (event.type === "takeaway") actor.takeaways += 1;
    if (event.type === "block") actor.blocks += 1;
    if (event.type === "penalty") actor.penalties += 1;
  });
  return map;
}

function topContribution(contributionMapLike, roster) {
  const values = [...contributionMapLike.values()];
  if (!values.length) return null;
  const sorted = values.slice().sort((a, b) =>
    b.points - a.points ||
    b.goals - a.goals ||
    b.shots - a.shots ||
    b.hits - a.hits ||
    b.takeaways - a.takeaways ||
    a.playerId - b.playerId
  );
  const pick = sorted[0];
  if (!pick) return null;
  const player = (Array.isArray(roster) ? roster : []).find((entry) => entry.id === pick.playerId) || null;
  return { ...pick, player };
}

function generatePostGameStoryCards(state, opponentTeam, sim, context = {}) {
  const cards = [];
  const contributions = gameContributionMap(sim.events, "us");
  const top = topContribution(contributions, state.roster);
  const latestGoal = [...(sim.events || [])].reverse().find((event) => event.type === "goal") || null;
  const firstGoal = (sim.events || []).find((event) => event.type === "goal") || null;
  const rivalryGame = Boolean(context.rivalryGame);
  const playoffGame = Boolean(context.playoffGame);
  const score = `${sim.scoreFor}-${sim.scoreAgainst}${sim.wentOvertime ? " (OT)" : ""}`;

  if (top && top.points > 0 && top.player) {
    const detail = top.points >= 3
      ? `${top.player.name} drove the offence with ${top.points} points.`
      : top.goals >= 2
        ? `${top.player.name} struck twice and tilted the game.`
        : `${top.player.name} delivered key touches in the scoring phase.`;
    cards.push({
      title: "Game Hero",
      text: `${detail} Final: ${score}.`,
      tone: "positive"
    });
  } else {
    const goalie = state.roster.find((player) => player.pos === "G" && Number(player.stats?.shotsAgainst) > 0)
      ?.stats || null;
    if (goalie) {
      cards.push({
        title: "Defensive Backbone",
        text: `Goaltending and structure kept this one in reach. Final: ${score}.`,
        tone: sim.won ? "positive" : "neutral"
      });
    }
  }

  if (firstGoal) {
    cards.push({
      title: "Turning Point",
      text: `${periodStamp(firstGoal)} set the tone with ${firstGoal.text}`,
      tone: firstGoal.team === "us" ? "positive" : "warning"
    });
  }

  const ppSwing = (Number(sim.stats?.ppGoalsFor) || 0) - (Number(sim.stats?.ppGoalsAgainst) || 0);
  if (Math.abs(ppSwing) >= 1) {
    cards.push({
      title: "Special Teams Story",
      text: `Power-play margin ${sim.stats?.ppGoalsFor || 0}-${sim.stats?.ppGoalsAgainst || 0} shaped tonight's flow.`,
      tone: ppSwing > 0 ? "positive" : "warning"
    });
  }

  if (rivalryGame) {
    cards.push({
      title: "Rivalry Temperature",
      text: `${state.team.name} ${sim.won ? "took" : "dropped"} a rivalry game against ${opponentTeam.name}.`,
      tone: sim.won ? "positive" : "warning"
    });
  } else if (playoffGame) {
    cards.push({
      title: "Playoff Pressure",
      text: `${opponentTeam.name} pushed ${state.team.name} into a playoff-intensity game state.`,
      tone: sim.won ? "positive" : "neutral"
    });
  }

  if (Array.isArray(sim.injuries) && sim.injuries.length) {
    const hit = sim.injuries.find((entry) => entry.team === "us") || sim.injuries[0];
    cards.push({
      title: "Injury Watch",
      text: `${hit.playerName} suffered ${String(hit.detail || "an injury").toLowerCase()} (${hit.days} day${hit.days === 1 ? "" : "s"}).`,
      tone: "warning"
    });
  } else if (latestGoal) {
    cards.push({
      title: "Final Sequence",
      text: `${periodStamp(latestGoal)}: ${latestGoal.text}`,
      tone: latestGoal.team === "us" ? "positive" : "neutral"
    });
  }

  return cards.map((card) => normalizeStoryCard(card)).filter(Boolean).slice(0, MAX_STORY_CARDS);
}

function ensurePlayerMilestoneBucket(recordsBook, player) {
  if (!recordsBook.playerMilestones || typeof recordsBook.playerMilestones !== "object") {
    recordsBook.playerMilestones = {};
  }
  const key = String(player.id);
  const prior = recordsBook.playerMilestones[key];
  const safe = prior && typeof prior === "object" ? prior : {};
  const next = {
    playerId: player.id,
    playerName: player.name,
    points: safe.points && typeof safe.points === "object" ? safe.points : {},
    goals: safe.goals && typeof safe.goals === "object" ? safe.goals : {},
    goalieWins: safe.goalieWins && typeof safe.goalieWins === "object" ? safe.goalieWins : {},
    rookiePoints: safe.rookiePoints && typeof safe.rookiePoints === "object" ? safe.rookiePoints : {}
  };
  recordsBook.playerMilestones[key] = next;
  return next;
}

function pushMilestoneIfNew(bucket, category, threshold, callback) {
  if (!bucket || !category) return;
  if (!bucket[category] || typeof bucket[category] !== "object") bucket[category] = {};
  const marker = String(threshold);
  if (bucket[category][marker]) return;
  bucket[category][marker] = true;
  callback();
}

function applyRecordsAndMilestones(state, sim, opponentTeam, date, context = {}) {
  ensureImmersionState(state);
  const records = state.recordsBook;
  const gameDate = typeof date === "string" ? date : state.currentDate || null;

  const priorStreak = Math.max(0, Number(records.currentWinStreak) || 0);
  records.currentWinStreak = sim.won ? priorStreak + 1 : 0;
  records.longestWinStreak = Math.max(Number(records.longestWinStreak) || 0, Number(records.currentWinStreak) || 0);
  if ((Number(records.currentWinStreak) || 0) >= 5 && (Number(records.currentWinStreak) || 0) % 5 === 0) {
    pushRecordTicker(state, gameDate, `${state.team.name} hit a ${records.currentWinStreak}-game win streak.`);
  }

  if ((state.team.wins || 0) > (records.bestSeasonWins || 0)) {
    records.bestSeasonWins = state.team.wins || 0;
    pushRecordTicker(state, gameDate, `Franchise best: ${state.team.wins} wins in a season.`);
    pushFranchiseHistory(
      state,
      state.team.id,
      gameDate,
      "record",
      `Set a franchise record with ${state.team.wins} wins in the ${seasonTagLabel(state)} season.`,
      { importance: 5 }
    );
  }
  if ((state.team.points || 0) > (records.bestSeasonPoints || 0)) {
    records.bestSeasonPoints = state.team.points || 0;
    pushRecordTicker(state, gameDate, `Franchise best: ${state.team.points} points in a season.`);
    pushFranchiseHistory(
      state,
      state.team.id,
      gameDate,
      "record",
      `Set a franchise record with ${state.team.points} points in the ${seasonTagLabel(state)} season.`,
      { importance: 5 }
    );
  }

  state.roster.forEach((player) => {
    const bucket = ensurePlayerMilestoneBucket(records, player);
    const points = Number(player.stats?.p) || 0;
    const goals = Number(player.stats?.g) || 0;
    const wins = Number(player.stats?.w) || 0;
    const rookie = Boolean(player.rookie) || (Number(player.age) || 99) <= 23;

    [25, 50, 75, 100].forEach((threshold) => {
      if (points < threshold) return;
      pushMilestoneIfNew(bucket, "points", threshold, () => {
        pushRecordTicker(state, gameDate, `${player.name} reached ${threshold} points this season.`);
        pushPlayerHistory(state, player.id, gameDate, "milestone", `Reached ${threshold} points in ${seasonTagLabel(state)}.`, {
          importance: threshold >= 75 ? 5 : 4,
          teamId: player.teamId
        });
        pushFranchiseHistory(state, player.teamId || state.team.id, gameDate, "milestone", `${player.name} reached ${threshold} points this season.`, {
          importance: threshold >= 75 ? 5 : 4
        });
      });
    });
    [20, 30, 40, 50].forEach((threshold) => {
      if (goals < threshold) return;
      pushMilestoneIfNew(bucket, "goals", threshold, () => {
        pushRecordTicker(state, gameDate, `${player.name} hit ${threshold} goals.`);
        pushPlayerHistory(state, player.id, gameDate, "milestone", `Scored ${threshold} goals in ${seasonTagLabel(state)}.`, {
          importance: threshold >= 40 ? 5 : 4,
          teamId: player.teamId
        });
        pushFranchiseHistory(state, player.teamId || state.team.id, gameDate, "milestone", `${player.name} hit ${threshold} goals this season.`, {
          importance: threshold >= 40 ? 5 : 4
        });
      });
    });
    if (player.pos === "G") {
      [20, 30, 40, 50].forEach((threshold) => {
        if (wins < threshold) return;
        pushMilestoneIfNew(bucket, "goalieWins", threshold, () => {
          pushRecordTicker(state, gameDate, `${player.name} reached ${threshold} wins in net.`);
          pushPlayerHistory(state, player.id, gameDate, "milestone", `Recorded ${threshold} wins in goal in ${seasonTagLabel(state)}.`, {
            importance: threshold >= 40 ? 5 : 4,
            teamId: player.teamId
          });
          pushFranchiseHistory(state, player.teamId || state.team.id, gameDate, "milestone", `${player.name} reached ${threshold} wins in goal.`, {
            importance: threshold >= 40 ? 5 : 4
          });
        });
      });
    }
    if (rookie) {
      [20, 40, 60].forEach((threshold) => {
        if (points < threshold) return;
        pushMilestoneIfNew(bucket, "rookiePoints", threshold, () => {
          pushRecordTicker(state, gameDate, `${player.name} reached ${threshold} rookie points.`);
          pushPlayerHistory(state, player.id, gameDate, "milestone", `Reached ${threshold} rookie points.`, {
            importance: threshold >= 60 ? 5 : 4,
            teamId: player.teamId
          });
          pushFranchiseHistory(state, player.teamId || state.team.id, gameDate, "milestone", `${player.name} reached ${threshold} rookie points.`, {
            importance: threshold >= 60 ? 5 : 4
          });
        });
      });
    }
  });

  const rivalryGame = Boolean(context.rivalryGame);
  const top = topContribution(gameContributionMap(sim.events, "us"), state.roster);
  if (sim.won) {
    const base = rivalryGame
      ? `${state.team.name} outlasted rival ${opponentTeam.name} ${sim.scoreFor}-${sim.scoreAgainst}${sim.wentOvertime ? " in OT" : ""}.`
      : `${state.team.name} beat ${opponentTeam.name} ${sim.scoreFor}-${sim.scoreAgainst}${sim.wentOvertime ? " in OT" : ""}.`;
    pushNewsHeadline(state, gameDate, "game", base, {
      importance: rivalryGame ? 4 : 3,
      teamId: state.team.id,
      teamName: state.team.name,
      opponentTeamId: opponentTeam.id,
      opponentTeamName: opponentTeam.name
    });
  } else {
    const base = rivalryGame
      ? `${opponentTeam.name} took another rivalry result over ${state.team.name} (${sim.scoreFor}-${sim.scoreAgainst}).`
      : `${state.team.name} fell ${sim.scoreFor}-${sim.scoreAgainst} to ${opponentTeam.name}${sim.wentOvertime ? " in OT" : ""}.`;
    pushNewsHeadline(state, gameDate, "game", base, {
      importance: rivalryGame ? 4 : 3,
      teamId: state.team.id,
      teamName: state.team.name,
      opponentTeamId: opponentTeam.id,
      opponentTeamName: opponentTeam.name
    });
  }

  if (top && top.player && top.points >= 2) {
    pushNewsHeadline(
      state,
      gameDate,
      "player",
      `${top.player.name} posted ${top.points} points vs ${opponentTeam.name}.`,
      {
        importance: top.points >= 4 ? 5 : 4,
        playerId: top.player.id,
        playerName: top.player.name,
        teamId: state.team.id,
        teamName: state.team.name,
        opponentTeamId: opponentTeam.id,
        opponentTeamName: opponentTeam.name
      }
    );
    pushPlayerHistory(state, top.player.id, gameDate, "performance", `Posted ${top.points} points vs ${opponentTeam.name}.`, {
      importance: top.points >= 4 ? 5 : 4,
      teamId: state.team.id,
      opponentTeamId: opponentTeam.id
    });
  }
  if (Array.isArray(sim.injuries) && sim.injuries.length) {
    sim.injuries.slice(0, 2).forEach((entry) => {
      const teamName = entry.team === "us" ? state.team.name : opponentTeam.name;
      const teamId = entry.team === "us" ? state.team.id : opponentTeam.id;
      logInjuryHistory(
        state,
        {
          ...entry,
          teamId,
          teamName
        },
        gameDate,
        { keyOnly: true }
      );
    });
  }
}

function defaultAttributes(pos, ovr) {
  const base = clamp(ovr - 6, 45, 92);

  if (pos === "G") {
    return {
      reflexes: clamp(base + randInt(-4, 6), 42, 95),
      positioning: clamp(base + randInt(-3, 5), 42, 95),
      reboundControl: clamp(base + randInt(-5, 4), 40, 94),
      puckTracking: clamp(base + randInt(-4, 5), 40, 95),
      discipline: clamp(base + randInt(-6, 4), 38, 93),
      endurance: clamp(base + randInt(-2, 6), 45, 96)
    };
  }

  const posBonus = {
    C: { faceoff: 7, passing: 5, defense: 2 },
    LW: { shooting: 4, physical: 3, skating: 2 },
    RW: { shooting: 5, skating: 3, passing: 2 },
    D: { defense: 7, physical: 5, shooting: -2 }
  }[pos] || {};

  const raw = {
    shooting: base + randInt(-6, 6),
    passing: base + randInt(-6, 6),
    skating: base + randInt(-5, 7),
    defense: base + randInt(-5, 7),
    physical: base + randInt(-6, 7),
    faceoff: base + randInt(-8, 8),
    discipline: base + randInt(-8, 7),
    endurance: base + randInt(-5, 7)
  };

  Object.entries(posBonus).forEach(([k, v]) => {
    raw[k] += v;
  });

  return Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, clamp(v, 40, 95)]));
}

function ensureAttributes(player) {
  const defaults = defaultAttributes(player.pos, player.ovr);
  const keys = player.pos === "G" ? GOALIE_ATTR_KEYS : SKATER_ATTR_KEYS;
  const attrs = { ...defaults, ...(player.attrs || {}) };
  keys.forEach((key) => {
    attrs[key] = clamp(Number(attrs[key]) || defaults[key], 35, 99);
  });
  return attrs;
}

function ensurePlayer(player, teamId) {
  const handedness = player.handedness === "R" ? "R" : "L";
  const age = clamp(Math.round(Number(player.age) || randInt(19, 31)), 18, 45);
  const potential = clamp(Math.round(Number(player.potential) || (Number(player.ovr) || 65) + randInt(-4, 10)), 50, 99);
  const ovr = clamp(Number(player.ovr) || 65, 40, 99);
  const morale = clamp(Number(player.morale) || 55, 30, 99);
  const rawContract = Number(player.contract);
  const contractSeedPlayer = {
    pos: player.pos,
    ovr,
    age,
    potential,
    morale
  };
  const contractBand = contractBandForPlayer(contractSeedPlayer);
  const contractFallback = projectedContractDemand(contractSeedPlayer);
  const contract = clamp(
    roundContract(Number.isFinite(rawContract) && rawContract > 0 ? rawContract : contractFallback),
    contractBand.min,
    contractBand.max
  );
  const birthMonthSeed = Number(player.birthMonth);
  const birthDaySeed = Number(player.birthDay);
  const birthMonth = clamp(Number.isFinite(birthMonthSeed) ? Math.round(birthMonthSeed) : randInt(1, 12), 1, 12);
  const maxDay = [4, 6, 9, 11].includes(birthMonth) ? 30 : birthMonth === 2 ? 28 : 31;
  const birthDay = clamp(Number.isFinite(birthDaySeed) ? Math.round(birthDaySeed) : randInt(1, maxDay), 1, maxDay);
  const heightCm = clamp(
    Math.round(Number(player.heightCm) || (player.pos === "G" ? randInt(178, 198) : randInt(170, 198))),
    160,
    210
  );
  const weightKg = clamp(
    Math.round(Number(player.weightKg) || (player.pos === "G" ? randInt(74, 104) : randInt(68, 112))),
    55,
    130
  );
  const injuryRaw = player.injury && typeof player.injury === "object" ? player.injury : null;
  const injury = injuryRaw && Number(injuryRaw.daysRemaining) > 0
    ? {
        type: String(injuryRaw.type || "minor"),
        detail: String(injuryRaw.detail || "Injury"),
        source: String(injuryRaw.source || "game"),
        daysRemaining: clamp(Math.round(Number(injuryRaw.daysRemaining) || 1), 1, 240),
        startedOn: typeof injuryRaw.startedOn === "string" ? injuryRaw.startedOn : null
      }
    : null;
  const personality = personalityFromPlayer({
    ...player,
    pos: player.pos,
    ovr,
    age,
    morale,
    attrs: player.attrs
  });
  return {
    ...player,
    id: Number.isFinite(Number(player.id)) ? Number(player.id) : nextRuntimePlayerId(),
    teamId: player.teamId ?? teamId,
    morale,
    ovr,
    contract,
    contractYears: clamp(Math.round(Number(player.contractYears) || (age <= 23 ? 3 : age >= 33 ? 1 : 2)), 1, 8),
    age,
    handedness,
    birthMonth,
    birthDay,
    lastBirthdaySeason: Math.max(0, Number(player.lastBirthdaySeason) || 0),
    heightCm,
    weightKg,
    fitness: clamp(Math.round(Number(player.fitness) || 82), 40, 100),
    injury,
    trainingDrill: TRAINING_DRILL_OPTIONS.includes(player.trainingDrill) ? player.trainingDrill : null,
    number: clamp(Math.round(Number(player.number) || randInt(player.pos === "G" ? 30 : 2, 98)), 1, 98),
    potential,
    rookie: Boolean(player.rookie),
    draftYear: Number(player.draftYear) || null,
    personality,
    bio: String(player.bio || `${player.name || "Player"} is a ${age}-year-old ${player.pos || "skater"} looking to contribute.`),
    stats: { ...BLANK_STATS, ...(player.stats || {}) },
    attrs: ensureAttributes(player)
  };
}

function roundContract(value) {
  return Math.max(MIN_CONTRACT, Math.round((Number(value) || MIN_CONTRACT) / CONTRACT_ROUND) * CONTRACT_ROUND);
}

function contractBandForPlayer(player) {
  const ovr = clamp(Number(player?.ovr) || 65, 40, 99);
  const age = clamp(Number(player?.age) || 26, 18, 45);
  const pos = player?.pos || "C";

  let min =
    MIN_CONTRACT +
    Math.max(0, ovr - 70) * 45000 +
    Math.max(0, ovr - 82) * 55000;

  let max =
    1100000 +
    Math.max(0, ovr - 58) * 150000 +
    Math.max(0, ovr - 75) * 140000 +
    Math.max(0, ovr - 84) * 220000;

  if (pos === "G") {
    min += 50000;
    max *= 1.05;
  }
  if (age <= 22) {
    min *= 0.92;
    max *= 0.9;
  } else if (age >= 33) {
    min *= 0.94;
    max *= 0.9;
  }

  min = roundContract(clamp(min, MIN_CONTRACT, 6000000));
  max = roundContract(clamp(max, min + CONTRACT_ROUND, 13000000));
  return { min, max };
}

function nextJerseyNumber(used, pos, seed = 0) {
  const pool = [];
  if (pos === "G") {
    for (let n = 30; n <= 98; n += 1) pool.push(n);
  } else {
    for (let n = 2; n <= 98; n += 1) pool.push(n);
  }
  const start = Math.abs(seed) % pool.length;
  for (let i = 0; i < pool.length; i += 1) {
    const num = pool[(start + i) % pool.length];
    if (!used.has(num)) return num;
  }
  return randInt(2, 98);
}

function assignJerseyNumbers(roster, seed = 0) {
  const used = new Set();
  roster.forEach((player, idx) => {
    const requested = clamp(Math.round(Number(player.number) || 0), 1, 98);
    if (requested >= 1 && requested <= 98 && !used.has(requested)) {
      player.number = requested;
      used.add(requested);
      return;
    }
    const next = nextJerseyNumber(used, player.pos, seed + idx * 17 + player.id);
    player.number = next;
    used.add(next);
  });
}

function ensureIncomingJerseyNumbers(roster, incomingPlayerIds = [], seed = 0) {
  if (!Array.isArray(roster) || !roster.length) return;
  const incomingIds = new Set(
    (Array.isArray(incomingPlayerIds) ? incomingPlayerIds : [incomingPlayerIds])
      .map((id) => Number(id))
      .filter((id) => Number.isFinite(id))
  );
  if (!incomingIds.size) return;

  const used = new Set();
  roster.forEach((player) => {
    if (!player || incomingIds.has(player.id)) return;
    const existing = clamp(Math.round(Number(player.number) || 0), 1, 98);
    if (existing >= 1 && existing <= 98) used.add(existing);
  });

  roster.forEach((player, idx) => {
    if (!player || !incomingIds.has(player.id)) return;
    const requested = clamp(Math.round(Number(player.number) || 0), 1, 98);
    if (requested >= 1 && requested <= 98 && !used.has(requested)) {
      player.number = requested;
      used.add(requested);
      return;
    }
    const next = nextJerseyNumber(used, player.pos, seed + idx * 17 + player.id);
    player.number = next;
    used.add(next);
  });
}

function normalizeRoster(roster, teamId) {
  if (!Array.isArray(roster)) return [];
  const normalized = roster.map((p) => ensurePlayer(p, teamId));
  if (teamId) assignJerseyNumbers(normalized, String(teamId).length * 19);
  return normalized;
}

function byId(roster) {
  return new Map(roster.map((p) => [p.id, p]));
}

function pickBest(roster, pos) {
  const eligible = roster.filter((p) => p.pos === pos && isPlayerAvailable(p)).sort((a, b) => b.ovr - a.ovr);
  if (eligible.length) return eligible;
  return roster.filter((p) => p.pos === pos).sort((a, b) => b.ovr - a.ovr);
}

function buildDefaultLineup(roster) {
  const centers = pickBest(roster, "C");
  const lws = pickBest(roster, "LW");
  const rws = pickBest(roster, "RW");
  const ds = pickBest(roster, "D");
  const gs = pickBest(roster, "G");

  return {
    line1C: centers[0]?.id || null,
    line1LW: lws[0]?.id || null,
    line1RW: rws[0]?.id || null,
    line2C: centers[1]?.id || centers[0]?.id || null,
    line2LW: lws[1]?.id || lws[0]?.id || null,
    line2RW: rws[1]?.id || rws[0]?.id || null,
    line3C: centers[2]?.id || centers[1]?.id || centers[0]?.id || null,
    line3LW: lws[2]?.id || lws[1]?.id || lws[0]?.id || null,
    line3RW: rws[2]?.id || rws[1]?.id || rws[0]?.id || null,
    line4C: centers[3]?.id || centers[2]?.id || centers[1]?.id || centers[0]?.id || null,
    line4LW: lws[3]?.id || lws[2]?.id || lws[1]?.id || lws[0]?.id || null,
    line4RW: rws[3]?.id || rws[2]?.id || rws[1]?.id || rws[0]?.id || null,
    pair1D1: ds[0]?.id || null,
    pair1D2: ds[1]?.id || ds[0]?.id || null,
    pair2D1: ds[2]?.id || ds[0]?.id || null,
    pair2D2: ds[3]?.id || ds[1]?.id || ds[0]?.id || null,
    pair3D1: ds[4]?.id || ds[2]?.id || ds[0]?.id || null,
    pair3D2: ds[5]?.id || ds[3]?.id || ds[1]?.id || ds[0]?.id || null,
    starterG: gs[0]?.id || null,
    backupG: gs[1]?.id || gs[0]?.id || null
  };
}

function sanitizeLineup(roster, lineup) {
  const idMap = byId(roster);
  const fallback = buildDefaultLineup(roster);
  if (!lineup) return fallback;

  const normalized = {};
  Object.entries(LINE_SLOTS).forEach(([slot, pos]) => {
    const id = Number(lineup[slot]);
    const p = idMap.get(id);
    normalized[slot] = p && p.pos === pos && isPlayerAvailable(p) ? p.id : fallback[slot];
  });

  return normalized;
}

function validateLineup(roster, lineup) {
  const idMap = byId(roster);
  const errors = [];
  const seen = new Set();

  Object.entries(LINE_SLOTS).forEach(([slot, pos]) => {
    const p = idMap.get(Number(lineup[slot]));
    if (!p) {
      errors.push(`${slot} missing`);
      return;
    }
    if (p.pos !== pos) {
      errors.push(`${slot} requires ${pos}`);
      return;
    }
    if (seen.has(p.id)) errors.push(`${p.name} assigned twice`);
    seen.add(p.id);
  });

  return {
    ok: errors.length === 0,
    errors
  };
}

function teamPayroll(team) {
  return team.roster.reduce((sum, p) => sum + p.contract, 0);
}

function fitRosterToSalaryCap(roster, salaryCap) {
  if (!Array.isArray(roster) || !roster.length) return;
  const cap = Math.max(50000000, Number(salaryCap) || 88000000);

  const entries = roster.map((player) => {
    const band = contractBandForPlayer(player);
    player.contract = clamp(roundContract(player.contract), band.min, band.max);
    return { player, floor: band.min };
  });

  let payroll = entries.reduce((sum, entry) => sum + entry.player.contract, 0);
  if (payroll <= cap) return;

  const floorTotal = entries.reduce((sum, entry) => sum + entry.floor, 0);
  if (floorTotal >= cap) {
    const ratio = cap / Math.max(1, floorTotal);
    entries.forEach((entry) => {
      entry.player.contract = Math.max(MIN_CONTRACT, roundContract(entry.floor * ratio));
    });
  } else {
    const variablePool = payroll - floorTotal;
    const targetVariable = Math.max(0, cap - floorTotal);
    const scale = variablePool > 0 ? targetVariable / variablePool : 0;
    entries.forEach((entry) => {
      const variable = Math.max(0, entry.player.contract - entry.floor);
      entry.player.contract = Math.max(entry.floor, roundContract(entry.floor + variable * scale));
    });
  }

  payroll = entries.reduce((sum, entry) => sum + entry.player.contract, 0);
  while (payroll > cap) {
    const candidate = entries
      .filter((entry) => entry.player.contract > entry.floor)
      .sort((a, b) => b.player.contract - a.player.contract)[0];
    if (!candidate) break;
    candidate.player.contract = Math.max(candidate.floor, candidate.player.contract - CONTRACT_ROUND);
    payroll -= CONTRACT_ROUND;
  }
}

function enforceLeagueSalaryCap(state) {
  fitRosterToSalaryCap(state.roster, state.team.salaryCap);
  state.aiTeams.forEach((team) => {
    fitRosterToSalaryCap(team.roster, team.salaryCap || state.team.salaryCap);
  });
}

function pick(arr) {
  return arr[randInt(0, arr.length - 1)];
}

function chooseWeighted(items, scoreFn) {
  if (!items.length) return null;
  const weights = items.map((item) => Math.max(1, scoreFn(item)));
  const total = weights.reduce((sum, w) => sum + w, 0);
  let draw = rand() * total;
  for (let i = 0; i < items.length; i += 1) {
    draw -= weights[i];
    if (draw <= 0) return items[i];
  }
  return items[items.length - 1];
}

function periodClock(secondsLeft) {
  const m = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const s = String(secondsLeft % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function rosterProfile(roster) {
  const skaters = roster.filter((p) => p.pos !== "G");
  const defenders = roster.filter((p) => p.pos === "D");
  const goalies = roster.filter((p) => p.pos === "G");

  const attack = weightedAverage(
    skaters.map((p) => p.attrs.shooting * 0.48 + p.attrs.passing * 0.32 + p.attrs.skating * 0.2)
  );
  const defense = weightedAverage(
    defenders.map((p) => p.attrs.defense * 0.56 + p.attrs.physical * 0.22 + p.attrs.skating * 0.22)
  );
  const goalie = weightedAverage(
    goalies.map((g) => g.attrs.reflexes * 0.38 + g.attrs.positioning * 0.32 + g.attrs.reboundControl * 0.2 + g.attrs.puckTracking * 0.1)
  );
  const morale = weightedAverage(roster.map((p) => p.morale));

  return {
    attack: attack || 70,
    defense: defense || 69,
    goalie: goalie || 69,
    morale: morale || 58,
    discipline: weightedAverage(roster.map((p) => p.attrs.discipline || 60)) || 60
  };
}

function sortByOvr(roster, pos) {
  return roster.filter((p) => p.pos === pos).sort((a, b) => b.ovr - a.ovr);
}

function buildTeamContext(roster, lineup = null, leadership = null) {
  const fallback = buildDefaultLineup(roster);
  const assigned = sanitizeLineup(roster, lineup || fallback);
  const idMap = byId(roster);

  const line1 = [idMap.get(assigned.line1C), idMap.get(assigned.line1LW), idMap.get(assigned.line1RW)].filter(Boolean);
  const line2 = [idMap.get(assigned.line2C), idMap.get(assigned.line2LW), idMap.get(assigned.line2RW)].filter(Boolean);
  const line3 = [idMap.get(assigned.line3C), idMap.get(assigned.line3LW), idMap.get(assigned.line3RW)].filter(Boolean);
  const line4 = [idMap.get(assigned.line4C), idMap.get(assigned.line4LW), idMap.get(assigned.line4RW)].filter(Boolean);
  const dPair1 = [idMap.get(assigned.pair1D1), idMap.get(assigned.pair1D2)].filter(Boolean);
  const dPair2 = [idMap.get(assigned.pair2D1), idMap.get(assigned.pair2D2)].filter(Boolean);
  const dPair3 = [idMap.get(assigned.pair3D1), idMap.get(assigned.pair3D2)].filter(Boolean);
  const starter = idMap.get(assigned.starterG);
  const backup = idMap.get(assigned.backupG);
  const goalies = sortByOvr(roster, "G");

  return {
    roster,
    lineup: assigned,
    leadership: normalizeTeamLeadership(leadership, roster),
    lines: [line1, line2, line3, line4].filter((line) => line.length >= 2),
    dPairs: [dPair1, dPair2, dPair3].filter((pair) => pair.length >= 1),
    goalies: starter
      ? [starter, ...(backup && backup.id !== starter.id ? [backup] : []), ...goalies.filter((g) => g.id !== starter.id && g.id !== backup?.id)]
      : goalies.length
        ? goalies
        : [roster[0]]
  };
}

function pickUnit(ctx, shiftIndex) {
  const line = ctx.lines[shiftIndex % ctx.lines.length] || ctx.lines[0] || [];
  const dPair = ctx.dPairs[Math.floor(shiftIndex / 2) % ctx.dPairs.length] || ctx.dPairs[0] || [];
  const usable = (p) => isPlayerAvailable(p) && !p?._outForGame;
  const goalie = ctx.goalies.find((g) => usable(g)) || ctx.goalies[0];
  const usedIds = new Set();

  const fallbackPos = (pos) =>
    (ctx.roster || [])
      .filter((p) => p.pos === pos && usable(p) && !usedIds.has(p.id))
      .sort((a, b) => b.ovr - a.ovr)[0] ||
    (ctx.roster || [])
      .filter((p) => p.pos === pos && !usedIds.has(p.id))
      .sort((a, b) => b.ovr - a.ovr)[0] ||
    goalie;

  const pickRole = (candidate, pos) => {
    const chosen = candidate && usable(candidate) && !usedIds.has(candidate.id) ? candidate : fallbackPos(pos);
    if (chosen?.id) usedIds.add(chosen.id);
    return chosen || goalie;
  };

  const c = pickRole(line[0] || null, "C");
  const lw = pickRole(line[1] || null, "LW");
  const rw = pickRole(line[2] || null, "RW");
  const d1 = pickRole(dPair[0] || null, "D");
  const d2 = pickRole(dPair[1] || null, "D");

  return [
    { role: "C", player: c },
    { role: "LW", player: lw },
    { role: "RW", player: rw },
    { role: "D1", player: d1 },
    { role: "D2", player: d2 },
    { role: "G", player: goalie }
  ];
}

function byRole(unit) {
  return Object.fromEntries(unit.map((p) => [p.role, p]));
}

function addPoint(player, key) {
  if (!player) return;
  player.stats[key] += 1;
  if (key === "g" || key === "a") player.stats.p += 1;
}

function addEvenStrengthPlusMinus(usUnit, oppUnit, scoringTeam) {
  const apply = (unit, delta) => {
    unit.forEach((entry) => {
      if (entry.role === "G") return;
      entry.player.stats.plusMinus += delta;
    });
  };

  if (scoringTeam === "us") {
    apply(usUnit, 1);
    apply(oppUnit, -1);
  } else {
    apply(usUnit, -1);
    apply(oppUnit, 1);
  }
}

function bumpGamesPlayed(roster) {
  roster.forEach((p) => {
    p.stats.gp += 1;
  });
}

function addShiftToi(unit, seconds) {
  const minutes = seconds / 60;
  unit.forEach((entry) => {
    entry.player.stats.toi += minutes;
  });
}

function goalieForTeam(unit) {
  return unit.find((entry) => entry.role === "G")?.player || unit[0]?.player;
}

const SEASON_START_MONTH = 9; // October
const SEASON_START_DAY = 1;
const BASE_SEASON_START_YEAR = new Date().getUTCFullYear();
const GAME_SPACING_PATTERN = [2, 2, 3];
const PLAYOFF_SERIES_WINS = 4;
const PLAYOFF_HOME_PATTERN = [true, true, false, false, true, false, true];
const PLAYOFF_GAME_SPACING_PATTERN = [2, 2, 3];

function isoDateUTC(d) {
  return d.toISOString().slice(0, 10);
}

function addDaysUTC(d, days) {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + days));
}

function parseIsoDateUTC(dateText) {
  if (typeof dateText !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateText)) return null;
  const [y, m, d] = dateText.split("-").map((n) => Number(n));
  if (!y || !m || !d) return null;
  return new Date(Date.UTC(y, m - 1, d));
}

function nextIsoDate(dateText, days = 1) {
  const parsed = parseIsoDateUTC(dateText);
  if (!parsed) return dateText;
  return isoDateUTC(addDaysUTC(parsed, days));
}

function compareIsoDate(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return 0;
  return a.localeCompare(b);
}

function pushDailyLog(state, date, type, text) {
  if (!state.dailyLog || !Array.isArray(state.dailyLog)) state.dailyLog = [];
  state.dailyLog.unshift({
    date: typeof date === "string" ? date : state.currentDate || null,
    type: String(type || "info"),
    text: String(text || "")
  });
  if (state.dailyLog.length > MAX_DAILY_LOG_ENTRIES) {
    state.dailyLog = state.dailyLog.slice(0, MAX_DAILY_LOG_ENTRIES);
  }
}

function firstSeasonDate(startYear) {
  let d = new Date(Date.UTC(startYear, SEASON_START_MONTH, SEASON_START_DAY));
  while (d.getUTCDay() !== 2) {
    d = addDaysUTC(d, 1);
  }
  return d;
}

function buildRoundRobinBase(teamIds) {
  const list = [...teamIds];
  if (list.length % 2 === 1) list.push(null);
  const n = list.length;
  const rounds = [];
  let rotation = [...list];

  for (let round = 0; round < n - 1; round += 1) {
    const games = [];
    for (let i = 0; i < n / 2; i += 1) {
      const a = rotation[i];
      const b = rotation[n - 1 - i];
      if (!a || !b) continue;
      const flip = (round + i) % 2 === 0;
      games.push(flip ? { homeId: a, awayId: b } : { homeId: b, awayId: a });
    }
    rounds.push(games);
    rotation = [rotation[0], rotation[n - 1], ...rotation.slice(1, n - 1)];
  }
  return rounds;
}

function normalizeConference(conference) {
  return conference === "Western" ? "Western" : "Eastern";
}

function normalizeDivision(division, conference = "Eastern") {
  const safe = String(division || "");
  if (NHL_DIVISION_ORDER.includes(safe)) return safe;
  return conference === "Western" ? "Central" : "Atlantic";
}

function buildFallbackSeasonCalendar(teamIds, seasonStartYear) {
  const baseRounds = buildRoundRobinBase(teamIds);
  const rounds = [];
  let cycle = 0;
  while (rounds.length < REGULAR_SEASON_GAMES) {
    for (let roundIndex = 0; roundIndex < baseRounds.length && rounds.length < REGULAR_SEASON_GAMES; roundIndex += 1) {
      const baseGames = baseRounds[roundIndex];
      const games = baseGames.map((g) => (cycle % 2 === 0 ? g : { homeId: g.awayId, awayId: g.homeId }));
      rounds.push({ games });
    }
    cycle += 1;
  }

  let date = firstSeasonDate(seasonStartYear);
  const midSeasonBreakAt = Math.round(rounds.length * 0.6);
  return rounds.map((round, idx) => {
    const scheduled = {
      slot: idx + 1,
      date: isoDateUTC(date),
      phase: "regular",
      games: round.games
    };
    let delta = GAME_SPACING_PATTERN[idx % GAME_SPACING_PATTERN.length];
    if (idx + 1 === midSeasonBreakAt) delta += 4;
    date = addDaysUTC(date, delta);
    return scheduled;
  });
}

function splitConferenceDivisions(leagueTeams) {
  const map = new Map();
  leagueTeams.forEach((team) => {
    const conference = normalizeConference(team.conference);
    const division = normalizeDivision(team.division, conference);
    if (!map.has(conference)) map.set(conference, new Map());
    const divs = map.get(conference);
    if (!divs.has(division)) divs.set(division, []);
    divs.get(division).push(team.id);
  });
  map.forEach((divMap) => {
    divMap.forEach((ids) => ids.sort());
  });
  return map;
}

function flipGame(game) {
  return { homeId: game.awayId, awayId: game.homeId };
}

function buildConferenceExtraRounds(conferenceTeamIds, divisionMap) {
  const divisions = [...divisionMap.keys()];
  if (conferenceTeamIds.length !== 16 || divisions.length !== 2) return null;
  const first = divisionMap.get(divisions[0]) || [];
  const second = divisionMap.get(divisions[1]) || [];
  if (first.length !== 8 || second.length !== 8) return null;

  const divARounds = buildRoundRobinBase(first);
  const divBRounds = buildRoundRobinBase(second);
  const extra = [];

  for (let cycle = 0; cycle < 2; cycle += 1) {
    for (let roundIdx = 0; roundIdx < divARounds.length; roundIdx += 1) {
      const aGames = divARounds[roundIdx].map((game) => (cycle % 2 === 0 ? game : flipGame(game)));
      const bGames = divBRounds[roundIdx].map((game) => (cycle % 2 === 0 ? game : flipGame(game)));
      extra.push([...aGames, ...bGames]);
    }
  }

  [2, 3, 4, 5, 6, 7].forEach((offset, offsetIdx) => {
    const crossGames = [];
    for (let i = 0; i < first.length; i += 1) {
      const homeFirst = (offset + i + offsetIdx) % 2 === 0;
      const a = first[i];
      const b = second[(i + offset) % second.length];
      crossGames.push(homeFirst ? { homeId: a, awayId: b } : { homeId: b, awayId: a });
    }
    extra.push(crossGames);
  });

  return extra.length === 20 ? extra : null;
}

function buildSeasonCalendar(leagueTeams, seasonStartYear) {
  const teams = Array.isArray(leagueTeams)
    ? leagueTeams.map((team) => (typeof team === "string" ? { id: team, conference: "Eastern", division: "Atlantic" } : team))
    : [];
  const teamIds = teams.map((team) => team.id);
  if (!teamIds.length) return [];

  const baseRounds = buildRoundRobinBase(teamIds);
  const regularRounds = [];
  for (let cycle = 0; cycle < 2; cycle += 1) {
    for (let roundIndex = 0; roundIndex < baseRounds.length; roundIndex += 1) {
      const games = baseRounds[roundIndex].map((g) => (cycle % 2 === 0 ? g : flipGame(g)));
      regularRounds.push(games);
    }
  }

  const conferenceMap = splitConferenceDivisions(teams);
  const eastDivs = conferenceMap.get("Eastern");
  const westDivs = conferenceMap.get("Western");
  const eastIds = teams.filter((team) => normalizeConference(team.conference) === "Eastern").map((team) => team.id);
  const westIds = teams.filter((team) => normalizeConference(team.conference) === "Western").map((team) => team.id);
  const eastExtra = eastDivs ? buildConferenceExtraRounds(eastIds, eastDivs) : null;
  const westExtra = westDivs ? buildConferenceExtraRounds(westIds, westDivs) : null;

  if (!eastExtra || !westExtra || regularRounds.length !== 62) {
    return buildFallbackSeasonCalendar(teamIds, seasonStartYear);
  }

  for (let i = 0; i < 20; i += 1) {
    regularRounds.push([...(eastExtra[i] || []), ...(westExtra[i] || [])]);
  }

  const rounds = regularRounds.slice(0, REGULAR_SEASON_GAMES);
  let date = firstSeasonDate(seasonStartYear);
  const midSeasonBreakAt = 52;
  return rounds.map((games, idx) => {
    const scheduled = {
      slot: idx + 1,
      date: isoDateUTC(date),
      phase: "regular",
      games
    };
    let delta = GAME_SPACING_PATTERN[idx % GAME_SPACING_PATTERN.length];
    if (idx + 1 === midSeasonBreakAt) delta += 4;
    date = addDaysUTC(date, delta);
    return scheduled;
  });
}

function buildUserSchedule(teamId, calendar) {
  return calendar.map((round, idx) => {
    const game = round.games.find((g) => g.homeId === teamId || g.awayId === teamId) || null;
    if (!game) {
      return {
        week: idx + 1,
        date: round.date,
        gameNo: idx + 1,
        roundSlot: round.slot,
        phase: round.phase,
        bye: true,
        played: false
      };
    }
    const home = game.homeId === teamId;
    return {
      week: idx + 1,
      date: round.date,
      gameNo: idx + 1,
      roundSlot: round.slot,
      phase: round.phase,
      opponentId: home ? game.awayId : game.homeId,
      home,
      bye: false,
      played: false,
      result: null,
      score: null
    };
  });
}

function standingsSorter(a, b) {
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

  return String(a.name || "").localeCompare(String(b.name || ""));
}

function sortedStandings(state) {
  return [state.team, ...state.aiTeams].slice().sort(standingsSorter);
}

function seasonEndDate(state) {
  const lastDate = state.schedule?.[state.schedule.length - 1]?.date;
  if (typeof lastDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(lastDate)) {
    const [y, m, d] = lastDate.split("-").map((n) => Number(n));
    return new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  }
  return addDaysUTC(firstSeasonDate(Number(state.seasonStartYear) || BASE_SEASON_START_YEAR), 190);
}

function playoffDateForDay(state, day) {
  const safeDay = Math.max(1, Number(day) || 1);
  let date = seasonEndDate(state);
  for (let i = 1; i <= safeDay; i += 1) {
    const delta = PLAYOFF_GAME_SPACING_PATTERN[(i - 1) % PLAYOFF_GAME_SPACING_PATTERN.length];
    date = addDaysUTC(date, delta);
  }
  return isoDateUTC(date);
}

function playoffRoundLabel(stage) {
  if (stage === "conference-first-round") return "Conference First Round";
  if (stage === "conference-semifinal") return "Conference Semifinals";
  if (stage === "conference-final") return "Conference Finals";
  if (stage === "championship-final") return "Championship Final";
  if (stage === "complete") return "Complete";
  return "Playoffs";
}

function findSeedByTeamId(seeds, teamId) {
  return seeds.find((s) => s.teamId === teamId) || null;
}

function uniqueConferences(state) {
  const seen = new Set([state.team, ...state.aiTeams].map((team) => normalizeConference(team.conference)));
  return [...seen].sort((a, b) => String(a).localeCompare(String(b)));
}

function conferenceStandings(state, conference) {
  return [state.team, ...state.aiTeams]
    .filter((team) => normalizeConference(team.conference) === conference)
    .slice()
    .sort(standingsSorter);
}

function makeSeries(highSeedEntry, lowSeedEntry, round, stage, conference, slot, extra = {}) {
  return {
    id: `R${round}${conference.slice(0, 1).toUpperCase()}S${slot}`,
    round,
    stage,
    conference,
    division: extra.division || null,
    bracket: extra.bracket || null,
    highSeed: Number(highSeedEntry.conferenceSeed) || Number(highSeedEntry.seed) || 1,
    lowSeed: Number(lowSeedEntry.conferenceSeed) || Number(lowSeedEntry.seed) || 8,
    highTeamId: highSeedEntry.teamId,
    lowTeamId: lowSeedEntry.teamId,
    winsHigh: 0,
    winsLow: 0,
    winnerId: null,
    games: []
  };
}

function playoffHomeTeam(series, gameNumber) {
  const idx = Math.max(0, Math.min(PLAYOFF_HOME_PATTERN.length - 1, gameNumber - 1));
  return PLAYOFF_HOME_PATTERN[idx] ? series.highTeamId : series.lowTeamId;
}

function makeSeedEntry(team, conference, division, conferenceSeed, seed, divisionSeed = null, wildcard = false) {
  return {
    seed,
    conference,
    division: division || "Division",
    divisionSeed,
    conferenceSeed,
    teamId: team.id,
    name: team.name,
    points: team.points || 0,
    row: team.row || 0,
    goalDiff: (team.goalsFor || 0) - (team.goalsAgainst || 0),
    divisionWinner: divisionSeed === 1,
    wildcard: Boolean(wildcard)
  };
}

function buildConferencePlayoffField(state, conference, seedStart = 1) {
  const ranked = conferenceStandings(state, conference);
  const divisionNames = [...new Set(ranked.map((team) => normalizeDivision(team.division, conference)))]
    .sort((a, b) => NHL_DIVISION_ORDER.indexOf(a) - NHL_DIVISION_ORDER.indexOf(b));
  if (divisionNames.length < 2) return null;

  const divisionRanks = new Map();
  divisionNames.forEach((division) => {
    divisionRanks.set(
      division,
      ranked.filter((team) => normalizeDivision(team.division, conference) === division).slice(0, 3)
    );
  });
  if ([...divisionRanks.values()].some((list) => list.length < 3)) return null;

  const divisionWinners = divisionNames
    .map((division) => divisionRanks.get(division)?.[0])
    .filter(Boolean)
    .sort(standingsSorter);
  if (divisionWinners.length < 2) return null;

  const topDivision = normalizeDivision(divisionWinners[0].division, conference);
  const secondDivision = normalizeDivision(divisionWinners[1].division, conference);
  const topRank = divisionRanks.get(topDivision) || [];
  const secondRank = divisionRanks.get(secondDivision) || [];

  const taken = new Set([...topRank, ...secondRank].map((team) => team.id));
  const wildcards = ranked.filter((team) => !taken.has(team.id)).slice(0, 2);
  if (wildcards.length < 2) return null;

  const entries = [
    makeSeedEntry(topRank[0], conference, topDivision, 1, seedStart + 0, 1, false),
    makeSeedEntry(secondRank[0], conference, secondDivision, 2, seedStart + 1, 1, false),
    makeSeedEntry(topRank[1], conference, topDivision, 3, seedStart + 2, 2, false),
    makeSeedEntry(topRank[2], conference, topDivision, 4, seedStart + 3, 3, false),
    makeSeedEntry(secondRank[1], conference, secondDivision, 5, seedStart + 4, 2, false),
    makeSeedEntry(secondRank[2], conference, secondDivision, 6, seedStart + 5, 3, false),
    makeSeedEntry(wildcards[0], conference, "Wildcard", 7, seedStart + 6, null, true),
    makeSeedEntry(wildcards[1], conference, "Wildcard", 8, seedStart + 7, null, true)
  ];
  const byId = new Map(entries.map((entry) => [entry.teamId, entry]));
  const byConfSeed = (seedNo) => entries.find((entry) => entry.conferenceSeed === seedNo);
  const pairSeries = (teamAId, teamBId, slot, division, bracket) => {
    const entryA = byId.get(teamAId);
    const entryB = byId.get(teamBId);
    if (!entryA || !entryB) return null;
    const [high, low] = [entryA, entryB].sort(playoffSeedHomeIceComparator);
    return makeSeries(high, low, 1, "conference-first-round", conference, slot, { division, bracket });
  };

  const series = [
    pairSeries(topRank[0].id, byConfSeed(8)?.teamId, 1, topDivision, "A"),
    pairSeries(topRank[1].id, topRank[2].id, 2, topDivision, "A"),
    pairSeries(secondRank[0].id, byConfSeed(7)?.teamId, 3, secondDivision, "B"),
    pairSeries(secondRank[1].id, secondRank[2].id, 4, secondDivision, "B")
  ].filter(Boolean);
  if (series.length < 4) return null;

  return {
    seeds: entries,
    series
  };
}

function initializePlayoffs(state) {
  const conferences = uniqueConferences(state);
  if (conferences.length < 2) {
    state.playoffs = null;
    state.phase = "Offseason";
    state.inbox.unshift("Season complete. Playoff format requires two conferences.");
    return false;
  }

  let seeds = [];
  let activeSeries = [];
  conferences.forEach((conference, idx) => {
    const field = buildConferencePlayoffField(state, conference, idx * 8 + 1);
    if (!field) return;
    seeds = [...seeds, ...field.seeds];
    activeSeries = [...activeSeries, ...field.series];
  });

  if (activeSeries.length < 8) {
    state.playoffs = null;
    state.phase = "Offseason";
    state.inbox.unshift("Season complete. Unable to form a full NHL-style playoff bracket.");
    return false;
  }

  const stage = "conference-first-round";
  const roundLabel = playoffRoundLabel(stage);
  const userSeed = findSeedByTeamId(seeds, state.team.id);
  state.playoffs = {
    day: 1,
    date: playoffDateForDay(state, 1),
    round: 1,
    stage,
    roundLabel,
    conferences,
    seeds,
    activeSeries,
    completedSeries: [],
    championId: null,
    runnerUpId: null,
    eliminatedTeams: [],
    userSeed: userSeed?.conferenceSeed || null,
    userConference: userSeed?.conference || null,
    userWildcard: Boolean(userSeed?.wildcard),
    userQualified: Boolean(userSeed),
    userEliminated: false,
    userFinalFinish: null
  };
  state.phase = "Playoffs";

  refreshBusinessGuidance(state);
  const userSeedValue = userSeed?.conferenceSeed || 9;
  const playoffShare = userSeed
    ? Math.round(900000 + (9 - userSeedValue) * 140000 + (state.business?.mediaBuzz || 45) * 6400)
    : Math.round(320000 + (state.business?.marketSize || 50) * 2400);
  state.team.money += playoffShare;
  if (state.business) {
    if (userSeed?.conferenceSeed && userSeed.conferenceSeed <= 2) {
      state.business.sponsorLevel = clamp((state.business.sponsorLevel || 2) + 1, 1, 4);
    } else if (!userSeed) {
      state.business.sponsorLevel = clamp((state.business.sponsorLevel || 2) - 1, 1, 4);
    }
    state.business.mediaBuzz = clamp(
      Math.round((state.business.mediaBuzz || 50) + (userSeed ? 6 : -2)),
      20,
      99
    );
  }

  const seedText = userSeed
    ? ` in as ${userSeed.conference} #${userSeed.conferenceSeed}${userSeed.wildcard ? " (WC)" : ""}`
    : " outside the playoff field";
  state.inbox.unshift(
    `Playoffs begin (${roundLabel}). ${state.team.name} enters${seedText}. League media share: $${formatMoney(playoffShare)}.`
  );
  return true;
}

const EDGE_MARGIN_X = 1.4;
const EDGE_MARGIN_Y = 1.6;
const MIN_X = EDGE_MARGIN_X;
const MAX_X = 100 - EDGE_MARGIN_X;
const MIN_Y = EDGE_MARGIN_Y;
const MAX_Y = 100 - EDGE_MARGIN_Y;

function verticalBoardLimits(x, marginY = EDGE_MARGIN_Y) {
  const xClamped = clamp(x, MIN_X, MAX_X);
  const rx = Math.max(0.1, RINK_MODEL.cornerRadiusX - EDGE_MARGIN_X);
  const ry = Math.max(0.1, RINK_MODEL.cornerRadiusY - marginY);
  const leftCx = RINK_MODEL.cornerRadiusX;
  const rightCx = 100 - RINK_MODEL.cornerRadiusX;

  let yInset = 0;
  if (xClamped < leftCx) {
    const dx = (xClamped - leftCx) / rx;
    yInset = ry - Math.sqrt(Math.max(0, 1 - dx * dx)) * ry;
  } else if (xClamped > rightCx) {
    const dx = (xClamped - rightCx) / rx;
    yInset = ry - Math.sqrt(Math.max(0, 1 - dx * dx)) * ry;
  }

  const yMin = clamp(yInset + marginY, MIN_Y, 50);
  const yMax = clamp(100 - yInset - marginY, 50, MAX_Y);
  return { yMin, yMax };
}

function clampToRink(x, y, marginY = EDGE_MARGIN_Y) {
  const px = clamp(Number(x) || 50, MIN_X, MAX_X);
  const { yMin, yMax } = verticalBoardLimits(px, marginY);
  const py = clamp(Number(y) || 50, yMin, yMax);
  return { x: px, y: py };
}

function sanitizeCoord(v, min, max, fallback) {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return clamp(n, min, max);
}

function sanitizeFrame(frame) {
  if (!frame || typeof frame !== "object") return null;

  const markers = Array.isArray(frame.markers)
    ? frame.markers.map((m) => ({
        ...clampToRink(
          sanitizeCoord(m.x, 0, 100, 50),
          sanitizeCoord(m.y, 0, 100, 50)
        ),
        id: Number(m.id) || 0,
        name: String(m.name || "Player"),
        team: m.team === "opp" ? "opp" : "us",
        role: String(m.role || "C"),
        number: Number.isFinite(Number(m.number)) ? clamp(Math.round(Number(m.number)), 1, 98) : 0,
        highlight: Boolean(m.highlight)
      }))
    : [];

  const puck = clampToRink(
    sanitizeCoord(frame.puck?.x, 0, 100, 50),
    sanitizeCoord(frame.puck?.y, 0, 100, 50),
    EDGE_MARGIN_Y + 0.8
  );

  const shotPath = frame.shotPath && typeof frame.shotPath === "object"
    ? {
        from: clampToRink(
          sanitizeCoord(frame.shotPath.from?.x, 0, 100, 50),
          sanitizeCoord(frame.shotPath.from?.y, 0, 100, 50)
        ),
        to: clampToRink(
          sanitizeCoord(frame.shotPath.to?.x, 0, 100, 50),
          sanitizeCoord(frame.shotPath.to?.y, 0, 100, 50)
        ),
        team: frame.shotPath.team === "opp" ? "opp" : "us"
      }
    : null;

  return {
    markers,
    puck,
    shotPath,
    zone: ["offensive", "neutral", "defensive"].includes(frame.zone) ? frame.zone : "neutral"
  };
}

function sanitizeLastGame(lastGame) {
  if (!lastGame || typeof lastGame !== "object") return null;

  const blankGameStats = () => ({
    shotsFor: 0,
    shotsAgainst: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    hitsFor: 0,
    hitsAgainst: 0,
    penaltiesFor: 0,
    penaltiesAgainst: 0,
    ppGoalsFor: 0,
    ppGoalsAgainst: 0,
    faceoffsFor: 0,
    faceoffsAgainst: 0,
    takeawaysFor: 0,
    takeawaysAgainst: 0,
    giveawaysFor: 0,
    giveawaysAgainst: 0,
    passesFor: 0,
    passesAgainst: 0,
    passAttemptsFor: 0,
    passAttemptsAgainst: 0
  });

  const applyEvent = (evt, s) => {
    const us = evt.team === "us";
    if (evt.type === "shot") {
      if (us) s.shotsFor += 1;
      else s.shotsAgainst += 1;
    }
    if (evt.type === "goal") {
      if (us) {
        s.goalsFor += 1;
        s.shotsFor += 1;
        if ((evt.text || "").toLowerCase().includes("power play")) s.ppGoalsFor += 1;
      } else {
        s.goalsAgainst += 1;
        s.shotsAgainst += 1;
        if ((evt.text || "").toLowerCase().includes("power play")) s.ppGoalsAgainst += 1;
      }
    }
    if (evt.type === "hit") {
      if (us) s.hitsFor += 1;
      else s.hitsAgainst += 1;
    }
    if (evt.type === "takeaway") {
      if (us) {
        s.takeawaysFor += 1;
        s.giveawaysAgainst += 1;
      } else {
        s.takeawaysAgainst += 1;
        s.giveawaysFor += 1;
      }
    }
    if (evt.type === "faceoff") {
      if (us) s.faceoffsFor += 1;
      else s.faceoffsAgainst += 1;
    }
    if (evt.type === "penalty") {
      if (us) s.penaltiesFor += 1;
      else s.penaltiesAgainst += 1;
    }
    if (evt.type === "pass") {
      if (us) s.passAttemptsFor += 1;
      else s.passAttemptsAgainst += 1;
      if ((evt.text || "").toLowerCase().includes("intercepted")) {
        if (us) s.giveawaysFor += 1;
        else s.giveawaysAgainst += 1;
      } else if (us) s.passesFor += 1;
      else s.passesAgainst += 1;
    }
  };

  const baseStats = blankGameStats();
  const events = Array.isArray(lastGame.events)
    ? lastGame.events.map((evt) => {
        const sanitized = {
          ...evt,
          frame: sanitizeFrame(evt.frame)
        };
        applyEvent(sanitized, baseStats);
        if (!sanitized.snapshot) {
          sanitized.snapshot = {
            scoreFor: baseStats.goalsFor,
            scoreAgainst: baseStats.goalsAgainst,
            stats: { ...baseStats },
            manpower: { us: 5, opp: 5 }
          };
        }
        return sanitized;
      })
    : [];
  const storyCards = Array.isArray(lastGame.storyCards)
    ? lastGame.storyCards.map((card) => normalizeStoryCard(card)).filter(Boolean).slice(0, MAX_STORY_CARDS)
    : [];

  return {
    ...lastGame,
    events,
    storyCards
  };
}

const MIN_GAME_ROSTER = PRO_ROSTER_MIN;

function isPlayerAvailable(player) {
  return !player?.injury || (Number(player.injury.daysRemaining) || 0) <= 0;
}

function rosterCounts(roster) {
  const counts = { C: 0, LW: 0, RW: 0, D: 0, G: 0 };
  roster.forEach((p) => {
    if (counts[p.pos] !== undefined && isPlayerAvailable(p)) counts[p.pos] += 1;
  });
  return counts;
}

function missingPositionText(counts) {
  return Object.entries(MIN_GAME_ROSTER)
    .filter(([pos, min]) => (counts[pos] || 0) < min)
    .map(([pos, min]) => `${pos} ${counts[pos] || 0}/${min}`)
    .join(", ");
}

export function validateRosterPlayable(roster) {
  const counts = rosterCounts(roster);
  const missing = missingPositionText(counts);
  return {
    ok: missing.length === 0,
    missing,
    counts
  };
}

function nextDepthName(seed) {
  const first = FIRST_NAMES[(seed * 5 + 9) % FIRST_NAMES.length];
  const last = LAST_NAMES[(seed * 7 + 4) % LAST_NAMES.length];
  return `${first} ${last}`;
}

function createDepthPlayer(teamId, pos, seed, teamLabel = "club") {
  const baseOvr = pos === "G" ? 62 : pos === "D" ? 63 : 64;
  const swing = (seed * 3 + pos.charCodeAt(0)) % 10;
  const ovr = clamp(baseOvr + swing, 56, 76);
  const age = clamp(20 + ((seed * 2 + ovr) % 11), 19, 34);
  const handedness = pos === "G" ? (seed % 4 === 0 ? "R" : "L") : seed % 3 === 0 ? "R" : "L";
  const contract = Math.round((700000 + ovr * 15000 + Math.max(0, age - 22) * 12000) / 50000) * 50000;
  const name = nextDepthName(seed + 1700);
  return ensurePlayer(
    {
      name,
      pos,
      ovr,
      contract,
      contractYears: age <= 23 ? 2 : 1,
      morale: clamp(50 + (seed % 20), 42, 76),
      age,
      handedness,
      potential: clamp(ovr + randInt(2, 9), 58, 90),
      bio: `${name} is depth for ${teamLabel}, providing lineup cover across the long season.`
    },
    teamId
  );
}

function ensureRosterDepth(rawRoster, teamId, teamLabel = "club") {
  const roster = normalizeRoster(rawRoster || [], teamId);
  const counts = rosterCounts(roster);
  let seed = roster.length * 11 + teamId.length * 17;

  const addPlayer = (pos) => {
    const player = createDepthPlayer(teamId, pos, seed, teamLabel);
    seed += 1;
    roster.push(player);
    counts[pos] = (counts[pos] || 0) + 1;
  };

  Object.entries(MIN_GAME_ROSTER).forEach(([pos, min]) => {
    while ((counts[pos] || 0) < min) addPlayer(pos);
  });

  Object.entries(TARGET_ROSTER_BY_POS).forEach(([pos, target]) => {
    while ((counts[pos] || 0) < target && roster.length < TARGET_ACTIVE_ROSTER_SIZE) addPlayer(pos);
  });

  const flexOrder = ["C", "LW", "RW", "D"];
  let flexIndex = 0;
  while (roster.length < TARGET_ACTIVE_ROSTER_SIZE) {
    addPlayer(flexOrder[flexIndex % flexOrder.length]);
    flexIndex += 1;
  }

  assignJerseyNumbers(roster, seed + roster.length * 3);
  return roster;
}

function ensureTeamPlayableViaCallups(state, team, roster, dateLabel = null, isUserTeam = false) {
  if (!team || !Array.isArray(roster)) return [];
  const additions = [];
  const counts = rosterCounts(roster);
  let seed = (Number(state.week) || 1) * 37 + roster.length * 13 + String(team.id || "team").length * 29;

  Object.entries(MIN_GAME_ROSTER).forEach(([pos, min]) => {
    let safety = 0;
    while ((counts[pos] || 0) < min && safety < 6) {
      safety += 1;
      let add = null;
      const faIdx = state.freeAgents.findIndex((p) => p.pos === pos && isPlayerAvailable(p));
      if (faIdx >= 0) {
        const claimant = state.freeAgents.splice(faIdx, 1)[0];
        add = ensurePlayer(
          {
            ...claimant,
            teamId: team.id,
            contract: Math.min(Number(claimant.contract) || MIN_CONTRACT, 1250000),
            contractYears: 1,
            injury: null,
            fitness: clamp(Number(claimant.fitness) || 78, 68, 98)
          },
          team.id
        );
      } else {
        add = createDepthPlayer(team.id, pos, seed, team.name || "club");
        add.contract = MIN_CONTRACT;
        add.contractYears = 1;
        add.injury = null;
        add.fitness = clamp(Number(add.fitness) || 78, 68, 98);
      }
      seed += 1;
      roster.push(add);
      counts[pos] = (counts[pos] || 0) + 1;
      additions.push(add);
    }
  });

  if (additions.length) {
    ensureIncomingJerseyNumbers(
      roster,
      additions.map((player) => player.id),
      seed + roster.length * 5
    );
    assignJerseyNumbers(roster, seed + roster.length * 5);
    if (isUserTeam) {
      const grouped = additions.reduce((acc, player) => {
        acc[player.pos] = (acc[player.pos] || 0) + 1;
        return acc;
      }, {});
      const text = Object.entries(grouped)
        .map(([pos, count]) => `${count} ${pos}`)
        .join(", ");
      const msg = `Emergency call-ups added for lineup coverage: ${text}.`;
      pushDailyLog(state, dateLabel, "roster", msg);
      state.inbox.unshift(`${dateLabel || state.currentDate || "Today"}: ${msg}`);
    }
  }

  return additions;
}

function assignExpansionDivision(team, existingTeams) {
  const allDivisions = [...new Set(existingTeams.map((t) => `${t.conference}::${t.division}`))];
  if (!allDivisions.length) {
    return { ...team, conference: "Eastern", division: "Metropolitan" };
  }
  let best = allDivisions[0];
  let bestCount = Number.POSITIVE_INFINITY;
  allDivisions.forEach((entry) => {
    const [conference, division] = entry.split("::");
    const count = existingTeams.filter((t) => t.conference === conference && t.division === division).length;
    if (count < bestCount) {
      bestCount = count;
      best = entry;
    }
  });
  const [conference, division] = best.split("::");
  return { ...team, conference, division };
}

function rosterForEveryTeam(state) {
  return [state.roster, ...state.aiTeams.map((t) => t.roster), state.freeAgents].flat();
}

function defaultStaff() {
  return STAFF_ROLES.reduce((acc, role) => {
    acc[role.key] = {
      level: 2,
      salary: role.baseSalary * 2
    };
    return acc;
  }, {});
}

function defaultTrainingPlan() {
  return {
    focus: "balanced",
    intensity: 2,
    target: "all",
    customPlayerIds: [],
    progress: {},
    recent: [],
    lastAppliedDate: null
  };
}

function defaultBusiness(team) {
  const marketSize = clamp(Math.round((Number(team.fanSupport) || 55) * 0.72 + 22), 38, 94);
  const fairTicketPrice = clamp(Math.round(23 + marketSize * 0.42), 20, 92);
  const fairMerchPrice = clamp(Math.round(14 + marketSize * 0.26), 12, 58);
  const fairConcessionPrice = clamp(Math.round(6 + marketSize * 0.11), 5, 24);
  const ticketBand = {
    min: clamp(Math.round(fairTicketPrice * 0.78), 15, 145),
    max: clamp(Math.round(fairTicketPrice * 1.22), 15, 145)
  };
  const merchBand = {
    min: clamp(Math.round(fairMerchPrice * 0.78), 8, 110),
    max: clamp(Math.round(fairMerchPrice * 1.22), 8, 110)
  };
  const concessionBand = {
    min: clamp(Math.round(fairConcessionPrice * 0.75), 4, 45),
    max: clamp(Math.round(fairConcessionPrice * 1.24), 4, 45)
  };

  return {
    arenaCapacity: team.id === "northport" ? 17450 : 16800,
    ticketPrice: fairTicketPrice,
    merchPrice: fairMerchPrice,
    concessionPrice: fairConcessionPrice,
    sponsorLevel: 2,
    mediaBuzz: clamp(Math.round((Number(team.fanSupport) || 55) * 0.9), 25, 95),
    marketSize,
    fanLoyalty: clamp(Number(team.fanSupport) || 55, 35, 90),
    seasonTicketBase: 6200,
    priceLocks: {
      ticketUntil: 1,
      merchUntil: 1,
      concessionUntil: 1,
      capacityUntil: 1
    },
    pricingGuide: {
      fairTicketPrice,
      fairMerchPrice,
      fairConcessionPrice,
      ticketBand,
      merchBand,
      concessionBand,
      publicityIndex: clamp(Math.round((Number(team.fanSupport) || 55) * 0.92), 25, 96)
    },
    seasonLedger: {
      revenue: 0,
      expenses: 0,
      net: 0
    },
    lastWeek: {
      attendance: 0,
      revenue: 0,
      expenses: 0,
      net: 0,
      gateRevenue: 0,
      merchRevenue: 0,
      concessionRevenue: 0,
      sponsorRevenue: 0,
      merchCogs: 0,
      concessionCogs: 0,
      playoffBonus: 0,
      payrollExpense: 0,
      staffExpense: 0,
      travelExpense: 0
    }
  };
}

function normalizeStaff(raw) {
  const base = defaultStaff();
  if (!raw || typeof raw !== "object") return base;
  STAFF_ROLES.forEach((role) => {
    const source = raw[role.key] || {};
    const level = clamp(Number(source.level) || 2, 1, 4);
    base[role.key] = {
      level,
      salary: Math.round((Number(source.salary) || role.baseSalary * level) / 1000) * 1000
    };
  });
  return base;
}

function normalizeTraining(raw) {
  const base = defaultTrainingPlan();
  if (!raw || typeof raw !== "object") return base;
  const focus = TRAINING_FOCUS_OPTIONS.includes(raw.focus) ? raw.focus : base.focus;
  const intensity = clamp(Number(raw.intensity) || base.intensity, 1, 4);
  const target = TRAINING_TARGET_OPTIONS.includes(raw.target) ? raw.target : base.target;
  const customPlayerIds = Array.isArray(raw.customPlayerIds)
    ? raw.customPlayerIds.map((id) => Number(id)).filter((id) => Number.isFinite(id))
    : [];
  const progress = raw.progress && typeof raw.progress === "object" ? raw.progress : {};
  const recent = Array.isArray(raw.recent) ? raw.recent.slice(0, 200) : [];
  const lastAppliedDate = typeof raw.lastAppliedDate === "string" ? raw.lastAppliedDate : null;
  return { focus, intensity, target, customPlayerIds, progress, recent, lastAppliedDate };
}

function defaultRivalryState() {
  return {
    user: {
      active: [],
      pending: null,
      promptCooldown: {}
    },
    ai: {},
    headToHead: {}
  };
}

function rivalryPairKey(teamAId, teamBId) {
  const a = String(teamAId || "");
  const b = String(teamBId || "");
  if (!a || !b) return "";
  return [a, b].sort().join("::");
}

function normalizeRivalryEntry(entry, knownTeamIds = null) {
  if (!entry || typeof entry !== "object") return null;
  const teamId = String(entry.teamId || "");
  if (!teamId) return null;
  if (knownTeamIds && !knownTeamIds.has(teamId)) return null;
  return {
    teamId,
    reason: String(entry.reason || "Competitive tension"),
    source: String(entry.source || "manual"),
    intensity: clamp(Number(entry.intensity) || 55, 20, 100),
    startedTick: Math.max(1, Number(entry.startedTick) || 1),
    startedDate: typeof entry.startedDate === "string" ? entry.startedDate : null,
    meetings: Math.max(0, Number(entry.meetings) || 0),
    wins: Math.max(0, Number(entry.wins) || 0),
    losses: Math.max(0, Number(entry.losses) || 0),
    drought: Math.max(0, Number(entry.drought) || 0),
    lastMetDate: typeof entry.lastMetDate === "string" ? entry.lastMetDate : null,
    lastResult: entry.lastResult === "W" || entry.lastResult === "L" ? entry.lastResult : null
  };
}

function normalizeRivalry(raw, state) {
  const base = defaultRivalryState();
  const knownTeamIds = new Set([state.team.id, ...state.aiTeams.map((team) => team.id)]);
  if (!raw || typeof raw !== "object") return base;

  const userActive = Array.isArray(raw.user?.active)
    ? raw.user.active
        .map((entry) => normalizeRivalryEntry(entry, knownTeamIds))
        .filter(Boolean)
        .filter((entry, idx, arr) => arr.findIndex((probe) => probe.teamId === entry.teamId) === idx)
        .slice(0, MAX_ACTIVE_RIVALS)
    : [];
  const pendingRaw = raw.user?.pending;
  const pending =
    pendingRaw && typeof pendingRaw === "object" && knownTeamIds.has(String(pendingRaw.teamId || "")) && !userActive.some((entry) => entry.teamId === String(pendingRaw.teamId || ""))
      ? {
          teamId: String(pendingRaw.teamId),
          source: String(pendingRaw.source || "manual"),
          reason: String(pendingRaw.reason || "Rivalry spark"),
          message: String(pendingRaw.message || ""),
          createdTick: Math.max(1, Number(pendingRaw.createdTick) || 1),
          createdDate: typeof pendingRaw.createdDate === "string" ? pendingRaw.createdDate : null
        }
      : null;
  const promptCooldownRaw = raw.user?.promptCooldown && typeof raw.user.promptCooldown === "object" ? raw.user.promptCooldown : {};
  const promptCooldown = {};
  Object.entries(promptCooldownRaw).forEach(([teamId, tick]) => {
    if (!knownTeamIds.has(String(teamId))) return;
    promptCooldown[String(teamId)] = Math.max(0, Number(tick) || 0);
  });

  base.user = {
    active: userActive,
    pending,
    promptCooldown
  };

  const aiRaw = raw.ai && typeof raw.ai === "object" ? raw.ai : {};
  Object.entries(aiRaw).forEach(([teamId, entries]) => {
    const ownerId = String(teamId);
    if (!knownTeamIds.has(ownerId) || ownerId === state.team.id) return;
    if (!Array.isArray(entries)) return;
    const normalized = entries
      .map((entry) => normalizeRivalryEntry(entry, knownTeamIds))
      .filter(Boolean)
      .filter((entry) => entry.teamId !== ownerId)
      .filter((entry, idx, arr) => arr.findIndex((probe) => probe.teamId === entry.teamId) === idx)
      .slice(0, MAX_ACTIVE_RIVALS);
    if (normalized.length) base.ai[ownerId] = normalized;
  });

  const headToHeadRaw = raw.headToHead && typeof raw.headToHead === "object" ? raw.headToHead : {};
  Object.entries(headToHeadRaw).forEach(([key, record]) => {
    if (!record || typeof record !== "object") return;
    const teamAId = String(record.teamAId || "");
    const teamBId = String(record.teamBId || "");
    if (!teamAId || !teamBId || teamAId === teamBId) return;
    if (!knownTeamIds.has(teamAId) || !knownTeamIds.has(teamBId)) return;
    const cleanKey = rivalryPairKey(teamAId, teamBId);
    if (!cleanKey || key !== cleanKey) return;
    base.headToHead[cleanKey] = {
      teamAId: teamAId < teamBId ? teamAId : teamBId,
      teamBId: teamAId < teamBId ? teamBId : teamAId,
      winsA: Math.max(0, Number(record.winsA) || 0),
      winsB: Math.max(0, Number(record.winsB) || 0),
      meetings: Math.max(0, Number(record.meetings) || 0),
      streakTeamId: record.streakTeamId && knownTeamIds.has(String(record.streakTeamId)) ? String(record.streakTeamId) : null,
      streakCount: Math.max(0, Number(record.streakCount) || 0),
      lastWinnerId: record.lastWinnerId && knownTeamIds.has(String(record.lastWinnerId)) ? String(record.lastWinnerId) : null,
      lastDate: typeof record.lastDate === "string" ? record.lastDate : null,
      lastPhase: String(record.lastPhase || "regular")
    };
  });

  return base;
}

function normalizeBusiness(raw, team) {
  const base = defaultBusiness(team);
  if (!raw || typeof raw !== "object") return base;
  const ticketBand = raw.pricingGuide?.ticketBand || base.pricingGuide.ticketBand;
  const merchBand = raw.pricingGuide?.merchBand || base.pricingGuide.merchBand;
  const concessionBand = raw.pricingGuide?.concessionBand || base.pricingGuide.concessionBand;
  return {
    arenaCapacity: clamp(Number(raw.arenaCapacity) || base.arenaCapacity, 8500, 25500),
    ticketPrice: clamp(Number(raw.ticketPrice) || base.ticketPrice, 15, 145),
    merchPrice: clamp(Number(raw.merchPrice) || base.merchPrice, 8, 110),
    concessionPrice: clamp(Number(raw.concessionPrice) || base.concessionPrice, 4, 45),
    sponsorLevel: clamp(Number(raw.sponsorLevel) || base.sponsorLevel, 1, 4),
    mediaBuzz: clamp(Number(raw.mediaBuzz) || base.mediaBuzz, 20, 99),
    marketSize: clamp(Number(raw.marketSize) || base.marketSize, 30, 99),
    fanLoyalty: clamp(Number(raw.fanLoyalty) || base.fanLoyalty, 20, 98),
    seasonTicketBase: clamp(Number(raw.seasonTicketBase) || base.seasonTicketBase, 1200, 18000),
    priceLocks: {
      ticketUntil: Math.max(1, Number(raw.priceLocks?.ticketUntil) || 1),
      merchUntil: Math.max(1, Number(raw.priceLocks?.merchUntil) || 1),
      concessionUntil: Math.max(1, Number(raw.priceLocks?.concessionUntil) || 1),
      capacityUntil: Math.max(1, Number(raw.priceLocks?.capacityUntil) || 1)
    },
    pricingGuide: {
      fairTicketPrice: clamp(Number(raw.pricingGuide?.fairTicketPrice) || base.pricingGuide.fairTicketPrice, 15, 145),
      fairMerchPrice: clamp(Number(raw.pricingGuide?.fairMerchPrice) || base.pricingGuide.fairMerchPrice, 8, 110),
      fairConcessionPrice: clamp(Number(raw.pricingGuide?.fairConcessionPrice) || base.pricingGuide.fairConcessionPrice, 4, 45),
      ticketBand: {
        min: clamp(Number(ticketBand?.min) || base.pricingGuide.ticketBand.min, 15, 145),
        max: clamp(Number(ticketBand?.max) || base.pricingGuide.ticketBand.max, 15, 145)
      },
      merchBand: {
        min: clamp(Number(merchBand?.min) || base.pricingGuide.merchBand.min, 8, 110),
        max: clamp(Number(merchBand?.max) || base.pricingGuide.merchBand.max, 8, 110)
      },
      concessionBand: {
        min: clamp(Number(concessionBand?.min) || base.pricingGuide.concessionBand.min, 4, 45),
        max: clamp(Number(concessionBand?.max) || base.pricingGuide.concessionBand.max, 4, 45)
      },
      publicityIndex: clamp(Number(raw.pricingGuide?.publicityIndex) || base.pricingGuide.publicityIndex, 20, 99)
    },
    seasonLedger: {
      revenue: Number(raw.seasonLedger?.revenue) || 0,
      expenses: Number(raw.seasonLedger?.expenses) || 0,
      net: Number(raw.seasonLedger?.net) || 0
    },
    lastWeek: { ...base.lastWeek, ...(raw.lastWeek || {}) }
  };
}

function staffSkill(state, key) {
  return clamp(Number(state.staff?.[key]?.level) || 2, 1, 4);
}

function currentSeasonPointsPct(team) {
  const gp = Math.max(0, Number(team.gamesPlayed) || 0);
  if (!gp) return 0.5;
  return clamp((Number(team.points) || 0) / (gp * 2), 0, 1);
}

function gameDayTick(state) {
  if (state.phase === "Playoffs") {
    return (state.schedule?.length || 0) + (Number(state.playoffs?.day) || 1);
  }
  return Number(state.week) || 1;
}

function buildPricingGuide(state, business) {
  const pointsPct = currentSeasonPointsPct(state.team);
  const gp = Math.max(1, Number(state.team.gamesPlayed) || 1);
  const goalDiffPerGame = ((Number(state.team.goalsFor) || 0) - (Number(state.team.goalsAgainst) || 0)) / gp;
  const marketing = staffSkill(state, "marketingDirector");
  const brandStrength = clamp(
    business.fanLoyalty * 0.5 + (Number(state.team.fanSupport) || business.fanLoyalty) * 0.35 + business.marketSize * 0.15,
    20,
    98
  );
  const publicityIndex = clamp(
    brandStrength + pointsPct * 22 + goalDiffPerGame * 5 + marketing * 1.8 + (state.phase === "Playoffs" ? 7 : 0),
    20,
    99
  );
  const fairTicketPrice = clamp(
    Math.round(18 + business.marketSize * 0.21 + publicityIndex * 0.28 + marketing * 0.85),
    18,
    135
  );
  const fairMerchPrice = clamp(
    Math.round(11 + business.marketSize * 0.12 + publicityIndex * 0.18 + marketing * 0.55),
    10,
    90
  );
  const fairConcessionPrice = clamp(
    Math.round(5 + business.marketSize * 0.05 + publicityIndex * 0.08 + marketing * 0.18),
    5,
    38
  );
  const spread = clamp(0.2 + (state.phase === "Playoffs" ? 0.02 : 0) - pointsPct * 0.04, 0.16, 0.26);
  return {
    fairTicketPrice,
    fairMerchPrice,
    fairConcessionPrice,
    ticketBand: {
      min: clamp(Math.round(fairTicketPrice * (1 - spread)), 15, 145),
      max: clamp(Math.round(fairTicketPrice * (1 + spread)), 15, 145)
    },
    merchBand: {
      min: clamp(Math.round(fairMerchPrice * (1 - spread - 0.02)), 8, 110),
      max: clamp(Math.round(fairMerchPrice * (1 + spread + 0.01)), 8, 110)
    },
    concessionBand: {
      min: clamp(Math.round(fairConcessionPrice * (1 - spread - 0.03)), 4, 45),
      max: clamp(Math.round(fairConcessionPrice * (1 + spread + 0.01)), 4, 45)
    },
    brandStrength,
    publicityIndex
  };
}

function refreshBusinessGuidance(state) {
  state.business = normalizeBusiness(state.business, state.team);
  const guide = buildPricingGuide(state, state.business);
  state.business.pricingGuide = guide;
  state.business.mediaBuzz = clamp(
    Math.round((Number(state.business.mediaBuzz) || guide.publicityIndex) * 0.55 + guide.publicityIndex * 0.45),
    20,
    99
  );
}

function staffPayrollWeekly(state) {
  return STAFF_ROLES.reduce((sum, role) => {
    const salary = Number(state.staff?.[role.key]?.salary) || role.baseSalary * staffSkill(state, role.key);
    return sum + Math.round(salary / 52);
  }, 0);
}

function trainingAttributesForFocus(focus, isGoalie = false) {
  if (isGoalie) {
    if (focus === "goaltending") return ["reflexes", "positioning", "reboundControl", "puckTracking"];
    if (focus === "conditioning") return ["endurance", "discipline"];
    return ["positioning", "reboundControl"];
  }
  if (focus === "shooting") return ["shooting"];
  if (focus === "passing") return ["passing"];
  if (focus === "skating") return ["skating", "endurance"];
  if (focus === "defense") return ["defense", "physical"];
  if (focus === "conditioning") return ["endurance", "discipline"];
  return ["shooting", "passing", "skating", "defense"];
}

function drillForPlayer(player, globalFocus = "balanced") {
  const raw = TRAINING_DRILL_OPTIONS.includes(player?.trainingDrill) ? player.trainingDrill : null;
  if (!raw) return globalFocus === "balanced" ? (player.pos === "G" ? "goalie-tech" : "team-systems") : `skill-${globalFocus}`;
  return raw;
}

function drillAttrs(drill, player) {
  const isGoalie = player.pos === "G";
  if (isGoalie) {
    if (drill === "goalie-tech") return ["positioning", "reboundControl"];
    if (drill === "goalie-athletic") return ["reflexes", "puckTracking", "endurance"];
    if (drill === "conditioning" || drill === "recovery") return ["endurance", "discipline"];
    return trainingAttributesForFocus("goaltending", true);
  }
  if (drill === "skill-shooting") return ["shooting"];
  if (drill === "skill-passing") return ["passing", "faceoff"];
  if (drill === "skill-skating") return ["skating", "endurance"];
  if (drill === "skill-defense") return ["defense", "physical"];
  if (drill === "strength-contact") return ["physical", "defense"];
  if (drill === "conditioning") return ["endurance", "discipline"];
  if (drill === "recovery") return ["endurance"];
  return trainingAttributesForFocus("balanced", false);
}

function drillRiskModifier(drill) {
  if (drill === "strength-contact") return 0.065;
  if (drill === "conditioning") return 0.02;
  if (drill === "goalie-athletic") return 0.03;
  if (drill === "recovery") return -0.05;
  return 0;
}

const SKATER_DEVELOPMENT_CAP_BONUS = {
  C: { shooting: 3, passing: 5, skating: 4, defense: 3, physical: 2, faceoff: 6, discipline: 3, endurance: 4 },
  LW: { shooting: 6, passing: 3, skating: 5, defense: 2, physical: 3, faceoff: 0, discipline: 2, endurance: 4 },
  RW: { shooting: 6, passing: 3, skating: 5, defense: 2, physical: 3, faceoff: 0, discipline: 2, endurance: 4 },
  D: { shooting: 2, passing: 4, skating: 4, defense: 7, physical: 6, faceoff: -3, discipline: 3, endurance: 4 }
};

const GOALIE_DEVELOPMENT_CAP_BONUS = {
  reflexes: 7,
  positioning: 6,
  reboundControl: 6,
  puckTracking: 5,
  discipline: 3,
  endurance: 4
};

function playerDevelopmentCeiling(player) {
  const potential = clamp(Number(player?.potential) || Number(player?.ovr) || 65, 45, 99);
  const age = clamp(Number(player?.age) || 25, 18, 46);
  const agePenalty = age <= 23 ? 0 : age <= 27 ? 1 : age <= 30 ? 2 : age <= 33 ? 4 : age <= 36 ? 6 : 8;
  return clamp(potential - agePenalty, 42, 99);
}

function playerAttributeCeiling(player, attrKey, overallCeiling = null) {
  const ovrCap = overallCeiling == null ? playerDevelopmentCeiling(player) : overallCeiling;
  const age = clamp(Number(player?.age) || 25, 18, 46);
  const agePenalty = age >= 34 ? 2 : age >= 31 ? 1 : 0;
  const roleBoost = player?.pos === "G"
    ? Number(GOALIE_DEVELOPMENT_CAP_BONUS[attrKey]) || 0
    : Number(SKATER_DEVELOPMENT_CAP_BONUS[player?.pos]?.[attrKey]) || 0;
  return clamp(Math.round(ovrCap + roleBoost - agePenalty), 38, 99);
}

function pickTrainingGainAttribute(player, attrs, overallCeiling) {
  const candidates = attrs
    .map((key) => {
      const current = Number(player?.attrs?.[key]) || 35;
      const cap = playerAttributeCeiling(player, key, overallCeiling);
      return {
        key,
        room: cap - current
      };
    })
    .filter((entry) => entry.room > 0);
  if (!candidates.length) return null;
  const pickEntry = chooseWeighted(candidates, (entry) => Math.max(1, entry.room * 2));
  return pickEntry?.key || candidates[0].key;
}

function trainingTargetMatches(state, player, target, rosterIndex) {
  if (!player) return false;
  const safeTarget = TRAINING_TARGET_OPTIONS.includes(target) ? target : "all";
  if (safeTarget === "all") return true;
  if (safeTarget === "goalies") return player.pos === "G";
  if (safeTarget === "defense") return player.pos === "D";
  if (safeTarget === "forwards") return player.pos === "C" || player.pos === "LW" || player.pos === "RW";
  if (safeTarget === "custom") {
    const ids = Array.isArray(state.training?.customPlayerIds) ? state.training.customPlayerIds : [];
    return ids.includes(player.id);
  }
  if (safeTarget === "line1") return rosterIndex <= 2;
  if (safeTarget === "line2") return rosterIndex >= 3 && rosterIndex <= 5;
  if (safeTarget === "line3") return rosterIndex >= 6 && rosterIndex <= 8;
  if (safeTarget === "line4") return rosterIndex >= 9 && rosterIndex <= 11;
  return true;
}

function pushTrainingRecent(state, entry) {
  if (!state.training || typeof state.training !== "object") state.training = defaultTrainingPlan();
  if (!Array.isArray(state.training.recent)) state.training.recent = [];
  state.training.recent.unshift(entry);
  if (state.training.recent.length > 160) state.training.recent = state.training.recent.slice(0, 160);
}

function randomInjuryDetail(type = "minor") {
  const list = INJURY_TYPES[type] || INJURY_TYPES.minor;
  return pick(list);
}

function injuryDaysForSeverity(type = "minor") {
  if (type === "major") return randInt(24, 90);
  if (type === "moderate") return randInt(4, 18);
  return randInt(1, 4);
}

function assignInjury(player, type = "minor", source = "game", dateLabel = null, detail = null) {
  if (!player) return null;
  const days = injuryDaysForSeverity(type);
  player.injury = {
    type,
    detail: detail || randomInjuryDetail(type),
    source,
    daysRemaining: days,
    startedOn: dateLabel || null
  };
  player.fitness = clamp((Number(player.fitness) || 82) - (type === "major" ? randInt(18, 26) : type === "moderate" ? randInt(10, 18) : randInt(5, 10)), 35, 100);
  return player.injury;
}

function processInjuryRecovery(state, dateLabel = null) {
  const recovered = [];
  rosterForEveryTeam(state).forEach((player) => {
    if (!player) return;
    const injury = player.injury && typeof player.injury === "object" ? player.injury : null;
    if (!injury || (Number(injury.daysRemaining) || 0) <= 0) {
      player.injury = null;
      delete player._outForGame;
      return;
    }
    const teamMedical = player.teamId === state.team.id ? staffSkill(state, "medicalLead") : 2;
    const healStep = rand() < 0.1 + teamMedical * 0.02 ? 2 : 1;
    injury.daysRemaining = Math.max(0, Math.round(Number(injury.daysRemaining) || 1) - healStep);
    if (injury.daysRemaining <= 0) {
      const note = {
        playerId: player.id,
        playerName: player.name,
        detail: injury.detail || "Injury",
        source: injury.source || "game"
      };
      player.injury = null;
      player.fitness = clamp((Number(player.fitness) || 82) + randInt(6, 12), 35, 100);
      delete player._outForGame;
      recovered.push(note);
    }
  });

  if (recovered.length) {
    const lead = recovered
      .slice(0, 2)
      .map((entry) => entry.playerName)
      .join(", ");
    const extra = recovered.length > 2 ? ` and ${recovered.length - 2} more` : "";
    const text = `${recovered.length} player${recovered.length === 1 ? "" : "s"} recovered: ${lead}${extra}.`;
    pushDailyLog(state, dateLabel, "injury", text);
    state.inbox.unshift(`${dateLabel || state.currentDate || "Today"}: ${text}`);
  }
  return recovered;
}

function recoverDailyFitness(state, isGameDay = false) {
  rosterForEveryTeam(state).forEach((player) => {
    if (!player) return;
    const endurance = Number(player.attrs?.endurance) || 60;
    const base = isGameDay ? 0.8 : 1.7;
    let delta = base + clamp((endurance - 58) * 0.035, -0.8, 2) + (rand() - 0.5) * 0.9;
    if (player.injury) delta *= 0.45;
    player.fitness = clamp((Number(player.fitness) || 82) + delta, 30, 100);
  });
}

function applyTrainingWeek(state, dateLabel = null, options = {}) {
  const focus = state.training?.focus || "balanced";
  const plannedIntensity = clamp(Number(state.training?.intensity) || 2, 1, 4);
  const gameDay = Boolean(options?.gameDay);
  const intensity = gameDay ? Math.max(1, plannedIntensity - 1) : plannedIntensity;
  const dayLoadMultiplier = gameDay ? 0.55 : 1;
  const developmentMultiplier = gameDay ? 0.62 : 1;
  const target = state.training?.target || "all";
  const coachBonus = staffSkill(state, "headCoach") * 0.08 + staffSkill(state, "assistantCoach") * 0.05;
  const goalieBonus = staffSkill(state, "goalieCoach") * 0.11;
  const medicalBonus = staffSkill(state, "medicalLead") * 0.1;
  const disciplinePenalty = intensity >= 4 ? 0.45 : intensity <= 1 ? -0.12 : 0;
  if (!state.training.progress || typeof state.training.progress !== "object") state.training.progress = {};
  const targetedIds = new Set();
  let gainSum = 0;
  let participantCount = 0;
  const trainingInjuries = [];

  state.roster
    .slice()
    .sort((a, b) => b.ovr - a.ovr || a.id - b.id)
    .forEach((p, idx) => {
      if (!trainingTargetMatches(state, p, target, idx)) return;
      targetedIds.add(p.id);
      if (!isPlayerAvailable(p)) {
        p.fitness = clamp((Number(p.fitness) || 82) + randInt(1, 3), 30, 100);
        return;
      }
      const isGoalie = p.pos === "G";
      const drill = drillForPlayer(p, focus);
      const attrs = drillAttrs(drill, p);
      const ageCurve = p.age <= 23 ? 1.22 : p.age <= 28 ? 1.0 : p.age <= 32 ? 0.72 : 0.45;
      const currentFitness = Number(p.fitness) || 82;
      const fitnessFactor = clamp(currentFitness / 84, 0.62, 1.25);
      const fatiguePenalty = clamp((70 - currentFitness) * 0.0026, 0, 0.11);
      adjustPlayerOverall(p);
      const ovrCeiling = playerDevelopmentCeiling(p);
      const potentialRoom = clamp(ovrCeiling - p.ovr, -12, 24);

      const entry = state.training.progress[p.id] || {
        days: 0,
        gains: 0,
        focus,
        target,
        drill,
        lastDelta: 0,
        lastDate: null,
        devPoints: 0,
        ceiling: ovrCeiling
      };
      entry.focus = focus;
      entry.target = target;
      entry.drill = drill;
      entry.lastDate = dateLabel || state.currentDate || null;
      entry.ceiling = ovrCeiling;

      const baseDevelopment =
        (0.075 +
          intensity * 0.028 +
          (isGoalie ? goalieBonus : coachBonus) * 0.008 +
          Math.max(0, potentialRoom) * 0.006) *
        ageCurve *
        fitnessFactor *
        developmentMultiplier;
      const developmentGain = clamp(baseDevelopment, 0, 0.95);
      entry.devPoints = clamp((Number(entry.devPoints) || 0) + developmentGain, 0, 180);

      const progressThreshold = clamp(10.8 - intensity * 0.55 - (p.age <= 23 ? 1 : 0) + (p.age >= 30 ? 0.7 : 0), 7.8, 14.5);
      let gainEvents = 0;

      if (entry.devPoints >= progressThreshold && potentialRoom > 0) {
        const gainAttr = pickTrainingGainAttribute(p, attrs, ovrCeiling);
        if (gainAttr) {
          const attrCap = playerAttributeCeiling(p, gainAttr, ovrCeiling);
          const current = Number(p.attrs[gainAttr]) || 35;
          if (current < attrCap) {
            p.attrs[gainAttr] = clamp(current + 1, 35, attrCap);
            gainEvents += 1;
            entry.devPoints = Math.max(0, entry.devPoints - progressThreshold);
          } else {
            entry.devPoints = Math.max(0, entry.devPoints - progressThreshold * 0.4);
          }
        }
      }

      const regressionChance = clamp(
        0.0012 + Math.max(0, p.age - 30) * 0.0011 + fatiguePenalty * 0.04 + (plannedIntensity >= 4 ? 0.0012 : 0),
        0.0007,
        0.028
      ) * (gameDay ? 0.78 : 1);
      if (rand() < regressionChance) {
        const declineAttr = chooseWeighted(attrs, (key) => Math.max(1, (Number(p.attrs[key]) || 35) - 46));
        if (declineAttr && p.attrs[declineAttr] > 35) {
          p.attrs[declineAttr] = clamp(p.attrs[declineAttr] - 1, 35, 99);
          gainEvents -= 1;
          entry.devPoints = Math.max(0, (Number(entry.devPoints) || 0) - 0.6);
        }
      }

      adjustPlayerOverall(p);
      if (p.ovr > ovrCeiling && gainEvents > 0) {
        const trimAttr = chooseWeighted(attrs, (key) => Math.max(1, (Number(p.attrs[key]) || 35) - 55));
        if (trimAttr && p.attrs[trimAttr] > 35) {
          p.attrs[trimAttr] = clamp(p.attrs[trimAttr] - 1, 35, 99);
          gainEvents -= 1;
          adjustPlayerOverall(p);
        }
      }

      participantCount += 1;
      gainSum += gainEvents;

      const drillLoad = drill === "recovery"
        ? -0.8
        : drill === "conditioning"
          ? 0.6
          : drill === "strength-contact"
            ? 1.25
            : drill === "goalie-athletic"
              ? 1.05
              : 0.9;
      const fitnessDelta =
        drill === "recovery"
          ? Math.round((randInt(3, 6) - Math.max(0, plannedIntensity - 2)) * (gameDay ? 0.6 : 1))
          : Math.round((-(drillLoad * (1.6 + plannedIntensity * 0.85)) + randInt(-1, 1)) * dayLoadMultiplier);
      p.fitness = clamp((Number(p.fitness) || 82) + fitnessDelta, 30, 100);

      if (!isGoalie && (focus === "conditioning" || drill === "conditioning" || drill === "recovery")) {
        p.morale = clamp(p.morale + (intensity >= 3 ? 1 : 0), 30, 99);
      } else {
        p.morale = clamp(p.morale - Math.max(0, disciplinePenalty) + randInt(-1, 1), 30, 99);
      }

      entry.days = Math.max(0, Number(entry.days) || 0) + 1;
      entry.gains = Math.max(-99, Math.min(999, (Number(entry.gains) || 0) + gainEvents));
      entry.focus = focus;
      entry.target = target;
      entry.drill = drill;
      entry.lastDelta = gainEvents;
      entry.lastDate = dateLabel || state.currentDate || null;
      state.training.progress[p.id] = entry;
      if (gainEvents !== 0 && (Math.abs(gainEvents) >= 1 || rand() < 0.4)) {
        pushTrainingRecent(state, {
          date: entry.lastDate,
          playerId: p.id,
          playerName: p.name,
          focus,
          drill,
          delta: gainEvents
        });
      }

      const trainingRisk = clamp(
        (0.0002 +
          plannedIntensity * 0.00055 +
          Math.max(0, 58 - (Number(p.fitness) || 82)) * 0.00009 +
          Math.max(0, p.age - 31) * 0.00008 +
          drillRiskModifier(drill) * 0.02 -
          medicalBonus * 0.00075) * (gameDay ? 0.45 : 1),
        0.00001,
        0.03
      );
      if (!p.injury && rand() < trainingRisk) {
        const severityRoll = rand();
        const severity =
          severityRoll < 0.78
            ? "minor"
            : severityRoll < 0.97
              ? "moderate"
              : "major";
        const injury = assignInjury(p, severity, "training", dateLabel);
        trainingInjuries.push({
          playerId: p.id,
          playerName: p.name,
          type: severity,
          detail: injury?.detail || randomInjuryDetail(severity),
          days: injury?.daysRemaining || 1
        });
      }
    });

  state.roster.forEach((player) => {
    if (targetedIds.has(player.id)) return;
    const passiveRecover = isPlayerAvailable(player) ? randInt(1, 3) : randInt(1, 2);
    player.fitness = clamp((Number(player.fitness) || 82) + passiveRecover, 30, 100);
  });

  if (dateLabel || state.currentDate) {
    const day = dateLabel || state.currentDate;
    pushDailyLog(
      state,
      day,
      "training",
      `Training day complete (${focus}, intensity ${intensity}${gameDay ? " game-day skate" : ""}, target ${target}). ${participantCount} player${participantCount === 1 ? "" : "s"} active, net development ${gainSum >= 0 ? "+" : ""}${gainSum}.`
    );
    if (trainingInjuries.length) {
      trainingInjuries.forEach((entry) => {
        pushDailyLog(
          state,
          day,
          "injury",
          `${entry.playerName} suffered a ${entry.detail.toLowerCase()} in training (${entry.type}, ${entry.days} day${entry.days === 1 ? "" : "s"}).`
        );
      });
      const lead = trainingInjuries
        .slice(0, 2)
        .map((entry) => entry.playerName)
        .join(", ");
      const extra = trainingInjuries.length > 2 ? ` and ${trainingInjuries.length - 2} more` : "";
      state.inbox.unshift(
        `${day}: Training report - ${trainingInjuries.length} injury case${trainingInjuries.length === 1 ? "" : "s"} (${lead}${extra}).`
      );
    }
  }

  state.training.lastAppliedDate = dateLabel || state.currentDate || state.training.lastAppliedDate || null;
}

function ensureCurrentDate(state) {
  if (typeof state.currentDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(state.currentDate)) return;
  if (state.phase === "Playoffs" && typeof state.playoffs?.date === "string") {
    state.currentDate = state.playoffs.date;
    return;
  }
  const fallback = state.schedule?.[Math.max(0, (Number(state.week) || 1) - 1)]?.date || state.schedule?.[0]?.date;
  state.currentDate = typeof fallback === "string" ? fallback : isoDateUTC(firstSeasonDate(Number(state.seasonStartYear) || BASE_SEASON_START_YEAR));
}

function agePlayersOnBirthday(state, isoDate) {
  const parsed = parseIsoDateUTC(isoDate);
  if (!parsed) return [];
  const month = parsed.getUTCMonth() + 1;
  const day = parsed.getUTCDate();
  const season = Number(state.seasonYear) || 1;
  const celebrated = [];

  rosterForEveryTeam(state).forEach((player) => {
    if ((player.birthMonth || 0) !== month || (player.birthDay || 0) !== day) return;
    if ((Number(player.lastBirthdaySeason) || 0) >= season) return;
    player.age = clamp((Number(player.age) || 24) + 1, 18, 46);
    player.lastBirthdaySeason = season;
    celebrated.push({
      playerId: player.id,
      playerName: player.name,
      teamId: player.teamId || null,
      teamName: teamNameById(state, player.teamId),
      age: player.age
    });
  });
  return celebrated;
}

function publishBirthdayNewsAndHistory(state, date, birthdays) {
  const list = Array.isArray(birthdays) ? birthdays : [];
  const count = list.length;
  if (!count) return;
  const lead = list
    .slice(0, 3)
    .map((entry) => `${entry.playerName} (${entry.age})`)
    .join(", ");
  const extra = count > 3 ? ` and ${count - 3} more` : "";
  pushDailyLog(state, date, "milestone", `Birthday watch: ${lead}${extra}.`);
  state.inbox.unshift(`${count} player${count === 1 ? "" : "s"} celebrated a birthday on ${date}.`);
  list.slice(0, 6).forEach((entry) => {
    pushNewsHeadline(
      state,
      date,
      "birthday",
      `${entry.playerName} (${entry.teamName}) turned ${entry.age}.`,
      {
        importance: HISTORY_MILESTONE_AGES.has(Number(entry.age)) ? 4 : 2,
        playerId: entry.playerId,
        playerName: entry.playerName,
        teamId: entry.teamId,
        teamName: entry.teamName
      }
    );
    if (HISTORY_MILESTONE_AGES.has(Number(entry.age))) {
      pushPlayerHistory(
        state,
        entry.playerId,
        date,
        "milestone",
        `Turned ${entry.age} while skating for ${entry.teamName}.`,
        {
          importance: 4,
          teamId: entry.teamId
        }
      );
      if (entry.teamId) {
        pushFranchiseHistory(
          state,
          entry.teamId,
          date,
          "milestone",
          `${entry.playerName} reached age ${entry.age}.`,
          { importance: 3 }
        );
      }
    }
  });
  if (count > 6) {
    pushNewsHeadline(
      state,
      date,
      "birthday",
      `${count - 6} additional league birthday${count - 6 === 1 ? "" : "s"} celebrated today.`,
      { importance: 1 }
    );
  }
}

function publishTradeNewsAndHistory(state, date, aiTrade) {
  if (!aiTrade) return;
  pushDailyLog(state, date, "trade", `AI trade: ${aiTrade.teamA} sent ${aiTrade.playerA} to ${aiTrade.teamB} for ${aiTrade.playerB}.`);
  pushNewsHeadline(state, date, "trade", `League trade: ${aiTrade.teamA} sent ${aiTrade.playerA} to ${aiTrade.teamB} for ${aiTrade.playerB}.`, {
    importance: 3,
    entities: [
      aiTrade.teamAId ? { kind: "team", id: aiTrade.teamAId, label: aiTrade.teamA } : null,
      aiTrade.teamBId ? { kind: "team", id: aiTrade.teamBId, label: aiTrade.teamB } : null,
      Number.isFinite(Number(aiTrade.playerAId)) ? { kind: "player", id: Number(aiTrade.playerAId), label: aiTrade.playerA } : null,
      Number.isFinite(Number(aiTrade.playerBId)) ? { kind: "player", id: Number(aiTrade.playerBId), label: aiTrade.playerB } : null
    ].filter(Boolean)
  });
  state.inbox.unshift(`${aiTrade.date}: AI trade - ${aiTrade.teamA} sent ${aiTrade.playerA} to ${aiTrade.teamB} for ${aiTrade.playerB}.`);
  if (aiTrade.teamAId) {
    pushFranchiseHistory(state, aiTrade.teamAId, date, "trade", `Acquired ${aiTrade.playerB} from ${aiTrade.teamB} for ${aiTrade.playerA}.`, {
      importance: 3,
      opponentTeamId: aiTrade.teamBId || null
    });
  }
  if (aiTrade.teamBId) {
    pushFranchiseHistory(state, aiTrade.teamBId, date, "trade", `Acquired ${aiTrade.playerA} from ${aiTrade.teamA} for ${aiTrade.playerB}.`, {
      importance: 3,
      opponentTeamId: aiTrade.teamAId || null
    });
  }
  if (Number.isFinite(Number(aiTrade.playerAId))) {
    pushPlayerHistory(state, Number(aiTrade.playerAId), date, "trade", `Traded from ${aiTrade.teamA} to ${aiTrade.teamB} for ${aiTrade.playerB}.`, {
      importance: 3,
      teamId: aiTrade.teamBId || null,
      opponentTeamId: aiTrade.teamAId || null
    });
  }
  if (Number.isFinite(Number(aiTrade.playerBId))) {
    pushPlayerHistory(state, Number(aiTrade.playerBId), date, "trade", `Traded from ${aiTrade.teamB} to ${aiTrade.teamA} for ${aiTrade.playerA}.`, {
      importance: 3,
      teamId: aiTrade.teamAId || null,
      opponentTeamId: aiTrade.teamBId || null
    });
  }
}

function maybeDailyAiTrade(state, isoDate) {
  if (rand() > 0.14) return null;
  if (!Array.isArray(state.aiTeams) || state.aiTeams.length < 2) return null;
  const teams = state.aiTeams.filter((team) => Array.isArray(team.roster) && team.roster.length >= 20);
  if (teams.length < 2) return null;

  const teamA = pick(teams);
  const teamB = pick(teams.filter((team) => team.id !== teamA.id));
  if (!teamA || !teamB) return null;

  const pickCandidate = (sourceTeam, otherTeam) => {
    const counts = rosterCounts(sourceTeam.roster);
    const candidates = sourceTeam.roster
      .filter((player) => {
        const minRequired = MIN_GAME_ROSTER[player.pos] || 1;
        return (counts[player.pos] || 0) > minRequired;
      })
      .slice()
      .sort((a, b) => {
        const needA = positionNeedDelta(otherTeam, a.pos) - positionNeedDelta(sourceTeam, a.pos);
        const needB = positionNeedDelta(otherTeam, b.pos) - positionNeedDelta(sourceTeam, b.pos);
        if (needB !== needA) return needB - needA;
        return valueForTeam(a, otherTeam, "trade") - valueForTeam(a, sourceTeam, "trade");
      });
    return candidates[0] || null;
  };

  const offerA = pickCandidate(teamA, teamB);
  const offerB = pickCandidate(teamB, teamA);
  if (!offerA || !offerB || offerA.id === offerB.id) return null;

  const aPayrollAfter = teamPayroll(teamA) - offerA.contract + offerB.contract;
  const bPayrollAfter = teamPayroll(teamB) - offerB.contract + offerA.contract;
  if (aPayrollAfter > (teamA.salaryCap || state.team.salaryCap)) return null;
  if (bPayrollAfter > (teamB.salaryCap || state.team.salaryCap)) return null;

  const scoreA =
    valueForTeam(offerB, teamA, "trade") -
    valueForTeam(offerA, teamA, "trade") +
    (positionNeedDelta(teamA, offerA.pos) - positionNeedDelta(teamA, offerB.pos)) * 7 +
    randInt(-5, 5);
  const scoreB =
    valueForTeam(offerA, teamB, "trade") -
    valueForTeam(offerB, teamB, "trade") +
    (positionNeedDelta(teamB, offerB.pos) - positionNeedDelta(teamB, offerA.pos)) * 7 +
    randInt(-5, 5);

  if (scoreA < 2 || scoreB < 2) return null;

  const nextA = teamA.roster.filter((p) => p.id !== offerA.id).concat([{ ...offerB, teamId: teamA.id }]);
  const nextB = teamB.roster.filter((p) => p.id !== offerB.id).concat([{ ...offerA, teamId: teamB.id }]);
  if (!validateRosterPlayable(nextA).ok || !validateRosterPlayable(nextB).ok) return null;

  const idxA = teamA.roster.findIndex((p) => p.id === offerA.id);
  const idxB = teamB.roster.findIndex((p) => p.id === offerB.id);
  if (idxA < 0 || idxB < 0) return null;

  teamA.roster[idxA] = { ...offerB, teamId: teamA.id };
  teamB.roster[idxB] = { ...offerA, teamId: teamB.id };
  ensureIncomingJerseyNumbers(teamA.roster, [offerB.id], teamA.id.length * 41 + (Number(state.week) || 1));
  ensureIncomingJerseyNumbers(teamB.roster, [offerA.id], teamB.id.length * 43 + (Number(state.week) || 1));
  assignJerseyNumbers(teamA.roster, teamA.id.length * 41 + (Number(state.week) || 1));
  assignJerseyNumbers(teamB.roster, teamB.id.length * 43 + (Number(state.week) || 1));
  return {
    date: isoDate,
    teamAId: teamA.id,
    teamBId: teamB.id,
    teamA: teamA.name,
    teamB: teamB.name,
    playerAId: offerA.id,
    playerBId: offerB.id,
    playerA: offerA.name,
    playerB: offerB.name
  };
}

function userTeamProxy(state) {
  return {
    ...state.team,
    roster: state.roster,
    points: Number(state.team.points) || 0,
    gamesPlayed: Number(state.team.gamesPlayed) || 0,
    salaryCap: Number(state.team.salaryCap) || 88000000
  };
}

function buildDailyTradeOffer(state, isoDate) {
  if (!Array.isArray(state.aiTeams) || !state.aiTeams.length) return null;
  const usTeam = userTeamProxy(state);
  const usCounts = rosterCounts(state.roster);
  const usMovable = state.roster
    .filter((player) => isPlayerAvailable(player))
    .filter((player) => (usCounts[player.pos] || 0) > (MIN_GAME_ROSTER[player.pos] || 1))
    .sort((a, b) => b.ovr - a.ovr || a.contract - b.contract)
    .slice(0, 12);
  if (!usMovable.length) return null;

  const candidates = [];

  state.aiTeams.forEach((team) => {
    if (!Array.isArray(team.roster) || team.roster.length < 20) return;
    const aiCounts = rosterCounts(team.roster);
    const aiMovable = team.roster
      .filter((player) => isPlayerAvailable(player))
      .filter((player) => (aiCounts[player.pos] || 0) > (MIN_GAME_ROSTER[player.pos] || 1))
      .sort((a, b) => {
        const needA = positionNeedDelta(usTeam, a.pos) - positionNeedDelta(team, a.pos);
        const needB = positionNeedDelta(usTeam, b.pos) - positionNeedDelta(team, b.pos);
        if (needB !== needA) return needB - needA;
        return b.ovr - a.ovr;
      })
      .slice(0, 12);
    if (!aiMovable.length) return;

    const teamStage = competitiveStage(team);
    aiMovable.forEach((aiPlayer) => {
      usMovable.forEach((usPlayer) => {
        const aiPayrollAfter = teamPayroll(team) - aiPlayer.contract + usPlayer.contract;
        const usPayrollAfter = teamPayroll(usTeam) - usPlayer.contract + aiPlayer.contract;
        if (aiPayrollAfter > (team.salaryCap || state.team.salaryCap)) return;
        if (usPayrollAfter > state.team.salaryCap) return;

        const nextUserRoster = state.roster.filter((p) => p.id !== usPlayer.id).concat([{ ...aiPlayer, teamId: state.team.id }]);
        const nextAiRoster = team.roster.filter((p) => p.id !== aiPlayer.id).concat([{ ...usPlayer, teamId: team.id }]);
        if (!validateRosterPlayable(nextUserRoster).ok || !validateRosterPlayable(nextAiRoster).ok) return;

        const aiNeedDelta = (positionNeedDelta(team, usPlayer.pos) - positionNeedDelta(team, aiPlayer.pos)) * 8;
        const usNeedDelta = (positionNeedDelta(usTeam, aiPlayer.pos) - positionNeedDelta(usTeam, usPlayer.pos)) * 7;
        const capFlex = clamp((usPlayer.contract - aiPlayer.contract) / 300000, -9, 9);
        const aiGain =
          valueForTeam(usPlayer, team, "trade") -
          valueForTeam(aiPlayer, team, "trade") +
          aiNeedDelta +
          (teamStage === "contender" ? (usPlayer.ovr >= 79 ? 3 : -1) : teamStage === "rebuild" ? (usPlayer.age <= 24 ? 4 : -2) : 0) +
          randInt(-4, 4);
        const usProjection =
          valueForTeam(aiPlayer, usTeam, "trade") -
          valueForTeam(usPlayer, usTeam, "trade") +
          usNeedDelta +
          capFlex +
          randInt(-3, 3);
        const realismBias = usProjection >= 6 ? 0.7 : usProjection <= -4 ? 1.22 : 1;
        const desirability = (aiGain * realismBias) - Math.max(0, usProjection - 8) * 0.55 + randInt(-3, 4);
        if (aiGain < 3 || desirability < 3) return;
        candidates.push({
          team,
          aiPlayer,
          usPlayer,
          aiGain,
          usProjection,
          desirability
        });
      });
    });
  });

  if (!candidates.length) return null;
  const shortlist = candidates
    .sort((a, b) => b.desirability - a.desirability || b.aiGain - a.aiGain)
    .slice(0, 8);
  const pickOffer = chooseWeighted(
    shortlist,
    (entry) => Math.max(1, entry.desirability * 1.5 + entry.aiGain + clamp(7 - entry.usProjection, -6, 12))
  );
  if (!pickOffer) return null;

  return {
    id: `offer-${isoDate}-${pickOffer.team.id}-${pickOffer.aiPlayer.id}-${pickOffer.usPlayer.id}-${randInt(1000, 9999)}`,
    date: isoDate,
    expiresOn: nextIsoDate(isoDate, MAX_TRADE_OFFER_AGE_DAYS),
    fromTeamId: pickOffer.team.id,
    fromTeamName: pickOffer.team.name,
    offerPlayerId: pickOffer.aiPlayer.id,
    offerPlayerName: pickOffer.aiPlayer.name,
    offerPlayerPos: pickOffer.aiPlayer.pos,
    offerPlayerOvr: pickOffer.aiPlayer.ovr,
    offerPlayerContract: pickOffer.aiPlayer.contract,
    askPlayerId: pickOffer.usPlayer.id,
    askPlayerName: pickOffer.usPlayer.name,
    askPlayerPos: pickOffer.usPlayer.pos,
    askPlayerOvr: pickOffer.usPlayer.ovr,
    askPlayerContract: pickOffer.usPlayer.contract,
    aiGain: Math.round(pickOffer.aiGain * 10) / 10,
    userProjection: Math.round(pickOffer.usProjection * 10) / 10
  };
}

function normalizeTradeOffer(offer) {
  if (!offer || typeof offer !== "object") return null;
  const id = String(offer.id || "");
  if (!id) return null;
  const date = typeof offer.date === "string" ? offer.date : null;
  const expiresOn = typeof offer.expiresOn === "string" ? offer.expiresOn : date ? nextIsoDate(date, MAX_TRADE_OFFER_AGE_DAYS) : null;
  const fromTeamId = String(offer.fromTeamId || "");
  if (!fromTeamId) return null;
  const askPlayerId = Number(offer.askPlayerId);
  const offerPlayerId = Number(offer.offerPlayerId);
  if (!Number.isFinite(askPlayerId) || !Number.isFinite(offerPlayerId)) return null;
  return {
    id,
    date,
    expiresOn,
    fromTeamId,
    fromTeamName: String(offer.fromTeamName || ""),
    offerPlayerId,
    offerPlayerName: String(offer.offerPlayerName || ""),
    offerPlayerPos: String(offer.offerPlayerPos || ""),
    offerPlayerOvr: Number(offer.offerPlayerOvr) || 0,
    offerPlayerContract: Number(offer.offerPlayerContract) || 0,
    askPlayerId,
    askPlayerName: String(offer.askPlayerName || ""),
    askPlayerPos: String(offer.askPlayerPos || ""),
    askPlayerOvr: Number(offer.askPlayerOvr) || 0,
    askPlayerContract: Number(offer.askPlayerContract) || 0,
    aiGain: Number(offer.aiGain) || 0,
    userProjection: Number(offer.userProjection) || 0
  };
}

function processTradeOffersForDay(state, isoDate, allowCreate = true) {
  const today = typeof isoDate === "string" ? isoDate : state.currentDate;
  const existing = Array.isArray(state.tradeOffers) ? state.tradeOffers : [];
  const normalized = existing.map((offer) => normalizeTradeOffer(offer)).filter(Boolean);
  const active = [];
  let expired = 0;
  normalized.forEach((offer) => {
    if (!offer.expiresOn || compareIsoDate(today, offer.expiresOn) <= 0) active.push(offer);
    else expired += 1;
  });
  state.tradeOffers = active.slice(0, MAX_PENDING_TRADE_OFFERS);

  if (expired > 0) {
    const text = `${expired} trade offer${expired === 1 ? "" : "s"} expired.`;
    pushDailyLog(state, today, "trade", text);
    state.inbox.unshift(`${today}: ${text}`);
  }

  if (!allowCreate || state.phase !== "Regular Season" || state.tradeOffers.length >= MAX_PENDING_TRADE_OFFERS) {
    return { expired, created: null };
  }

  const chance = state.tradeOffers.length === 0 ? 0.25 : state.tradeOffers.length <= 2 ? 0.13 : 0.06;
  if (rand() > chance) return { expired, created: null };

  const created = buildDailyTradeOffer(state, today);
  if (!created) return { expired, created: null };
  state.tradeOffers.unshift(created);
  state.tradeOffers = state.tradeOffers.slice(0, MAX_PENDING_TRADE_OFFERS);
  pushDailyLog(
    state,
    today,
    "trade",
    `${created.fromTeamName} offered ${created.offerPlayerName} for ${created.askPlayerName}. Offer expires ${created.expiresOn}.`
  );
  state.inbox.unshift(
    `${today}: Trade offer from ${created.fromTeamName} - ${created.offerPlayerName} for ${created.askPlayerName} (expires ${created.expiresOn}).`
  );
  return { expired, created };
}

function avgSkaterOVR(roster) {
  const skaters = roster.filter((p) => p.pos !== "G");
  return weightedAverage(skaters.map((p) => p.ovr || 68)) || 68;
}

function avgGoalieOVR(roster) {
  const goalies = roster.filter((p) => p.pos === "G");
  return weightedAverage(goalies.map((p) => p.ovr || 68)) || 68;
}

function projectAttendance(state, sim) {
  if (sim?.noGame || sim?.isHome === false) return 0;
  const business = state.business || defaultBusiness(state.team);
  const guide = business.pricingGuide || buildPricingGuide(state, business);
  const marketing = staffSkill(state, "marketingDirector");
  const pointsPct = currentSeasonPointsPct(state.team);
  const gameMargin = (Number(sim?.scoreFor) || 0) - (Number(sim?.scoreAgainst) || 0);

  const ticketRatio = business.ticketPrice / Math.max(1, guide.fairTicketPrice || business.ticketPrice || 1);
  const overchargePenalty = ticketRatio > 1 ? (ticketRatio - 1) * 34 : 0;
  const valueBoost = ticketRatio < 1 ? (1 - ticketRatio) * 11 : 0;
  const playoffBoost = state.phase === "Playoffs" ? 9 : 0;
  const rivalryBoost = sim?.rivalryGame ? 6 : 0;

  const demandIndex = clamp(
    business.fanLoyalty * 0.62 +
      business.mediaBuzz * 0.24 +
      (guide.publicityIndex || business.mediaBuzz) * 0.12 +
      marketing * 2.5 +
      pointsPct * 26 +
      clamp(gameMargin * 1.4, -10, 10) +
      playoffBoost +
      rivalryBoost +
      valueBoost -
      overchargePenalty +
      randInt(-4, 4),
    15,
    99
  );

  const guaranteedSeats = Math.round(
    clamp(
      business.seasonTicketBase * (0.9 + pointsPct * 0.22 - Math.max(0, ticketRatio - 1) * 0.18),
      business.seasonTicketBase * 0.7,
      business.arenaCapacity * 0.86
    )
  );
  const walkupMax = Math.max(0, business.arenaCapacity - guaranteedSeats);
  const walkupDemand = Math.round(walkupMax * clamp(demandIndex / 100, 0.05, 0.99));
  const draw = clamp(
    guaranteedSeats + walkupDemand + randInt(-260, 260),
    Math.round(business.arenaCapacity * 0.3),
    business.arenaCapacity
  );
  return draw;
}

function applyBusinessWeek(state, sim) {
  refreshBusinessGuidance(state);
  const business = state.business || defaultBusiness(state.team);
  const guide = business.pricingGuide || buildPricingGuide(state, business);
  const isHome = sim?.isHome !== false && !sim?.noGame;
  const attendance = projectAttendance(state, sim);
  const pointsPct = currentSeasonPointsPct(state.team);
  const seasonTicketShare = clamp((business.seasonTicketBase / Math.max(1, business.arenaCapacity)) * 0.88, 0.08, 0.76);
  const seasonTicketPrice = business.ticketPrice * 0.86;
  const singleGamePrice = business.ticketPrice;
  const gateRevenue = isHome
    ? Math.round(attendance * (seasonTicketShare * seasonTicketPrice + (1 - seasonTicketShare) * singleGamePrice))
    : 0;

  const merchPremium = Math.max(0, (business.merchPrice - (guide.fairMerchPrice || business.merchPrice)) / Math.max(1, guide.fairMerchPrice || 1));
  const merchDemandRate = clamp(
    0.13 +
      staffSkill(state, "marketingDirector") * 0.015 +
      (sim.won ? 0.015 : 0) +
      pointsPct * 0.05 -
      merchPremium * 0.12 +
      (state.phase === "Playoffs" ? 0.03 : 0),
    0.05,
    0.32
  );
  const merchUnits = isHome ? Math.round(attendance * merchDemandRate) : 0;
  const merchRevenue = Math.round(merchUnits * business.merchPrice);
  const merchCogs = Math.round(merchUnits * business.merchPrice * 0.42);

  const concessionPremium = Math.max(
    0,
    (business.concessionPrice - (guide.fairConcessionPrice || business.concessionPrice)) /
      Math.max(1, guide.fairConcessionPrice || 1)
  );
  const concessionRate = clamp(
    0.34 + (business.concessionPrice <= guide.fairConcessionPrice ? 0.06 : 0) - concessionPremium * 0.1 + pointsPct * 0.03,
    0.2,
    0.64
  );
  const concessionUnits = isHome ? Math.round(attendance * concessionRate) : 0;
  const concessionRevenue = Math.round(concessionUnits * business.concessionPrice);
  const concessionCogs = Math.round(concessionUnits * business.concessionPrice * 0.56);

  const sponsorPerformanceFactor = clamp(0.92 + pointsPct * 0.42 + business.mediaBuzz * 0.0042, 0.86, 1.65);
  const sponsorRevenue = Math.round(
    (110000 + business.sponsorLevel * 54000 + staffSkill(state, "marketingDirector") * 22000) *
      sponsorPerformanceFactor
  );
  const playoffBonus = Math.max(0, Math.round(Number(sim?.playoffBonus) || 0));

  const payrollExpense = Math.round(state.roster.reduce((sum, p) => sum + p.contract, 0) / 52);
  const staffExpense = staffPayrollWeekly(state);
  const travelExpense = Math.round((isHome ? 122000 : 176000) + randInt(-22000, 28000) + (state.phase === "Playoffs" ? 14000 : 0));
  const facilityExpense = Math.round(
    (isHome ? 76000 : 50000) +
      business.arenaCapacity * (isHome ? 1.95 : 1.2) +
      attendance * (isHome ? 2.15 : 0)
  );
  const scoutingExpense = Math.round(42000 + staffSkill(state, "scoutingDirector") * 18000);
  const medicalExpense = Math.round(32000 + staffSkill(state, "medicalLead") * 14000);

  const revenue = gateRevenue + merchRevenue + concessionRevenue + sponsorRevenue + playoffBonus;
  const expenses =
    payrollExpense +
    staffExpense +
    travelExpense +
    facilityExpense +
    scoutingExpense +
    medicalExpense +
    merchCogs +
    concessionCogs;
  const net = revenue - expenses;

  state.team.money += net;
  business.lastWeek = {
    attendance,
    revenue,
    expenses,
    net,
    gateRevenue,
    merchRevenue,
    concessionRevenue,
    sponsorRevenue,
    merchCogs,
    concessionCogs,
    playoffBonus,
    payrollExpense,
    staffExpense,
    travelExpense
  };
  business.seasonLedger = {
    revenue: (Number(business.seasonLedger?.revenue) || 0) + revenue,
    expenses: (Number(business.seasonLedger?.expenses) || 0) + expenses,
    net: (Number(business.seasonLedger?.net) || 0) + net
  };

  const ticketOverBand = business.ticketPrice > guide.ticketBand.max ? 1 : 0;
  const merchOverBand = business.merchPrice > guide.merchBand.max ? 1 : 0;
  const concessionOverBand = business.concessionPrice > guide.concessionBand.max ? 1 : 0;
  const fairPricePenalty = ticketOverBand + merchOverBand + concessionOverBand;
  const fairPriceBonus =
    (business.ticketPrice <= guide.fairTicketPrice ? 1 : 0) +
    (business.merchPrice <= guide.fairMerchPrice ? 1 : 0) +
    (business.concessionPrice <= guide.fairConcessionPrice ? 1 : 0);

  const fanTrend =
    (sim.noGame ? 0 : sim.won ? 1 : -1) +
    ((Number(sim?.scoreFor) || 0) - (Number(sim?.scoreAgainst) || 0) > 1 ? 1 : 0) +
    (attendance > business.arenaCapacity * 0.92 ? 1 : 0) +
    (sim?.rivalryGame ? (sim.won ? 1 : 0) : 0) +
    fairPriceBonus -
    fairPricePenalty;
  business.fanLoyalty = clamp(business.fanLoyalty + fanTrend + randInt(-1, 1), 20, 98);
  business.mediaBuzz = clamp(
    Math.round(
        business.mediaBuzz * 0.7 +
        (guide.publicityIndex || business.mediaBuzz) * 0.25 +
        (sim.noGame ? 0 : sim.won ? 2.4 : -1.3) +
        (sim?.rivalryGame ? 1.2 : 0)
    ),
    20,
    99
  );
  state.team.fanSupport = clamp(Math.round((state.team.fanSupport * 0.4 + business.fanLoyalty * 0.6)), 20, 95);
  state.business = business;
}

function adjustPlayerOverall(player) {
  if (player.pos === "G") {
    const attrs = player.attrs;
    const newOvr =
      attrs.reflexes * 0.3 +
      attrs.positioning * 0.27 +
      attrs.reboundControl * 0.2 +
      attrs.puckTracking * 0.15 +
      attrs.endurance * 0.08;
    player.ovr = clamp(Math.round(newOvr), 40, 99);
    return;
  }
  const a = player.attrs;
  const newOvr =
    a.shooting * 0.21 +
    a.passing * 0.2 +
    a.skating * 0.19 +
    a.defense * 0.17 +
    a.physical * 0.1 +
    a.faceoff * 0.05 +
    a.discipline * 0.04 +
    a.endurance * 0.04;
  player.ovr = clamp(Math.round(newOvr), 40, 99);
}

function buildProspectName(seed) {
  const first = FIRST_NAMES[(seed * 7 + 5) % FIRST_NAMES.length];
  const last = LAST_NAMES[(seed * 11 + 3) % LAST_NAMES.length];
  return `${first} ${last}`;
}

function generateProspect(seed, position, draftYear = BASE_SEASON_START_YEAR) {
  const ovr = clamp(58 + (seed % 13), 55, 73);
  const age = clamp(18 + (seed % 3), 18, 21);
  const handedness = position === "G" ? (seed % 5 === 0 ? "R" : "L") : seed % 3 === 0 ? "R" : "L";
  const contract = 850000 + (seed % 6) * 50000;
  const morale = 52 + (seed % 20);
  const potential = clamp(74 + (seed % 18), 70, 94);
  const name = buildProspectName(seed + 91);
  return {
    name,
    pos: position,
    ovr,
    contract,
    contractYears: 3,
    morale,
    age,
    handedness,
    potential,
    rookie: true,
    draftYear,
    bio: `${name} is a ${age}-year-old prospect pushing for a pro contract.`
  };
}

function generateVeteranFreeAgent(seed) {
  const posSet = ["C", "LW", "RW", "D", "D", "G"];
  const pos = posSet[seed % posSet.length];
  const ovr = clamp((pos === "G" ? 63 : 64) + ((seed * 5) % 14), 58, 78);
  const age = clamp(24 + ((seed * 3) % 11), 24, 35);
  const handedness = pos === "G" ? (seed % 4 === 0 ? "R" : "L") : seed % 3 === 0 ? "R" : "L";
  const name = buildProspectName(seed + 430);
  return ensurePlayer(
    {
      name,
      pos,
      ovr,
      contract: Math.round((850000 + ovr * 82000 + Math.max(0, age - 25) * 42000) / 50000) * 50000,
      contractYears: age >= 32 ? 1 : 2,
      morale: 48 + (seed % 25),
      age,
      handedness,
      rookie: false,
      draftYear: null,
      potential: clamp(ovr + randInt(2, 10) - Math.max(0, age - 28), 58, 90),
      bio: `${name} is a veteran ${pos} searching for an NHL role.`
    },
    null
  );
}

function desiredContractTerm(player) {
  if (player.age <= 22) return randInt(2, 4);
  if (player.age <= 27 && player.ovr >= 77) return randInt(3, 6);
  if (player.age <= 31) return randInt(2, 4);
  return randInt(1, 2);
}

function projectedContractDemand(player) {
  const rolePremium = player.pos === "G" ? 1.08 : player.pos === "C" ? 1.04 : 1;
  const ageCurve = player.age <= 24 ? 1.03 : player.age >= 33 ? 0.9 : 1;
  const upside = clamp(((player.potential || player.ovr) - player.ovr) * 0.02 + 1, 0.86, 1.32);
  const personalityPremium = personalityContractMultiplier(player);
  const base =
    700000 +
    Math.max(0, player.ovr - 58) * 70000 +
    Math.max(0, player.ovr - 74) * 85000 +
    Math.max(0, player.ovr - 84) * 140000 +
    Math.max(0, player.morale - 55) * 5000;
  const raw = base * rolePremium * ageCurve * upside * personalityPremium;
  const band = contractBandForPlayer(player);
  return clamp(roundContract(raw), band.min, band.max);
}

export function estimateOverallFromAttributes(pos, attrs = {}) {
  if (pos === "G") {
    const reflexes = clamp(Number(attrs.reflexes) || 60, 35, 99);
    const positioning = clamp(Number(attrs.positioning) || 60, 35, 99);
    const reboundControl = clamp(Number(attrs.reboundControl) || 60, 35, 99);
    const puckTracking = clamp(Number(attrs.puckTracking) || 60, 35, 99);
    const endurance = clamp(Number(attrs.endurance) || 60, 35, 99);
    return clamp(Math.round(
      reflexes * 0.3 +
      positioning * 0.27 +
      reboundControl * 0.2 +
      puckTracking * 0.15 +
      endurance * 0.08
    ), 40, 99);
  }

  const shooting = clamp(Number(attrs.shooting) || 60, 35, 99);
  const passing = clamp(Number(attrs.passing) || 60, 35, 99);
  const skating = clamp(Number(attrs.skating) || 60, 35, 99);
  const defense = clamp(Number(attrs.defense) || 60, 35, 99);
  const physical = clamp(Number(attrs.physical) || 60, 35, 99);
  const faceoff = clamp(Number(attrs.faceoff) || 60, 35, 99);
  const discipline = clamp(Number(attrs.discipline) || 60, 35, 99);
  const endurance = clamp(Number(attrs.endurance) || 60, 35, 99);
  return clamp(Math.round(
    shooting * 0.21 +
    passing * 0.2 +
    skating * 0.19 +
    defense * 0.17 +
    physical * 0.1 +
    faceoff * 0.05 +
    discipline * 0.04 +
    endurance * 0.04
  ), 40, 99);
}

export function estimateContractFromProfile(player = {}) {
  const safeOvr = clamp(Number(player.ovr) || 65, 40, 99);
  const safe = {
    pos: player.pos || "C",
    age: clamp(Number(player.age) || 24, 18, 45),
    ovr: safeOvr,
    morale: clamp(Number(player.morale) || 55, 30, 99),
    potential: clamp(Number(player.potential) || safeOvr + 5, 50, 99)
  };
  return projectedContractDemand(safe);
}

function competitiveStage(team) {
  const pointsPct = currentSeasonPointsPct(team);
  if (pointsPct >= 0.63) return "contender";
  if (pointsPct <= 0.46) return "rebuild";
  return "retool";
}

function valueForTeam(player, team, mode = "trade") {
  const profile = competitiveStage(team);
  const ageUpside = player.age <= 24 ? 1.18 : player.age >= 33 ? 0.86 : 1;
  const potentialRoom = clamp((player.potential || player.ovr) - player.ovr, -8, 18);
  const upside = 1 + potentialRoom * 0.015;
  const contractEfficiency = clamp((player.ovr * 100000) / Math.max(650000, player.contract), 0.4, 1.35);
  const profileBias =
    profile === "contender"
      ? (player.ovr >= 77 ? 1.09 : 0.94) * (player.age >= 24 && player.age <= 31 ? 1.06 : 0.97)
      : profile === "rebuild"
        ? (player.age <= 24 ? 1.12 : 0.9)
        : 1;
  const attrKeys = player.pos === "G" ? GOALIE_ATTR_KEYS : SKATER_ATTR_KEYS;
  const attrs = weightedAverage(attrKeys.map((key) => player.attrs[key] || 55));
  const production = player.pos === "G"
    ? (player.stats.shotsAgainst ? player.stats.saves / Math.max(1, player.stats.shotsAgainst) : 0.905) * 80
    : (player.stats.p / Math.max(1, player.stats.gp || 1)) * 48;
  const modeScale = mode === "retention" ? 1.04 : 1;
  const personality = normalizePersonality(player.personality);
  const personalityScale =
    personality === "Leader"
      ? 1.04
      : personality === "Clutch"
        ? profile === "contender" ? 1.05 : 1.01
        : personality === "Mercenary"
          ? mode === "retention" ? 0.94 : 0.99
          : personality === "Hothead"
            ? 0.97
            : personality === "Loyal"
              ? mode === "retention" ? 1.06 : 1.01
              : 1;
  return (
    (player.ovr * 2.2 + attrs * 0.9 + production + (player.morale - 50) * 0.35) *
    ageUpside *
    upside *
    contractEfficiency *
    profileBias *
    modeScale *
    personalityScale
  );
}

function rebalanceFreeAgentPool(state, seedBase = 0) {
  const leagueTeams = 1 + state.aiTeams.length;
  const targetPool = clamp(Math.round(leagueTeams * 3.6), 96, 165);
  const maxPool = targetPool + 34;
  const minPool = targetPool - 18;

  state.freeAgents = normalizeRoster(state.freeAgents, null).filter((p) => !(p.age >= 38 && p.ovr < 70 && rand() < 0.75));
  if (state.freeAgents.length > maxPool) {
    state.freeAgents = state.freeAgents
      .slice()
      .sort((a, b) => a.ovr - b.ovr || b.age - a.age || (a.potential || 0) - (b.potential || 0))
      .slice(state.freeAgents.length - maxPool);
  }
  while (state.freeAgents.length < minPool) {
    state.freeAgents.push(generateVeteranFreeAgent(seedBase + state.freeAgents.length * 7 + state.seasonYear * 13));
  }
}

function processExpiringContractsForTeam(state, team, isUserTeam = false) {
  const roster = [...team.roster].sort((a, b) => b.ovr - a.ovr || (b.potential || b.ovr) - (a.potential || a.ovr));
  const counts = rosterCounts(roster);
  let payroll = teamPayroll(team);
  const keep = [];
  const walked = [];
  const retired = [];
  const renewed = [];
  const stage = competitiveStage(team);

  roster.forEach((player) => {
    const prevCap = player.contract;
    const retirementRoll = rand();
    if (player.age >= 38 && (player.ovr < 74 || retirementRoll < 0.62)) {
      counts[player.pos] = Math.max(0, (counts[player.pos] || 0) - 1);
      payroll -= prevCap;
      retired.push(player);
      return;
    }

    player.contractYears = clamp(Math.round(Number(player.contractYears) || 1) - 1, 0, 8);
    if (player.contractYears > 0) {
      keep.push(player);
      return;
    }

    const needBoost = (counts[player.pos] || 0) <= (TARGET_ROSTER_BY_POS[player.pos] || MIN_GAME_ROSTER[player.pos] || 1) ? 12 : 0;
    const demand = projectedContractDemand(player);
    const term = desiredContractTerm(player);
    const budgetCap = team.salaryCap || state.team.salaryCap;
    const affordable = payroll - prevCap + demand <= budgetCap;
    const keepThreshold = isUserTeam ? 70 : 76;
    const keepScore = valueForTeam(player, team, "retention") + needBoost + randInt(-12, 12);

    if (affordable && keepScore >= keepThreshold) {
      player.contract = demand;
      player.contractYears = term;
      payroll = payroll - prevCap + demand;
      renewed.push(player);
      keep.push(player);
      return;
    }

    counts[player.pos] = Math.max(0, (counts[player.pos] || 0) - 1);
    payroll -= prevCap;
    player.teamId = null;
    player.contract = demand;
    player.contractYears = Math.max(1, term - 1);
    player.morale = clamp(player.morale + randInt(-4, 2), 35, 94);
    walked.push(player);
  });

  team.roster = keep;
  return { walked, retired, renewed, stage };
}

function seasonRollover(state) {
  const completedSeason = Number(state.seasonYear) || 1;
  state.seasonYear = completedSeason + 1;
  state.seasonStartYear = (Number(state.seasonStartYear) || BASE_SEASON_START_YEAR) + 1;
  state.week = 1;
  state.phase = "Regular Season";
  state.playoffs = null;
  state.tradeOffers = [];
  resetLeagueSeasonRecords(state);
  state.calendar = buildSeasonCalendar([state.team, ...state.aiTeams], state.seasonStartYear);
  state.schedule = buildUserSchedule(state.team.id, state.calendar);
  state.currentDate = state.schedule[0]?.date || state.calendar?.[0]?.date || isoDateUTC(firstSeasonDate(state.seasonStartYear));

  const everyone = [...state.roster, ...state.aiTeams.flatMap((team) => team.roster), ...state.freeAgents];
  everyone.forEach((p) => {
    if ((Number(p.lastBirthdaySeason) || 0) < completedSeason) {
      p.age = clamp((Number(p.age) || 24) + 1, 18, 45);
      p.lastBirthdaySeason = completedSeason;
    }
    const age = p.age;
    const potential = p.potential || p.ovr || 70;
    const growthWindow = clamp(potential - p.ovr, -10, 18);
    let delta = 0;
    if (age <= 23) delta = randInt(0, 2) + (growthWindow > 5 ? 1 : 0);
    else if (age <= 28) delta = randInt(-1, 1) + (growthWindow > 6 ? 1 : 0);
    else if (age <= 32) delta = randInt(-2, 1);
    else delta = -randInt(1, 3);
    const seasonalOvrCeiling = clamp(playerDevelopmentCeiling(p) + (age <= 23 ? 1 : 0), 45, 99);
    p.ovr = clamp(Math.min(p.ovr + delta, seasonalOvrCeiling), 45, 99);

    const keys = p.pos === "G" ? GOALIE_ATTR_KEYS : SKATER_ATTR_KEYS;
    keys.forEach((key) => {
      const decline = age >= 34 && rand() < 0.35 ? 1 : 0;
      const growth = age <= 24 && rand() < 0.45 ? 1 : 0;
      const jitter = rand() < 0.22 ? randInt(-1, 1) : 0;
      const attrCap = playerAttributeCeiling(p, key, seasonalOvrCeiling);
      p.attrs[key] = clamp(p.attrs[key] + growth - decline + jitter, 35, attrCap);
    });
    adjustPlayerOverall(p);
    if (p.ovr > seasonalOvrCeiling) p.ovr = seasonalOvrCeiling;
    p.stats = { ...BLANK_STATS };
  });

  const userTeamProxy = { ...state.team, roster: [...state.roster] };
  const userMarket = processExpiringContractsForTeam(state, userTeamProxy, true);
  state.roster = normalizeRoster(userTeamProxy.roster, state.team.id);
  state.freeAgents.push(...userMarket.walked.map((p) => ({ ...p })));

  let leagueWalked = userMarket.walked.length;
  let leagueRetired = userMarket.retired.length;
  let leagueRenewed = userMarket.renewed.length;

  state.aiTeams = state.aiTeams.map((team) => {
    const result = processExpiringContractsForTeam(state, team, false);
    leagueWalked += result.walked.length;
    leagueRetired += result.retired.length;
    leagueRenewed += result.renewed.length;
    if (result.walked.length) state.freeAgents.push(...result.walked.map((p) => ({ ...p })));
    return {
      ...team,
      roster: team.roster
    };
  });

  state.freeAgents = normalizeRoster(state.freeAgents, null).filter((p) => !(p.age >= 39 && p.ovr < 68 && rand() < 0.72));

  const rookiePositions = ["C", "LW", "RW", "D", "D", "G"];
  const rookieCount = clamp(Math.round((1 + state.aiTeams.length) * 1.55), 36, 60);
  let rookieAdded = 0;
  for (let i = 0; i < rookieCount; i += 1) {
    const prospect = ensurePlayer(
      generateProspect(i + state.seasonYear * 43, rookiePositions[i % rookiePositions.length], state.seasonStartYear),
      null
    );
    state.freeAgents.push(prospect);
    rookieAdded += 1;
  }

  rebalanceFreeAgentPool(state, state.seasonYear * 101);

  state.roster = ensureRosterDepth(state.roster, state.team.id, state.team.name);
  state.aiTeams = state.aiTeams.map((team) => ({
    ...team,
    roster: ensureRosterDepth(team.roster, team.id, team.name)
  }));
  enforceLeagueSalaryCap(state);
  state.lineup = sanitizeLineup(state.roster, state.lineup);
  state.teamLeadership = normalizeTeamLeadership(state.teamLeadership, state.roster);
  state.aiTeams = state.aiTeams.map((team) => ({
    ...team,
    leadership: normalizeTeamLeadership(team.leadership, team.roster)
  }));

  state.business = normalizeBusiness(state.business, state.team);
  state.business.seasonLedger = { revenue: 0, expenses: 0, net: 0 };
  const lockStart = gameDayTick(state);
  state.business.priceLocks = {
    ticketUntil: lockStart,
    merchUntil: lockStart,
    concessionUntil: lockStart,
    capacityUntil: lockStart
  };

  const rivalry = ensureRivalryState(state);
  rivalry.user.pending = null;
  rivalry.user.promptCooldown = {};
  rivalry.user.active = rivalry.user.active.map((entry) => ({
    ...entry,
    intensity: clamp((Number(entry.intensity) || 50) - 10, 20, 100),
    drought: 0
  }));
  Object.keys(rivalry.ai).forEach((teamId) => {
    rivalry.ai[teamId] = (rivalry.ai[teamId] || [])
      .map((entry) => ({
        ...entry,
        intensity: clamp((Number(entry.intensity) || 50) - 8, 20, 100),
        drought: 0
      }))
      .slice(0, MAX_ACTIVE_RIVALS);
  });

  state.recordsBook = normalizeRecordsBook(state.recordsBook);
  state.recordsBook.currentWinStreak = 0;

  refreshTradeBlock(state);
  refreshBusinessGuidance(state);

  const seasonTag = `${state.seasonStartYear}-${String(state.seasonStartYear + 1).slice(-2)}`;
  state.inbox.unshift(`Season ${seasonTag} begins. Rookies added: ${rookieAdded}, contract renewals: ${leagueRenewed}, UFA entries: ${leagueWalked}, retirements: ${leagueRetired}.`);
  pushNewsHeadline(
    state,
    state.currentDate || null,
    "season",
    `Season ${seasonTag} opens. Rookies added: ${rookieAdded}, UFA entries: ${leagueWalked}, retirements: ${leagueRetired}.`,
    { importance: 3 }
  );
  [state.team, ...state.aiTeams].forEach((team) => {
    pushFranchiseHistory(
      state,
      team.id,
      state.currentDate || null,
      "season",
      `${team.name} opened the ${seasonTag} campaign.`,
      { importance: 2 }
    );
  });
}

function calculateTradeValue(player) {
  const pseudoTeam = {
    roster: [player],
    points: 0,
    gamesPlayed: 1,
    salaryCap: 88000000
  };
  return valueForTeam(player, pseudoTeam, "trade");
}

function teamNeedsPosition(team, pos) {
  const counts = rosterCounts(team.roster);
  return (counts[pos] || 0) < (TARGET_ROSTER_BY_POS[pos] || MIN_GAME_ROSTER[pos] || 1);
}

function positionNeedDelta(team, pos) {
  const counts = rosterCounts(team.roster);
  const target = TARGET_ROSTER_BY_POS[pos] || MIN_GAME_ROSTER[pos] || 1;
  return target - (counts[pos] || 0);
}

function processWaivers(state) {
  if (!Array.isArray(state.waiverWire) || !state.waiverWire.length) return;

  const remaining = [];
  state.waiverWire.forEach((entry) => {
    if (entry.expiresWeek > state.week) {
      remaining.push(entry);
      return;
    }

    const interested = state.aiTeams
      .filter((team) => teamNeedsPosition(team, entry.player.pos))
      .filter((team) => teamPayroll(team) + entry.player.contract <= (team.salaryCap || state.team.salaryCap))
      .sort((a, b) => a.wins - b.wins);

    const claimer = interested[0];
    if (claimer) {
      entry.player.teamId = claimer.id;
      claimer.roster.push(entry.player);
      ensureIncomingJerseyNumbers(claimer.roster, [entry.player.id], claimer.id.length * 41 + state.week);
      assignJerseyNumbers(claimer.roster, claimer.id.length * 41 + state.week);
      state.inbox.unshift(`${claimer.name} claimed ${entry.player.name} off waivers.`);
    } else {
      state.freeAgents.push(entry.player);
      state.inbox.unshift(`${entry.player.name} cleared waivers and became a free agent.`);
    }
  });

  state.waiverWire = remaining;
}

function refreshTradeBlock(state) {
  const block = [];
  state.aiTeams.forEach((team) => {
    const counts = rosterCounts(team.roster);
    const candidates = team.roster
      .filter((p) => !(p.pos === "G" && (counts.G || 0) <= 2))
      .sort((a, b) => {
        const aVal = valueForTeam(a, team, "trade");
        const bVal = valueForTeam(b, team, "trade");
        const aSurplus = (counts[a.pos] || 0) - (TARGET_ROSTER_BY_POS[a.pos] || MIN_GAME_ROSTER[a.pos] || 1);
        const bSurplus = (counts[b.pos] || 0) - (TARGET_ROSTER_BY_POS[b.pos] || MIN_GAME_ROSTER[b.pos] || 1);
        return (aVal - aSurplus * 14) - (bVal - bSurplus * 14);
      })
      .slice(0, 4);
    if (candidates.length) {
      block.push({
        teamId: team.id,
        playerId: pick(candidates).id
      });
    }
  });
  state.tradeBlock = block;
}

function usAttacksRightForPeriod(period) {
  return Number(period) % 2 === 1;
}

function teamAttacksRight(team, usAttacksRight) {
  return team === "us" ? usAttacksRight : !usAttacksRight;
}

function orientX(x, attacksRight) {
  return attacksRight ? x : 100 - x;
}

function isBehindNetLane(lane = "") {
  return lane === "behind-left" || lane === "behind-right";
}

function passTextByLane(passer, receiver, laneName = "middle") {
  if (isBehindNetLane(laneName)) {
    if (passer?.pos === "G") return `${passer.name} leaves the crease, settles it behind the net, and moves it to ${receiver.name}.`;
    return `${passer.name} wheels behind the net and feeds ${receiver.name}.`;
  }
  if (laneName === "cycle") return `${passer.name} passes down low to ${receiver.name} to keep the cycle alive.`;
  if (laneName === "left" || laneName === "right") return `${passer.name} banks a pass off the wall to ${receiver.name}.`;
  return `${passer.name} sends a pass to ${receiver.name} through the middle.`;
}

function roleCoords(role, attacksRight, zone, context = {}) {
  const xTemplates = {
    offensive: {
      G: RINK_MODEL.goalLineLeftX + 0.8,
      D1: RINK_MODEL.blueLineRightX - 6,
      D2: RINK_MODEL.blueLineRightX - 2,
      C: RINK_MODEL.offensiveFaceoffRightX - 6,
      LW: RINK_MODEL.offensiveFaceoffRightX + 3,
      RW: RINK_MODEL.offensiveFaceoffRightX + 1
    },
    neutral: {
      G: RINK_MODEL.goalLineLeftX + 0.8,
      D1: RINK_MODEL.blueLineLeftX - 5,
      D2: RINK_MODEL.blueLineLeftX + 2,
      C: RINK_MODEL.centerLineX,
      LW: RINK_MODEL.neutralFaceoffRightX + 5,
      RW: RINK_MODEL.blueLineRightX + 4
    },
    defensive: {
      G: RINK_MODEL.goalLineLeftX + 0.8,
      D1: RINK_MODEL.goalLineLeftX + 8,
      D2: RINK_MODEL.goalLineLeftX + 15,
      C: RINK_MODEL.goalLineLeftX + 23,
      LW: RINK_MODEL.goalLineLeftX + 31,
      RW: RINK_MODEL.goalLineLeftX + 35
    }
  };

  const topWall = clamp(RINK_MODEL.offensiveFaceoffTopY - 15, MIN_Y + 0.4, 16);
  const bottomWall = 100 - topWall;
  const yTemplates = {
    left: {
      G: 50,
      D1: RINK_MODEL.neutralFaceoffTopY + 2,
      D2: RINK_MODEL.neutralFaceoffBottomY - 5,
      C: RINK_MODEL.neutralFaceoffTopY + 12,
      LW: topWall,
      RW: RINK_MODEL.neutralFaceoffBottomY - 8
    },
    right: {
      G: 50,
      D1: RINK_MODEL.neutralFaceoffTopY + 4,
      D2: RINK_MODEL.neutralFaceoffBottomY - 2,
      C: RINK_MODEL.neutralFaceoffBottomY - 12,
      LW: RINK_MODEL.neutralFaceoffTopY + 8,
      RW: bottomWall
    },
    middle: {
      G: 50,
      D1: RINK_MODEL.neutralFaceoffTopY + 8,
      D2: RINK_MODEL.neutralFaceoffBottomY - 8,
      C: 50,
      LW: RINK_MODEL.offensiveFaceoffTopY + 5,
      RW: RINK_MODEL.offensiveFaceoffBottomY - 5
    },
    cycle: {
      G: 50,
      D1: RINK_MODEL.offensiveFaceoffTopY - 2,
      D2: RINK_MODEL.offensiveFaceoffBottomY + 2,
      C: 50,
      LW: topWall,
      RW: bottomWall
    },
    "behind-left": {
      G: 50,
      D1: RINK_MODEL.offensiveFaceoffTopY + 3,
      D2: RINK_MODEL.offensiveFaceoffBottomY - 5,
      C: 47,
      LW: clamp(RINK_MODEL.offensiveFaceoffTopY + 11, MIN_Y + 0.4, 40),
      RW: RINK_MODEL.offensiveFaceoffBottomY - 8
    },
    "behind-right": {
      G: 50,
      D1: RINK_MODEL.offensiveFaceoffTopY + 5,
      D2: RINK_MODEL.offensiveFaceoffBottomY - 3,
      C: 53,
      LW: RINK_MODEL.offensiveFaceoffTopY + 8,
      RW: clamp(RINK_MODEL.offensiveFaceoffBottomY - 11, 60, MAX_Y - 0.4)
    }
  };

  const lane = yTemplates[context.lane] ? context.lane : "middle";
  const behindLane = isBehindNetLane(lane);
  let x = xTemplates[zone]?.[role] ?? xTemplates.neutral.C;
  if (behindLane && zone !== "neutral") {
    if (zone === "offensive") {
      if ((lane === "behind-left" && role === "LW") || (lane === "behind-right" && role === "RW")) {
        x = RINK_MODEL.goalLineRightX + 2.2;
      } else if (role === "C") {
        x = RINK_MODEL.goalLineRightX - 3.3;
      } else if (role.startsWith("D")) {
        x = role === "D1" ? RINK_MODEL.blueLineRightX - 8 : RINK_MODEL.blueLineRightX - 3;
      } else if (role === "LW" || role === "RW") {
        x = RINK_MODEL.goalLineRightX - 1.2;
      }
    } else if (zone === "defensive") {
      if ((lane === "behind-left" && role === "LW") || (lane === "behind-right" && role === "RW")) {
        x = RINK_MODEL.goalLineLeftX - 1.6;
      } else if (role.startsWith("D")) {
        x = role === "D1" ? RINK_MODEL.goalLineLeftX + 2.8 : RINK_MODEL.goalLineLeftX + 6.6;
      } else if (role === "C") {
        x = RINK_MODEL.goalLineLeftX + 11;
      } else if (role === "LW" || role === "RW") {
        x = RINK_MODEL.goalLineLeftX + 9.2;
      }
    }
  }
  const y = yTemplates[lane][role] ?? yTemplates.middle.C;
  return clampToRink(orientX(x, attacksRight), y);
}

function getFaceoffSpot(attackingTeam, zone, lane, usAttacksRight = true) {
  const attackingRight = teamAttacksRight(attackingTeam, usAttacksRight);
  const topLane = lane === "left" || lane === "behind-left" || (lane === "cycle" && rand() < 0.5);
  const neutralY = topLane ? RINK_MODEL.neutralFaceoffTopY : RINK_MODEL.neutralFaceoffBottomY;
  const endZoneY = topLane ? RINK_MODEL.offensiveFaceoffTopY : RINK_MODEL.offensiveFaceoffBottomY;

  if (zone === "center") return { x: 50, y: 50 };
  if (zone === "neutral") {
    return clampToRink(
      attackingRight ? RINK_MODEL.neutralFaceoffRightX : RINK_MODEL.neutralFaceoffLeftX,
      neutralY
    );
  }
  if (zone === "offensive") {
    return clampToRink(
      attackingRight ? RINK_MODEL.offensiveFaceoffRightX : RINK_MODEL.offensiveFaceoffLeftX,
      endZoneY
    );
  }
  return clampToRink(
    attackingRight ? RINK_MODEL.offensiveFaceoffLeftX : RINK_MODEL.offensiveFaceoffRightX,
    endZoneY
  );
}

function clampX(x) {
  return clamp(Number(x) || 50, MIN_X, MAX_X);
}

function clampY(y, x = 50, marginY = EDGE_MARGIN_Y) {
  const { yMin, yMax } = verticalBoardLimits(clampX(x), marginY);
  return clamp(Number(y) || 50, yMin, yMax);
}

function jitterPosition(x, y, spreadX, spreadY, marginY = EDGE_MARGIN_Y) {
  return clampToRink(
    x + randInt(-spreadX, spreadX),
    y + randInt(-spreadY, spreadY),
    marginY
  );
}

function buildFrame(usUnit, oppUnit, attackingTeam, zone, actorId, context = {}, usAttacksRight = true) {
  const markers = [];

  const toZone = (team) => {
    if (zone === "neutral") return "neutral";
    if (attackingTeam === team) return "offensive";
    return "defensive";
  };

  usUnit.forEach((entry) => {
    const pos = roleCoords(entry.role, teamAttacksRight("us", usAttacksRight), toZone("us"), context);
    const jittered = jitterPosition(
      pos.x,
      pos.y,
      entry.role === "G" ? 1 : 6,
      entry.role === "G" ? 1 : 11
    );
    markers.push({
      id: entry.player.id,
      name: entry.player.name,
      team: "us",
      role: entry.role,
      number: entry.player.number,
      x: jittered.x,
      y: jittered.y,
      highlight: entry.player.id === actorId
    });
  });

  oppUnit.forEach((entry) => {
    const pos = roleCoords(entry.role, teamAttacksRight("opp", usAttacksRight), toZone("opp"), context);
    const jittered = jitterPosition(
      pos.x,
      pos.y,
      entry.role === "G" ? 1 : 6,
      entry.role === "G" ? 1 : 11
    );
    markers.push({
      id: entry.player.id,
      name: entry.player.name,
      team: "opp",
      role: entry.role,
      number: entry.player.number,
      x: jittered.x,
      y: jittered.y,
      highlight: entry.player.id === actorId
    });
  });

  let faceoffSpot = null;
  if (context.faceoffSpot) {
    faceoffSpot = clampToRink(context.faceoffSpot.x, context.faceoffSpot.y, EDGE_MARGIN_Y + 0.4);
    markers.forEach((m) => {
      if (m.role === "G") return;
      const attacksRight = teamAttacksRight(m.team, usAttacksRight);
      const teamSide = attacksRight ? -1 : 1;
      const roleSide = attacksRight ? 1 : -1;
      let xOffset = 0;
      let yOffset = 0;
      const isFaceoffCenter = m.id === context.faceoffWinnerId || m.id === context.faceoffLoserId;
      if (isFaceoffCenter) {
        xOffset = teamSide * 1.25;
        yOffset = randInt(-1, 1) * 0.35;
      } else if (m.role === "C") {
        xOffset = teamSide * 2.1;
        yOffset = randInt(-2, 2) * 0.6;
      } else if (m.role === "LW") {
        xOffset = teamSide * 4.8;
        yOffset = roleSide * -8 + randInt(-2, 2);
      } else if (m.role === "RW") {
        xOffset = teamSide * 4.8;
        yOffset = roleSide * 8 + randInt(-2, 2);
      } else if (m.role === "D1") {
        xOffset = teamSide * 8.6;
        yOffset = roleSide * -13 + randInt(-2, 2);
      } else if (m.role === "D2") {
        xOffset = teamSide * 8.6;
        yOffset = roleSide * 13 + randInt(-2, 2);
      }
      const clamped = clampToRink(faceoffSpot.x + xOffset, faceoffSpot.y + yOffset);
      m.x = clamped.x;
      m.y = clamped.y;
    });

    const actorMarker = markers.find((m) => m.id === actorId);
    if (actorMarker && actorMarker.role !== "C") {
      actorMarker.x = clampX(faceoffSpot.x + randInt(-1, 1));
      actorMarker.y = clampY(faceoffSpot.y + randInt(-1, 1), actorMarker.x);
    }
  }

  if (!faceoffSpot && isBehindNetLane(context.lane)) {
    const actorMarker = markers.find((m) => m.id === actorId);
    if (actorMarker) {
      const actorZone = toZone(actorMarker.team);
      if (actorZone !== "neutral") {
        const attacksRight = teamAttacksRight(actorMarker.team, usAttacksRight);
        const behindXTemplate = actorZone === "offensive"
          ? RINK_MODEL.goalLineRightX + 2.4
          : RINK_MODEL.goalLineLeftX - 2.2;
        const behindYTemplate = context.lane === "behind-left" ? 38 : 62;
        const snap = clampToRink(orientX(behindXTemplate, attacksRight), behindYTemplate, EDGE_MARGIN_Y + 0.8);
        actorMarker.x = snap.x;
        actorMarker.y = actorMarker.role === "G"
          ? clampY(50 + randInt(-4, 4), snap.x, EDGE_MARGIN_Y + 0.8)
          : snap.y;
      }
    }
  }

  const actor = markers.find((m) => m.id === actorId) || markers[0] || { x: 50, y: 50 };
  const puck = faceoffSpot
    ? clampToRink(faceoffSpot.x, faceoffSpot.y, EDGE_MARGIN_Y + 0.8)
    : clampToRink(actor.x + randInt(-3, 3), actor.y + randInt(-3, 3), EDGE_MARGIN_Y + 0.8);

  return {
    markers,
    puck,
    zone
  };
}

function buildShotPath(frame, shootingTeam, shooterId, lane = "middle", outcome = "shot", goalieId = null, usAttacksRight = true) {
  if (!frame || !Array.isArray(frame.markers)) return null;
  const shooter = frame.markers.find((m) => m.id === shooterId);
  if (!shooter) return null;

  const goalMouthHalf = Math.max(1.4, RINK_MODEL.netWidthY / 2 - 0.5);
  const shootingRight = teamAttacksRight(shootingTeam, usAttacksRight);
  let targetX = shootingRight ? RINK_MODEL.goalLineRightX - 0.32 : RINK_MODEL.goalLineLeftX + 0.32;
  let targetY = 50;

  if (outcome === "goal") {
    targetY = 50 + randInt(-100, 100) * 0.01 * goalMouthHalf;
  } else {
    const goalieMarker = goalieId ? frame.markers.find((m) => m.id === goalieId) : null;
    if (goalieMarker) {
      targetX = goalieMarker.x;
      targetY = goalieMarker.y;
    } else {
      const laneBiasY = lane === "left" ? -5 : lane === "right" ? 5 : lane === "cycle" ? (rand() < 0.5 ? -4 : 4) : 0;
      targetY = 50 + laneBiasY + clamp((shooter.y - 50) * 0.16, -9, 9) + randInt(-4, 4);
      targetX += shootingRight ? -0.15 : 0.15;
    }
  }

  const target = clampToRink(targetX, targetY, EDGE_MARGIN_Y + 0.8);
  return {
    from: { x: shooter.x, y: shooter.y },
    to: target,
    team: shootingTeam
  };
}

function chooseAssist(unit, scorerId) {
  const candidates = unit.filter((entry) => entry.role !== "G" && entry.player.id !== scorerId);
  if (!candidates.length || rand() < 0.22) return null;
  return pick(candidates).player;
}

function chooseSkater(unit, keyA, keyB) {
  const skaters = unit.filter((entry) => entry.role !== "G").map((entry) => entry.player);
  if (!skaters.length) return unit[0].player;

  const weights = skaters.map((p) => {
    const a = p.attrs[keyA] || 55;
    const b = p.attrs[keyB] || 55;
    const fatiguePenalty = clamp((p._gameFatigue || 0) * 0.25, 0, 12);
    return Math.max(1, a * 0.6 + b * 0.4 - fatiguePenalty + randInt(-6, 6));
  });

  const total = weights.reduce((sum, v) => sum + v, 0);
  let draw = rand() * total;
  for (let i = 0; i < skaters.length; i += 1) {
    draw -= weights[i];
    if (draw <= 0) return skaters[i];
  }

  return skaters[0];
}

function roleForPlayer(unit, playerId) {
  return unit.find((entry) => entry.player.id === playerId)?.role || "C";
}

function isOffWing(role, handedness) {
  if (role === "LW") return handedness === "R";
  if (role === "RW") return handedness === "L";
  return false;
}

function isStrongSide(role, handedness) {
  if (role === "LW") return handedness === "L";
  if (role === "RW") return handedness === "R";
  if (role === "D1") return handedness === "L";
  if (role === "D2") return handedness === "R";
  return false;
}

function handednessPassModifier(role, handedness, lane) {
  const strong = isStrongSide(role, handedness);
  const offWing = isOffWing(role, handedness);
  if (isBehindNetLane(lane)) {
    return strong ? 0.03 : offWing ? 0.01 : 0;
  }
  if (lane === "left" || lane === "right") {
    return strong ? 0.04 : -0.01;
  }
  if (lane === "cycle") {
    return strong ? 0.03 : offWing ? 0.005 : 0;
  }
  if (lane === "middle") {
    return offWing ? 0.015 : 0;
  }
  return 0;
}

function handednessShotQualityBonus(role, handedness, lane) {
  const strong = isStrongSide(role, handedness);
  const offWing = isOffWing(role, handedness);
  if (role === "LW" || role === "RW") {
    if (offWing && (lane === "middle" || lane === "cycle")) return 3.4;
    if (strong && (lane === "left" || lane === "right")) return 1.3;
    if (offWing) return 1.5;
  }
  if (role === "D1" || role === "D2") {
    if (strong && (lane === "left" || lane === "right")) return 1.9;
    if (!strong && lane === "middle") return 1.2;
  }
  if (role === "C") return handedness === "L" ? 0.2 : 0.1;
  return 0;
}

function applyShiftFatigue(unit, seconds) {
  unit.forEach((entry) => {
    const p = entry.player;
    const endu = p.attrs.endurance || 60;
    const roleLoad = entry.role === "G" ? 0.24 : 1;
    const gain = (seconds / 15) * clamp((68 - endu) / 12, 0.2, 2.2) * roleLoad;
    p._gameFatigue = clamp((p._gameFatigue || 0) + gain, 0, 40);
  });
}

function recoverBenchFatigue(roster, onIce) {
  const onIceIds = new Set(onIce.map((entry) => entry.player.id));
  roster.forEach((p) => {
    if (onIceIds.has(p.id)) return;
    p._gameFatigue = clamp((p._gameFatigue || 0) - 1.6, 0, 40);
  });
}

function registerGoal({ stats, usUnit, oppUnit, scorer, assist, scoringTeam, isPowerPlay }) {
  if (scoringTeam === "us") {
    stats.goalsFor += 1;
    if (isPowerPlay) stats.ppGoalsFor += 1;
  } else {
    stats.goalsAgainst += 1;
    if (isPowerPlay) stats.ppGoalsAgainst += 1;
  }

  addPoint(scorer, "g");
  addPoint(assist, "a");
  if (!isPowerPlay) addEvenStrengthPlusMinus(usUnit, oppUnit, scoringTeam);
}

function buildPlayerStates(usUnit, oppUnit, { attackingTeam, zone, actorId, secondaryId = null, type = "play" }) {
  const states = {};
  const addStates = (unit, team) => {
    unit.forEach((entry) => {
      const p = entry.player;
      const attacking = team === attackingTeam;
      let intent = attacking ? "Create offense" : "Defend rush";
      let objective = attacking ? "Support puck carrier" : "Protect slot";

      if (entry.role === "G") {
        intent = attacking ? "Prepare breakout support" : "Track puck and control rebound";
        objective = "Protect net front";
      }
      if (entry.role.startsWith("D") && attacking) objective = "Hold line / cycle support";
      if (entry.role.startsWith("D") && !attacking) objective = "Box out and block lanes";
      if (entry.role === "C" && attacking) objective = "Drive middle lane";
      if (entry.role === "C" && !attacking) objective = "Cover high slot";

      let action = attacking ? "Positioning for attack" : "Positioning defensively";
      if (p.id === actorId) {
        action =
          type === "shot" ? "Taking a shot"
          : type === "goal" ? "Finishing scoring chance"
          : type === "pass" ? "Distributing the puck"
          : type === "takeaway" ? "Stealing possession"
          : type === "penalty" ? "Serving minor penalty"
          : type === "hit" ? "Delivering body check"
          : "Driving the play";
      } else if (p.id === secondaryId) {
        action = type === "pass" ? "Receiving pass option" : "Supporting immediate play";
      }

      states[p.id] = {
        team,
        role: entry.role,
        zone,
        intent,
        objective,
        action
      };
    });
  };

  addStates(usUnit, "us");
  addStates(oppUnit, "opp");
  return states;
}

function createEvent({ period, clock, team, type, text, actor, secondaryActor = null, frame, playerStates = {} }) {
  return {
    period,
    clock,
    team,
    type,
    text,
    actorId: actor?.id || null,
    actorName: actor?.name || null,
    secondaryActorId: secondaryActor?.id || null,
    secondaryActorName: secondaryActor?.name || null,
    playerStates,
    frame
  };
}

function buildShotEvent({
  period,
  clock,
  shootingTeam,
  shooter,
  goalie,
  quality,
  usUnit,
  oppUnit,
  stats,
  zone,
  context = {},
  usAttacksRight = true,
  isPowerPlay = false
}) {
  const shooterFatigue = shooter._gameFatigue || 0;
  const goalieFatigue = goalie._gameFatigue || 0;

  const shooterFinishing = shooter.attrs.shooting * 0.56 + shooter.attrs.skating * 0.18 + shooter.attrs.passing * 0.1;
  const goalieSkill = goalie.attrs.reflexes * 0.42 + goalie.attrs.positioning * 0.34 + goalie.attrs.reboundControl * 0.24;

  const scoreChance = clamp(
    SHOT_GOAL_BASE_CHANCE
      + (quality + shooterFinishing - goalieSkill - shooterFatigue * 0.42 + goalieFatigue * 0.12) * SHOT_GOAL_DIFF_SCALE,
    SHOT_GOAL_MIN,
    SHOT_GOAL_MAX
  );

  shooter.stats.shots += 1;
  if (shootingTeam === "us") stats.shotsFor += 1;
  else stats.shotsAgainst += 1;

  goalie.stats.shotsAgainst += 1;
  const isGoal = rand() < scoreChance;
  const frame = buildFrame(usUnit, oppUnit, shootingTeam, zone, shooter.id, context, usAttacksRight);
  frame.shotPath = buildShotPath(
    frame,
    shootingTeam,
    shooter.id,
    context.lane || "middle",
    isGoal ? "goal" : "shot",
    goalie.id,
    usAttacksRight
  );
  const playerStates = buildPlayerStates(usUnit, oppUnit, {
    attackingTeam: shootingTeam,
    zone,
    actorId: shooter.id,
    secondaryId: goalie.id,
    type: "shot"
  });

  if (isGoal) {
    goalie.stats.goalsAgainst += 1;

    const assist = shootingTeam === "us" ? chooseAssist(usUnit, shooter.id) : chooseAssist(oppUnit, shooter.id);
    registerGoal({
      stats,
      usUnit,
      oppUnit,
      scorer: shooter,
      assist,
      scoringTeam: shootingTeam,
      isPowerPlay
    });

    const assistText = assist ? ` Assist: ${assist.name}.` : "";
    const specialTeamsText = isPowerPlay ? " Power play goal." : "";

    return createEvent({
      period,
      clock,
      team: shootingTeam,
      type: "goal",
      actor: shooter,
      secondaryActor: assist,
      playerStates,
      frame,
      text: `${shooter.name} beats ${goalie.name}. GOAL.${assistText}${specialTeamsText}`
    });
  }

  goalie.stats.saves += 1;
  return createEvent({
    period,
    clock,
    team: shootingTeam,
    type: "shot",
    actor: shooter,
    secondaryActor: goalie,
    playerStates,
    frame,
    text: `${shooter.name} ${pick(EVENT_VERBS.save)}, denied by ${goalie.name}.`
  });
}

function resolveOpponent(state, opponentId) {
  return state.aiTeams.find((t) => t.id === opponentId) || state.aiTeams[0];
}

function setGameFlags(roster) {
  roster.forEach((p) => {
    p._gameFatigue = 0;
    delete p._outForGame;
  });
}

function clearGameFlags(roster) {
  roster.forEach((p) => {
    delete p._gameFatigue;
    delete p._outForGame;
  });
}

function simulateMatchDetailed(state, opponentTeam, gameContext = {}) {
  const usProfile = rosterProfile(state.roster);
  const oppProfile = rosterProfile(opponentTeam.roster);

  const usCtx = buildTeamContext(state.roster, state.lineup, state.teamLeadership);
  const oppCtx = buildTeamContext(opponentTeam.roster, null, opponentTeam.leadership);
  const usLeaders = leadershipContext(state.roster, usCtx.leadership);
  const oppLeaders = leadershipContext(opponentTeam.roster, oppCtx.leadership);
  const leadershipEdge = usLeaders.composure - oppLeaders.composure;
  const rivalryGame = Boolean(gameContext.rivalryGame);
  const userHome = Boolean(gameContext.userHome);
  const homeTeam = userHome ? state.team : opponentTeam;
  const arenaIdentity = arenaIdentityForTeam(homeTeam);
  const crowdSwingRaw = ((Number(homeTeam?.fanSupport) || 55) - 50) * 0.08 + (rivalryGame ? 2.4 : 0);
  const crowdSwing = clamp(crowdSwingRaw * (userHome ? 1 : -1), -6, 6);

  setGameFlags(state.roster);
  setGameFlags(opponentTeam.roster);

  const usStarter = usCtx.goalies[0];
  const oppStarter = oppCtx.goalies[0];
  usStarter.stats.starts += 1;
  oppStarter.stats.starts += 1;

  const stats = {
    shotsFor: 0,
    shotsAgainst: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    hitsFor: 0,
    hitsAgainst: 0,
    penaltiesFor: 0,
    penaltiesAgainst: 0,
    ppGoalsFor: 0,
    ppGoalsAgainst: 0,
    faceoffsFor: 0,
    faceoffsAgainst: 0,
    takeawaysFor: 0,
    takeawaysAgainst: 0,
    giveawaysFor: 0,
    giveawaysAgainst: 0,
    passesFor: 0,
    passesAgainst: 0,
    passAttemptsFor: 0,
    passAttemptsAgainst: 0
  };

  const events = [];
  const injuries = [];
  let shift = 0;
  let shiftTimeRemaining = randInt(34, 52);
  const activePenalties = { us: [], opp: [] };
  let currentPossessionTeam = null;
  const possessionFlow = {
    us: { carrierId: null, chain: 0, lane: "middle" },
    opp: { carrierId: null, chain: 0, lane: "middle" }
  };

  const resetFlow = (team) => {
    possessionFlow[team] = { carrierId: null, chain: 0, lane: "middle" };
  };

  const recordPossession = (team, playerId, laneName = "middle", chainAdvance = false) => {
    const prev = possessionFlow[team];
    possessionFlow[team] = {
      carrierId: playerId || prev.carrierId,
      chain: chainAdvance ? clamp(prev.chain + 1, 0, 6) : 0,
      lane: laneName || prev.lane || "middle"
    };
  };

  const drainPenalties = (delta) => {
    activePenalties.us = activePenalties.us
      .map((penalty) => ({ ...penalty, seconds: Math.max(0, (Number(penalty.seconds) || 0) - delta) }))
      .filter((penalty) => penalty.seconds > 0);
    activePenalties.opp = activePenalties.opp
      .map((penalty) => ({ ...penalty, seconds: Math.max(0, (Number(penalty.seconds) || 0) - delta) }))
      .filter((penalty) => penalty.seconds > 0);
  };

  const addPenalty = (team, seconds, major = false, playerId = null) => {
    activePenalties[team].push({
      seconds: Math.max(30, Number(seconds) || 120),
      major: Boolean(major),
      playerId: Number.isFinite(Number(playerId)) ? Number(playerId) : null
    });
  };

  const addMinorPenalty = (team, playerId = null) => {
    addPenalty(team, 120, false, playerId);
  };

  const addMajorPenalty = (team, playerId = null) => {
    addPenalty(team, 300, true, playerId);
  };

  const clearMinorOnGoal = (team) => {
    if (!activePenalties[team].length) return;
    const sorted = [...activePenalties[team]].sort((a, b) => (a.major === b.major ? a.seconds - b.seconds : Number(a.major) - Number(b.major)));
    const idx = sorted.findIndex((penalty) => !penalty.major);
    if (idx === -1) return;
    sorted.splice(idx, 1);
    activePenalties[team] = sorted;
  };

  const skatersForTeam = (team) => {
    const penalized = Math.min(2, activePenalties[team].length);
    return 5 - penalized;
  };

  const penaltyStackDepth = (team) => Math.min(2, activePenalties[team].length);
  const stackedPenaltyRiskModifier = (team) => {
    const depth = penaltyStackDepth(team);
    if (depth <= 0) return 1;
    if (depth === 1) return 0.2;
    return 0.06;
  };

  const applyPenaltySkaterReduction = (unit, team) => {
    const penaltyStack = activePenalties[team];
    if (!Array.isArray(penaltyStack) || !penaltyStack.length) return unit;
    const toSit = Math.min(2, penaltyStack.length);
    if (toSit <= 0) return unit;

    const goalie = unit.find((entry) => entry.role === "G") || null;
    const remainingSkaters = unit.filter((entry) => entry.role !== "G");
    if (!remainingSkaters.length) return unit;

    let sat = 0;
    const penalizedIds = penaltyStack
      .map((penalty) => Number(penalty.playerId))
      .filter((id) => Number.isFinite(id));
    penalizedIds.forEach((id) => {
      if (sat >= toSit) return;
      const idx = remainingSkaters.findIndex((entry) => entry.player.id === id);
      if (idx === -1) return;
      remainingSkaters.splice(idx, 1);
      sat += 1;
    });

    // On PK, teams generally lose wingers first, then center, then a defender.
    const benchOrder = ["RW", "LW", "C", "D2", "D1"];
    while (sat < toSit && remainingSkaters.length) {
      let removed = false;
      for (const role of benchOrder) {
        const idx = remainingSkaters.findIndex((entry) => entry.role === role);
        if (idx === -1) continue;
        remainingSkaters.splice(idx, 1);
        sat += 1;
        removed = true;
        break;
      }
      if (!removed) {
        remainingSkaters.pop();
        sat += 1;
      }
    }

    return goalie ? [...remainingSkaters, goalie] : remainingSkaters;
  };

  const pushEvent = (event) => {
    events.push({
      ...event,
      snapshot: {
        scoreFor: stats.goalsFor,
        scoreAgainst: stats.goalsAgainst,
        stats: { ...stats },
        manpower: {
          us: skatersForTeam("us"),
          opp: skatersForTeam("opp")
        }
      }
    });
  };

  const createCompletedPassEvent = ({
    period,
    clock,
    team,
    passer,
    receiver,
    laneName = "middle",
    zone = "offensive",
    usUnit,
    oppUnit,
    text = null,
    frameActorId = null
  }) => {
    const usAttacksRight = usAttacksRightForPeriod(period);
    if (!passer || !receiver || passer.id === receiver.id) return false;
    passer.stats.passesAttempted += 1;
    passer.stats.passesCompleted += 1;
    if (team === "us") {
      stats.passAttemptsFor += 1;
      stats.passesFor += 1;
    } else {
      stats.passAttemptsAgainst += 1;
      stats.passesAgainst += 1;
    }

    const passText = text || passTextByLane(passer, receiver, laneName);
    pushEvent(
      createEvent({
        period,
        clock,
        team,
        type: "pass",
        actor: passer,
        secondaryActor: receiver,
        playerStates: buildPlayerStates(usUnit, oppUnit, {
          attackingTeam: team,
          zone,
          actorId: passer.id,
          secondaryId: receiver.id,
          type: "pass"
        }),
        frame: buildFrame(
          usUnit,
          oppUnit,
          team,
          zone,
          Number(frameActorId) || receiver.id,
          { lane: laneName },
          usAttacksRight
        ),
        text: passText
      })
    );
    recordPossession(team, receiver.id, laneName, true);
    currentPossessionTeam = team;
    return true;
  };

  for (let period = 1; period <= 3; period += 1) {
    const usAttacksRight = usAttacksRightForPeriod(period);
    let sec = 20 * 60;
    currentPossessionTeam = null;
    resetFlow("us");
    resetFlow("opp");
    let forcedFaceoff = {
      zone: "center",
      lane: "middle",
      reason: period === 1
        ? "Opening faceoff at centre ice."
        : `Period ${period} begins with a faceoff at centre ice.`
    };
    while (sec > 18) {
      // Slightly finer event cadence improves realistic shot volume and flow.
      const delta = randInt(9, 21);
      sec -= delta;
      const clock = periodClock(Math.max(0, sec));
      drainPenalties(delta);

      const usBaseUnit = pickUnit(usCtx, shift);
      const oppBaseUnit = pickUnit(oppCtx, shift + 1);
      const usUnit = applyPenaltySkaterReduction(usBaseUnit, "us");
      const oppUnit = applyPenaltySkaterReduction(oppBaseUnit, "opp");

      addShiftToi(usUnit, delta);
      addShiftToi(oppUnit, delta);
      applyShiftFatigue(usUnit, delta);
      applyShiftFatigue(oppUnit, delta);
      recoverBenchFatigue(state.roster, usUnit);
      recoverBenchFatigue(opponentTeam.roster, oppUnit);
      shiftTimeRemaining -= delta;
      if (shiftTimeRemaining <= 0) {
        shift += 1;
        shiftTimeRemaining += randInt(34, 52);
      }

      const usC =
        usUnit.find((u) => u.role === "C")?.player ||
        usUnit.find((u) => u.role !== "G")?.player ||
        usUnit[0]?.player ||
        null;
      const oppC =
        oppUnit.find((u) => u.role === "C")?.player ||
        oppUnit.find((u) => u.role !== "G")?.player ||
        oppUnit[0]?.player ||
        null;
      if (!usC || !oppC) continue;
      const faceoffBias = clamp(
        ((usC?.attrs.faceoff || 55) - (oppC?.attrs.faceoff || 55)) * 0.008 +
          leadershipEdge * 0.002 +
          crowdSwing * 0.0015,
        -0.24,
        0.24
      );
      const laneRoll = rand();
      const lane = laneRoll < 0.33
        ? "left"
        : laneRoll < 0.66
          ? "right"
          : laneRoll < 0.95
            ? "cycle"
            : laneRoll < 0.975
              ? "behind-left"
              : laneRoll < 1
                ? "behind-right"
                : "middle";

      const scheduledFaceoff = forcedFaceoff;
      const hasFaceoff = Boolean(scheduledFaceoff) || rand() < 0.18;
      if (hasFaceoff) {
        const usOffensiveStart = rand() < 0.5 + faceoffBias;
        const winner = usOffensiveStart ? usC : oppC;
        const loser = usOffensiveStart ? oppC : usC;
        const winnerTeam = usOffensiveStart ? "us" : "opp";
        const loserTeam = winnerTeam === "us" ? "opp" : "us";
        const dotRoll = rand();
        const dotZone = scheduledFaceoff?.zone || (dotRoll < 0.2 ? "neutral" : rand() < 0.5 ? "offensive" : "defensive");
        const drawLane = scheduledFaceoff?.lane || lane;
        const faceoffSpot = getFaceoffSpot(winnerTeam, dotZone, drawLane, usAttacksRight);

        if (scheduledFaceoff?.reason) {
          pushEvent(
            createEvent({
              period,
              clock,
              team: "us",
              type: "stoppage",
              actor: null,
              playerStates: buildPlayerStates(usUnit, oppUnit, {
                attackingTeam: winnerTeam,
                zone: dotZone === "center" ? "neutral" : dotZone,
                actorId: winner.id,
                secondaryId: loser.id,
                type: "faceoff"
              }),
              frame: buildFrame(
                usUnit,
                oppUnit,
                winnerTeam,
                dotZone === "center" ? "neutral" : dotZone === "offensive" ? "offensive" : dotZone === "defensive" ? "defensive" : "neutral",
                winner.id,
                { lane: drawLane, faceoffSpot, faceoffWinnerId: winner.id, faceoffLoserId: loser.id },
                usAttacksRight
              ),
              text: scheduledFaceoff.reason
            })
          );
        } else {
          pushEvent(
            createEvent({
              period,
              clock,
              team: winnerTeam,
              type: "stoppage",
              actor: null,
              playerStates: buildPlayerStates(usUnit, oppUnit, {
                attackingTeam: winnerTeam,
                zone: dotZone === "center" ? "neutral" : dotZone,
                actorId: winner.id,
                secondaryId: loser.id,
                type: "faceoff"
              }),
              frame: buildFrame(
                usUnit,
                oppUnit,
                winnerTeam,
                dotZone === "center" ? "neutral" : dotZone === "offensive" ? "offensive" : dotZone === "defensive" ? "defensive" : "neutral",
                winner.id,
                { lane: drawLane, faceoffSpot, faceoffWinnerId: winner.id, faceoffLoserId: loser.id },
                usAttacksRight
              ),
              text: pick(STOPPAGE_REASONS)
            })
          );
        }

        if (usOffensiveStart) {
          stats.faceoffsFor += 1;
          usC.stats.foWins += 1;
          oppC.stats.foLosses += 1;
        } else {
          stats.faceoffsAgainst += 1;
          oppC.stats.foWins += 1;
          usC.stats.foLosses += 1;
        }

        recordPossession(winnerTeam, winner.id, drawLane, false);
        resetFlow(loserTeam);
        currentPossessionTeam = winnerTeam;

        pushEvent(
          createEvent({
            period,
            clock,
            team: winnerTeam,
            type: "faceoff",
            actor: winner,
            secondaryActor: loser,
            playerStates: buildPlayerStates(usUnit, oppUnit, {
              attackingTeam: winnerTeam,
              zone: dotZone === "center" ? "neutral" : dotZone,
              actorId: winner.id,
              secondaryId: loser.id,
              type: "faceoff"
            }),
            frame: buildFrame(
              usUnit,
              oppUnit,
              winnerTeam,
              dotZone === "center" ? "neutral" : dotZone === "offensive" ? "offensive" : dotZone === "defensive" ? "defensive" : "neutral",
              winner.id,
              { lane: drawLane, faceoffSpot, faceoffWinnerId: winner.id, faceoffLoserId: loser.id },
              usAttacksRight
            ),
            text: `${winner.name} wins the draw against ${loser.name}.`
          })
        );
        forcedFaceoff = null;
      }

      if (currentPossessionTeam) {
        const possessionUnit = currentPossessionTeam === "us" ? usUnit : oppUnit;
        const flow = possessionFlow[currentPossessionTeam];
        const carrierOnIce = flow.carrierId
          ? possessionUnit.find((entry) => entry.role !== "G" && entry.player.id === flow.carrierId) || null
          : null;
        if (!carrierOnIce) {
          const replacementCarrier = chooseSkater(possessionUnit, "passing", "skating");
          const handoffLane = flow.lane || lane;
          recordPossession(currentPossessionTeam, replacementCarrier.id, handoffLane, false);
          pushEvent(
            createEvent({
              period,
              clock,
              team: currentPossessionTeam,
              type: "recovery",
              actor: replacementCarrier,
              playerStates: buildPlayerStates(usUnit, oppUnit, {
                attackingTeam: currentPossessionTeam,
                zone: "neutral",
                actorId: replacementCarrier.id,
                type: "carry"
              }),
              frame: buildFrame(
                usUnit,
                oppUnit,
                currentPossessionTeam,
                "neutral",
                replacementCarrier.id,
                { lane: handoffLane },
                usAttacksRight
              ),
              text: `${replacementCarrier.name} takes over to maintain possession through a line change.`
            })
          );
        }
      }

      const manpowerDiff = skatersForTeam("us") - skatersForTeam("opp");
      const possessionGap =
        (usProfile.attack - oppProfile.defense) * 0.56 +
        (usProfile.morale - oppProfile.morale) * 0.18 +
        ((usC?.attrs.faceoff || 55) - (oppC?.attrs.faceoff || 55)) * 0.24 +
        ((usUnit.find((u) => u.role === "D1")?.player.attrs.passing || 55) - (oppUnit.find((u) => u.role === "D1")?.player.attrs.defense || 55)) * 0.2 +
        leadershipEdge * 0.48 +
        crowdSwing * (Number(arenaIdentity.energy) || 1);
      const possessionBias = clamp(0.5 + possessionGap * 0.007 + manpowerDiff * 0.055, 0.2, 0.8);
      const eventRoll = rand();

      const usEvent = rand() < possessionBias;
      const attackingTeam = currentPossessionTeam || (usEvent ? "us" : "opp");
      const defendingTeam = attackingTeam === "us" ? "opp" : "us";
      const attackingIsUs = attackingTeam === "us";
      const attackingUnit = attackingIsUs ? usUnit : oppUnit;
      const defendingUnit = attackingIsUs ? oppUnit : usUnit;
      const attackerProfile = attackingIsUs ? usProfile : oppProfile;
      const defenderProfile = attackingIsUs ? oppProfile : usProfile;
      const attackingManpower = skatersForTeam(attackingTeam);
      const defendingManpower = skatersForTeam(defendingTeam);
      const manpowerAdvantage = attackingManpower - defendingManpower;
      const attackingFlow = possessionFlow[attackingTeam];
      const flowCarrierEntry = attackingFlow.carrierId
        ? attackingUnit.find((entry) => entry.role !== "G" && entry.player.id === attackingFlow.carrierId) || null
        : null;
      const passWindowBonus = attackingFlow.chain >= 2 ? 0.1 : attackingFlow.chain >= 1 ? 0.05 : 0;
      const shotWindowBonus = attackingFlow.chain >= 2 ? 0.09 : attackingFlow.chain >= 1 ? 0.05 : 0;
      const passCutoff = clamp(0.43 + passWindowBonus, 0.35, 0.57);
      const shotCutoff = clamp(0.66 + shotWindowBonus, passCutoff + 0.12, 0.76);
      let eventCausedStoppage = false;

      if (eventRoll < passCutoff) {
        const activeLane = lane;
        const behindLane = isBehindNetLane(activeLane);
        const skaterEntries = attackingUnit.filter((entry) => entry.role !== "G");
        const passerLaneBoost = activeLane === "left"
          ? { LW: 8, C: 5, D1: 6, RW: 1, D2: 2 }
          : activeLane === "right"
            ? { RW: 8, C: 5, D2: 6, LW: 1, D1: 2 }
            : activeLane === "cycle"
              ? { LW: 4, RW: 4, C: 4, D1: 2, D2: 2 }
              : activeLane === "behind-left"
                ? { LW: 14, D1: 10, C: 6, RW: 1, D2: 2 }
                : activeLane === "behind-right"
                  ? { RW: 14, D2: 10, C: 6, LW: 1, D1: 2 }
                  : { C: 5, LW: 3, RW: 3, D1: 2, D2: 2 };
        const weightedPasserEntry = skaterEntries.length
          ? chooseWeighted(
              skaterEntries,
              (entry) =>
                entry.player.attrs.passing * 0.56 +
                entry.player.attrs.skating * 0.34 +
                (passerLaneBoost[entry.role] || 0) +
                randInt(-5, 6)
            )
          : null;
        const preferredBehindRoles = activeLane === "behind-left"
          ? new Set(["LW", "D1"])
          : activeLane === "behind-right"
            ? new Set(["RW", "D2"])
            : null;
        const carrierRole = flowCarrierEntry?.role || "";
        const carrierBehindFit = preferredBehindRoles ? preferredBehindRoles.has(carrierRole) : true;
        const useCarrier = Boolean(flowCarrierEntry) && (!behindLane || carrierBehindFit || rand() < 0.34);
        const passerEntry = useCarrier
          ? flowCarrierEntry
          : weightedPasserEntry || flowCarrierEntry || skaterEntries[0] || attackingUnit[0];
        const passer = passerEntry?.player || chooseSkater(attackingUnit, "passing", "skating");
        const laneRoleBoost = activeLane === "left"
          ? { LW: 15, C: 8, D1: 6, RW: 1, D2: 2 }
          : activeLane === "right"
            ? { RW: 15, C: 8, D2: 6, LW: 1, D1: 2 }
            : activeLane === "cycle"
              ? { LW: 11, RW: 11, C: 8, D1: 6, D2: 6 }
              : activeLane === "behind-left"
                ? { LW: 15, C: 11, RW: 5, D1: 6, D2: 4 }
                : activeLane === "behind-right"
                  ? { RW: 15, C: 11, LW: 5, D2: 6, D1: 4 }
              : { C: 9, LW: 6, RW: 6, D1: 5, D2: 5 };
        const receiverOptions = attackingUnit
          .filter((entry) => entry.role !== "G")
          .filter((entry) => entry.player.id !== passer.id);
        const receiverEntry = receiverOptions.length
          ? chooseWeighted(
              receiverOptions,
              (entry) => entry.player.attrs.passing * 0.42 + entry.player.attrs.skating * 0.42 + (laneRoleBoost[entry.role] || 0) + randInt(-4, 6)
            )
          : passerEntry;
        const receiver = receiverEntry?.player || passer;
        const passerRole = passerEntry?.role || roleForPlayer(attackingUnit, passer.id);
        const receiverRole = receiverEntry?.role || roleForPlayer(attackingUnit, receiver.id);
        const interceptorEntry = chooseWeighted(
          defendingUnit.filter((entry) => entry.role !== "G"),
          (entry) => {
            const laneCover = activeLane === "left"
              ? (entry.role === "D1" || entry.role === "LW" ? 8 : 2)
              : activeLane === "right"
                ? (entry.role === "D2" || entry.role === "RW" ? 8 : 2)
                : activeLane === "behind-left"
                  ? (entry.role === "D1" || entry.role === "C" ? 9 : 4)
                  : activeLane === "behind-right"
                    ? (entry.role === "D2" || entry.role === "C" ? 9 : 4)
                : entry.role.startsWith("D") ? 7 : 4;
            return entry.player.attrs.defense * 0.5 + entry.player.attrs.skating * 0.35 + entry.player.attrs.discipline * 0.15 + laneCover + randInt(-4, 5);
          }
        );
        const interceptor = interceptorEntry?.player || chooseSkater(defendingUnit, "defense", "skating");

        passer.stats.passesAttempted += 1;
        if (attackingTeam === "us") stats.passAttemptsFor += 1;
        else stats.passAttemptsAgainst += 1;

        const sideValue = (entry) => {
          if (!entry) return 0;
          if (entry.role === "LW" || entry.role === "D1") return -1;
          if (entry.role === "RW" || entry.role === "D2") return 1;
          return 0;
        };
        const lateralRisk = Math.abs(sideValue(receiverEntry) - sideValue(passerEntry)) * 0.05;
        const passChance = clamp(
          0.67 +
            (passer.attrs.passing - interceptor.attrs.defense) * 0.005 +
            (receiver.attrs.skating - 60) * 0.0025 -
            lateralRisk * 0.6 +
            manpowerAdvantage * 0.025 +
            (activeLane === "cycle" || behindLane ? 0.04 : 0) +
            (attackingFlow.chain > 0 ? 0.03 : 0) +
            handednessPassModifier(passerRole, passer.handedness, activeLane) +
            handednessPassModifier(receiverRole, receiver.handedness, activeLane) * 0.45,
          0.3,
          0.96
        );

        if (rand() < passChance) {
          passer.stats.passesCompleted += 1;
          if (attackingTeam === "us") stats.passesFor += 1;
          else stats.passesAgainst += 1;

          recordPossession(attackingTeam, receiver.id, activeLane, true);
          currentPossessionTeam = attackingTeam;
          const passZone = activeLane === "middle" ? "neutral" : "offensive";
          const frame = buildFrame(
            usUnit,
            oppUnit,
            attackingTeam,
            passZone,
            behindLane ? passer.id : receiver.id,
            { lane: activeLane },
            usAttacksRight
          );
          const passText = passTextByLane(passer, receiver, activeLane);
          pushEvent(
            createEvent({
              period,
              clock,
              team: attackingTeam,
              type: "pass",
              actor: passer,
              secondaryActor: receiver,
              playerStates: buildPlayerStates(usUnit, oppUnit, {
                attackingTeam,
                zone: passZone,
                actorId: passer.id,
                secondaryId: receiver.id,
                type: "pass"
              }),
              frame,
              text: passText
            })
          );
        } else {
          passer.stats.giveaways += 1;
          interceptor.stats.takeaways += 1;
          if (attackingTeam === "us") stats.giveawaysFor += 1;
          else stats.giveawaysAgainst += 1;

          resetFlow(attackingTeam);
          recordPossession(defendingTeam, interceptor.id, activeLane, false);
          currentPossessionTeam = defendingTeam;
          const frame = buildFrame(usUnit, oppUnit, defendingTeam, "neutral", interceptor.id, { lane: activeLane }, usAttacksRight);
          pushEvent(
            createEvent({
              period,
              clock,
              team: attackingTeam,
              type: "pass",
              actor: passer,
              secondaryActor: interceptor,
              playerStates: buildPlayerStates(usUnit, oppUnit, {
                attackingTeam,
                zone: "neutral",
                actorId: passer.id,
                secondaryId: interceptor.id,
                type: "pass"
              }),
              frame,
              text: `${passer.name} attempts a pass to ${receiver.name}, intercepted by ${interceptor.name}.`
            })
          );
        }
      } else if (eventRoll < shotCutoff) {
        const carrierEntry = flowCarrierEntry;
        let shooter = carrierEntry && rand() < clamp(0.55 + attackingFlow.chain * 0.08, 0.45, 0.82)
          ? carrierEntry.player
          : chooseSkater(attackingUnit, "shooting", "skating");
        const goalie = goalieForTeam(defendingUnit);
        const playLane = attackingFlow.lane || lane;
        const shooterRole = roleForPlayer(attackingUnit, shooter.id);
        const supportPass = weightedAverage(
          attackingUnit.filter((e) => e.role !== "G").map((e) => e.player.attrs.passing)
        );
        const defensivePressure = weightedAverage(
          defendingUnit.filter((e) => e.role !== "G").map((e) => e.player.attrs.defense)
        );
        const setupBonus = attackingFlow.chain * 3 + (attackingFlow.carrierId === shooter.id ? 2 : 0);
        const scoreMargin = stats.goalsFor - stats.goalsAgainst;
        const closeGame = Math.abs(scoreMargin) <= 2;
        const lateClock = period >= 3 && sec <= 6 * 60;
        const pressureLevel = closeGame && lateClock ? (sec <= 120 ? 1.6 : 1) : 0;
        const shooterPressure = personalityPressureBonus(shooter, pressureLevel);
        const leaderSupport = attackingTeam === "us" ? usLeaders.composure : oppLeaders.composure;
        const crowdBoost = attackingTeam === "us" ? crowdSwing : -crowdSwing;
        const quality =
          attackerProfile.attack * 0.44 +
          supportPass * 0.24 +
          shooter.attrs.skating * 0.11 -
          defenderProfile.defense * 0.26 -
          defensivePressure * 0.12 +
          manpowerAdvantage * 6 +
          setupBonus +
          shooterPressure +
          leaderSupport * 0.22 +
          crowdBoost * 0.5 +
          handednessShotQualityBonus(shooterRole, shooter.handedness, playLane) +
          randInt(-4, 4);

        if (carrierEntry && shooter.id !== carrierEntry.player.id) {
          createCompletedPassEvent({
            period,
            clock,
            team: attackingTeam,
            passer: carrierEntry.player,
            receiver: shooter,
            laneName: playLane,
            zone: "offensive",
            usUnit,
            oppUnit,
            text: `${carrierEntry.player.name} finds ${shooter.name} in space for the shot.`
          });
        }
        recordPossession(attackingTeam, shooter.id, playLane, false);
        currentPossessionTeam = attackingTeam;
        const shotEvent = buildShotEvent({
          period,
          clock,
          shootingTeam: attackingTeam,
          shooter,
          goalie,
          quality,
          usUnit,
          oppUnit,
          stats,
          zone: "offensive",
          context: { lane: playLane },
          usAttacksRight,
          isPowerPlay: attackingManpower > defendingManpower
        });
        if (shotEvent.type === "goal") {
          if (attackingManpower > defendingManpower) {
            clearMinorOnGoal(defendingTeam);
          }
          pushEvent(shotEvent);
          resetFlow("us");
          resetFlow("opp");
          currentPossessionTeam = null;
          forcedFaceoff = {
            zone: "center",
            lane: "middle",
            reason: "Teams line up at centre ice after the goal."
          };
          eventCausedStoppage = true;
        } else {
          pushEvent(shotEvent);
          const reboundRoll = rand();
          if (reboundRoll < 0.24) {
            resetFlow("us");
            resetFlow("opp");
            currentPossessionTeam = null;
            forcedFaceoff = {
              zone: "offensive",
              lane: playLane,
              reason: `${goalie.name} freezes the puck for a faceoff.`
            };
            eventCausedStoppage = true;
          } else if (reboundRoll < 0.62) {
            resetFlow(attackingTeam);
            const goalieOutletLane = rand() < 0.5 ? "behind-left" : "behind-right";
            const goaliePlayChance = isBehindNetLane(playLane) || playLane === "cycle" ? 0.08 : 0.035;
            if (rand() < goaliePlayChance) {
              const breakoutGoalie = goalieForTeam(defendingUnit);
              const outlet = chooseSkater(defendingUnit, "passing", "skating");
              createCompletedPassEvent({
                period,
                clock,
                team: defendingTeam,
                passer: breakoutGoalie,
                receiver: outlet,
                laneName: goalieOutletLane,
                zone: "defensive",
                usUnit,
                oppUnit,
                text: passTextByLane(breakoutGoalie, outlet, goalieOutletLane),
                frameActorId: breakoutGoalie.id
              });
              recordPossession(defendingTeam, outlet.id, goalieOutletLane, false);
              currentPossessionTeam = defendingTeam;
            } else {
              const breakoutPlayer = chooseSkater(defendingUnit, "defense", "passing");
              recordPossession(defendingTeam, breakoutPlayer.id, playLane, false);
              currentPossessionTeam = defendingTeam;
              pushEvent(
                createEvent({
                  period,
                  clock,
                  team: defendingTeam,
                  type: "recovery",
                  actor: breakoutPlayer,
                  secondaryActor: shooter,
                  playerStates: buildPlayerStates(usUnit, oppUnit, {
                    attackingTeam: defendingTeam,
                    zone: "defensive",
                    actorId: breakoutPlayer.id,
                    secondaryId: shooter.id,
                    type: "takeaway"
                  }),
                  frame: buildFrame(
                    usUnit,
                    oppUnit,
                    defendingTeam,
                    "defensive",
                    breakoutPlayer.id,
                    { lane: playLane },
                    usAttacksRight
                  ),
                  text: `${breakoutPlayer.name} controls the rebound and starts the breakout.`
                })
              );
            }
          } else {
            const rebounder = chooseSkater(attackingUnit, "physical", "skating");
            recordPossession(attackingTeam, rebounder.id, playLane, true);
            currentPossessionTeam = attackingTeam;
            pushEvent(
              createEvent({
                period,
                clock,
                team: attackingTeam,
                type: "recovery",
                actor: rebounder,
                secondaryActor: shooter,
                playerStates: buildPlayerStates(usUnit, oppUnit, {
                  attackingTeam,
                  zone: "offensive",
                  actorId: rebounder.id,
                  secondaryId: shooter.id,
                  type: "carry"
                }),
                frame: buildFrame(
                  usUnit,
                  oppUnit,
                  attackingTeam,
                  "offensive",
                  rebounder.id,
                  { lane: playLane },
                  usAttacksRight
                ),
                text: `${rebounder.name} gathers the rebound to keep the attack alive.`
              })
            );
          }
        }
      } else if (eventRoll < 0.78) {
        const hitter = chooseSkater(defendingUnit, "physical", "defense");
        const victim = flowCarrierEntry?.player || chooseSkater(attackingUnit, "skating", "passing");
        const hitTeam = defendingTeam;
        const teamMedical = hitTeam === "us" ? staffSkill(state, "medicalLead") : 2;
        const victimMedical = attackingTeam === "us" ? staffSkill(state, "medicalLead") : 2;

        hitter.stats.hits += 1;
        if (hitTeam === "us") stats.hitsFor += 1;
        else stats.hitsAgainst += 1;

        const weightEdge = (Number(hitter.weightKg) || 84) - (Number(victim.weightKg) || 84);
        const heightEdge = (Number(hitter.heightCm) || 184) - (Number(victim.heightCm) || 184);
        const speedEdge = (hitter.attrs.skating || 60) - (victim.attrs.skating || 60);
        const physicalEdge = (hitter.attrs.physical || 60) - (victim.attrs.physical || 60);
        const fatigueEdge = (Number(victim._gameFatigue) || 0) - (Number(hitter._gameFatigue) || 0);
        const impactScore =
          hitter.attrs.physical * 0.58 +
          hitter.attrs.skating * 0.22 +
          weightEdge * 0.28 +
          heightEdge * 0.32 +
          speedEdge * 0.25 +
          physicalEdge * 0.35 +
          fatigueEdge * 0.22 +
          randInt(-8, 8);
        const severity = impactScore >= 83 ? "dangerous" : impactScore >= 68 ? "heavy" : "light";
        const turnoverChance = clamp(
          0.28 +
            (hitter.attrs.physical - victim.attrs.physical) * 0.005 +
            (hitter.attrs.defense - victim.attrs.passing) * 0.003 +
            (severity === "dangerous" ? 0.18 : severity === "heavy" ? 0.1 : 0) -
            (teamMedical - 2) * 0.008,
          0.12,
          0.82
        );

        if (rand() < turnoverChance) {
          resetFlow(attackingTeam);
          recordPossession(hitTeam, hitter.id, lane, false);
          currentPossessionTeam = hitTeam;
        } else {
          recordPossession(attackingTeam, victim.id, lane, false);
          currentPossessionTeam = attackingTeam;
        }

        const frame = buildFrame(usUnit, oppUnit, hitTeam, "neutral", hitter.id, { lane }, usAttacksRight);
        let hitText = `${hitter.name} ${pick(EVENT_VERBS.hit)} on ${victim.name}.`;
        let penaltyEventPayload = null;

        const injuryChance = clamp(
          (severity === "dangerous" ? 0.014 : severity === "heavy" ? 0.0048 : 0.0009) +
            Math.max(0, impactScore - 74) * 0.00045 +
            Math.max(0, 60 - (Number(victim.fitness) || 82)) * 0.00035 -
            victimMedical * 0.0018,
          0.00015,
          0.06
        );
        if (!victim.injury && rand() < injuryChance) {
          const injuryType =
            severity === "dangerous"
              ? (rand() < 0.28 ? "major" : "moderate")
              : severity === "heavy"
                ? (rand() < 0.2 ? "moderate" : "minor")
                : "minor";
          const injury = assignInjury(victim, injuryType, "game", state.currentDate);
          victim._outForGame = true;
          injuries.push({
            playerId: victim.id,
            playerName: victim.name,
            team: attackingTeam,
            type: injuryType,
            detail: injury?.detail || randomInjuryDetail(injuryType),
            days: injury?.daysRemaining || 1,
            period,
            clock,
            source: "hit",
            hitterId: hitter.id,
            hitterName: hitter.name
          });
          hitText = `${hitText} ${victim.name} is hurt (${injury?.detail || "injury"}) and heads to the room.`;
          eventCausedStoppage = true;
          forcedFaceoff = {
            zone: "neutral",
            lane,
            reason: `Play halted as trainers attend to ${victim.name}.`
          };
        }

        const disciplineGap = (victim.attrs.discipline || 60) - (hitter.attrs.discipline || 60);
        const penaltyChance = clamp(
          clamp(
            (severity === "dangerous" ? 0.34 : severity === "heavy" ? 0.12 : 0.025) +
              Math.max(0, -disciplineGap) * 0.004 +
              Math.max(0, impactScore - 78) * 0.003,
            0.01,
            0.82
          ) * personalityDisciplineModifier(hitter) * stackedPenaltyRiskModifier(hitTeam),
          0.01,
          0.9
        );
        if (rand() < penaltyChance) {
          const majorChance = clamp(
            (severity === "dangerous" ? 0.16 : severity === "heavy" ? 0.05 : 0.01) +
              Math.max(0, impactScore - 86) * 0.012,
            0.01,
            0.35
          );
          const major = rand() < majorChance;
          if (major) addMajorPenalty(hitTeam, hitter.id);
          else addMinorPenalty(hitTeam, hitter.id);
          hitter.stats.pim += major ? 5 : 2;
          if (hitTeam === "us") stats.penaltiesAgainst += 1;
          else stats.penaltiesFor += 1;
          const ppTeam = hitTeam === "us" ? "opp" : "us";
          const pkTeam = hitTeam;
          const infraction = major ? pick(MAJOR_PENALTY_INFRACTIONS) : pick(MINOR_PENALTY_INFRACTIONS);
          resetFlow(pkTeam);
          const ppCarrier = chooseSkater(ppTeam === "us" ? usUnit : oppUnit, "passing", "skating");
          recordPossession(ppTeam, ppCarrier.id, "cycle", false);
          currentPossessionTeam = null;
          eventCausedStoppage = true;
          forcedFaceoff = {
            zone: "neutral",
            lane,
            reason: `Officials assess ${major ? "a major" : "a minor"} on ${hitter.name} for ${infraction}.`
          };
          hitText = `${hitText} ${hitter.name} is called for ${major ? "a major" : "a minor"} for ${infraction}.`;
          penaltyEventPayload = {
            ppTeam,
            actor: hitter,
            major,
            infraction
          };
        }

        pushEvent(
          createEvent({
            period,
            clock,
            team: hitTeam,
            type: "hit",
            actor: hitter,
            secondaryActor: victim,
            playerStates: buildPlayerStates(usUnit, oppUnit, {
              attackingTeam: hitTeam,
              zone: "neutral",
              actorId: hitter.id,
              secondaryId: victim.id,
              type: "hit"
            }),
            frame,
            text: hitText
          })
        );
        if (penaltyEventPayload) {
          const ppLabel = penaltyEventPayload.ppTeam === "us" ? state.team.name : opponentTeam.name;
          pushEvent(
            createEvent({
              period,
              clock,
              team: penaltyEventPayload.ppTeam,
              type: "penalty",
              actor: penaltyEventPayload.actor,
              playerStates: buildPlayerStates(usUnit, oppUnit, {
                attackingTeam: penaltyEventPayload.ppTeam,
                zone: "offensive",
                actorId: penaltyEventPayload.actor.id,
                type: "penalty"
              }),
              frame: buildFrame(
                usUnit,
                oppUnit,
                penaltyEventPayload.ppTeam,
                "offensive",
                penaltyEventPayload.actor.id,
                { lane: "cycle" },
                usAttacksRight
              ),
              text: `${penaltyEventPayload.actor.name} is whistled for ${penaltyEventPayload.major ? "a major" : "a minor"} (${penaltyEventPayload.infraction}). ${ppLabel} to the power play.`
            })
          );
        }
      } else if (eventRoll < 0.87) {
        const blocker = chooseSkater(defendingUnit, "defense", "physical");
        blocker.stats.blocks += 1;
        resetFlow(attackingTeam);
        recordPossession(defendingTeam, blocker.id, lane, false);
        currentPossessionTeam = defendingTeam;
        const frame = buildFrame(usUnit, oppUnit, attackingTeam, "offensive", blocker.id, { lane }, usAttacksRight);
        let blockText = `${blocker.name} ${pick(EVENT_VERBS.block)}.`;

        const blockInjuryChance = clamp(
          0.00045 +
            Math.max(0, 62 - (blocker.attrs.endurance || 60)) * 0.00018 +
            Math.max(0, 58 - (Number(blocker.fitness) || 82)) * 0.00022,
          0.00008,
          0.008
        );
        if (!blocker.injury && rand() < blockInjuryChance) {
          const injury = assignInjury(blocker, rand() < 0.84 ? "minor" : "moderate", "shot-block", state.currentDate);
          blocker._outForGame = true;
          injuries.push({
            playerId: blocker.id,
            playerName: blocker.name,
            team: defendingTeam,
            type: injury?.type || "minor",
            detail: injury?.detail || "Shot block injury",
            days: injury?.daysRemaining || 1,
            period,
            clock,
            source: "shot-block"
          });
          blockText = `${blockText} ${blocker.name} is shaken up on the block and heads for treatment.`;
          eventCausedStoppage = true;
          forcedFaceoff = {
            zone: "defensive",
            lane,
            reason: `Play stops while ${blocker.name} receives attention after blocking a shot.`
          };
        }

        pushEvent(
          createEvent({
            period,
            clock,
            team: defendingTeam,
            type: "block",
            actor: blocker,
            playerStates: buildPlayerStates(usUnit, oppUnit, {
              attackingTeam,
              zone: "offensive",
              actorId: blocker.id,
                type: "block"
              }),
            frame,
            text: blockText
          })
        );
      } else if (eventRoll < 0.95) {
        const pressurePlayer = chooseSkater(defendingUnit, "defense", "discipline");
        const carrier = flowCarrierEntry?.player || chooseSkater(attackingUnit, "skating", "passing");
        const takeawayChance = clamp(
          0.34 + (pressurePlayer.attrs.defense - carrier.attrs.passing) * 0.007,
          0.12,
          0.76
        );

        if (rand() < takeawayChance) {
          pressurePlayer.stats.takeaways += 1;
          carrier.stats.giveaways += 1;

          if (defendingTeam === "us") {
            stats.takeawaysFor += 1;
            stats.giveawaysAgainst += 1;
          } else {
            stats.takeawaysAgainst += 1;
            stats.giveawaysFor += 1;
          }

          resetFlow(attackingTeam);
          recordPossession(defendingTeam, pressurePlayer.id, lane, false);
          currentPossessionTeam = defendingTeam;

          pushEvent(
            createEvent({
              period,
              clock,
              team: defendingTeam,
              type: "takeaway",
              actor: pressurePlayer,
              secondaryActor: carrier,
              playerStates: buildPlayerStates(usUnit, oppUnit, {
                attackingTeam: defendingTeam,
                zone: "neutral",
                actorId: pressurePlayer.id,
                secondaryId: carrier.id,
                type: "takeaway"
              }),
              frame: buildFrame(usUnit, oppUnit, defendingTeam, "neutral", pressurePlayer.id, { lane }, usAttacksRight),
              text: `${pressurePlayer.name} ${pick(EVENT_VERBS.takeaway)} from ${carrier.name}.`
            })
          );
        } else {
          recordPossession(attackingTeam, carrier.id, lane, false);
          currentPossessionTeam = attackingTeam;
          pushEvent(
            createEvent({
              period,
              clock,
              team: attackingTeam,
              type: "carry",
              actor: carrier,
              playerStates: buildPlayerStates(usUnit, oppUnit, {
                attackingTeam,
                zone: "neutral",
                actorId: carrier.id,
                type: "carry"
              }),
              frame: buildFrame(usUnit, oppUnit, attackingTeam, "neutral", carrier.id, { lane }, usAttacksRight),
              text: `${carrier.name} ${pick(EVENT_VERBS.carry)}.`
            })
          );
        }
      } else if (eventRoll < 0.985) {
        resetFlow("us");
        resetFlow("opp");
        currentPossessionTeam = null;
        forcedFaceoff = {
          zone: "neutral",
          lane,
          reason: pick(STOPPAGE_REASONS)
        };
        eventCausedStoppage = true;
      } else {
        const baseBias = clamp(0.5 + (oppProfile.discipline - usProfile.discipline) * 0.003, 0.35, 0.65);
        const usPenaltyWeight = baseBias * stackedPenaltyRiskModifier("us");
        const oppPenaltyWeight = (1 - baseBias) * stackedPenaltyRiskModifier("opp");
        const totalPenaltyWeight = usPenaltyWeight + oppPenaltyWeight;
        const penaltyOnUs = totalPenaltyWeight > 0 ? rand() < usPenaltyWeight / totalPenaltyWeight : rand() < baseBias;
        const penalized = penaltyOnUs ? chooseSkater(usUnit, "discipline", "physical") : chooseSkater(oppUnit, "discipline", "physical");
        const infraction = pick(MINOR_PENALTY_INFRACTIONS);
        penalized.stats.pim += 2;

        if (penaltyOnUs) stats.penaltiesAgainst += 1;
        else stats.penaltiesFor += 1;

        const ppTeam = penaltyOnUs ? "opp" : "us";
        const pkTeam = penaltyOnUs ? "us" : "opp";
        addMinorPenalty(pkTeam, penalized.id);
        resetFlow(pkTeam);
        const ppCarrier = chooseSkater(ppTeam === "us" ? usUnit : oppUnit, "passing", "skating");
        recordPossession(ppTeam, ppCarrier.id, "cycle", false);
        currentPossessionTeam = null;
        forcedFaceoff = {
          zone: "neutral",
          lane,
          reason: "Whistle for a minor penalty. Teams set for the next draw."
        };
        eventCausedStoppage = true;

        pushEvent(
          createEvent({
            period,
            clock,
            team: ppTeam,
            type: "penalty",
            actor: penalized,
            playerStates: buildPlayerStates(usUnit, oppUnit, {
              attackingTeam: ppTeam,
              zone: "offensive",
              actorId: penalized.id,
              type: "penalty"
            }),
            frame: buildFrame(usUnit, oppUnit, ppTeam, "offensive", penalized.id, { lane: "cycle" }, usAttacksRight),
            text: `${penalized.name} takes a minor for ${infraction}. ${ppTeam === "us" ? state.team.name : opponentTeam.name} on the power play.`
          })
        );
      }

      if (eventCausedStoppage) {
        continue;
      }

      const ppAdvTeam =
        skatersForTeam("us") > skatersForTeam("opp")
          ? "us"
          : skatersForTeam("opp") > skatersForTeam("us")
            ? "opp"
            : null;
      const ppAdvantageDiff = Math.abs(skatersForTeam("us") - skatersForTeam("opp"));

      if (
        ppAdvTeam &&
        currentPossessionTeam === ppAdvTeam &&
        rand() < 0.115 + (ppAdvantageDiff >= 2 ? 0.14 : ppAdvantageDiff * 0.06)
      ) {
        const ppUnit = ppAdvTeam === "us" ? usUnit : oppUnit;
        const pkUnit = ppAdvTeam === "us" ? oppUnit : usUnit;
        const ppFlow = possessionFlow[ppAdvTeam];
        const ppCarrierEntry = ppFlow.carrierId
          ? ppUnit.find((entry) => entry.role !== "G" && entry.player.id === ppFlow.carrierId) || null
          : null;
        let ppShooter = chooseSkater(ppUnit, "shooting", "passing");
        if (ppCarrierEntry && ppCarrierEntry.player.id !== ppShooter.id) {
          createCompletedPassEvent({
            period,
            clock,
            team: ppAdvTeam,
            passer: ppCarrierEntry.player,
            receiver: ppShooter,
            laneName: "cycle",
            zone: "offensive",
            usUnit,
            oppUnit,
            text: `${ppCarrierEntry.player.name} moves it across for ${ppShooter.name} on the power play.`
          });
        }
        const ppAssist = chooseAssist(ppUnit, ppShooter.id);
        const goalie = goalieForTeam(pkUnit);
        const ppShooterRole = roleForPlayer(ppUnit, ppShooter.id);
        recordPossession(ppAdvTeam, ppShooter.id, "cycle", false);

        const ppShotQuality =
          ppShooter.attrs.shooting * 0.6 +
          ppShooter.attrs.passing * 0.2 -
          (goalie.attrs.positioning || 60) * 0.35 +
          (ppAdvantageDiff >= 2 ? 24 : ppAdvantageDiff * 8) +
          handednessShotQualityBonus(ppShooterRole, ppShooter.handedness, "cycle") +
          randInt(-3, 3);
        const ppGoalChance = clamp(
          PP_GOAL_BASE_CHANCE + ppShotQuality * PP_GOAL_QUALITY_SCALE + (ppAdvantageDiff >= 2 ? 0.055 : 0),
          PP_GOAL_MIN,
          PP_GOAL_MAX
        );

        ppShooter.stats.shots += 1;
        goalie.stats.shotsAgainst += 1;
        if (ppAdvTeam === "us") stats.shotsFor += 1;
        else stats.shotsAgainst += 1;

        if (rand() < ppGoalChance) {
          goalie.stats.goalsAgainst += 1;
          registerGoal({
            stats,
            usUnit,
            oppUnit,
            scorer: ppShooter,
            assist: ppAssist,
            scoringTeam: ppAdvTeam,
            isPowerPlay: true
          });
          const goalFrame = buildFrame(usUnit, oppUnit, ppAdvTeam, "offensive", ppShooter.id, { lane: "cycle" }, usAttacksRight);
          goalFrame.shotPath = buildShotPath(goalFrame, ppAdvTeam, ppShooter.id, "cycle", "goal", goalie.id, usAttacksRight);

          pushEvent(
            createEvent({
              period,
              clock,
              team: ppAdvTeam,
              type: "goal",
              actor: ppShooter,
              secondaryActor: ppAssist,
              playerStates: buildPlayerStates(usUnit, oppUnit, {
                attackingTeam: ppAdvTeam,
                zone: "offensive",
                actorId: ppShooter.id,
                secondaryId: ppAssist?.id || null,
                type: "goal"
              }),
              frame: goalFrame,
              text: `${ppShooter.name} converts on the power play.`
            })
          );
          clearMinorOnGoal(ppAdvTeam === "us" ? "opp" : "us");
          resetFlow(ppAdvTeam === "us" ? "opp" : "us");
          resetFlow(ppAdvTeam);
          currentPossessionTeam = null;
          forcedFaceoff = {
            zone: "center",
            lane: "middle",
            reason: "Teams line up at centre ice after the goal."
          };
        } else {
          goalie.stats.saves += 1;
          const shotFrame = buildFrame(usUnit, oppUnit, ppAdvTeam, "offensive", ppShooter.id, { lane: "cycle" }, usAttacksRight);
          shotFrame.shotPath = buildShotPath(shotFrame, ppAdvTeam, ppShooter.id, "cycle", "shot", goalie.id, usAttacksRight);
          pushEvent(
            createEvent({
              period,
              clock,
              team: ppAdvTeam,
              type: "shot",
              actor: ppShooter,
              secondaryActor: goalie,
              playerStates: buildPlayerStates(usUnit, oppUnit, {
                attackingTeam: ppAdvTeam,
                zone: "offensive",
                actorId: ppShooter.id,
                secondaryId: goalie.id,
                type: "shot"
              }),
              frame: shotFrame,
              text: `${ppShooter.name} tests ${goalie.name} on the power play, save made.`
            })
          );
        }
      }
    }
  }

  const wentOvertime = stats.goalsFor === stats.goalsAgainst;
  if (wentOvertime) {
    const otUsAttacksRight = usAttacksRightForPeriod(4);
    const usUnit = pickUnit(usCtx, shift + 1);
    const oppUnit = pickUnit(oppCtx, shift + 1);
    const usOTCenter = usUnit.find((u) => u.role === "C")?.player || usUnit[0].player;
    const oppOTCenter = oppUnit.find((u) => u.role === "C")?.player || oppUnit[0].player;

    pushEvent(
      createEvent({
        period: 4,
        clock: "05:00",
        team: "us",
        type: "overtime",
        actor: null,
        playerStates: buildPlayerStates(usUnit, oppUnit, {
          attackingTeam: "us",
          zone: "neutral",
          actorId: usUnit[0].player.id,
          type: "overtime"
        }),
        frame: buildFrame(usUnit, oppUnit, "us", "neutral", usUnit[0].player.id, {}, otUsAttacksRight),
        text: "Overtime starts. 3-on-3 hockey."
      })
    );

    const otFaceoffBias = clamp(((usOTCenter?.attrs.faceoff || 55) - (oppOTCenter?.attrs.faceoff || 55)) * 0.008, -0.22, 0.22);
    const usWinsOTDraw = rand() < 0.5 + otFaceoffBias;
    const otWinner = usWinsOTDraw ? usOTCenter : oppOTCenter;
    const otLoser = usWinsOTDraw ? oppOTCenter : usOTCenter;
    const otWinnerTeam = usWinsOTDraw ? "us" : "opp";

    if (usWinsOTDraw) {
      stats.faceoffsFor += 1;
      usOTCenter.stats.foWins += 1;
      oppOTCenter.stats.foLosses += 1;
    } else {
      stats.faceoffsAgainst += 1;
      oppOTCenter.stats.foWins += 1;
      usOTCenter.stats.foLosses += 1;
    }

    pushEvent(
      createEvent({
        period: 4,
        clock: "05:00",
        team: otWinnerTeam,
        type: "faceoff",
        actor: otWinner,
        secondaryActor: otLoser,
        playerStates: buildPlayerStates(usUnit, oppUnit, {
          attackingTeam: otWinnerTeam,
          zone: "neutral",
          actorId: otWinner.id,
          secondaryId: otLoser.id,
          type: "faceoff"
        }),
        frame: buildFrame(usUnit, oppUnit, otWinnerTeam, "neutral", otWinner.id, {
          lane: "middle",
          faceoffSpot: { x: 50, y: 50 },
          faceoffWinnerId: otWinner.id,
          faceoffLoserId: otLoser.id
        }, otUsAttacksRight),
        text: `${otWinner.name} wins the overtime opening draw against ${otLoser.name}.`
      })
    );
    recordPossession(otWinnerTeam, otWinner.id, "middle", false);
    resetFlow(otWinnerTeam === "us" ? "opp" : "us");
    currentPossessionTeam = otWinnerTeam;

    const usOvertimeEdge =
      (usProfile.attack - oppProfile.defense) * 0.62 +
      (usProfile.goalie - oppProfile.goalie) * 0.42 +
      (usProfile.morale - oppProfile.morale) * 0.2;
    const usWinsOT = rand() < clamp(0.5 + usOvertimeEdge * 0.0065, 0.22, 0.84);
    const scoringTeam = usWinsOT ? "us" : "opp";
    const scoringUnit = scoringTeam === "us" ? usUnit : oppUnit;
    const defendingUnit = scoringTeam === "us" ? oppUnit : usUnit;
    const scorer = chooseSkater(scoringUnit, "shooting", "skating");
    const goalie = goalieForTeam(defendingUnit);
    const otGoalSeconds = randInt(18, 285);
    const otGoalClock = periodClock(otGoalSeconds);
    let otCarrier = scoringTeam === otWinnerTeam ? otWinner : chooseSkater(scoringUnit, "passing", "skating");

    if (scoringTeam !== otWinnerTeam) {
      const turnoverClock = periodClock(Math.min(299, otGoalSeconds + randInt(12, 24)));
      const puckThief = otCarrier;
      puckThief.stats.takeaways += 1;
      otWinner.stats.giveaways += 1;
      if (scoringTeam === "us") {
        stats.takeawaysFor += 1;
        stats.giveawaysAgainst += 1;
      } else {
        stats.takeawaysAgainst += 1;
        stats.giveawaysFor += 1;
      }
      resetFlow(otWinnerTeam);
      recordPossession(scoringTeam, puckThief.id, "middle", false);
      currentPossessionTeam = scoringTeam;
      pushEvent(
        createEvent({
          period: 4,
          clock: turnoverClock,
          team: scoringTeam,
          type: "takeaway",
          actor: puckThief,
          secondaryActor: otWinner,
          playerStates: buildPlayerStates(usUnit, oppUnit, {
            attackingTeam: scoringTeam,
            zone: "neutral",
            actorId: puckThief.id,
            secondaryId: otWinner.id,
            type: "takeaway"
          }),
          frame: buildFrame(usUnit, oppUnit, scoringTeam, "neutral", puckThief.id, { lane: "middle" }, otUsAttacksRight),
          text: `${puckThief.name} strips ${otWinner.name} and starts an overtime rush.`
        })
      );
    }

    if (otCarrier.id !== scorer.id) {
      createCompletedPassEvent({
        period: 4,
        clock: periodClock(Math.min(299, otGoalSeconds + randInt(4, 11))),
        team: scoringTeam,
        passer: otCarrier,
        receiver: scorer,
        laneName: "middle",
        zone: "offensive",
        usUnit,
        oppUnit,
        text: `${otCarrier.name} springs ${scorer.name} with a quick overtime feed.`
      });
      otCarrier = scorer;
    } else {
      recordPossession(scoringTeam, otCarrier.id, "middle", false);
      currentPossessionTeam = scoringTeam;
    }

    scorer.stats.shots += 1;
    goalie.stats.shotsAgainst += 1;
    goalie.stats.goalsAgainst += 1;

    registerGoal({
      stats,
      usUnit,
      oppUnit,
      scorer,
      assist: null,
      scoringTeam,
      isPowerPlay: false
    });
    const otGoalFrame = buildFrame(usUnit, oppUnit, scoringTeam, "offensive", scorer.id, { lane: "middle" }, otUsAttacksRight);
    otGoalFrame.shotPath = buildShotPath(otGoalFrame, scoringTeam, scorer.id, "middle", "goal", goalie.id, otUsAttacksRight);

    pushEvent(
      createEvent({
        period: 4,
        clock: otGoalClock,
        team: scoringTeam,
        type: "goal",
        actor: scorer,
        secondaryActor: goalie,
        playerStates: buildPlayerStates(usUnit, oppUnit, {
          attackingTeam: scoringTeam,
          zone: "offensive",
          actorId: scorer.id,
          secondaryId: goalie.id,
          type: "goal"
        }),
        frame: otGoalFrame,
        text: usWinsOT
          ? `${scorer.name} wins it in overtime with a breakaway finish.`
          : `${opponentTeam.name} wins in overtime off ${scorer.name}'s release.`
      })
    );
  }

  const applyPostGameFitness = (roster) => {
    roster.forEach((player) => {
      const fatigue = Number(player._gameFatigue) || 0;
      const contactWear = Math.max(0, (Number(player.stats.hits) || 0) * 0.08 + (Number(player.stats.blocks) || 0) * 0.06);
      const recovery = player.pos === "G" ? 1.2 : 0.6;
      const delta = -fatigue * 0.23 - contactWear + recovery;
      player.fitness = clamp((Number(player.fitness) || 82) + delta, 28, 100);
    });
  };
  applyPostGameFitness(state.roster);
  applyPostGameFitness(opponentTeam.roster);

  bumpGamesPlayed(state.roster);
  bumpGamesPlayed(opponentTeam.roster);

  const usWon = stats.goalsFor > stats.goalsAgainst;
  usStarter.stats.w += usWon ? 1 : 0;
  usStarter.stats.l += usWon ? 0 : 1;
  oppStarter.stats.w += usWon ? 0 : 1;
  oppStarter.stats.l += usWon ? 1 : 0;

  if (stats.goalsAgainst === 0) usStarter.stats.shutouts += 1;
  if (stats.goalsFor === 0) oppStarter.stats.shutouts += 1;

  clearGameFlags(state.roster);
  clearGameFlags(opponentTeam.roster);

  return {
    opponentId: opponentTeam.id,
    opponent: opponentTeam.name,
    won: usWon,
    wentOvertime,
    scoreFor: stats.goalsFor,
    scoreAgainst: stats.goalsAgainst,
    events,
    stats,
    injuries
  };
}

function simulateCpuGame(teamA, teamB, context = {}) {
  const profileA = rosterProfile(teamA.roster);
  const profileB = rosterProfile(teamB.roster);
  const edge = (profileA.attack + profileA.goalie - profileB.defense - profileB.goalie) * 0.02;
  const injuries = [];
  const sampleGoals = (shots, conversion) => {
    let goals = 0;
    for (let i = 0; i < shots; i += 1) {
      if (rand() < conversion) goals += 1;
    }
    return goals;
  };

  const shotsA = clamp(
    Math.round(
      26.5 +
      (profileA.attack - profileB.defense) * 0.22 +
      (profileA.morale - profileB.morale) * 0.05 +
      randInt(-5, 5)
    ),
    17,
    47
  );
  const shotsB = clamp(
    Math.round(
      26.5 +
      (profileB.attack - profileA.defense) * 0.22 +
      (profileB.morale - profileA.morale) * 0.05 +
      randInt(-5, 5)
    ),
    17,
    47
  );

  const convA = clamp(
    0.103 +
      (profileA.attack - profileB.goalie) * 0.00115 +
      randInt(-5, 5) * 0.00065,
    0.058,
    0.22
  );
  const convB = clamp(
    0.103 +
      (profileB.attack - profileA.goalie) * 0.00115 +
      randInt(-5, 5) * 0.00065,
    0.058,
    0.22
  );

  const aGoals = sampleGoals(shotsA, convA);
  const bGoals = sampleGoals(shotsB, convB);
  const tie = aGoals === bGoals;
  let aFinal = aGoals;
  let bFinal = bGoals;
  if (tie) {
    const aWinsOt = rand() < clamp(0.5 + edge * 0.055, 0.25, 0.75);
    if (aWinsOt) aFinal += 1;
    else bFinal += 1;
  }
  const wentOvertime = tie;

  bumpGamesPlayed(teamA.roster);
  bumpGamesPlayed(teamB.roster);

  const addTeamGoals = (roster, goals, againstGoals, shotsFor, shotsAgainst) => {
    const skaters = roster.filter((p) => p.pos !== "G");
    const goalie = roster.find((p) => p.pos === "G");

    if (goalie) {
      goalie.stats.starts += 1;
      goalie.stats.shotsAgainst += shotsAgainst;
      goalie.stats.goalsAgainst += againstGoals;
      goalie.stats.saves += Math.max(0, shotsAgainst - againstGoals);
      if (againstGoals === 0) goalie.stats.shutouts += 1;
    }

    skaters.forEach((p) => {
      const share = clamp(
        (p.attrs.shooting || 60) * 0.012 + (p.attrs.skating || 60) * 0.006 + randInt(-2, 2) * 0.01,
        0.02,
        0.12
      );
      p.stats.shots += Math.max(0, Math.round(shotsFor * share));
      p.stats.hits += randInt(0, 3);
      p.stats.blocks += randInt(0, 2);
      p.stats.takeaways += randInt(0, 2);
      p.stats.giveaways += randInt(0, 2);
      p.stats.passesAttempted += randInt(8, 30);
      p.stats.passesCompleted += randInt(6, 26);
      p.stats.toi += randInt(10, 22);
      if (p.pos === "C") {
        p.stats.foWins += randInt(2, 12);
        p.stats.foLosses += randInt(2, 12);
      }
    });

    for (let i = 0; i < goals; i += 1) {
      const scorer = pick(skaters);
      addPoint(scorer, "g");
      scorer.stats.plusMinus += 1;
      const helper = pick(skaters.filter((s) => s.id !== scorer.id));
      addPoint(helper, "a");
    }
  };

  addTeamGoals(teamA.roster, aFinal, bFinal, shotsA, shotsB);
  addTeamGoals(teamB.roster, bFinal, aFinal, shotsB, shotsA);
  const injuryDate = context?.date || null;
  const maybeCpuInjury = (team, teamName, teamId, opponentProfile) => {
    const available = team.roster.filter((player) => isPlayerAvailable(player) && !player.injury);
    if (!available.length) return;
    const baseChance = clamp(
      0.03 +
        Math.max(0, (opponentProfile.physical || 60) - 62) * 0.0006 +
        Math.max(0, (opponentProfile.attack || 60) - 64) * 0.00035 +
        (wentOvertime ? 0.006 : 0),
      0.012,
      0.09
    );
    if (rand() > baseChance) return;
    const victim = chooseWeighted(available, (player) => {
      const endurance = Number(player.attrs?.endurance) || 60;
      const discipline = Number(player.attrs?.discipline) || 60;
      const fitness = Number(player.fitness) || 82;
      return Math.max(1, 120 - endurance - discipline * 0.35 - fitness * 0.25 + (player.pos === "G" ? 6 : 0));
    });
    if (!victim || victim.injury) return;
    const severityRoll = rand();
    const severity = severityRoll < 0.06 ? "major" : severityRoll < 0.28 ? "moderate" : "minor";
    const injury = assignInjury(victim, severity, "game", injuryDate);
    injuries.push({
      playerId: victim.id,
      playerName: victim.name,
      teamId: String(teamId || ""),
      teamName,
      type: severity,
      detail: injury?.detail || randomInjuryDetail(severity),
      days: injury?.daysRemaining || 1,
      source: "game"
    });
  };
  maybeCpuInjury(teamA, teamA.name, teamA.id, profileB);
  maybeCpuInjury(teamB, teamB.name, teamB.id, profileA);

  return {
    homeId: teamA.id,
    awayId: teamB.id,
    homeGoals: aFinal,
    awayGoals: bFinal,
    wentOvertime,
    injuries
  };
}

function ensureRivalryState(state) {
  const normalized = normalizeRivalry(state.rivalry, state);
  if (!state.rivalry || typeof state.rivalry !== "object") {
    state.rivalry = normalized;
    return state.rivalry;
  }
  state.rivalry.user = normalized.user;
  state.rivalry.ai = normalized.ai;
  state.rivalry.headToHead = normalized.headToHead;
  return state.rivalry;
}

function rivalryTick(state) {
  return Math.max(1, Number(gameDayTick(state)) || 1);
}

function teamRivalEntries(state, teamId) {
  const rivalry = ensureRivalryState(state);
  const id = String(teamId || "");
  if (!id) return [];
  if (id === state.team.id) return rivalry.user.active;
  if (!rivalry.ai[id]) rivalry.ai[id] = [];
  return rivalry.ai[id];
}

function setTeamRivalEntries(state, teamId, entries) {
  const rivalry = ensureRivalryState(state);
  const id = String(teamId || "");
  const cleaned = Array.isArray(entries)
    ? entries
        .map((entry) => normalizeRivalryEntry(entry))
        .filter(Boolean)
        .filter((entry) => entry.teamId !== id)
        .filter((entry, idx, arr) => arr.findIndex((probe) => probe.teamId === entry.teamId) === idx)
        .slice(0, MAX_ACTIVE_RIVALS)
    : [];
  if (id === state.team.id) rivalry.user.active = cleaned;
  else rivalry.ai[id] = cleaned;
}

function hasTeamRivalry(state, teamId, opponentId) {
  const id = String(teamId || "");
  const oppId = String(opponentId || "");
  if (!id || !oppId) return false;
  const entries = teamRivalEntries(state, id);
  return entries.some((entry) => entry.teamId === oppId);
}

function upsertTeamRivalry(state, teamId, opponentId, reason, source = "manual", options = {}) {
  const id = String(teamId || "");
  const oppId = String(opponentId || "");
  if (!id || !oppId || id === oppId) return { ok: false, message: "Invalid rivalry teams." };
  const tick = rivalryTick(state);
  const startedDate = options.startedDate || state.currentDate || null;
  const entries = [...teamRivalEntries(state, id)];
  const existingIdx = entries.findIndex((entry) => entry.teamId === oppId);

  if (existingIdx >= 0) {
    const existing = entries[existingIdx];
    entries[existingIdx] = {
      ...existing,
      reason: reason || existing.reason,
      source: source || existing.source,
      intensity: clamp((Number(existing.intensity) || 50) + (Number(options.bumpIntensity) || 6), 20, 100),
      lastMetDate: startedDate || existing.lastMetDate
    };
    setTeamRivalEntries(state, id, entries);
    return { ok: true, updated: true };
  }

  const isUser = id === state.team.id;
  if (entries.length >= MAX_ACTIVE_RIVALS) {
    if (isUser && !options.allowReplace) {
      return { ok: false, message: `You already have ${MAX_ACTIVE_RIVALS} active rivalries.` };
    }
    const removeIdx = entries
      .map((entry, idx) => ({ entry, idx }))
      .sort((a, b) => {
        const intA = Number(a.entry.intensity) || 0;
        const intB = Number(b.entry.intensity) || 0;
        if (intA !== intB) return intA - intB;
        const tickA = Number(a.entry.startedTick) || 0;
        const tickB = Number(b.entry.startedTick) || 0;
        return tickA - tickB;
      })[0]?.idx;
    if (Number.isFinite(removeIdx)) entries.splice(removeIdx, 1);
  }

  entries.push({
    teamId: oppId,
    reason: String(reason || "Competitive tension"),
    source: String(source || "manual"),
    intensity: clamp(Number(options.intensity) || 56, 20, 100),
    startedTick: tick,
    startedDate,
    meetings: 0,
    wins: 0,
    losses: 0,
    drought: 0,
    lastMetDate: null,
    lastResult: null
  });
  entries.sort((a, b) => (Number(b.intensity) || 0) - (Number(a.intensity) || 0));
  setTeamRivalEntries(state, id, entries);
  return { ok: true, updated: false };
}

function removeTeamRivalry(state, teamId, opponentId) {
  const id = String(teamId || "");
  const oppId = String(opponentId || "");
  if (!id || !oppId) return null;
  const entries = [...teamRivalEntries(state, id)];
  const idx = entries.findIndex((entry) => entry.teamId === oppId);
  if (idx === -1) return null;
  const [removed] = entries.splice(idx, 1);
  setTeamRivalEntries(state, id, entries);
  return removed;
}

function headToHeadPerspective(state, teamId, opponentId) {
  const rivalry = ensureRivalryState(state);
  const key = rivalryPairKey(teamId, opponentId);
  const record = rivalry.headToHead[key];
  if (!record) {
    return {
      meetings: 0,
      teamWins: 0,
      opponentWins: 0,
      streakByOpponent: 0,
      streakByTeam: 0
    };
  }
  const isA = record.teamAId === teamId;
  const teamWins = isA ? record.winsA : record.winsB;
  const opponentWins = isA ? record.winsB : record.winsA;
  return {
    meetings: record.meetings || 0,
    teamWins,
    opponentWins,
    streakByOpponent: record.streakTeamId === opponentId ? record.streakCount || 0 : 0,
    streakByTeam: record.streakTeamId === teamId ? record.streakCount || 0 : 0
  };
}

function streakByOpponentInHeadToHead(state, teamId, opponentId) {
  const rivalry = ensureRivalryState(state);
  const key = rivalryPairKey(teamId, opponentId);
  if (!key) return 0;
  const record = rivalry.headToHead[key];
  if (!record) return 0;
  if (String(record.streakTeamId || "") !== String(opponentId || "")) return 0;
  return Math.max(0, Number(record.streakCount) || 0);
}

function queueUserRivalryPrompt(state, opponentId, source, reason, message = null, options = {}) {
  const rivalry = ensureRivalryState(state);
  const opp = findTeamRecord(state, opponentId);
  if (!opp) return false;
  if (hasTeamRivalry(state, state.team.id, opp.id)) return false;
  if (rivalry.user.pending && rivalry.user.pending.teamId === opp.id) return false;
  if (rivalry.user.pending && !options.replacePending) return false;
  const tick = rivalryTick(state);
  const cooldownTick = Number(rivalry.user.promptCooldown?.[opp.id]) || 0;
  const cooldownWindow = Math.max(0, Number(options.cooldownWindow) || 4);
  if (tick <= cooldownTick + cooldownWindow) return false;

  rivalry.user.pending = {
    teamId: opp.id,
    source: String(source || "streak"),
    reason: String(reason || "Rivalry momentum"),
    message: message || `${opp.name} keeps getting under our skin. Players and supporters are asking for a rivalry declaration.`,
    createdTick: tick,
    createdDate: state.currentDate || null
  };
  rivalry.user.promptCooldown[opp.id] = tick;
  const date = options.date || state.currentDate || null;
  pushDailyLog(
    state,
    date,
    "rivalry",
    `Rivalry spark: ${message || `${opp.name} is creating friction with ${state.team.name}.`}`
  );
  state.inbox.unshift(`Rivalry prompt: ${opp.name} is becoming a flashpoint. Open Rivalry Desk to respond.`);
  return true;
}

function applyUserRivalryMomentum(state, opponentId, userWon, date = null) {
  if (!hasTeamRivalry(state, state.team.id, opponentId)) return;
  const entries = [...teamRivalEntries(state, state.team.id)];
  const idx = entries.findIndex((entry) => entry.teamId === opponentId);
  if (idx === -1) return;
  const entry = { ...entries[idx] };

  entry.meetings = Math.max(0, Number(entry.meetings) || 0) + 1;
  entry.lastMetDate = date || state.currentDate || null;
  entry.lastResult = userWon ? "W" : "L";
  entry.intensity = clamp((Number(entry.intensity) || 52) + (userWon ? 1 : 2), 20, 100);
  const priorDrought = Math.max(0, Number(entry.drought) || 0);
  if (userWon) {
    entry.wins = Math.max(0, Number(entry.wins) || 0) + 1;
    entry.drought = 0;
    if (priorDrought >= 2) {
      const fanBoost = clamp(2 + Math.floor(priorDrought / 2), 2, 6);
      state.team.fanSupport = clamp((Number(state.team.fanSupport) || 55) + fanBoost, 20, 99);
      state.business.fanLoyalty = clamp((Number(state.business?.fanLoyalty) || state.team.fanSupport) + fanBoost + 1, 20, 99);
      state.business.mediaBuzz = clamp((Number(state.business?.mediaBuzz) || 55) + fanBoost + 1, 20, 99);
      pushDailyLog(
        state,
        date || state.currentDate || null,
        "rivalry",
        `${state.team.name} snapped a rivalry skid against ${findTeamRecord(state, opponentId)?.name || "their rival"} and reignited supporter buzz (+${fanBoost} fan support).`
      );
      state.inbox.unshift(`Rivalry surge: ending the skid against ${findTeamRecord(state, opponentId)?.name || "our rival"} lifted supporter energy.`);
    }
  } else {
    entry.losses = Math.max(0, Number(entry.losses) || 0) + 1;
    entry.drought = priorDrought + 1;
  }

  entries[idx] = entry;
  setTeamRivalEntries(state, state.team.id, entries);
}

function applyAiRivalryMomentum(state, teamId, opponentId, won, date = null) {
  if (teamId === state.team.id || !hasTeamRivalry(state, teamId, opponentId)) return;
  const entries = [...teamRivalEntries(state, teamId)];
  const idx = entries.findIndex((entry) => entry.teamId === opponentId);
  if (idx === -1) return;
  const entry = { ...entries[idx] };
  entry.meetings = Math.max(0, Number(entry.meetings) || 0) + 1;
  entry.lastMetDate = date || state.currentDate || null;
  entry.lastResult = won ? "W" : "L";
  entry.intensity = clamp((Number(entry.intensity) || 50) + (won ? 1 : 2), 20, 100);
  if (won) {
    entry.wins = Math.max(0, Number(entry.wins) || 0) + 1;
    entry.drought = 0;
  } else {
    entry.losses = Math.max(0, Number(entry.losses) || 0) + 1;
    entry.drought = Math.max(0, Number(entry.drought) || 0) + 1;
  }
  entries[idx] = entry;
  setTeamRivalEntries(state, teamId, entries);
}

function updateHeadToHead(state, homeId, awayId, winnerId, date = null, phase = "regular") {
  const rivalry = ensureRivalryState(state);
  const key = rivalryPairKey(homeId, awayId);
  if (!key) return null;
  const [teamAId, teamBId] = key.split("::");
  const prior = rivalry.headToHead[key] || {
    teamAId,
    teamBId,
    winsA: 0,
    winsB: 0,
    meetings: 0,
    streakTeamId: null,
    streakCount: 0,
    lastWinnerId: null,
    lastDate: null,
    lastPhase: "regular"
  };
  const next = { ...prior };
  next.meetings = Math.max(0, Number(next.meetings) || 0) + 1;
  if (winnerId === teamAId) next.winsA = Math.max(0, Number(next.winsA) || 0) + 1;
  else if (winnerId === teamBId) next.winsB = Math.max(0, Number(next.winsB) || 0) + 1;
  if (winnerId === next.streakTeamId) next.streakCount = Math.max(1, Number(next.streakCount) || 1) + 1;
  else {
    next.streakTeamId = winnerId || null;
    next.streakCount = winnerId ? 1 : 0;
  }
  next.lastWinnerId = winnerId || null;
  next.lastDate = date || state.currentDate || null;
  next.lastPhase = String(phase || "regular");
  rivalry.headToHead[key] = next;
  return next;
}

function maybeAutoAiRivalry(state, winnerId, loserId, trigger, date = null, intensity = 58) {
  const winner = findTeamRecord(state, winnerId);
  const loser = findTeamRecord(state, loserId);
  if (!winner || !loser) return;
  if (loserId === state.team.id) return;
  if (!hasTeamRivalry(state, loserId, winnerId)) {
    upsertTeamRivalry(
      state,
      loserId,
      winnerId,
      `${winner.name} ${trigger}`,
      trigger,
      { allowReplace: true, startedDate: date, intensity }
    );
  } else {
    upsertTeamRivalry(state, loserId, winnerId, `${winner.name} ${trigger}`, trigger, {
      allowReplace: true,
      startedDate: date,
      bumpIntensity: 4
    });
  }
  if (winnerId !== state.team.id && !hasTeamRivalry(state, winnerId, loserId) && rand() < 0.65) {
    upsertTeamRivalry(
      state,
      winnerId,
      loserId,
      `${loser.name} refuses to back down`,
      trigger,
      { allowReplace: true, startedDate: date, intensity: Math.max(42, intensity - 6) }
    );
  }
}

function processRivalryFromGame(state, gameSummary, meta = {}) {
  const homeId = String(gameSummary?.homeId || "");
  const awayId = String(gameSummary?.awayId || "");
  const homeGoals = Number(gameSummary?.homeGoals) || 0;
  const awayGoals = Number(gameSummary?.awayGoals) || 0;
  if (!homeId || !awayId || homeId === awayId || homeGoals === awayGoals) return;
  const winnerId = homeGoals > awayGoals ? homeId : awayId;
  const loserId = winnerId === homeId ? awayId : homeId;
  const date = meta.date || state.currentDate || null;
  const phase = meta.playoff ? "playoffs" : "regular";
  updateHeadToHead(state, homeId, awayId, winnerId, date, phase);

  const userTeamId = state.team.id;
  const userInvolved = winnerId === userTeamId || loserId === userTeamId;
  if (userInvolved) {
    const opponentId = winnerId === userTeamId ? loserId : winnerId;
    applyUserRivalryMomentum(state, opponentId, winnerId === userTeamId, date);
  }
  [homeId, awayId].forEach((teamId) => {
    if (teamId === userTeamId) return;
    const opponentId = teamId === homeId ? awayId : homeId;
    const won = winnerId === teamId;
    applyAiRivalryMomentum(state, teamId, opponentId, won, date);
  });

  const loserView = headToHeadPerspective(state, loserId, winnerId);
  const winnerView = headToHeadPerspective(state, winnerId, loserId);
  if (loserId === userTeamId) {
    if (loserView.streakByOpponent >= 2) {
      const opp = findTeamRecord(state, winnerId);
      queueUserRivalryPrompt(
        state,
        winnerId,
        "loss-streak",
        `${opp?.name || "This club"} has beaten us ${loserView.streakByOpponent} straight times.`,
        `${opp?.name || "This club"} keeps beating us. Players say this is turning into a rivalry. Declare it?`
      );
      if (!hasTeamRivalry(state, winnerId, userTeamId)) {
        upsertTeamRivalry(
          state,
          winnerId,
          userTeamId,
          `${state.team.name} keeps testing them`,
          "loss-streak",
          { allowReplace: true, startedDate: date, intensity: 59 }
        );
      }
    }
    if (meta.playoff && (meta.playoffElimination || /final/i.test(String(meta.playoffRound || "")))) {
      const opp = findTeamRecord(state, winnerId);
      queueUserRivalryPrompt(
        state,
        winnerId,
        "playoffs",
        `${opp?.name || "That team"} ended our playoff path.`,
        `${opp?.name || "That team"} knocked us out on the playoff stage. Do you want to mark this as a rivalry?`
      );
      if (!hasTeamRivalry(state, winnerId, userTeamId)) {
        upsertTeamRivalry(
          state,
          winnerId,
          userTeamId,
          `${state.team.name} stood in their playoff path`,
          "playoffs",
          { allowReplace: true, startedDate: date, intensity: 69 }
        );
      }
    }
  } else if (loserView.streakByOpponent >= 3) {
    maybeAutoAiRivalry(state, winnerId, loserId, "kept running over them", date, 60);
  }

  if (meta.playoff && meta.playoffElimination && loserId !== userTeamId) {
    maybeAutoAiRivalry(state, winnerId, loserId, "ended their playoff run", date, 68);
  }
  if (meta.playoff && /final/i.test(String(meta.playoffRound || "")) && !meta.playoffElimination && winnerView.streakByTeam >= 2 && loserId !== userTeamId) {
    maybeAutoAiRivalry(state, winnerId, loserId, "owns the biggest stage", date, 66);
  }
}

function maybeQueueRivalryFromInjury(state, opponentTeam, injuries, date = null, playoff = false) {
  if (!opponentTeam || !Array.isArray(injuries) || !injuries.length) return;
  const severe = injuries.filter((entry) => {
    if (entry.team !== "us") return false;
    if (entry.source !== "hit") return false;
    if (entry.type === "major") return true;
    return entry.type === "moderate" && (Number(entry.days) || 0) >= 7;
  });
  if (!severe.length) return;

  const topPlayers = [...state.roster]
    .sort((a, b) => b.ovr - a.ovr)
    .slice(0, 6)
    .map((player) => player.id);
  const highImpact = severe.find((entry) => topPlayers.includes(entry.playerId));
  if (!highImpact) return;

  queueUserRivalryPrompt(
    state,
    opponentTeam.id,
    "injury",
    `${opponentTeam.name} injured ${highImpact.playerName} on a heavy hit.`,
    playoff
      ? `${opponentTeam.name} injured ${highImpact.playerName} during a playoff game. Do you want to declare a rivalry?`
      : `${highImpact.playerName} was hurt by ${opponentTeam.name}. The room wants payback. Declare a rivalry?`
  );
}

function maybeQueueRivalryPromptFromOutcome(state, opponentId, context = {}) {
  const opp = findTeamRecord(state, opponentId);
  if (!opp) return;
  if (hasTeamRivalry(state, state.team.id, opp.id)) return;
  const date = context.date || state.currentDate || null;
  const rivalry = ensureRivalryState(state);
  const tick = rivalryTick(state);
  const cooldownTick = Number(rivalry.user.promptCooldown?.[opp.id]) || 0;
  const lostStreak = streakByOpponentInHeadToHead(state, state.team.id, opp.id);

  if (context.userLost && lostStreak >= 2 && tick > cooldownTick + 3) {
    rivalry.user.pending = {
      teamId: opp.id,
      source: "loss-streak",
      reason: `${opp.name} has beaten us ${lostStreak} straight times.`,
      message: `${opp.name} keeps beating us. Players say this is turning into a rivalry. Declare it?`,
      createdTick: tick,
      createdDate: date
    };
    rivalry.user.promptCooldown[opp.id] = tick;
    pushDailyLog(state, date, "rivalry", `Rivalry spark: ${opp.name} has beaten us ${lostStreak} straight times.`);
    state.inbox.unshift(`Rivalry prompt: ${opp.name} has taken ${lostStreak} in a row against us.`);
    if (!hasTeamRivalry(state, opp.id, state.team.id)) {
      upsertTeamRivalry(
        state,
        opp.id,
        state.team.id,
        `${state.team.name} keeps testing them`,
        "loss-streak",
        { allowReplace: true, startedDate: date, intensity: 59 }
      );
    }
  }

  if (context.playoffLoss && (context.playoffElimination || context.playoffFinal) && tick > cooldownTick + 1) {
    rivalry.user.pending = {
      teamId: opp.id,
      source: "playoffs",
      reason: `${opp.name} ended our playoff path.`,
      message: `${opp.name} knocked us out on the playoff stage. Do you want to mark this as a rivalry?`,
      createdTick: tick,
      createdDate: date
    };
    rivalry.user.promptCooldown[opp.id] = tick;
    pushDailyLog(state, date, "rivalry", `Rivalry spark: ${opp.name} ended our playoff path.`);
    state.inbox.unshift(`Rivalry prompt: ${opp.name} ended our playoff run.`);
    if (!hasTeamRivalry(state, opp.id, state.team.id)) {
      upsertTeamRivalry(
        state,
        opp.id,
        state.team.id,
        `${state.team.name} stood in their playoff path`,
        "playoffs",
        { allowReplace: true, startedDate: date, intensity: 69 }
      );
    }
  }
}

function applyLeagueGameToStandings(state, gameSummary, meta = {}) {
  const homeTeam = findTeamRecord(state, gameSummary.homeId);
  const awayTeam = findTeamRecord(state, gameSummary.awayId);
  if (!homeTeam || !awayTeam) return;

  const homeWon = gameSummary.homeGoals > gameSummary.awayGoals;
  applyGameResult(homeTeam, gameSummary.homeGoals, gameSummary.awayGoals, homeWon, gameSummary.wentOvertime);
  applyGameResult(awayTeam, gameSummary.awayGoals, gameSummary.homeGoals, !homeWon, gameSummary.wentOvertime);
  logFranchiseGameHistory(state, gameSummary, meta);
  if (!meta.userGame) {
    const suffix = gameSummary.wentOvertime ? " (OT)" : "";
    const headline = homeWon
      ? `${homeTeam.name} beat ${awayTeam.name} ${gameSummary.homeGoals}-${gameSummary.awayGoals}${suffix}.`
      : `${awayTeam.name} beat ${homeTeam.name} ${gameSummary.awayGoals}-${gameSummary.homeGoals}${suffix}.`;
    pushNewsHeadline(
      state,
      meta.date || state.currentDate || null,
      meta.playoff ? "playoffs" : "game",
      headline,
      {
        importance: meta.playoff ? 4 : 3,
        teamId: homeWon ? homeTeam.id : awayTeam.id,
        teamName: homeWon ? homeTeam.name : awayTeam.name,
        opponentTeamId: homeWon ? awayTeam.id : homeTeam.id,
        opponentTeamName: homeWon ? awayTeam.name : homeTeam.name
      }
    );
  }
  if (Array.isArray(gameSummary.injuries) && gameSummary.injuries.length) {
    gameSummary.injuries.forEach((entry) => {
      logInjuryHistory(
        state,
        {
          ...entry,
          teamId: entry.teamId || null,
          teamName: entry.teamName || teamNameById(state, entry.teamId)
        },
        meta.date || state.currentDate || null,
        { keyOnly: true }
      );
    });
  }
  processRivalryFromGame(state, gameSummary, meta);
}

function simulateLeagueRound(state, roundGames, userGameKey = null, meta = {}) {
  if (!Array.isArray(roundGames)) return;
  roundGames.forEach((g) => {
    const gameKey = `${g.homeId}-${g.awayId}`;
    if (userGameKey && gameKey === userGameKey) return;
    const homeTeam = findTeamRecord(state, g.homeId);
    const awayTeam = findTeamRecord(state, g.awayId);
    if (!homeTeam || !awayTeam) return;
    const sim = simulateCpuGame(homeTeam, awayTeam, { date: meta.date || state.currentDate || null });
    applyLeagueGameToStandings(state, sim, meta);
  });
}

function applyPostGameMoraleAdjustments(state, sim, context = {}) {
  const teamEdge = teamStrength(state) - randInt(69, 82);
  const rivalryGame = Boolean(context.rivalryGame);
  const gameDate = typeof context.date === "string" ? context.date : state.currentDate || null;
  const contributions = gameContributionMap(sim.events, "us");
  const assistantSet = new Set(Array.isArray(state.teamLeadership?.assistantIds) ? state.teamLeadership.assistantIds : []);
  const pulseCandidates = [];

  state.roster.forEach((player) => {
    const before = clamp(Number(player.morale) || 55, 35, 95);
    const contrib = contributions.get(player.id) || null;
    const reasons = [];
    let delta = sim.won ? randInt(1, 3) : -randInt(1, 4);
    if (teamEdge > 0) delta += 1;

    if (rivalryGame) {
      delta += sim.won ? 1 : -1;
      reasons.push(sim.won ? "Rivalry win buzz" : "Rivalry loss frustration");
    } else {
      reasons.push(sim.won ? "Team win momentum" : "Tough result carryover");
    }

    if (contrib) {
      if (contrib.points >= 2) {
        delta += 2;
        reasons.push("Multi-point performance");
      } else if (contrib.goals >= 1) {
        delta += 1;
        reasons.push("Goal-scoring confidence");
      } else if (contrib.hits >= 3 || contrib.takeaways >= 2) {
        delta += 1;
        reasons.push("Strong forecheck impact");
      }
      if (contrib.penalties >= 2 && !sim.won) {
        delta -= 1;
        reasons.push("Penalty trouble");
      }
    }

    if (player.injury && Number(player.injury.daysRemaining) > 0) {
      delta -= player.injury.daysRemaining >= 8 ? 3 : 2;
      reasons.push("Injury concern");
    }

    const trait = normalizePersonality(player.personality);
    if (trait === "Leader" && sim.won) {
      delta += 1;
      reasons.push("Leadership boost");
    } else if (trait === "Loyal") {
      delta += sim.won ? 1 : 0;
      if (sim.won) reasons.push("Loyalty to club mission");
    } else if (trait === "Hothead" && !sim.won) {
      delta -= 1;
      reasons.push("Emotional volatility");
    } else if (trait === "Clutch" && sim.won && sim.wentOvertime) {
      delta += 1;
      reasons.push("Clutch spotlight");
    }

    if (player.id === state.teamLeadership?.captainId) {
      delta += sim.won ? 1 : -1;
      reasons.push(sim.won ? "Captaincy lift" : "Captaincy pressure");
    } else if (assistantSet.has(player.id) && sim.won) {
      delta += 1;
      reasons.push("Assistant leadership credit");
    }

    delta += randInt(-1, 1);
    const nextMorale = clamp(before + delta, 35, 95);
    const applied = nextMorale - before;
    player.morale = nextMorale;

    if (rand() < 0.05) {
      const growth = player.morale > 70 ? randInt(0, 1) : randInt(-1, 1);
      player.ovr = clamp(player.ovr + growth, 55, 92);
      const keys = player.pos === "G" ? GOALIE_ATTR_KEYS : SKATER_ATTR_KEYS;
      keys.forEach((key) => {
        const bump = player.morale > 68 ? randInt(0, 1) : randInt(-1, 1);
        player.attrs[key] = clamp(player.attrs[key] + bump, 35, 99);
      });
    }

    if (Math.abs(applied) >= 2) {
      pulseCandidates.push({
        player,
        delta: applied,
        reason: reasons[reasons.length - 1] || (applied > 0 ? "Positive room reaction" : "Negative room reaction")
      });
    }
  });

  const positive = pulseCandidates.filter((entry) => entry.delta > 0).sort((a, b) => b.delta - a.delta).slice(0, 2);
  const negative = pulseCandidates.filter((entry) => entry.delta < 0).sort((a, b) => a.delta - b.delta).slice(0, 2);
  [...positive, ...negative].forEach((entry) => {
    pushLockerPulse(state, gameDate, entry.player, entry.delta, entry.reason);
  });
}

function playoffSeriesRoundBonus(stage) {
  if (stage === "conference-first-round") return 450000;
  if (stage === "conference-semifinal") return 650000;
  if (stage === "conference-final") return 1250000;
  return 2100000;
}

function playoffSeedHomeIceComparator(a, b) {
  if ((b.points || 0) !== (a.points || 0)) return (b.points || 0) - (a.points || 0);
  if ((b.row || 0) !== (a.row || 0)) return (b.row || 0) - (a.row || 0);
  if ((b.goalDiff || 0) !== (a.goalDiff || 0)) return (b.goalDiff || 0) - (a.goalDiff || 0);
  return (a.conferenceSeed || 99) - (b.conferenceSeed || 99);
}

function createNextSeries(playoffs, winnerIds, round, stage, conference, slot = 1) {
  const entries = winnerIds
    .map((teamId) => findSeedByTeamId(playoffs.seeds || [], teamId))
    .filter(Boolean);
  if (entries.length < 2) return null;

  const sorted = entries.slice().sort(playoffSeedHomeIceComparator);
  const high = sorted[0];
  const low = sorted[1];
  if (!high || !low) return null;
  return makeSeries(high, low, round, stage, conference, slot);
}

function finalizePlayoffRound(state) {
  const playoffs = state.playoffs;
  if (!playoffs || !Array.isArray(playoffs.activeSeries) || !playoffs.activeSeries.length) {
    return { bonus: 0 };
  }
  if (playoffs.activeSeries.some((series) => !series.winnerId)) {
    return { bonus: 0 };
  }

  const stage = String(playoffs.stage || "conference-first-round");
  playoffs.completedSeries = [...(playoffs.completedSeries || []), ...playoffs.activeSeries.map((series) => clone(series))];

  if (stage === "conference-first-round") {
    const nextRound = (playoffs.round || 1) + 1;
    const nextSeries = [];
    (playoffs.conferences || uniqueConferences(state)).forEach((conference) => {
      const byDivision = new Map();
      playoffs.activeSeries
        .filter((series) => series.conference === conference)
        .forEach((series) => {
          const key = String(series.division || "Division");
          if (!byDivision.has(key)) byDivision.set(key, []);
          byDivision.get(key).push(series.winnerId);
        });
      [...byDivision.entries()].forEach(([division, winners], idx) => {
        const series = createNextSeries(playoffs, winners.filter(Boolean), nextRound, "conference-semifinal", conference, idx + 1);
        if (series) {
          series.division = division;
          series.bracket = idx === 0 ? "A" : "B";
          nextSeries.push(series);
        }
      });
    });
    if (!nextSeries.length) return { bonus: 0 };

    playoffs.round = nextRound;
    playoffs.stage = "conference-semifinal";
    playoffs.roundLabel = playoffRoundLabel(playoffs.stage);
    playoffs.activeSeries = nextSeries;
    pushNewsHeadline(state, state.currentDate || null, "playoffs", `${playoffs.roundLabel} bracket is set.`);
    state.inbox.unshift(`Playoff round complete. ${playoffs.roundLabel} opens next game day.`);
    return { bonus: 0 };
  }

  if (stage === "conference-semifinal") {
    const nextRound = (playoffs.round || 1) + 1;
    const nextSeries = [];
    (playoffs.conferences || uniqueConferences(state)).forEach((conference) => {
      const winners = playoffs.activeSeries
        .filter((series) => series.conference === conference)
        .map((series) => series.winnerId)
        .filter(Boolean);
      const series = createNextSeries(playoffs, winners, nextRound, "conference-final", conference, 1);
      if (series) nextSeries.push(series);
    });
    if (!nextSeries.length) return { bonus: 0 };

    playoffs.round = nextRound;
    playoffs.stage = "conference-final";
    playoffs.roundLabel = playoffRoundLabel(playoffs.stage);
    playoffs.activeSeries = nextSeries;
    pushNewsHeadline(state, state.currentDate || null, "playoffs", `${playoffs.roundLabel} begins with conference heavyweights.`);
    state.inbox.unshift(`Playoff round complete. ${playoffs.roundLabel} opens next game day.`);
    return { bonus: 0 };
  }

  if (stage === "conference-final") {
    const finalists = playoffs.activeSeries.map((series) => series.winnerId).filter(Boolean);
    const nextRound = (playoffs.round || 1) + 1;
    const finalSeries = createNextSeries(playoffs, finalists, nextRound, "championship-final", "League", 1);
    if (!finalSeries) return { bonus: 0 };

    playoffs.round = nextRound;
    playoffs.stage = "championship-final";
    playoffs.roundLabel = playoffRoundLabel(playoffs.stage);
    playoffs.activeSeries = [finalSeries];
    pushNewsHeadline(state, state.currentDate || null, "playoffs", "Championship Final matchup locked in.");
    state.inbox.unshift(`Conference champions set. ${playoffs.roundLabel} begins next game day.`);
    return { bonus: 0 };
  }

  const finalSeries = playoffs.activeSeries[0];
  const championId = finalSeries.winnerId;
  const runnerUpId = championId === finalSeries.highTeamId ? finalSeries.lowTeamId : finalSeries.highTeamId;
  const champion = findTeamRecord(state, championId);
  playoffs.championId = championId;
  playoffs.runnerUpId = runnerUpId;
  playoffs.stage = "complete";
  playoffs.roundLabel = "Complete";
  playoffs.activeSeries = [];

  let bonus = 0;
  if (championId === state.team.id) {
    bonus = 5200000;
    state.team.money += bonus;
    state.business.fanLoyalty = clamp((state.business?.fanLoyalty || state.team.fanSupport) + 6, 20, 99);
    state.business.mediaBuzz = clamp((state.business?.mediaBuzz || 55) + 8, 20, 99);
    state.business.sponsorLevel = clamp((state.business?.sponsorLevel || 2) + 1, 1, 4);
    playoffs.userFinalFinish = "Champion";
    state.inbox.unshift(`Champions! ${state.team.name} wins the title and pockets $${formatMoney(bonus)} in prize money.`);
  } else if (runnerUpId === state.team.id) {
    bonus = 2000000;
    state.team.money += bonus;
    state.business.mediaBuzz = clamp((state.business?.mediaBuzz || 55) + 3, 20, 99);
    playoffs.userFinalFinish = "Runner-Up";
    state.inbox.unshift(`Cup Final loss. ${state.team.name} earns $${formatMoney(bonus)} for reaching the final.`);
  } else if (!playoffs.userQualified) {
    playoffs.userFinalFinish = "Missed Playoffs";
  } else if (!playoffs.userFinalFinish) {
    playoffs.userFinalFinish = "Eliminated";
  }

  state.phase = "Offseason";
  pushNewsHeadline(
    state,
    state.currentDate || null,
    "playoffs",
    `${champion?.name || "A league club"} captured the championship${runnerUpId ? ` over ${findTeamRecord(state, runnerUpId)?.name || "the runner-up"}` : ""}.`
  );
  state.inbox.unshift(`${champion?.name || "A league club"} has captured the championship.`);
  refreshBusinessGuidance(state);
  return { bonus };
}

function simulatePlayoffDay(state) {
  const playoffs = state.playoffs;
  if (!playoffs || state.phase !== "Playoffs") {
    return { ok: false, error: "Playoff state missing." };
  }
  ensureRivalryState(state);
  ensureImmersionState(state);

  const day = Math.max(1, Number(playoffs.day) || 1);
  const date = playoffDateForDay(state, day);
  playoffs.date = date;
  const roundLabelToday = String(playoffs.roundLabel || "Playoffs");

  let userSim = null;
  let userHome = false;
  let userOpponentName = "BYE";
  let userOpponentId = null;
  let userPlayoffBonus = 0;
  let userPlayed = false;

  const activeSeries = playoffs.activeSeries || [];
  activeSeries.forEach((series) => {
    if (series.winnerId) return;
    const highTeam = findTeamRecord(state, series.highTeamId);
    const lowTeam = findTeamRecord(state, series.lowTeamId);
    if (!highTeam || !lowTeam) return;

    const gameNumber = (series.winsHigh || 0) + (series.winsLow || 0) + 1;
    const homeId = playoffHomeTeam(series, gameNumber);
    const awayId = homeId === series.highTeamId ? series.lowTeamId : series.highTeamId;
    const homeTeam = findTeamRecord(state, homeId);
    const awayTeam = findTeamRecord(state, awayId);
    if (!homeTeam || !awayTeam) return;
    ensureTeamPlayableViaCallups(state, homeTeam, homeTeam.id === state.team.id ? state.roster : homeTeam.roster, date, homeTeam.id === state.team.id);
    ensureTeamPlayableViaCallups(state, awayTeam, awayTeam.id === state.team.id ? state.roster : awayTeam.roster, date, awayTeam.id === state.team.id);
    if (homeTeam.id === state.team.id || awayTeam.id === state.team.id) {
      state.lineup = sanitizeLineup(state.roster, state.lineup);
    }

    let summary;
    let playoffElimination = false;
    let eliminatedTeamId = null;
    if (homeId === state.team.id || awayId === state.team.id) {
      const opponent = homeId === state.team.id ? awayTeam : homeTeam;
      const detailed = simulateMatchDetailed(state, opponent);
      userPlayed = true;
      userHome = homeId === state.team.id;
      userOpponentName = opponent.name;
      userOpponentId = opponent.id;
      userSim = detailed;
      if (Array.isArray(detailed.injuries) && detailed.injuries.length) {
        detailed.injuries.forEach((entry) => {
          const club = entry.team === "us" ? state.team.name : opponent.name;
          pushDailyLog(
            state,
            date,
            "injury",
            `${entry.playerName} (${club}) suffered ${entry.detail.toLowerCase()} after ${entry.source}. Out ${entry.days} day${entry.days === 1 ? "" : "s"}.`
          );
        });
        maybeQueueRivalryFromInjury(state, opponent, detailed.injuries, date, true);
      }
      summary = userHome
        ? {
            homeId,
            awayId,
            homeGoals: detailed.scoreFor,
            awayGoals: detailed.scoreAgainst,
            wentOvertime: detailed.wentOvertime
          }
        : {
            homeId,
            awayId,
            homeGoals: detailed.scoreAgainst,
            awayGoals: detailed.scoreFor,
            wentOvertime: detailed.wentOvertime
          };
    } else {
      summary = simulateCpuGame(homeTeam, awayTeam);
    }

    const winnerId = summary.homeGoals > summary.awayGoals ? summary.homeId : summary.awayId;
    if (winnerId === series.highTeamId) series.winsHigh = (series.winsHigh || 0) + 1;
    else series.winsLow = (series.winsLow || 0) + 1;

    series.games.push({
      day,
      date,
      gameNumber,
      homeId: summary.homeId,
      awayId: summary.awayId,
      homeGoals: summary.homeGoals,
      awayGoals: summary.awayGoals,
      winnerId,
      wentOvertime: Boolean(summary.wentOvertime)
    });

    const winsToAdvance = PLAYOFF_SERIES_WINS;
    if ((series.winsHigh || 0) >= winsToAdvance || (series.winsLow || 0) >= winsToAdvance) {
      series.winnerId = (series.winsHigh || 0) >= winsToAdvance ? series.highTeamId : series.lowTeamId;
      const loserId = series.winnerId === series.highTeamId ? series.lowTeamId : series.highTeamId;
      playoffElimination = true;
      eliminatedTeamId = loserId;

      if (series.winnerId === state.team.id) {
        const bonus = playoffSeriesRoundBonus(playoffs.stage);
        userPlayoffBonus += bonus;
        state.team.money += bonus;
        state.business.mediaBuzz = clamp((state.business?.mediaBuzz || 55) + 2, 20, 99);
        state.inbox.unshift(`${state.team.name} advances from the ${playoffs.roundLabel}. Series bonus: $${formatMoney(bonus)}.`);
      }
      if (loserId === state.team.id) {
        playoffs.userEliminated = true;
        playoffs.userFinalFinish = playoffs.roundLabel;
        state.business.mediaBuzz = clamp((state.business?.mediaBuzz || 55) - 2, 20, 99);
        state.inbox.unshift(`${state.team.name} is eliminated in the ${playoffs.roundLabel}.`);
      }
    }
    processRivalryFromGame(state, summary, {
      date,
      playoff: true,
      playoffRound: roundLabelToday,
      playoffElimination,
      eliminatedTeamId
    });
    if (homeId === state.team.id || awayId === state.team.id) {
      const opponentId = homeId === state.team.id ? awayId : homeId;
      const userLost = winnerId !== state.team.id;
      maybeQueueRivalryPromptFromOutcome(state, opponentId, {
        date,
        userLost,
        playoffLoss: userLost,
        playoffFinal: /final/i.test(String(roundLabelToday || "")),
        playoffElimination
      });
    }
  });

  if (userPlayed && userSim) {
    const playoffOpponent = userOpponentId ? findTeamRecord(state, userOpponentId) : null;
    const rivalryGame = Boolean(userOpponentId && hasTeamRivalry(state, state.team.id, userOpponentId));
    const storyCards = playoffOpponent
      ? generatePostGameStoryCards(state, playoffOpponent, userSim, {
          rivalryGame,
          playoffGame: true,
          userHome
        })
      : [];
    applyPostGameMoraleAdjustments(state, userSim, {
      date,
      rivalryGame
    });
    if (playoffOpponent) {
      applyRecordsAndMilestones(state, userSim, playoffOpponent, date, { rivalryGame });
    }
    applyBusinessWeek(state, {
      ...userSim,
      isHome: userHome,
      date,
      playoffRound: playoffs.roundLabel,
      playoffBonus: userPlayoffBonus,
      rivalryGame
    });

    state.lastGame = {
      week: state.week,
      date,
      gameNo: `PO-${day}`,
      home: userHome,
      opponentId: userOpponentId,
      opponent: userOpponentName,
      rivalryGame: hasTeamRivalry(state, state.team.id, userOpponentId),
      result: userSim.won ? "W" : userSim.wentOvertime ? "OTL" : "L",
      wentOvertime: Boolean(userSim.wentOvertime),
      score: `${userSim.scoreFor}-${userSim.scoreAgainst}`,
      stats: userSim.stats,
      events: userSim.events,
      storyCards
    };
    state.inbox.unshift(
      `Playoff Day ${day} (${date}): ${userSim.won ? "Beat" : "Lost to"} ${userOpponentName} ${userSim.scoreFor}-${userSim.scoreAgainst}${userSim.wentOvertime ? " (OT)" : ""}.`
    );
  } else {
    applyBusinessWeek(state, {
      won: false,
      scoreFor: 0,
      scoreAgainst: 0,
      isHome: false,
      noGame: true,
      date
    });
    state.inbox.unshift(`Playoff Day ${day} (${date}): no team game. ${roundLabelToday} continued around the league.`);
  }

  const roundResolution = finalizePlayoffRound(state);
  state.week += 1;
  if (state.phase === "Playoffs" && state.playoffs) {
    state.playoffs.day = day + 1;
    state.playoffs.date = playoffDateForDay(state, state.playoffs.day);
  }
  refreshBusinessGuidance(state);

  if (userPlayed && userSim) {
    return {
      ok: true,
      playoff: true,
      bye: false,
      day,
      date,
      round: roundLabelToday,
      opponent: userOpponentName,
      opponentId: userOpponentId,
      home: userHome,
      won: userSim.won,
      wentOvertime: userSim.wentOvertime,
      scoreFor: userSim.scoreFor,
      scoreAgainst: userSim.scoreAgainst,
      events: userSim.events,
      rivalryGame: hasTeamRivalry(state, state.team.id, userOpponentId),
      playoffBonus: userPlayoffBonus + (roundResolution.bonus || 0)
    };
  }

  return {
    ok: true,
    playoff: true,
    bye: true,
    day,
    date,
    round: roundLabelToday,
    opponent: "BYE",
    opponentId: null,
    events: [],
    scoreFor: 0,
    scoreAgainst: 0,
    won: false,
    playoffBonus: roundResolution.bonus || 0
  };
}

function teamStrength(state) {
  const profile = rosterProfile(state.roster);
  const budgetHealth = clamp((state.team.money - 7000000) / 65000000, 0, 1) * 5;
  return profile.attack * 0.37 + profile.defense * 0.31 + profile.goalie * 0.24 + profile.morale * 0.08 + budgetHealth;
}

function leagueTeamTemplates() {
  const userTemplate = {
    ...clone(INITIAL_TEAM),
    roster: clone(INITIAL_PLAYERS)
  };
  const aiTemplates = clone(AI_TEAMS).map((team) => ({
    id: team.id,
    name: team.name,
    city: team.city,
    arena: team.arena,
    conference: team.conference,
    division: team.division,
    primaryColor: team.primaryColor,
    secondaryColor: team.secondaryColor,
    accentColor: team.accentColor,
    symbol: team.symbol,
    fanSupport: Number(team.fanSupport) || 55,
    money: Number(team.money) || 21000000,
    salaryCap: Number(team.salaryCap) || 88000000,
    wins: 0,
    losses: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    roster: clone(team.roster)
  }));
  return [userTemplate, ...aiTemplates];
}

function standardizeTeam(team) {
  const wins = Math.max(0, Number(team.wins) || 0);
  const losses = Math.max(0, Number(team.losses) || 0);
  const otLosses = Math.max(0, Number(team.otLosses) || 0);
  const gamesPlayed = Math.max(0, Number(team.gamesPlayed) || wins + losses + otLosses);
  const points = Math.max(0, Number(team.points) || wins * 2 + otLosses);
  const row = Math.max(0, Number(team.row) || wins);
  return {
    id: String(team.id || "franchise"),
    name: String(team.name || "Custom Franchise"),
    city: String(team.city || "Custom City"),
    arena: String(team.arena || "Custom Arena"),
    conference: normalizeConference(team.conference),
    division: normalizeDivision(team.division, team.conference || "Eastern"),
    primaryColor: String(team.primaryColor || "#1f5f8b"),
    secondaryColor: String(team.secondaryColor || "#0f3057"),
    accentColor: String(team.accentColor || "#d1495b"),
    symbol: String(team.symbol || "shield"),
    fanSupport: clamp(Number(team.fanSupport) || 55, 20, 95),
    money: Math.max(4000000, Number(team.money) || 22000000),
    salaryCap: Math.max(50000000, Number(team.salaryCap) || 88000000),
    wins,
    losses,
    otLosses,
    gamesPlayed,
    points,
    row,
    goalsFor: Math.max(0, Number(team.goalsFor) || 0),
    goalsAgainst: Math.max(0, Number(team.goalsAgainst) || 0),
    leadership: team?.leadership && typeof team.leadership === "object" ? team.leadership : null
  };
}

function resetTeamSeasonRecord(team) {
  team.wins = 0;
  team.losses = 0;
  team.otLosses = 0;
  team.gamesPlayed = 0;
  team.points = 0;
  team.row = 0;
  team.goalsFor = 0;
  team.goalsAgainst = 0;
}

function resetLeagueSeasonRecords(state) {
  resetTeamSeasonRecord(state.team);
  state.aiTeams.forEach((team) => resetTeamSeasonRecord(team));
}

function findTeamRecord(state, teamId) {
  if (state.team.id === teamId) return state.team;
  return state.aiTeams.find((t) => t.id === teamId) || null;
}

function applyGameResult(team, goalsFor, goalsAgainst, won, wentOvertime) {
  team.gamesPlayed = (team.gamesPlayed || 0) + 1;
  team.goalsFor = (team.goalsFor || 0) + goalsFor;
  team.goalsAgainst = (team.goalsAgainst || 0) + goalsAgainst;

  if (won) {
    team.wins = (team.wins || 0) + 1;
    team.points = (team.points || 0) + 2;
    if (!wentOvertime) team.row = (team.row || 0) + 1;
    return;
  }

  if (wentOvertime) {
    team.otLosses = (team.otLosses || 0) + 1;
    team.points = (team.points || 0) + 1;
  } else {
    team.losses = (team.losses || 0) + 1;
  }
}

function createStateFromLeagueSelection(selectedTeamId) {
  const templates = leagueTeamTemplates();
  const selected = templates.find((team) => team.id === selectedTeamId) || templates[0];
  const aiTemplates = templates.filter((team) => team.id !== selected.id);
  const roster = ensureRosterDepth(normalizeRoster(clone(selected.roster), selected.id), selected.id, selected.name);
  const aiTeams = aiTemplates.map((team) => {
    const roster = ensureRosterDepth(normalizeRoster(clone(team.roster), team.id), team.id, team.name);
    return {
      ...standardizeTeam(team),
      roster,
      leadership: normalizeTeamLeadership(team.leadership, roster)
    };
  });
  const team = standardizeTeam(selected);
  const seasonStartYear = BASE_SEASON_START_YEAR;
  const calendar = buildSeasonCalendar([team, ...aiTeams], seasonStartYear);
  const lineup = sanitizeLineup(roster, buildDefaultLineup(roster));
  const freeAgents = normalizeRoster(clone(FREE_AGENTS), null);

  const state = {
    week: 1,
    seasonYear: 1,
    seasonStartYear,
    phase: "Regular Season",
    team,
    roster,
    lineup,
    aiTeams,
    freeAgents,
    waiverWire: [],
    tradeBlock: [],
    inbox: [`Owner target: build ${team.city}'s brand with sustained playoff-level results.`],
    dailyLog: [],
    tradeOffers: [],
    calendar,
    schedule: buildUserSchedule(team.id, calendar),
    currentDate: calendar[0]?.date || isoDateUTC(firstSeasonDate(seasonStartYear)),
    playoffs: null,
    lastGame: null,
    teamLeadership: normalizeTeamLeadership(team.leadership, roster),
    rivalry: defaultRivalryState(),
    training: defaultTrainingPlan(),
    staff: defaultStaff(),
    business: defaultBusiness(team),
    newsFeed: [],
    lockerRoomPulse: [],
    recordsTicker: [],
    recordsBook: defaultRecordsBook(),
    playerHistory: {},
    franchiseHistory: {}
  };
  enforceLeagueSalaryCap(state);
  rebalanceFreeAgentPool(state, seasonStartYear);
  refreshBusinessGuidance(state);
  ensureImmersionState(state);
  seedFranchiseHistoriesIfEmpty(state, state.currentDate);
  return state;
}

export function getFranchiseTemplates() {
  return leagueTeamTemplates().map((team) => {
    const roster = ensureRosterDepth(normalizeRoster(clone(team.roster), team.id), team.id, team.name);
    fitRosterToSalaryCap(roster, team.salaryCap);
    const leadership = normalizeTeamLeadership(team.leadership, roster);
    return {
      id: team.id,
      name: team.name,
      city: team.city,
      arena: team.arena,
      conference: team.conference,
      division: team.division,
      primaryColor: team.primaryColor,
      secondaryColor: team.secondaryColor,
      accentColor: team.accentColor,
      symbol: team.symbol,
      fanSupport: team.fanSupport,
      money: team.money,
      salaryCap: team.salaryCap,
      leadership,
      roster
    };
  });
}

export function getFranchisePlayerDatabase() {
  return normalizeRoster(clone(FREE_AGENTS), null)
    .map((p) => ({ ...p, id: nextRuntimePlayerId() }))
    .sort((a, b) => b.ovr - a.ovr || a.age - b.age);
}

function sanitizeCustomRoster(rawRoster, teamId) {
  if (!Array.isArray(rawRoster)) return [];
  const prepared = rawRoster.map((p) => {
    const player = { ...p, teamId };
    delete player.id;
    return player;
  });
  return normalizeRoster(prepared, teamId);
}

export function createGameStateFromSetup(setup = {}) {
  if (!setup || setup.mode !== "custom") {
    const selectedId = setup?.selectedTeamId || USER_TEAM_ID;
    const state = createStateFromLeagueSelection(selectedId);
    refreshTradeBlock(state);
    return state;
  }

  const customIdBase = String(setup.customTeam?.name || "custom")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const customId = customIdBase ? `custom-${customIdBase}` : `custom-${Date.now()}`;
  const templates = leagueTeamTemplates().map((teamTemplate) => ({
    ...standardizeTeam(teamTemplate),
    roster: ensureRosterDepth(normalizeRoster(clone(teamTemplate.roster), teamTemplate.id), teamTemplate.id, teamTemplate.name)
  }));
  const replaceTeamId = String(setup.customTeam?.replaceTeamId || templates[0]?.id || "");
  const replacedTeam = templates.find((team) => team.id === replaceTeamId) || templates[0];
  const aiTemplates = templates
    .filter((team) => team.id !== replacedTeam.id)
    .map((team) => ({
      ...team,
      leadership: normalizeTeamLeadership(team.leadership, team.roster)
    }));
  const team = standardizeTeam({
    ...setup.customTeam,
    id: customId,
    conference: setup.customTeam?.conference || replacedTeam.conference,
    division: setup.customTeam?.division || replacedTeam.division
  });

  let roster = sanitizeCustomRoster(setup.customRoster, team.id);
  if (roster.length < MIN_RELEASE_ROSTER_SIZE) {
    const fallback = normalizeRoster(clone(INITIAL_PLAYERS), team.id).map((p) => {
      const copy = { ...p, teamId: team.id };
      copy.id = nextRuntimePlayerId();
      return copy;
    });
    roster = fallback;
  }
  roster = ensureRosterDepth(roster, team.id, team.name);

  const readiness = validateRosterPlayable(roster);
  if (!readiness.ok) {
    throw new Error(`Custom roster missing required roles: ${readiness.missing}`);
  }

  const state = {
    week: 1,
    seasonYear: 1,
    seasonStartYear: BASE_SEASON_START_YEAR,
    phase: "Regular Season",
    team,
    roster,
    lineup: sanitizeLineup(roster, buildDefaultLineup(roster)),
    aiTeams: aiTemplates,
    freeAgents: normalizeRoster(clone(FREE_AGENTS), null),
    waiverWire: [],
    tradeBlock: [],
    tradeOffers: [],
    inbox: [`Welcome to ${team.name}. Local fans expect meaningful progress this year.`],
    dailyLog: [],
    calendar: buildSeasonCalendar([team, ...aiTemplates], BASE_SEASON_START_YEAR),
    schedule: [],
    currentDate: null,
    playoffs: null,
    lastGame: null,
    teamLeadership: normalizeTeamLeadership(team.leadership, roster),
    rivalry: defaultRivalryState(),
    training: defaultTrainingPlan(),
    staff: defaultStaff(),
    business: defaultBusiness(team),
    newsFeed: [],
    lockerRoomPulse: [],
    recordsTicker: [],
    recordsBook: defaultRecordsBook(),
    playerHistory: {},
    franchiseHistory: {}
  };
  state.schedule = buildUserSchedule(team.id, state.calendar);
  state.currentDate = state.schedule[0]?.date || state.calendar?.[0]?.date || isoDateUTC(firstSeasonDate(BASE_SEASON_START_YEAR));
  enforceLeagueSalaryCap(state);
  rebalanceFreeAgentPool(state, BASE_SEASON_START_YEAR);
  refreshTradeBlock(state);
  refreshBusinessGuidance(state);
  ensureImmersionState(state);
  seedFranchiseHistoriesIfEmpty(state, state.currentDate);
  return state;
}

export function createGameState() {
  return createGameStateFromSetup({ mode: "team", selectedTeamId: USER_TEAM_ID });
}

function normalizePlayoffState(rawPlayoffs, state) {
  if (!rawPlayoffs || typeof rawPlayoffs !== "object") return null;
  const knownIds = new Set([state.team.id, ...state.aiTeams.map((t) => t.id)]);
  const normalizeSeeds = (seeds) =>
    Array.isArray(seeds)
      ? seeds
          .map((seed) => ({
            seed: Math.max(1, Number(seed.seed) || 1),
            conference: String(seed.conference || "Eastern"),
            division: String(seed.division || "Division A"),
            divisionSeed: seed.divisionSeed == null ? null : Math.max(1, Number(seed.divisionSeed) || 1),
            conferenceSeed: Math.max(1, Number(seed.conferenceSeed) || Number(seed.seed) || 1),
            teamId: String(seed.teamId || ""),
            name: String(seed.name || findTeamRecord(state, seed.teamId)?.name || "Team"),
            points: Math.max(0, Number(seed.points) || 0),
            row: Math.max(0, Number(seed.row) || 0),
            goalDiff: Number(seed.goalDiff) || 0,
            divisionWinner: Boolean(seed.divisionWinner),
            wildcard: Boolean(seed.wildcard)
          }))
          .filter((seed) => knownIds.has(seed.teamId))
          .sort((a, b) => a.seed - b.seed)
      : [];

  const seeds = normalizeSeeds(rawPlayoffs.seeds);
  const normalizeSeries = (seriesList) =>
    Array.isArray(seriesList)
      ? seriesList
          .map((series, idx) => ({
            id: String(series.id || `R${Number(series.round) || 1}S${idx + 1}`),
            round: Math.max(1, Number(series.round) || 1),
            stage: String(series.stage || "conference-first-round"),
            conference: String(series.conference || "League"),
            division: series.division == null ? null : String(series.division),
            bracket: series.bracket == null ? null : String(series.bracket),
            highSeed: Math.max(1, Number(series.highSeed) || 1),
            lowSeed: Math.max(1, Number(series.lowSeed) || 1),
            highTeamId: String(series.highTeamId || ""),
            lowTeamId: String(series.lowTeamId || ""),
            winsHigh: Math.max(0, Number(series.winsHigh) || 0),
            winsLow: Math.max(0, Number(series.winsLow) || 0),
            winnerId: series.winnerId ? String(series.winnerId) : null,
            games: Array.isArray(series.games) ? series.games : []
          }))
          .filter((series) => knownIds.has(series.highTeamId) && knownIds.has(series.lowTeamId))
      : [];

  const activeSeries = normalizeSeries(rawPlayoffs.activeSeries);
  const completedSeries = normalizeSeries(rawPlayoffs.completedSeries);
  if (!seeds.length) return null;
  const userSeedEntry = findSeedByTeamId(seeds, state.team.id);

  return {
    day: Math.max(1, Number(rawPlayoffs.day) || 1),
    date: String(rawPlayoffs.date || playoffDateForDay(state, Number(rawPlayoffs.day) || 1)),
    round: Math.max(1, Number(rawPlayoffs.round) || 1),
    stage: String(rawPlayoffs.stage || "conference-first-round"),
    roundLabel: String(rawPlayoffs.roundLabel || playoffRoundLabel(rawPlayoffs.stage || "conference-first-round")),
    conferences: Array.isArray(rawPlayoffs.conferences) ? rawPlayoffs.conferences.map((c) => String(c)) : uniqueConferences(state),
    seeds,
    activeSeries,
    completedSeries,
    championId: rawPlayoffs.championId && knownIds.has(rawPlayoffs.championId) ? rawPlayoffs.championId : null,
    runnerUpId: rawPlayoffs.runnerUpId && knownIds.has(rawPlayoffs.runnerUpId) ? rawPlayoffs.runnerUpId : null,
    eliminatedTeams: Array.isArray(rawPlayoffs.eliminatedTeams)
      ? rawPlayoffs.eliminatedTeams.filter((teamId) => knownIds.has(teamId))
      : [],
    userSeed: rawPlayoffs.userSeed ? Math.max(1, Number(rawPlayoffs.userSeed) || 1) : userSeedEntry?.conferenceSeed || null,
    userConference: rawPlayoffs.userConference ? String(rawPlayoffs.userConference) : userSeedEntry?.conference || null,
    userWildcard: rawPlayoffs.userWildcard != null ? Boolean(rawPlayoffs.userWildcard) : Boolean(userSeedEntry?.wildcard),
    userQualified: Boolean(rawPlayoffs.userQualified),
    userEliminated: Boolean(rawPlayoffs.userEliminated),
    userFinalFinish: rawPlayoffs.userFinalFinish || null
  };
}

function normalizeDailyLogEntry(entry) {
  if (!entry || typeof entry !== "object") return null;
  const date = typeof entry.date === "string" ? entry.date : null;
  const type = String(entry.type || "info");
  const text = String(entry.text || "").trim();
  if (!text) return null;
  return { date, type, text };
}

export function hydrateState(rawState) {
  const fresh = createGameState();
  if (!rawState || typeof rawState !== "object") return fresh;

  const aiTeams = Array.isArray(rawState.aiTeams)
    ? rawState.aiTeams.map((t) => ({ ...t, roster: normalizeRoster(t.roster, t.id) }))
    : fresh.aiTeams;

  const safe = {
    ...fresh,
    ...rawState,
    team: { ...fresh.team, ...(rawState.team || {}) },
    roster: normalizeRoster(rawState.roster || fresh.roster, rawState.team?.id || fresh.team.id),
    lineup: rawState.lineup || fresh.lineup,
    aiTeams,
    freeAgents: normalizeRoster(rawState.freeAgents || fresh.freeAgents, null),
    waiverWire: Array.isArray(rawState.waiverWire)
      ? rawState.waiverWire.map((w) => ({
          ...w,
          player: ensurePlayer(w.player || {}, null),
          expiresWeek: Number(w.expiresWeek) || 1
        }))
      : [],
    tradeBlock: Array.isArray(rawState.tradeBlock) ? rawState.tradeBlock : [],
    tradeOffers: Array.isArray(rawState.tradeOffers)
      ? rawState.tradeOffers.map((offer) => normalizeTradeOffer(offer)).filter(Boolean).slice(0, MAX_PENDING_TRADE_OFFERS)
      : [],
    inbox: Array.isArray(rawState.inbox) ? rawState.inbox : fresh.inbox,
    dailyLog: Array.isArray(rawState.dailyLog)
      ? rawState.dailyLog.map((entry) => normalizeDailyLogEntry(entry)).filter(Boolean).slice(0, MAX_DAILY_LOG_ENTRIES)
      : [],
    calendar: Array.isArray(rawState.calendar) ? rawState.calendar : fresh.calendar,
    schedule: Array.isArray(rawState.schedule) ? rawState.schedule : fresh.schedule,
    playoffs: null,
    lastGame: sanitizeLastGame(rawState.lastGame),
    teamLeadership: null,
    rivalry: defaultRivalryState(),
    seasonYear: clamp(Number(rawState.seasonYear) || 1, 1, 99),
    seasonStartYear: clamp(Number(rawState.seasonStartYear) || BASE_SEASON_START_YEAR, 2020, 2099),
    training: normalizeTraining(rawState.training),
    staff: normalizeStaff(rawState.staff),
    business: normalizeBusiness(rawState.business, { ...fresh.team, ...(rawState.team || {}) }),
    newsFeed: Array.isArray(rawState.newsFeed)
      ? rawState.newsFeed.map((item) => normalizeNewsItem(item)).filter(Boolean).slice(0, MAX_NEWS_ITEMS)
      : [],
    lockerRoomPulse: Array.isArray(rawState.lockerRoomPulse)
      ? rawState.lockerRoomPulse.map((item) => normalizeLockerPulseItem(item)).filter(Boolean).slice(0, MAX_LOCKER_PULSE_ITEMS)
      : [],
    recordsTicker: Array.isArray(rawState.recordsTicker)
      ? rawState.recordsTicker.map((entry) => normalizeNewsItem(entry)).filter(Boolean).slice(0, MAX_RECORD_TICKER_ITEMS)
      : [],
    recordsBook: normalizeRecordsBook(rawState.recordsBook),
    playerHistory: rawState.playerHistory && typeof rawState.playerHistory === "object" ? rawState.playerHistory : {},
    franchiseHistory: rawState.franchiseHistory && typeof rawState.franchiseHistory === "object" ? rawState.franchiseHistory : {}
  };

  safe.team = standardizeTeam(safe.team);
  safe.roster = ensureRosterDepth(safe.roster, safe.team.id, safe.team.name);
  safe.lineup = sanitizeLineup(safe.roster, safe.lineup);
  safe.aiTeams = safe.aiTeams.map((t) => {
    const team = standardizeTeam(t);
    return {
      ...team,
      roster: ensureRosterDepth(t.roster, team.id, team.name),
      leadership: normalizeTeamLeadership(t.leadership, t.roster)
    };
  });
  safe.teamLeadership = normalizeTeamLeadership(rawState.teamLeadership || safe.teamLeadership, safe.roster);
  safe.rivalry = normalizeRivalry(rawState.rivalry, safe);
  safe.playoffs = normalizePlayoffState(rawState.playoffs, safe);
  const teamIds = [safe.team.id, ...safe.aiTeams.map((t) => t.id)];
  if (!Array.isArray(safe.calendar) || !safe.calendar.length) {
    safe.calendar = buildSeasonCalendar([safe.team, ...safe.aiTeams], safe.seasonStartYear);
  }
  const templateSchedule = buildUserSchedule(safe.team.id, safe.calendar);
  const scheduleLooksModern =
    Array.isArray(safe.schedule) &&
    safe.schedule.length === templateSchedule.length &&
    safe.schedule.every((g) => typeof g?.date === "string" && (g?.bye === true || typeof g?.opponentId === "string"));
  safe.schedule = scheduleLooksModern
    ? templateSchedule.map((tpl, idx) => {
        const old = safe.schedule[idx] || {};
        return {
          ...tpl,
          played: Boolean(old.played),
          result: old.result ?? tpl.result ?? null,
          score: old.score ?? tpl.score ?? null
        };
      })
    : templateSchedule;
  safe.currentDate = typeof rawState.currentDate === "string" ? rawState.currentDate : safe.schedule?.[Math.max(0, (Number(safe.week) || 1) - 1)]?.date || safe.schedule?.[0]?.date || null;
  const maxWeek = safe.schedule.length + 120;
  safe.week = clamp(Number(safe.week) || 1, 1, maxWeek);
  if (rawState.phase === "Playoffs" && safe.playoffs && !safe.playoffs.championId) {
    safe.phase = "Playoffs";
  } else if (safe.playoffs?.championId && safe.week > safe.schedule.length) {
    safe.phase = "Offseason";
  } else {
    safe.phase = safe.week > safe.schedule.length ? "Offseason" : "Regular Season";
  }
  rebalanceFreeAgentPool(safe, safe.seasonYear * 37);
  refreshBusinessGuidance(safe);
  if (!safe.tradeBlock.length) refreshTradeBlock(safe);
  enforceLeagueSalaryCap(safe);
  ensureCurrentDate(safe);
  ensureImmersionState(safe);
  seedFranchiseHistoriesIfEmpty(safe, safe.currentDate);
  return safe;
}

export function getLeagueTeams(state) {
  return [
    {
      id: state.team.id,
      name: state.team.name,
      city: state.team.city,
      arena: state.team.arena,
      conference: state.team.conference,
      division: state.team.division,
      primaryColor: state.team.primaryColor,
      secondaryColor: state.team.secondaryColor,
      accentColor: state.team.accentColor,
      symbol: state.team.symbol,
      gamesPlayed: state.team.gamesPlayed,
      wins: state.team.wins,
      losses: state.team.losses,
      otLosses: state.team.otLosses,
      points: state.team.points,
      row: state.team.row,
      goalsFor: state.team.goalsFor,
      goalsAgainst: state.team.goalsAgainst,
      roster: state.roster
    },
    ...state.aiTeams
  ];
}

export function findPlayerById(state, playerId) {
  const id = Number(playerId);
  if (!Number.isFinite(id)) return null;

  const user = state.roster.find((p) => p.id === id);
  if (user) return user;

  for (const team of state.aiTeams) {
    const inTeam = team.roster.find((p) => p.id === id);
    if (inTeam) return inTeam;
  }

  return state.freeAgents.find((p) => p.id === id) || null;
}

export function simulateWeek(state) {
  enforceLeagueSalaryCap(state);
  ensureRivalryState(state);
  ensureImmersionState(state);
  ensureCurrentDate(state);
  const today = state.currentDate;
  processInjuryRecovery(state, today);
  recoverDailyFitness(state, false);
  const birthdays = agePlayersOnBirthday(state, today);
  applyTrainingWeek(state, today, { gameDay: true });
  const aiTrade = state.phase === "Playoffs" ? null : maybeDailyAiTrade(state, today);
  processTradeOffersForDay(state, today, state.phase !== "Playoffs");
  if (birthdays.length) publishBirthdayNewsAndHistory(state, today, birthdays);
  if (aiTrade) publishTradeNewsAndHistory(state, today, aiTrade);
  processWaivers(state);
  ensureTeamPlayableViaCallups(state, state.team, state.roster, today, true);
  state.aiTeams.forEach((team) => {
    ensureTeamPlayableViaCallups(state, team, team.roster, today, false);
  });
  state.lineup = sanitizeLineup(state.roster, state.lineup);

  if (state.phase === "Playoffs") {
    const playoffSim = simulatePlayoffDay(state);
    state.currentDate = nextIsoDate(today, 1);
    if (state.week % 2 === 0) refreshTradeBlock(state);
    return playoffSim;
  }

  if (state.week > state.schedule.length) {
    const playoffsPending = !state.playoffs || !state.playoffs.championId;
    if (playoffsPending) {
      const started = initializePlayoffs(state);
      if (started && state.phase === "Playoffs") {
        const playoffSim = simulatePlayoffDay(state);
        state.currentDate = nextIsoDate(today, 1);
        if (state.week % 2 === 0) refreshTradeBlock(state);
        return playoffSim;
      }
    }
    seasonRollover(state);
    ensureCurrentDate(state);
    const opener = state.schedule?.[0];
    return {
      ok: true,
      rollover: true,
      bye: true,
      opponent: opener?.bye ? "BYE" : findTeamRecord(state, opener?.opponentId)?.name || "TBD",
      events: [],
      scoreFor: 0,
      scoreAgainst: 0,
      won: false,
      week: opener?.week || 1,
      gameNo: opener?.gameNo || 1,
      date: opener?.date || ""
    };
  }

  const slotIndex = state.week - 1;
  const scheduled = state.schedule[slotIndex];
  const round = state.calendar?.[slotIndex];
  if (!scheduled || !round) {
    const msg = "Season calendar missing. Unable to simulate next game day.";
    state.inbox.unshift(msg);
    return { ok: false, error: msg };
  }

  if (scheduled.bye) {
    simulateLeagueRound(state, round.games, null, { date: today, playoff: false, phase: "regular" });
    applyBusinessWeek(state, { won: false, scoreFor: 0, scoreAgainst: 0, isHome: false, noGame: true });
    scheduled.played = true;
    scheduled.result = "BYE";
    state.inbox.unshift(`Game Day ${scheduled.gameNo} (${scheduled.date}): Bye week. Training and prep day.`);
    state.currentDate = nextIsoDate(today, 1);
    state.week += 1;
    state.phase = state.week > state.schedule.length ? "Offseason" : "Regular Season";
    if (state.week % 2 === 0) refreshTradeBlock(state);
    return {
      ok: true,
      bye: true,
      opponent: "BYE",
      events: [],
      scoreFor: 0,
      scoreAgainst: 0,
      won: false,
      week: scheduled.week,
      gameNo: scheduled.gameNo,
      date: scheduled.date
    };
  }

  const userGame = round.games.find((g) => g.homeId === state.team.id || g.awayId === state.team.id);
  if (!userGame) {
    const msg = `Calendar mismatch on ${scheduled.date}. No user game found.`;
    state.inbox.unshift(msg);
    return { ok: false, error: msg };
  }
  const userGameKey = `${userGame.homeId}-${userGame.awayId}`;
  const userHome = userGame.homeId === state.team.id;
  const opponentId = userHome ? userGame.awayId : userGame.homeId;
  const opponentTeam = resolveOpponent(state, opponentId);
  const userReady = validateRosterPlayable(state.roster);
  const oppReady = validateRosterPlayable(opponentTeam.roster);
  if (!userReady.ok) {
    const msg = `Cannot play Game Day ${scheduled.gameNo}. Roster incomplete: ${userReady.missing}.`;
    state.inbox.unshift(msg);
    return { ok: false, error: msg };
  }
  if (!oppReady.ok) {
    const msg = `${opponentTeam.name} is not game-ready (${oppReady.missing}). Game day postponed.`;
    state.inbox.unshift(msg);
    return { ok: false, error: msg };
  }

  const sim = simulateMatchDetailed(state, opponentTeam);
  const rivalryGame = hasTeamRivalry(state, state.team.id, opponentTeam.id);
  const userSummary = userHome
    ? {
        homeId: state.team.id,
        awayId: opponentTeam.id,
        homeGoals: sim.scoreFor,
        awayGoals: sim.scoreAgainst,
        wentOvertime: Boolean(sim.wentOvertime)
      }
    : {
        homeId: opponentTeam.id,
        awayId: state.team.id,
        homeGoals: sim.scoreAgainst,
        awayGoals: sim.scoreFor,
        wentOvertime: Boolean(sim.wentOvertime)
      };
  applyLeagueGameToStandings(state, userSummary, {
    date: today,
    playoff: false,
    phase: "regular",
    userGame: true
  });
  maybeQueueRivalryPromptFromOutcome(state, opponentTeam.id, {
    userLost: !sim.won,
    date: today
  });
  simulateLeagueRound(state, round.games, userGameKey, {
    date: today,
    playoff: false,
    phase: "regular"
  });

  const storyCards = generatePostGameStoryCards(state, opponentTeam, sim, {
    rivalryGame,
    playoffGame: false,
    userHome
  });
  applyPostGameMoraleAdjustments(state, sim, {
    date: today,
    rivalryGame
  });

  if (Array.isArray(sim.injuries) && sim.injuries.length) {
    sim.injuries.forEach((entry) => {
      const club = entry.team === "us" ? state.team.name : opponentTeam.name;
      pushDailyLog(
        state,
        today,
        "injury",
        `${entry.playerName} (${club}) suffered ${entry.detail.toLowerCase()} after ${entry.source}. Out ${entry.days} day${entry.days === 1 ? "" : "s"}.`
      );
    });
    const userInjuries = sim.injuries.filter((entry) => entry.team === "us");
    if (userInjuries.length) {
      const names = userInjuries
        .slice(0, 2)
        .map((entry) => entry.playerName)
        .join(", ");
      const extra = userInjuries.length > 2 ? ` and ${userInjuries.length - 2} more` : "";
      state.inbox.unshift(`Injury report: ${names}${extra} left the game hurt.`);
    }
    maybeQueueRivalryFromInjury(state, opponentTeam, sim.injuries, today, false);
  }

  applyRecordsAndMilestones(state, sim, opponentTeam, today, { rivalryGame });

  applyBusinessWeek(state, { ...sim, isHome: userHome, date: scheduled.date, rivalryGame });

  if (state.team.money < 2000000) {
    state.inbox.unshift("Cash alert: runway under $2M. Cut salary or improve results.");
  }

  scheduled.played = true;
  scheduled.result = sim.won ? "W" : sim.wentOvertime ? "OTL" : "L";
  scheduled.score = `${sim.scoreFor}-${sim.scoreAgainst}`;

  state.lastGame = {
    week: scheduled.week,
    date: scheduled.date,
    gameNo: scheduled.gameNo,
    home: userHome,
    opponentId: opponentTeam.id,
    opponent: opponentTeam.name,
    rivalryGame: hasTeamRivalry(state, state.team.id, opponentTeam.id),
    result: scheduled.result,
    wentOvertime: Boolean(sim.wentOvertime),
    score: `${sim.scoreFor}-${sim.scoreAgainst}`,
    stats: sim.stats,
    events: sim.events,
    storyCards
  };

  state.inbox.unshift(
    `Game Day ${scheduled.gameNo} (${scheduled.date}): ${sim.won ? "Beat" : "Lost to"} ${opponentTeam.name} ${sim.scoreFor}-${sim.scoreAgainst}${sim.wentOvertime ? " (OT)" : ""}.`
  );
  if (state.business?.lastWeek) {
    const net = state.business.lastWeek.net;
    state.inbox.unshift(
      `Weekly finances: attendance ${formatMoney(state.business.lastWeek.attendance)} | net ${net >= 0 ? "+" : "-"}$${formatMoney(Math.abs(net))}.`
    );
  }

  state.currentDate = nextIsoDate(today, 1);
  state.week += 1;
  state.phase = state.week > state.schedule.length ? "Offseason" : "Regular Season";
  if (state.week % 2 === 0) refreshTradeBlock(state);

  return {
    ok: true,
    ...sim,
    rivalryGame: hasTeamRivalry(state, state.team.id, opponentTeam.id),
    week: scheduled.week,
    gameNo: scheduled.gameNo,
    date: scheduled.date,
    home: userHome
  };
}

function simulateOffDay(state, context = {}) {
  enforceLeagueSalaryCap(state);
  ensureImmersionState(state);
  ensureCurrentDate(state);
  const today = state.currentDate;
  processInjuryRecovery(state, today);
  recoverDailyFitness(state, false);
  const birthdays = agePlayersOnBirthday(state, today);
  applyTrainingWeek(state, today, { gameDay: false });
  const aiTrade = state.phase === "Playoffs" ? null : maybeDailyAiTrade(state, today);
  processTradeOffersForDay(state, today, state.phase !== "Playoffs");
  if (birthdays.length) publishBirthdayNewsAndHistory(state, today, birthdays);
  if (aiTrade) publishTradeNewsAndHistory(state, today, aiTrade);
  ensureTeamPlayableViaCallups(state, state.team, state.roster, today, true);
  state.aiTeams.forEach((team) => {
    ensureTeamPlayableViaCallups(state, team, team.roster, today, false);
  });
  state.lineup = sanitizeLineup(state.roster, state.lineup);
  state.currentDate = nextIsoDate(today, 1);

  return {
    ok: true,
    offDay: true,
    date: today,
    nextDate: state.currentDate,
    events: [],
    scoreFor: 0,
    scoreAgainst: 0,
    won: false,
    ...context
  };
}

export function simulateDay(state) {
  enforceLeagueSalaryCap(state);
  ensureCurrentDate(state);

  if (state.phase === "Playoffs") {
    const playoffDate = state.playoffs?.date || playoffDateForDay(state, Number(state.playoffs?.day) || 1);
    if (compareIsoDate(state.currentDate, playoffDate) < 0) {
      return simulateOffDay(state, {
        playoff: true,
        opponent: "Playoffs"
      });
    }
    return simulateWeek(state);
  }

  if (state.week > (state.schedule?.length || 0)) {
    return simulateWeek(state);
  }

  const slotIndex = Math.max(0, (Number(state.week) || 1) - 1);
  const scheduled = state.schedule?.[slotIndex];
  if (!scheduled) return simulateWeek(state);

  if (compareIsoDate(state.currentDate, scheduled.date) < 0) {
    const opponent = scheduled.bye ? "BYE" : findTeamRecord(state, scheduled.opponentId)?.name || "TBD";
    return simulateOffDay(state, {
      gameNo: scheduled.gameNo,
      week: scheduled.week,
      opponent,
      upcomingDate: scheduled.date
    });
  }

  return simulateWeek(state);
}

export function simulateToNextGame(state, maxDays = 45) {
  const hardMax = clamp(Number(maxDays) || 45, 1, 400);
  let daysSkipped = 0;
  let last = null;

  for (let i = 0; i < hardMax; i += 1) {
    last = simulateDay(state);
    if (!last?.ok) break;
    if (!last.offDay) break;
    daysSkipped += 1;
  }

  if (!last) {
    return {
      ok: false,
      error: "Unable to simulate next day."
    };
  }

  return {
    ...last,
    daysSkipped
  };
}

export function signFreeAgent(state, playerId) {
  if (state.roster.length >= TARGET_ACTIVE_ROSTER_SIZE) {
    return { ok: false, message: `Active roster is full (${TARGET_ACTIVE_ROSTER_SIZE}). Waive or trade a player first.` };
  }
  const idx = state.freeAgents.findIndex((p) => p.id === playerId);
  if (idx === -1) return { ok: false, message: "Free agent not found." };
  const p = state.freeAgents[idx];

  const currentPayroll = state.roster.reduce((sum, x) => sum + x.contract, 0);
  if (currentPayroll + p.contract > state.team.salaryCap) {
    return { ok: false, message: "Cap hit would exceed salary cap." };
  }
  if (state.team.money < p.contract * 0.4) {
    return { ok: false, message: "Not enough cash buffer for this deal." };
  }

  p.teamId = state.team.id;
  p.contractYears = clamp(Math.round(Number(p.contractYears) || desiredContractTerm(p)), 1, 8);
  p.rookie = Boolean(p.rookie && p.age <= 22);
  state.roster.push(p);
  ensureIncomingJerseyNumbers(state.roster, [p.id], state.team.id.length * 23 + state.week);
  assignJerseyNumbers(state.roster, state.team.id.length * 23 + state.week);
  state.freeAgents.splice(idx, 1);
  state.lineup = sanitizeLineup(state.roster, state.lineup);
  state.teamLeadership = normalizeTeamLeadership(state.teamLeadership, state.roster);
  enforceLeagueSalaryCap(state);
  const day = state.currentDate || null;
  pushDailyLog(
    state,
    day,
    "transaction",
    `Signed ${p.name} (${p.pos}, ${p.ovr}) to a ${p.contractYears}y deal worth $${formatMoney(p.contract)} AAV.`
  );
  pushPlayerHistory(
    state,
    p.id,
    day,
    "transaction",
    `Signed by ${state.team.name} for $${formatMoney(p.contract)} x ${p.contractYears}y.`,
    { importance: 3, teamId: state.team.id }
  );
  pushFranchiseHistory(
    state,
    state.team.id,
    day,
    "transaction",
    `Signed ${p.name} (${p.pos}) for $${formatMoney(p.contract)} x ${p.contractYears}y.`,
    { importance: 3 }
  );
  pushNewsHeadline(
    state,
    day,
    "transaction",
    `${state.team.name} signed ${p.name} (${p.pos}) to a ${p.contractYears}y deal.`,
    {
      importance: p.ovr >= 80 ? 4 : 3,
      playerId: p.id,
      playerName: p.name,
      teamId: state.team.id,
      teamName: state.team.name
    }
  );
  state.inbox.unshift(`Signed ${p.name} (${p.pos}, ${p.ovr}) for $${formatMoney(p.contract)}.`);
  return { ok: true, message: "Signing complete." };
}

export function releasePlayer(state, playerId) {
  const idx = state.roster.findIndex((p) => p.id === playerId);
  if (idx === -1) return { ok: false, message: "Player not found." };
  if (state.roster.length <= MIN_RELEASE_ROSTER_SIZE) {
    return { ok: false, message: `Cannot go below ${MIN_RELEASE_ROSTER_SIZE} players.` };
  }

  const [player] = state.roster.splice(idx, 1);
  const buyout = Math.round(player.contract * 0.2);
  state.team.money -= buyout;
  player.teamId = null;
  player.contract = Math.max(650000, Math.round(player.contract * 0.8));
  player.contractYears = Math.max(1, Math.round(Number(player.contractYears) || 1));
  state.waiverWire.push({
    player,
    fromTeamId: state.team.id,
    expiresWeek: state.week + 1
  });
  state.lineup = sanitizeLineup(state.roster, state.lineup);
  state.teamLeadership = normalizeTeamLeadership(state.teamLeadership, state.roster);
  enforceLeagueSalaryCap(state);
  const day = state.currentDate || null;
  pushDailyLog(
    state,
    day,
    "transaction",
    `Placed ${player.name} on waivers. Buyout charge $${formatMoney(buyout)}.`
  );
  pushPlayerHistory(
    state,
    player.id,
    day,
    "transaction",
    `Placed on waivers by ${state.team.name}. Buyout $${formatMoney(buyout)}.`,
    { importance: player.ovr >= 78 ? 4 : 3 }
  );
  pushFranchiseHistory(
    state,
    state.team.id,
    day,
    "transaction",
    `Waived ${player.name}; buyout cost $${formatMoney(buyout)}.`,
    { importance: 3 }
  );
  if (player.ovr >= 78) {
    pushNewsHeadline(
      state,
      day,
      "transaction",
      `${state.team.name} waived ${player.name} (${player.pos}, OVR ${player.ovr}).`,
      {
        importance: 4,
        playerId: player.id,
        playerName: player.name,
        teamId: state.team.id,
        teamName: state.team.name
      }
    );
  }
  const readiness = validateRosterPlayable(state.roster);
  if (!readiness.ok) {
    state.inbox.unshift(`Roster warning after waiver move: ${readiness.missing}. Sign or claim help before the next game.`);
  }

  state.inbox.unshift(`Waived ${player.name}. Buyout cost: $${formatMoney(buyout)}. Clears in 1 game day.`);
  if (!readiness.ok) {
    return { ok: true, message: `Player released. Roster now short (${readiness.missing}). Add a replacement before game day.` };
  }
  return { ok: true, message: "Player released." };
}

export function setLineup(state, nextLineup) {
  const normalized = sanitizeLineup(state.roster, nextLineup);
  const check = validateLineup(state.roster, normalized);
  if (!check.ok) {
    return { ok: false, message: `Invalid lineup: ${check.errors.join(", ")}.` };
  }
  state.lineup = normalized;
  state.inbox.unshift("Updated lines and starter assignments.");
  return { ok: true, message: "Lineup saved." };
}

export function setTeamLeadership(state, captainId, assistantIds = []) {
  const capId = Number(captainId);
  if (!Number.isFinite(capId)) return { ok: false, message: "Choose a valid captain." };
  const ids = Array.isArray(assistantIds)
    ? assistantIds.map((id) => Number(id)).filter((id) => Number.isFinite(id))
    : [];
  const leadership = normalizeTeamLeadership(
    {
      captainId: capId,
      assistantIds: ids.filter((id) => id !== capId).slice(0, 2)
    },
    state.roster
  );
  if (!leadership.captainId) return { ok: false, message: "Captain must be an available skater." };
  state.teamLeadership = leadership;
  const captain = state.roster.find((player) => player.id === leadership.captainId);
  const assistants = leadership.assistantIds
    .map((id) => state.roster.find((player) => player.id === id))
    .filter(Boolean);
  const assistantText = assistants.length ? ` | A: ${assistants.map((player) => player.name).join(", ")}` : "";
  state.inbox.unshift(`Leadership group updated. C: ${captain?.name || "TBD"}${assistantText}.`);
  return { ok: true, message: `Leadership saved. C: ${captain?.name || "TBD"}${assistantText}` };
}

export function setTrainingPlan(state, focus, intensity, target = "all", customPlayerIds = null) {
  const normalizedFocus = TRAINING_FOCUS_OPTIONS.includes(focus) ? focus : state.training?.focus || "balanced";
  const normalizedIntensity = clamp(Number(intensity) || state.training?.intensity || 2, 1, 4);
  const normalizedTarget = TRAINING_TARGET_OPTIONS.includes(target) ? target : state.training?.target || "all";
  const selectedPlayers = Array.isArray(customPlayerIds)
    ? customPlayerIds.map((id) => Number(id)).filter((id) => Number.isFinite(id))
    : Array.isArray(state.training?.customPlayerIds)
      ? state.training.customPlayerIds
      : [];
  const validIds = new Set(state.roster.map((p) => p.id));
  const customIds = selectedPlayers.filter((id) => validIds.has(id));
  state.training = {
    ...normalizeTraining(state.training),
    focus: normalizedFocus,
    intensity: normalizedIntensity,
    target: normalizedTarget,
    customPlayerIds: customIds
  };
  state.inbox.unshift(
    `Training updated: ${normalizedFocus} focus, intensity ${normalizedIntensity}, target ${normalizedTarget}.`
  );
  return { ok: true, message: "Training plan updated." };
}

export function setPlayerTrainingDrill(state, playerId, drill) {
  const id = Number(playerId);
  if (!Number.isFinite(id)) return { ok: false, message: "Invalid player selection." };
  const player = state.roster.find((entry) => entry.id === id);
  if (!player) return { ok: false, message: "Player not found on your roster." };
  if (drill !== null && !TRAINING_DRILL_OPTIONS.includes(drill)) {
    return { ok: false, message: "Unknown training drill." };
  }
  if (drill && player.pos === "G" && !(drill.startsWith("goalie") || drill === "conditioning" || drill === "recovery" || drill === "team-systems")) {
    return { ok: false, message: "Goalies cannot run that skater-specific drill." };
  }
  if (drill && player.pos !== "G" && drill.startsWith("goalie")) {
    return { ok: false, message: "Skaters cannot run goalie-specific drills." };
  }
  player.trainingDrill = drill || null;
  const label = player.trainingDrill || "team-plan";
  state.inbox.unshift(`${player.name} training drill set to ${label}.`);
  return { ok: true, message: `${player.name} drill updated to ${label}.` };
}

export function hireStaff(state, roleKey, level) {
  const role = STAFF_ROLES.find((r) => r.key === roleKey);
  if (!role) return { ok: false, message: "Unknown staff role." };
  const targetLevel = clamp(Number(level) || 2, 1, 4);
  state.staff = normalizeStaff(state.staff);
  const currentLevel = state.staff[roleKey]?.level || 1;
  if (targetLevel === currentLevel) return { ok: false, message: `${role.label} is already at that level.` };

  const salary = role.baseSalary * targetLevel;
  const transitionCost = Math.round(Math.abs(targetLevel - currentLevel) * role.baseSalary * 0.28);
  if (state.team.money < transitionCost) {
    return { ok: false, message: "Not enough cash to complete this staff move." };
  }

  state.team.money -= transitionCost;
  state.staff[roleKey] = { level: targetLevel, salary };
  state.inbox.unshift(
    `${role.label} hired at ${STAFF_LEVEL_LABELS[targetLevel]} tier. Transition cost $${formatMoney(transitionCost)}.`
  );
  return { ok: true, message: `${role.label} updated.` };
}

export function setBusinessSettings(state, next = {}) {
  refreshBusinessGuidance(state);
  const business = normalizeBusiness(state.business, state.team);
  const guide = business.pricingGuide || buildPricingGuide(state, business);
  const day = gameDayTick(state);

  const requestedTicket = clamp(Number(next.ticketPrice) || business.ticketPrice, 15, 145);
  const requestedMerch = clamp(Number(next.merchPrice) || business.merchPrice, 8, 110);
  const requestedConcession = clamp(Number(next.concessionPrice) || business.concessionPrice, 4, 45);
  const requestedCapacity = clamp(Number(next.arenaCapacity) || business.arenaCapacity, 8500, 25500);
  const requestedSeasonBase = clamp(Number(next.seasonTicketBase) || business.seasonTicketBase, 1200, 18000);
  const prevTicketPrice = business.ticketPrice;
  const prevMerchPrice = business.merchPrice;
  const prevConcessionPrice = business.concessionPrice;
  const prevCapacity = business.arenaCapacity;

  if (requestedTicket !== business.ticketPrice && day < business.priceLocks.ticketUntil) {
    return { ok: false, message: `Ticket pricing locked until game day ${business.priceLocks.ticketUntil}.` };
  }
  if (requestedMerch !== business.merchPrice && day < business.priceLocks.merchUntil) {
    return { ok: false, message: `Merch pricing locked until game day ${business.priceLocks.merchUntil}.` };
  }
  if (requestedConcession !== business.concessionPrice && day < business.priceLocks.concessionUntil) {
    return { ok: false, message: `Concession pricing locked until game day ${business.priceLocks.concessionUntil}.` };
  }
  if (requestedCapacity !== business.arenaCapacity && day < business.priceLocks.capacityUntil) {
    return { ok: false, message: `Arena capacity planning locked until game day ${business.priceLocks.capacityUntil}.` };
  }

  business.ticketPrice = clamp(requestedTicket, guide.ticketBand.min, guide.ticketBand.max);
  business.merchPrice = clamp(requestedMerch, guide.merchBand.min, guide.merchBand.max);
  business.concessionPrice = clamp(requestedConcession, guide.concessionBand.min, guide.concessionBand.max);

  const capDelta = requestedCapacity - business.arenaCapacity;
  const maxGrow = state.phase === "Offseason" ? 2200 : 900;
  const maxShrink = state.phase === "Offseason" ? 1400 : 700;
  const boundedCapacity =
    capDelta > 0
      ? business.arenaCapacity + Math.min(capDelta, maxGrow)
      : business.arenaCapacity - Math.min(Math.abs(capDelta), maxShrink);
  business.arenaCapacity = clamp(boundedCapacity, 8500, 25500);
  business.seasonTicketBase = clamp(requestedSeasonBase, 1200, Math.round(business.arenaCapacity * 0.9));

  if (business.ticketPrice !== prevTicketPrice) {
    business.priceLocks.ticketUntil = day + 4;
  }
  if (business.merchPrice !== prevMerchPrice) {
    business.priceLocks.merchUntil = day + 3;
  }
  if (business.concessionPrice !== prevConcessionPrice) {
    business.priceLocks.concessionUntil = day + 3;
  }
  if (business.arenaCapacity !== prevCapacity) {
    business.priceLocks.capacityUntil = day + 8;
  }

  state.business = normalizeBusiness(business, state.team);
  refreshBusinessGuidance(state);
  state.inbox.unshift(
    `Business settings updated: ticket $${state.business.ticketPrice}, merch $${state.business.merchPrice}, concessions $${state.business.concessionPrice}.`
  );
  return {
    ok: true,
    message: `Business settings updated. Next unlocks: ticket ${state.business.priceLocks.ticketUntil}, merch ${state.business.priceLocks.merchUntil}, concessions ${state.business.priceLocks.concessionUntil}.`
  };
}

export function claimWaiver(state, playerId) {
  if (state.roster.length >= TARGET_ACTIVE_ROSTER_SIZE) {
    return { ok: false, message: `Active roster is full (${TARGET_ACTIVE_ROSTER_SIZE}).` };
  }
  const idx = state.waiverWire.findIndex((w) => w.player.id === playerId);
  if (idx === -1) return { ok: false, message: "Player is no longer on waivers." };
  const entry = state.waiverWire[idx];
  const p = entry.player;

  const currentPayroll = state.roster.reduce((sum, x) => sum + x.contract, 0);
  if (currentPayroll + p.contract > state.team.salaryCap) {
    return { ok: false, message: "Claim would exceed salary cap." };
  }
  if (state.team.money < p.contract * 0.25) {
    return { ok: false, message: "Insufficient cash buffer for claim." };
  }

  p.teamId = state.team.id;
  state.roster.push(p);
  ensureIncomingJerseyNumbers(state.roster, [p.id], state.team.id.length * 31 + state.week);
  assignJerseyNumbers(state.roster, state.team.id.length * 31 + state.week);
  state.waiverWire.splice(idx, 1);
  state.lineup = sanitizeLineup(state.roster, state.lineup);
  state.teamLeadership = normalizeTeamLeadership(state.teamLeadership, state.roster);
  enforceLeagueSalaryCap(state);
  const day = state.currentDate || null;
  const fromTeamId = entry?.fromTeamId || null;
  const fromTeam = fromTeamId ? findTeamRecord(state, fromTeamId) : null;
  pushDailyLog(
    state,
    day,
    "transaction",
    `Claimed ${p.name} off waivers${fromTeam?.name ? ` from ${fromTeam.name}` : ""}.`
  );
  pushPlayerHistory(
    state,
    p.id,
    day,
    "transaction",
    `Claimed on waivers by ${state.team.name}${fromTeam?.name ? ` from ${fromTeam.name}` : ""}.`,
    {
      importance: 3,
      teamId: state.team.id,
      opponentTeamId: fromTeamId || null
    }
  );
  pushFranchiseHistory(
    state,
    state.team.id,
    day,
    "transaction",
    `Claimed ${p.name} on waivers${fromTeam?.name ? ` from ${fromTeam.name}` : ""}.`,
    {
      importance: 3,
      opponentTeamId: fromTeamId || null
    }
  );
  if (fromTeamId) {
    pushFranchiseHistory(
      state,
      fromTeamId,
      day,
      "transaction",
      `${p.name} was claimed on waivers by ${state.team.name}.`,
      {
        importance: 2,
        opponentTeamId: state.team.id
      }
    );
  }
  pushNewsHeadline(
    state,
    day,
    "transaction",
    `${state.team.name} claimed ${p.name} off waivers${fromTeam?.name ? ` from ${fromTeam.name}` : ""}.`,
    {
      importance: p.ovr >= 78 ? 4 : 3,
      entities: [
        { kind: "player", id: p.id, label: p.name },
        { kind: "team", id: state.team.id, label: state.team.name },
        fromTeam ? { kind: "team", id: fromTeam.id, label: fromTeam.name } : null
      ].filter(Boolean)
    }
  );
  state.inbox.unshift(`Claimed ${p.name} from waivers.`);
  return { ok: true, message: "Waiver claim successful." };
}

export function proposeTrade(state, myPlayerId, targetPlayerId) {
  const myIdx = state.roster.findIndex((p) => p.id === myPlayerId);
  if (myIdx === -1) return { ok: false, message: "Your offered player was not found." };

  let targetTeam = null;
  let targetIdx = -1;
  for (const team of state.aiTeams) {
    const idx = team.roster.findIndex((p) => p.id === targetPlayerId);
    if (idx !== -1) {
      targetTeam = team;
      targetIdx = idx;
      break;
    }
  }
  if (!targetTeam) return { ok: false, message: "Target player not found on AI roster." };

  const offered = state.roster[myIdx];
  const target = targetTeam.roster[targetIdx];
  if (offered.id === target.id) return { ok: false, message: "Invalid trade package." };

  const aiPayrollBefore = teamPayroll(targetTeam);
  const aiPayrollAfter = aiPayrollBefore - target.contract + offered.contract;
  if (aiPayrollAfter > (targetTeam.salaryCap || state.team.salaryCap)) {
    return { ok: false, message: `${targetTeam.name} declined due to cap constraints.` };
  }

  const usPayrollBefore = state.roster.reduce((sum, p) => sum + p.contract, 0);
  const usPayrollAfter = usPayrollBefore - offered.contract + target.contract;
  if (usPayrollAfter > state.team.salaryCap) {
    return { ok: false, message: "Trade would push your club over the salary cap." };
  }

  const teamStage = competitiveStage(targetTeam);
  const aiIncomingValue = valueForTeam(offered, targetTeam, "trade");
  const aiOutgoingValue = valueForTeam(target, targetTeam, "trade");
  const needEffect = (positionNeedDelta(targetTeam, offered.pos) - positionNeedDelta(targetTeam, target.pos)) * -8;
  const ageEffect =
    teamStage === "rebuild"
      ? (offered.age <= 24 ? 7 : -4)
      : teamStage === "contender"
        ? (offered.ovr >= 76 ? 6 : -3)
        : 0;
  const contractEffect = clamp((target.contract - offered.contract) / 275000, -10, 10);
  const demandPremium = target.pos === "C" || target.pos === "G" ? 7 : 3;
  const decisionScore = aiIncomingValue - aiOutgoingValue + needEffect + ageEffect + contractEffect + randInt(-6, 6);
  const requiredScore = demandPremium + (target.ovr >= 82 ? 6 : target.ovr >= 78 ? 3 : 0);

  if (decisionScore < requiredScore) {
    const reason = needEffect < -4
      ? "positional fit"
      : contractEffect < -3
        ? "contract impact"
        : teamStage === "rebuild" && offered.age > 27
          ? "age timeline"
          : "player value";
    return { ok: false, message: `${targetTeam.name} declined based on ${reason}.` };
  }

  const testUserRoster = state.roster.filter((p) => p.id !== offered.id).concat([{ ...target, teamId: state.team.id }]);
  const userReady = validateRosterPlayable(testUserRoster);
  const testAiRoster = targetTeam.roster.filter((p) => p.id !== target.id).concat([{ ...offered, teamId: targetTeam.id }]);
  const aiReady = validateRosterPlayable(testAiRoster);
  if (!userReady.ok || !aiReady.ok) {
    return { ok: false, message: "Trade would make one team unplayable by position requirements." };
  }

  state.roster[myIdx] = { ...target, teamId: state.team.id };
  targetTeam.roster[targetIdx] = { ...offered, teamId: targetTeam.id };
  ensureIncomingJerseyNumbers(state.roster, [target.id], state.team.id.length * 27 + state.week);
  ensureIncomingJerseyNumbers(targetTeam.roster, [offered.id], targetTeam.id.length * 29 + state.week);
  assignJerseyNumbers(state.roster, state.team.id.length * 27 + state.week);
  assignJerseyNumbers(targetTeam.roster, targetTeam.id.length * 29 + state.week);
  state.lineup = sanitizeLineup(state.roster, state.lineup);
  state.teamLeadership = normalizeTeamLeadership(state.teamLeadership, state.roster);
  targetTeam.leadership = normalizeTeamLeadership(targetTeam.leadership, targetTeam.roster);
  enforceLeagueSalaryCap(state);
  refreshTradeBlock(state);
  state.inbox.unshift(
    `Trade complete with ${targetTeam.name}: ${offered.name} for ${target.name}. (${teamStage} profile decision, score ${decisionScore.toFixed(1)}).`
  );
  pushDailyLog(
    state,
    state.currentDate || null,
    "trade",
    `Completed trade with ${targetTeam.name}: ${offered.name} for ${target.name}.`
  );
  pushNewsHeadline(
    state,
    state.currentDate || null,
    "trade",
    `${state.team.name} and ${targetTeam.name} completed a one-for-one deal (${offered.name} for ${target.name}).`,
    {
      importance: 4,
      entities: [
        { kind: "team", id: state.team.id, label: state.team.name },
        { kind: "team", id: targetTeam.id, label: targetTeam.name },
        { kind: "player", id: offered.id, label: offered.name },
        { kind: "player", id: target.id, label: target.name }
      ]
    }
  );
  pushFranchiseHistory(
    state,
    state.team.id,
    state.currentDate || null,
    "trade",
    `Acquired ${target.name} from ${targetTeam.name} for ${offered.name}.`,
    {
      importance: 4,
      opponentTeamId: targetTeam.id
    }
  );
  pushFranchiseHistory(
    state,
    targetTeam.id,
    state.currentDate || null,
    "trade",
    `Acquired ${offered.name} from ${state.team.name} for ${target.name}.`,
    {
      importance: 4,
      opponentTeamId: state.team.id
    }
  );
  pushPlayerHistory(
    state,
    offered.id,
    state.currentDate || null,
    "trade",
    `Traded from ${state.team.name} to ${targetTeam.name} for ${target.name}.`,
    {
      importance: 4,
      teamId: targetTeam.id,
      opponentTeamId: state.team.id
    }
  );
  pushPlayerHistory(
    state,
    target.id,
    state.currentDate || null,
    "trade",
    `Traded from ${targetTeam.name} to ${state.team.name} for ${offered.name}.`,
    {
      importance: 4,
      teamId: state.team.id,
      opponentTeamId: targetTeam.id
    }
  );
  return { ok: true, message: "Trade accepted." };
}

export function acceptTradeOffer(state, offerId) {
  const id = String(offerId || "");
  const idx = (state.tradeOffers || []).findIndex((offer) => String(offer?.id || "") === id);
  if (idx === -1) return { ok: false, message: "Trade offer no longer available." };
  const offer = normalizeTradeOffer(state.tradeOffers[idx]);
  if (!offer) {
    state.tradeOffers.splice(idx, 1);
    return { ok: false, message: "Trade offer data was invalid and removed." };
  }
  if (offer.expiresOn && state.currentDate && compareIsoDate(state.currentDate, offer.expiresOn) > 0) {
    state.tradeOffers.splice(idx, 1);
    return { ok: false, message: "Trade offer expired." };
  }

  const fromTeam = state.aiTeams.find((team) => team.id === offer.fromTeamId);
  if (!fromTeam) {
    state.tradeOffers.splice(idx, 1);
    return { ok: false, message: "Offering team no longer exists." };
  }

  const aiIdx = fromTeam.roster.findIndex((player) => player.id === offer.offerPlayerId);
  const usIdx = state.roster.findIndex((player) => player.id === offer.askPlayerId);
  if (aiIdx < 0 || usIdx < 0) {
    state.tradeOffers.splice(idx, 1);
    return { ok: false, message: "Offer became stale because roster changed." };
  }

  const incoming = fromTeam.roster[aiIdx];
  const outgoing = state.roster[usIdx];
  const aiPayrollAfter = teamPayroll(fromTeam) - incoming.contract + outgoing.contract;
  const usPayrollAfter = teamPayroll({ roster: state.roster }) - outgoing.contract + incoming.contract;
  if (aiPayrollAfter > (fromTeam.salaryCap || state.team.salaryCap)) {
    state.tradeOffers.splice(idx, 1);
    return { ok: false, message: `${fromTeam.name} no longer has cap room for this deal.` };
  }
  if (usPayrollAfter > state.team.salaryCap) {
    return { ok: false, message: "Accepting this offer would exceed your salary cap." };
  }

  const nextUser = state.roster.filter((player) => player.id !== outgoing.id).concat([{ ...incoming, teamId: state.team.id }]);
  const nextAi = fromTeam.roster.filter((player) => player.id !== incoming.id).concat([{ ...outgoing, teamId: fromTeam.id }]);
  const userReady = validateRosterPlayable(nextUser);
  const aiReady = validateRosterPlayable(nextAi);
  if (!userReady.ok || !aiReady.ok) {
    return { ok: false, message: "Trade would break roster position requirements." };
  }

  state.roster[usIdx] = { ...incoming, teamId: state.team.id };
  fromTeam.roster[aiIdx] = { ...outgoing, teamId: fromTeam.id };
  ensureIncomingJerseyNumbers(state.roster, [incoming.id], state.team.id.length * 79 + (Number(state.week) || 1));
  ensureIncomingJerseyNumbers(fromTeam.roster, [outgoing.id], fromTeam.id.length * 83 + (Number(state.week) || 1));
  assignJerseyNumbers(state.roster, state.team.id.length * 79 + (Number(state.week) || 1));
  assignJerseyNumbers(fromTeam.roster, fromTeam.id.length * 83 + (Number(state.week) || 1));
  state.lineup = sanitizeLineup(state.roster, state.lineup);
  state.teamLeadership = normalizeTeamLeadership(state.teamLeadership, state.roster);
  fromTeam.leadership = normalizeTeamLeadership(fromTeam.leadership, fromTeam.roster);
  enforceLeagueSalaryCap(state);
  refreshTradeBlock(state);
  state.tradeOffers = (state.tradeOffers || []).filter((entry) => {
    const normalized = normalizeTradeOffer(entry);
    if (!normalized) return false;
    const affected = new Set([incoming.id, outgoing.id]);
    return !affected.has(normalized.offerPlayerId) && !affected.has(normalized.askPlayerId);
  });

  const day = state.currentDate || offer.date || null;
  pushDailyLog(
    state,
    day,
    "trade",
    `Accepted trade offer from ${fromTeam.name}: ${outgoing.name} for ${incoming.name}.`
  );
  pushNewsHeadline(
    state,
    day,
    "trade",
    `${state.team.name} accepted a trade with ${fromTeam.name}: ${outgoing.name} for ${incoming.name}.`,
    {
      importance: 4,
      entities: [
        { kind: "team", id: state.team.id, label: state.team.name },
        { kind: "team", id: fromTeam.id, label: fromTeam.name },
        { kind: "player", id: outgoing.id, label: outgoing.name },
        { kind: "player", id: incoming.id, label: incoming.name }
      ]
    }
  );
  pushFranchiseHistory(
    state,
    state.team.id,
    day,
    "trade",
    `Acquired ${incoming.name} from ${fromTeam.name} for ${outgoing.name}.`,
    {
      importance: 4,
      opponentTeamId: fromTeam.id
    }
  );
  pushFranchiseHistory(
    state,
    fromTeam.id,
    day,
    "trade",
    `Acquired ${outgoing.name} from ${state.team.name} for ${incoming.name}.`,
    {
      importance: 4,
      opponentTeamId: state.team.id
    }
  );
  pushPlayerHistory(
    state,
    outgoing.id,
    day,
    "trade",
    `Traded from ${state.team.name} to ${fromTeam.name} for ${incoming.name}.`,
    {
      importance: 4,
      teamId: fromTeam.id,
      opponentTeamId: state.team.id
    }
  );
  pushPlayerHistory(
    state,
    incoming.id,
    day,
    "trade",
    `Traded from ${fromTeam.name} to ${state.team.name} for ${outgoing.name}.`,
    {
      importance: 4,
      teamId: state.team.id,
      opponentTeamId: fromTeam.id
    }
  );
  state.inbox.unshift(`Accepted trade with ${fromTeam.name}: ${outgoing.name} for ${incoming.name}.`);
  return { ok: true, message: `Trade accepted: ${outgoing.name} for ${incoming.name}.` };
}

export function declineTradeOffer(state, offerId) {
  const id = String(offerId || "");
  const idx = (state.tradeOffers || []).findIndex((offer) => String(offer?.id || "") === id);
  if (idx === -1) return { ok: false, message: "Trade offer not found." };
  const offer = normalizeTradeOffer(state.tradeOffers[idx]);
  state.tradeOffers.splice(idx, 1);
  if (offer) {
    pushDailyLog(
      state,
      state.currentDate || offer.date || null,
      "trade",
      `Declined trade offer from ${offer.fromTeamName}: ${offer.offerPlayerName} for ${offer.askPlayerName}.`
    );
  }
  return { ok: true, message: "Trade offer declined." };
}

export function declareRivalry(state, opponentTeamId) {
  const opponentId = String(opponentTeamId || "");
  if (!opponentId) return { ok: false, message: "Select a team first." };
  if (opponentId === state.team.id) return { ok: false, message: "Cannot declare a rivalry with your own team." };
  const opponent = findTeamRecord(state, opponentId);
  if (!opponent) return { ok: false, message: "Team not found." };
  const rivalry = ensureRivalryState(state);
  if (hasTeamRivalry(state, state.team.id, opponentId)) {
    return { ok: false, message: `${opponent.name} is already an active rival.` };
  }

  const pending = rivalry.user.pending && rivalry.user.pending.teamId === opponentId ? rivalry.user.pending : null;
  const reason = pending?.reason || `${opponent.name} has become a focus game for this group.`;
  const source = pending?.source || "manual";
  const added = upsertTeamRivalry(state, state.team.id, opponentId, reason, source, {
    allowReplace: false,
    startedDate: state.currentDate || null,
    intensity: pending?.source === "playoffs" ? 72 : pending?.source === "injury" ? 75 : 58
  });
  if (!added.ok) {
    return { ok: false, message: `Rivalry slots full (${MAX_ACTIVE_RIVALS}/${MAX_ACTIVE_RIVALS}). End one first.` };
  }

  if (pending) rivalry.user.pending = null;
  rivalry.user.promptCooldown[opponentId] = rivalryTick(state);

  const reciprocalChance = pending?.source === "playoffs" || pending?.source === "injury" ? 0.85 : 0.62;
  if (rand() < reciprocalChance) {
    upsertTeamRivalry(
      state,
      opponentId,
      state.team.id,
      `${state.team.name} was marked as a rival`,
      source,
      { allowReplace: true, startedDate: state.currentDate || null, intensity: 55 }
    );
  }

  state.business.fanLoyalty = clamp((Number(state.business?.fanLoyalty) || state.team.fanSupport) + 2, 20, 99);
  state.business.mediaBuzz = clamp((Number(state.business?.mediaBuzz) || 55) + 2, 20, 99);
  pushDailyLog(
    state,
    state.currentDate || null,
    "rivalry",
    `${state.team.name} declared a rivalry with ${opponent.name}.`
  );
  pushNewsHeadline(
    state,
    state.currentDate || null,
    "rivalry",
    `${state.team.name} officially declared ${opponent.name} as a rival.`,
    {
      importance: 4,
      entities: [
        { kind: "team", id: state.team.id, label: state.team.name },
        { kind: "team", id: opponent.id, label: opponent.name }
      ]
    }
  );
  pushFranchiseHistory(
    state,
    state.team.id,
    state.currentDate || null,
    "rivalry",
    `Declared ${opponent.name} as an active rival.`,
    {
      importance: 4,
      opponentTeamId: opponent.id
    }
  );
  state.inbox.unshift(`Rivalry declared: ${state.team.name} vs ${opponent.name}.`);
  return { ok: true, message: `Rivalry with ${opponent.name} is now active.` };
}

export function dismissRivalryPrompt(state, opponentTeamId = null) {
  const rivalry = ensureRivalryState(state);
  if (!rivalry.user.pending) return { ok: false, message: "No rivalry prompt to dismiss." };
  const targetId = rivalry.user.pending.teamId;
  if (opponentTeamId && String(opponentTeamId) !== String(targetId)) {
    return { ok: false, message: "Prompt mismatch." };
  }
  rivalry.user.promptCooldown[targetId] = rivalryTick(state) + 6;
  const oppName = findTeamRecord(state, targetId)?.name || "that team";
  rivalry.user.pending = null;
  return { ok: true, message: `Rivalry prompt dismissed for ${oppName}.` };
}

export function endRivalry(state, opponentTeamId) {
  const opponentId = String(opponentTeamId || "");
  if (!opponentId) return { ok: false, message: "Select a rival to end." };
  const opponent = findTeamRecord(state, opponentId);
  if (!opponent) return { ok: false, message: "Team not found." };
  const removed = removeTeamRivalry(state, state.team.id, opponentId);
  if (!removed) return { ok: false, message: `${opponent.name} is not an active rival.` };
  removeTeamRivalry(state, opponentId, state.team.id);

  const ageTicks = rivalryTick(state) - (Number(removed.startedTick) || rivalryTick(state));
  const longStanding = ageTicks >= 18 || (Number(removed.meetings) || 0) >= 8;
  if (longStanding) {
    const supportHit = clamp(2 + Math.floor((Number(removed.meetings) || 0) / 6), 2, 5);
    state.team.fanSupport = clamp((Number(state.team.fanSupport) || 55) - supportHit, 20, 99);
    state.business.fanLoyalty = clamp((Number(state.business?.fanLoyalty) || state.team.fanSupport) - supportHit, 20, 99);
    state.business.mediaBuzz = clamp((Number(state.business?.mediaBuzz) || 55) - Math.max(1, supportHit - 1), 20, 99);
    state.inbox.unshift(`Rivalry ended with ${opponent.name}. Long-time supporters were disappointed (${supportHit}-point fan support hit).`);
  } else {
    state.inbox.unshift(`Rivalry ended with ${opponent.name}.`);
  }

  const rivalry = ensureRivalryState(state);
  rivalry.user.promptCooldown[opponentId] = rivalryTick(state) + 8;
  if (rivalry.user.pending && rivalry.user.pending.teamId === opponentId) rivalry.user.pending = null;
  pushDailyLog(
    state,
    state.currentDate || null,
    "rivalry",
    `${state.team.name} ended its rivalry with ${opponent.name}.`
  );
  pushNewsHeadline(
    state,
    state.currentDate || null,
    "rivalry",
    `${state.team.name} ended its rivalry designation with ${opponent.name}.`,
    {
      importance: 3,
      entities: [
        { kind: "team", id: state.team.id, label: state.team.name },
        { kind: "team", id: opponent.id, label: opponent.name }
      ]
    }
  );
  pushFranchiseHistory(
    state,
    state.team.id,
    state.currentDate || null,
    "rivalry",
    `Ended active rivalry with ${opponent.name}.`,
    {
      importance: 3,
      opponentTeamId: opponent.id
    }
  );
  return { ok: true, message: `Rivalry with ${opponent.name} ended.` };
}

export function formatMoney(v) {
  return new Intl.NumberFormat("en-US").format(v);
}
