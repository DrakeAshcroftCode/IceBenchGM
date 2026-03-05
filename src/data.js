const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

const blankStats = () => ({ gp: 0, g: 0, a: 0, p: 0, shots: 0, hits: 0, pim: 0, plusMinus: 0 });

const TEAM_SYMBOLS = [
  "anchor",
  "bolt",
  "mountain",
  "wing",
  "crown",
  "trident",
  "compass",
  "flame",
  "shield",
  "wave",
  "claw",
  "star",
  "hammer",
  "fox",
  "moon",
  "skate"
];

export const TEAM_DEFS = [
  { id: "northport", name: "Northport Narwhals", city: "Northport", arena: "Harbor Ice Center", conference: "Eastern", division: "Atlantic", fanSupport: 58, money: 23000000, salaryCap: 88000000, primaryColor: "#1f5f8b", secondaryColor: "#0f3057", accentColor: "#d1495b", symbol: "trident" },
  { id: "redriver", name: "Red River Foxes", city: "Red River", arena: "Fox Den Arena", conference: "Eastern", division: "Atlantic", fanSupport: 61, money: 24200000, salaryCap: 88000000, primaryColor: "#af1e2d", secondaryColor: "#2c2331", accentColor: "#f0d26a", symbol: "fox" },
  { id: "lakeview", name: "Lakeview Raptors", city: "Lakeview", arena: "Raptor Rink", conference: "Eastern", division: "Atlantic", fanSupport: 52, money: 20600000, salaryCap: 88000000, primaryColor: "#1f3e88", secondaryColor: "#11224d", accentColor: "#9eb8f4", symbol: "wing" },
  { id: "blackstone", name: "Blackstone Gulls", city: "Blackstone", arena: "Gull Point Center", conference: "Eastern", division: "Atlantic", fanSupport: 50, money: 20200000, salaryCap: 88000000, primaryColor: "#355066", secondaryColor: "#1a2633", accentColor: "#d8e2eb", symbol: "wave" },
  { id: "harborridge", name: "Harbor Ridge Admirals", city: "Harbor Ridge", arena: "Admiral Yard", conference: "Eastern", division: "Atlantic", fanSupport: 59, money: 22400000, salaryCap: 88000000, primaryColor: "#1d4f89", secondaryColor: "#0c2a47", accentColor: "#f4b66f", symbol: "anchor" },
  { id: "kingston", name: "Kingston Aurora", city: "Kingston", arena: "Aurora Garden", conference: "Eastern", division: "Atlantic", fanSupport: 56, money: 21800000, salaryCap: 88000000, primaryColor: "#6c1f55", secondaryColor: "#220f25", accentColor: "#f2adc8", symbol: "star" },
  { id: "stclaire", name: "St. Claire Voyagers", city: "St. Claire", arena: "Voyager Point", conference: "Eastern", division: "Atlantic", fanSupport: 54, money: 21200000, salaryCap: 88000000, primaryColor: "#256377", secondaryColor: "#0f2f3f", accentColor: "#9ed7df", symbol: "compass" },
  { id: "northbay", name: "North Bay Blizzards", city: "North Bay", arena: "Blizzard Dome", conference: "Eastern", division: "Atlantic", fanSupport: 53, money: 20900000, salaryCap: 88000000, primaryColor: "#2e5f92", secondaryColor: "#16304c", accentColor: "#dce8f7", symbol: "moon" },

  { id: "granite", name: "Granite City Blades", city: "Granite City", arena: "Granite Forum", conference: "Eastern", division: "Metropolitan", fanSupport: 53, money: 21200000, salaryCap: 88000000, primaryColor: "#7c1d2e", secondaryColor: "#2d2f33", accentColor: "#cf9b42", symbol: "blade" },
  { id: "oakview", name: "Oakview Titans", city: "Oakview", arena: "Titan Ice Dome", conference: "Eastern", division: "Metropolitan", fanSupport: 49, money: 20400000, salaryCap: 88000000, primaryColor: "#194e7a", secondaryColor: "#173042", accentColor: "#8eb4d3", symbol: "shield" },
  { id: "pinecrest", name: "Pinecrest Falcons", city: "Pinecrest", arena: "Falcon Flight Centre", conference: "Eastern", division: "Metropolitan", fanSupport: 51, money: 20500000, salaryCap: 88000000, primaryColor: "#5d1f3f", secondaryColor: "#211126", accentColor: "#df9ac4", symbol: "wing" },
  { id: "highplains", name: "High Plains Outlaws", city: "High Plains", arena: "Outlaw Grounds", conference: "Eastern", division: "Metropolitan", fanSupport: 52, money: 20700000, salaryCap: 88000000, primaryColor: "#4e3b52", secondaryColor: "#1f1724", accentColor: "#d9c0e3", symbol: "star" },
  { id: "riverford", name: "Riverford Royals", city: "Riverford", arena: "Royal Forum", conference: "Eastern", division: "Metropolitan", fanSupport: 57, money: 22100000, salaryCap: 88000000, primaryColor: "#2d4675", secondaryColor: "#111f3f", accentColor: "#d8bf74", symbol: "crown" },
  { id: "westbury", name: "Westbury Pilots", city: "Westbury", arena: "Pilot Hangar", conference: "Eastern", division: "Metropolitan", fanSupport: 55, money: 21400000, salaryCap: 88000000, primaryColor: "#2f6672", secondaryColor: "#12333b", accentColor: "#afdae1", symbol: "bolt" },
  { id: "capitol", name: "Capitol Strikers", city: "Capitol", arena: "Striker Center", conference: "Eastern", division: "Metropolitan", fanSupport: 60, money: 23600000, salaryCap: 88000000, primaryColor: "#8c2136", secondaryColor: "#2b1621", accentColor: "#f3cd8e", symbol: "hammer" },
  { id: "ridgefield", name: "Ridgefield Monarchs", city: "Ridgefield", arena: "Monarch Pavilion", conference: "Eastern", division: "Metropolitan", fanSupport: 54, money: 21100000, salaryCap: 88000000, primaryColor: "#3e5a80", secondaryColor: "#1a2a40", accentColor: "#f2bf62", symbol: "crown" },

  { id: "glacier", name: "Glacier Bay Orcas", city: "Glacier Bay", arena: "Blue Current Center", conference: "Western", division: "Central", fanSupport: 57, money: 22200000, salaryCap: 88000000, primaryColor: "#14758e", secondaryColor: "#0d2d46", accentColor: "#94d9e8", symbol: "wave" },
  { id: "summit", name: "Summit Wolves", city: "Summit", arena: "Wolfpack Pavilion", conference: "Western", division: "Central", fanSupport: 55, money: 21500000, salaryCap: 88000000, primaryColor: "#3a3e4f", secondaryColor: "#141720", accentColor: "#dce3f2", symbol: "claw" },
  { id: "ironvale", name: "Ironvale Forge", city: "Ironvale", arena: "Forge Coliseum", conference: "Western", division: "Central", fanSupport: 56, money: 21800000, salaryCap: 88000000, primaryColor: "#9c3a21", secondaryColor: "#2f1a14", accentColor: "#efb684", symbol: "flame" },
  { id: "copper", name: "Copper Ridge Miners", city: "Copper Ridge", arena: "Mineral Dome", conference: "Western", division: "Central", fanSupport: 55, money: 21300000, salaryCap: 88000000, primaryColor: "#7c4a22", secondaryColor: "#2d1b13", accentColor: "#d7b58b", symbol: "hammer" },
  { id: "prairiefire", name: "Prairie Firestorm", city: "Prairie", arena: "Firestorm Fieldhouse", conference: "Western", division: "Central", fanSupport: 58, money: 22400000, salaryCap: 88000000, primaryColor: "#a33a28", secondaryColor: "#321714", accentColor: "#f3b18a", symbol: "flame" },
  { id: "frostbend", name: "Frostbend Moose", city: "Frostbend", arena: "Moose Trail Arena", conference: "Western", division: "Central", fanSupport: 52, money: 20600000, salaryCap: 88000000, primaryColor: "#35597a", secondaryColor: "#172839", accentColor: "#d9e7f4", symbol: "mountain" },
  { id: "cedarvalley", name: "Cedar Valley Railers", city: "Cedar Valley", arena: "Railhouse Center", conference: "Western", division: "Central", fanSupport: 53, money: 20900000, salaryCap: 88000000, primaryColor: "#3e5a66", secondaryColor: "#1b2d34", accentColor: "#dfbf73", symbol: "bolt" },
  { id: "thunderpass", name: "Thunder Pass Bison", city: "Thunder Pass", arena: "Bison Range", conference: "Western", division: "Central", fanSupport: 57, money: 22000000, salaryCap: 88000000, primaryColor: "#70472f", secondaryColor: "#2b1a14", accentColor: "#e9be83", symbol: "shield" },

  { id: "seaside", name: "Seaside Mariners", city: "Seaside", arena: "Tidebreaker Arena", conference: "Western", division: "Pacific", fanSupport: 54, money: 21100000, salaryCap: 88000000, primaryColor: "#0f6c78", secondaryColor: "#10333d", accentColor: "#8fd0d8", symbol: "anchor" },
  { id: "maplebay", name: "Maple Bay Lynx", city: "Maple Bay", arena: "Lynx Ridge Arena", conference: "Western", division: "Pacific", fanSupport: 57, money: 21900000, salaryCap: 88000000, primaryColor: "#8d1f35", secondaryColor: "#2d1b28", accentColor: "#f4b85a", symbol: "claw" },
  { id: "rivergate", name: "Rivergate Storm", city: "Rivergate", arena: "Stormline Pavilion", conference: "Western", division: "Pacific", fanSupport: 53, money: 21000000, salaryCap: 88000000, primaryColor: "#1a4d7f", secondaryColor: "#0e233e", accentColor: "#78b6f1", symbol: "bolt" },
  { id: "newharbor", name: "New Harbor Tritons", city: "New Harbor", arena: "Trident Ice Hall", conference: "Western", division: "Pacific", fanSupport: 59, money: 22500000, salaryCap: 88000000, primaryColor: "#16628a", secondaryColor: "#10314a", accentColor: "#9ed8f3", symbol: "trident" },
  { id: "suncoast", name: "Suncoast Surge", city: "Suncoast", arena: "Surge Pavilion", conference: "Western", division: "Pacific", fanSupport: 60, money: 23200000, salaryCap: 88000000, primaryColor: "#1a6a8f", secondaryColor: "#0f3048", accentColor: "#f6b65e", symbol: "wave" },
  { id: "silverpeak", name: "Silver Peak Coyotes", city: "Silver Peak", arena: "Peakline Arena", conference: "Western", division: "Pacific", fanSupport: 51, money: 20300000, salaryCap: 88000000, primaryColor: "#6c3941", secondaryColor: "#25161b", accentColor: "#dbc3a2", symbol: "mountain" },
  { id: "desertcrown", name: "Desert Crown Rattlers", city: "Desert Crown", arena: "Crown Sands Center", conference: "Western", division: "Pacific", fanSupport: 55, money: 21400000, salaryCap: 88000000, primaryColor: "#b44a22", secondaryColor: "#3a1d14", accentColor: "#f1c57f", symbol: "crown" },
  { id: "northshore", name: "Northshore Tides", city: "Northshore", arena: "Tideglass Arena", conference: "Western", division: "Pacific", fanSupport: 52, money: 20700000, salaryCap: 88000000, primaryColor: "#2f5984", secondaryColor: "#16263a", accentColor: "#b8d8f6", symbol: "compass" }
];

export const FIRST_NAMES = [
  "Avery", "Jonas", "Maksim", "Noah", "Luca", "Eli", "Mason", "Keon", "Roman", "Ivan", "Parker", "Caleb",
  "Niko", "Brady", "Milan", "Gavin", "Drew", "Colin", "Logan", "Rhett", "Tomas", "Erik", "Soren", "Jude",
  "Carter", "Theo", "Blake", "Wyatt", "Finley", "Axel", "Milo", "Grant", "Rowan", "Levi", "Hudson", "Nolan",
  "Owen", "Kai", "Bennett", "Callum", "Jasper", "Evan", "Zane", "Kieran", "Darian", "Micah", "Reese", "Tristan",
  "Arlo", "Isaac", "Victor", "Ronan", "Declan", "Seth", "Cole", "Hayes", "Lennox", "Aiden", "Nash", "Marek"
];

export const LAST_NAMES = [
  "Stone", "Hale", "Reed", "Voss", "Quinn", "Mercer", "Park", "Lane", "Bell", "Locke", "Shaw", "Frost",
  "Saar", "Kent", "Jett", "Pike", "Dalton", "Kerr", "Bishop", "Drake", "Rossi", "Kane", "Bauer", "Riel",
  "Sato", "Lind", "Morrow", "Hansen", "Vitek", "Keller", "Sullivan", "Benn", "Coyle", "Baird", "Nash", "Wells",
  "Mercier", "Doyle", "Ivers", "Carr", "Holm", "Berg", "Niemi", "Ortiz", "Petrov", "Larsen", "Turner", "Meyer",
  "Kovac", "Brenner", "Fischer", "Serrano", "Holt", "Graves", "Byrne", "Archer", "Pierce", "Wolfe", "Sloan", "Mason"
];

const USER_ROSTER_SEED = [
  { name: "Avery Stone", pos: "C", ovr: 81, contract: 6600000, contractYears: 4, morale: 68, age: 27, handedness: "L", bio: "Two-way first-line center and heartbeat of the room." },
  { name: "Mason Park", pos: "C", ovr: 76, contract: 3900000, contractYears: 3, morale: 62, age: 25, handedness: "L", bio: "Faceoff specialist and defensive-zone stabilizer." },
  { name: "Grant Wells", pos: "C", ovr: 73, contract: 2200000, contractYears: 2, morale: 58, age: 23, handedness: "R" },
  { name: "Soren Rossi", pos: "C", ovr: 71, contract: 1300000, contractYears: 2, morale: 55, age: 22, handedness: "L" },
  { name: "Micah Byrne", pos: "C", ovr: 69, contract: 900000, contractYears: 1, morale: 53, age: 21, handedness: "R" },

  { name: "Jonas Hale", pos: "LW", ovr: 79, contract: 5200000, contractYears: 4, morale: 69, age: 26, handedness: "L" },
  { name: "Keon Lane", pos: "LW", ovr: 75, contract: 3200000, contractYears: 3, morale: 60, age: 24, handedness: "R" },
  { name: "Noah Voss", pos: "LW", ovr: 72, contract: 1800000, contractYears: 2, morale: 57, age: 23, handedness: "L" },
  { name: "Jasper Holt", pos: "LW", ovr: 69, contract: 950000, contractYears: 1, morale: 54, age: 22, handedness: "L" },
  { name: "Ronan Pike", pos: "LW", ovr: 67, contract: 850000, contractYears: 1, morale: 51, age: 21, handedness: "R" },

  { name: "Maksim Reed", pos: "RW", ovr: 80, contract: 6100000, contractYears: 4, morale: 67, age: 26, handedness: "R" },
  { name: "Roman Bell", pos: "RW", ovr: 77, contract: 4100000, contractYears: 3, morale: 61, age: 24, handedness: "L" },
  { name: "Parker Shaw", pos: "RW", ovr: 74, contract: 2400000, contractYears: 2, morale: 58, age: 23, handedness: "R" },
  { name: "Theo Carr", pos: "RW", ovr: 69, contract: 1000000, contractYears: 1, morale: 53, age: 22, handedness: "L" },
  { name: "Finley Archer", pos: "RW", ovr: 68, contract: 900000, contractYears: 1, morale: 52, age: 21, handedness: "R" },

  { name: "Noah Mercer", pos: "D", ovr: 82, contract: 7000000, contractYears: 5, morale: 70, age: 28, handedness: "L" },
  { name: "Luca Quinn", pos: "D", ovr: 78, contract: 5200000, contractYears: 4, morale: 64, age: 25, handedness: "R" },
  { name: "Ivan Locke", pos: "D", ovr: 74, contract: 2800000, contractYears: 3, morale: 58, age: 24, handedness: "L" },
  { name: "Caleb Frost", pos: "D", ovr: 72, contract: 1900000, contractYears: 2, morale: 56, age: 23, handedness: "R" },
  { name: "Evan Slate", pos: "D", ovr: 69, contract: 1050000, contractYears: 2, morale: 53, age: 22, handedness: "L" },
  { name: "Wyatt Pierce", pos: "D", ovr: 67, contract: 900000, contractYears: 1, morale: 51, age: 21, handedness: "R" },

  { name: "Eli Mercer", pos: "G", ovr: 81, contract: 6900000, contractYears: 4, morale: 67, age: 28, handedness: "L" },
  { name: "Gavin Pike", pos: "G", ovr: 74, contract: 2400000, contractYears: 2, morale: 59, age: 25, handedness: "R" }
];

const CORE_FREE_AGENT_SEED = [
  { name: "Brady Kent", pos: "D", ovr: 78, contract: 3900000, contractYears: 3, morale: 62, age: 29, handedness: "L" },
  { name: "Milan Jett", pos: "RW", ovr: 77, contract: 4200000, contractYears: 3, morale: 64, age: 27, handedness: "R" },
  { name: "Niko Saar", pos: "C", ovr: 76, contract: 3600000, contractYears: 2, morale: 61, age: 28, handedness: "L" },
  { name: "Bennett Stone", pos: "LW", ovr: 74, contract: 2600000, contractYears: 2, morale: 58, age: 26, handedness: "R" },
  { name: "Rhett Kerr", pos: "D", ovr: 73, contract: 2100000, contractYears: 2, morale: 57, age: 27, handedness: "R" },
  { name: "Milo Keller", pos: "C", ovr: 72, contract: 1900000, contractYears: 2, morale: 56, age: 25, handedness: "L" },
  { name: "Jude Turner", pos: "RW", ovr: 71, contract: 1650000, contractYears: 1, morale: 55, age: 24, handedness: "L" },
  { name: "Reese Mercer", pos: "G", ovr: 73, contract: 2500000, contractYears: 2, morale: 60, age: 27, handedness: "L" }
];

let nextId = 1;

function aiSeedName(teamIndex, playerIndex) {
  const first = FIRST_NAMES[(teamIndex * 7 + playerIndex * 3) % FIRST_NAMES.length];
  const last = LAST_NAMES[(teamIndex * 11 + playerIndex * 5) % LAST_NAMES.length];
  return `${first} ${last}`;
}

function defaultHandedness(pos, indexSeed = 0) {
  const roll = (indexSeed * 37 + pos.charCodeAt(0) * 13) % 100;
  if (pos === "G") return roll < 75 ? "L" : "R";
  if (pos === "D") return roll < 63 ? "L" : "R";
  if (pos === "C") return roll < 57 ? "L" : "R";
  return roll < 65 ? "L" : "R";
}

function defaultAge(pos, ovr, indexSeed = 0) {
  const baseline = ovr >= 84 ? 28 : ovr >= 78 ? 26 : ovr >= 72 ? 24 : 22;
  const spread = pos === "G" ? 8 : 7;
  return clamp(baseline + ((indexSeed * 3 + ovr) % spread) - Math.floor(spread / 2), 18, 37);
}

function defaultContractYears(pos, ovr, age, indexSeed = 0) {
  if (age <= 21) return 2 + (indexSeed % 3);
  if (ovr >= 80 && age <= 30) return 4 + (indexSeed % 3);
  if (pos === "G" && ovr >= 76) return 3 + (indexSeed % 2);
  if (age >= 33) return 1 + (indexSeed % 2);
  return 2 + (indexSeed % 3);
}

function defaultJerseyNumber(pos, indexSeed = 0) {
  if (pos === "G") return clamp(30 + ((indexSeed * 3) % 35), 30, 98);
  return clamp(2 + ((indexSeed * 7 + pos.charCodeAt(0)) % 97), 2, 98);
}

function defaultPotential(seed, ovr, age) {
  const agePenalty = Math.max(0, age - 24) * 0.45;
  return clamp(Math.round((ovr || 65) + 8 + (seed % 8) - agePenalty), 55, 95);
}

function makeBio(seed) {
  if (seed.bio) return seed.bio;
  if (seed.rookie) return `${seed.name} is a rookie prospect stepping into pro hockey.`;
  if (seed.pos === "G") return `${seed.name} is a composed netminder who tracks pucks through traffic.`;
  if (seed.pos === "D") return `${seed.name} is a defenseman who manages gaps and starts breakouts quickly.`;
  if (seed.pos === "C") return `${seed.name} is a center focused on matchups, faceoffs, and puck support.`;
  if (seed.pos === "LW" || seed.pos === "RW") return `${seed.name} is a winger who pressures pucks and attacks the weak side.`;
  return `${seed.name} is a dependable skater with versatile usage.`;
}

function makePlayer(seed, teamId, indexSeed = 0) {
  const handedness = seed.handedness === "R" ? "R" : seed.handedness === "L" ? "L" : defaultHandedness(seed.pos, indexSeed);
  const age = Number.isFinite(seed.age) ? clamp(Math.round(seed.age), 18, 42) : defaultAge(seed.pos, seed.ovr || 68, indexSeed);
  const contractYears = clamp(
    Math.round(Number(seed.contractYears) || defaultContractYears(seed.pos, seed.ovr || 68, age, indexSeed)),
    1,
    8
  );
  const potential = clamp(Math.round(Number(seed.potential) || defaultPotential(indexSeed, seed.ovr || 65, age)), 55, 98);
  return {
    id: nextId++,
    name: seed.name,
    pos: seed.pos,
    ovr: seed.ovr,
    contract: seed.contract,
    contractYears,
    morale: seed.morale,
    age,
    handedness,
    number: clamp(Math.round(Number(seed.number) || defaultJerseyNumber(seed.pos, indexSeed)), 1, 98),
    potential,
    rookie: Boolean(seed.rookie),
    draftYear: Number(seed.draftYear) || null,
    symbolAffinity: TEAM_SYMBOLS[indexSeed % TEAM_SYMBOLS.length],
    bio: makeBio(seed),
    teamId,
    stats: blankStats()
  };
}

function generateAiRoster(teamIndex, teamId) {
  const slots = ["C", "LW", "RW", "C", "LW", "RW", "C", "LW", "RW", "C", "LW", "RW", "D", "D", "D", "D", "D", "D", "G", "G", "LW", "RW", "C"];
  return slots.map((pos, idx) => {
    const base = pos === "G" ? 70 : pos === "D" ? 72 : 73;
    const swing = ((teamIndex + 1) * (idx + 3)) % 12;
    const ovr = clamp(base + swing + (idx < 3 ? 5 : idx < 9 ? 2 : 0), 62, 89);
    const age = defaultAge(pos, ovr, idx + teamIndex * 4);
    const contractYears = defaultContractYears(pos, ovr, age, idx + teamIndex * 9);
    const contract = Math.round((850000 + ovr * 102000 + swing * 120000) / 50000) * 50000;
    const morale = 52 + ((idx * 7 + teamIndex * 4) % 22);
    const name = aiSeedName(teamIndex, idx);
    return makePlayer(
      {
        name,
        pos,
        ovr,
        contract,
        contractYears,
        morale,
        age,
        handedness: defaultHandedness(pos, idx + teamIndex * 5),
        bio: `${name} is a ${age}-year-old ${pos} in ${teamId}'s pro depth chart.`
      },
      teamId,
      idx + teamIndex * 19
    );
  });
}

function generateFreeAgentSeeds() {
  const positions = ["C", "LW", "RW", "D", "D", "LW", "RW", "C", "D", "G"];
  const seeds = [];
  for (let i = 0; i < 72; i += 1) {
    const pos = positions[i % positions.length];
    const first = FIRST_NAMES[(i * 5 + 3) % FIRST_NAMES.length];
    const last = LAST_NAMES[(i * 7 + 11) % LAST_NAMES.length];
    const base = pos === "G" ? 65 : pos === "D" ? 66 : 67;
    const ovr = clamp(base + ((i * 9) % 16), 58, 82);
    const age = clamp(22 + ((i * 3 + ovr) % 12), 22, 35);
    const morale = 50 + ((i * 6) % 26);
    const contractYears = age >= 31 ? 1 : age >= 27 ? 2 : 3;
    const contract = Math.round((800000 + ovr * 84000 + Math.max(0, age - 24) * 60000) / 50000) * 50000;
    seeds.push({
      name: `${first} ${last}`,
      pos,
      ovr,
      contract,
      contractYears,
      morale,
      age,
      handedness: defaultHandedness(pos, i + 30),
      rookie: false,
      draftYear: null,
      bio: `${first} ${last} is a free agent ${pos} looking for a long-term fit.`
    });
  }

  const rookiePositions = ["C", "LW", "RW", "D", "D", "G"];
  for (let i = 0; i < 24; i += 1) {
    const pos = rookiePositions[i % rookiePositions.length];
    const first = FIRST_NAMES[(i * 4 + 17) % FIRST_NAMES.length];
    const last = LAST_NAMES[(i * 9 + 21) % LAST_NAMES.length];
    const ovr = clamp(57 + ((i * 5) % 12), 55, 72);
    const age = clamp(18 + (i % 3), 18, 20);
    const morale = 54 + ((i * 3) % 20);
    const contract = Math.round((850000 + ovr * 42000) / 50000) * 50000;
    seeds.push({
      name: `${first} ${last}`,
      pos,
      ovr,
      contract,
      contractYears: 3,
      morale,
      age,
      handedness: defaultHandedness(pos, i + 470),
      rookie: true,
      draftYear: new Date().getUTCFullYear(),
      potential: clamp(74 + ((i * 4) % 18), 70, 94),
      bio: `${first} ${last} is a rookie free agent looking for a first NHL contract.`
    });
  }
  return seeds;
}

const userTeamDef = TEAM_DEFS[0];
const aiTeamDefs = TEAM_DEFS.slice(1);

const generatedFreeAgents = generateFreeAgentSeeds();
const freeAgentSeedMap = new Set();
const ALL_FREE_AGENT_SEEDS = [...CORE_FREE_AGENT_SEED, ...generatedFreeAgents].filter((seed) => {
  const key = `${seed.name}:${seed.pos}`;
  if (freeAgentSeedMap.has(key)) return false;
  freeAgentSeedMap.add(key);
  return true;
});

export const USER_TEAM_ID = userTeamDef.id;

export const INITIAL_TEAM = {
  id: userTeamDef.id,
  name: userTeamDef.name,
  city: userTeamDef.city,
  arena: userTeamDef.arena,
  conference: userTeamDef.conference,
  division: userTeamDef.division,
  primaryColor: userTeamDef.primaryColor,
  secondaryColor: userTeamDef.secondaryColor,
  accentColor: userTeamDef.accentColor,
  symbol: userTeamDef.symbol,
  fanSupport: userTeamDef.fanSupport,
  money: userTeamDef.money,
  salaryCap: userTeamDef.salaryCap,
  wins: 0,
  losses: 0,
  goalsFor: 0,
  goalsAgainst: 0
};

export const INITIAL_PLAYERS = USER_ROSTER_SEED.map((seed, idx) => makePlayer(seed, USER_TEAM_ID, idx));

export const AI_TEAMS = aiTeamDefs.map((team, idx) => ({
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
  wins: 0,
  losses: 0,
  goalsFor: 0,
  goalsAgainst: 0,
  roster: generateAiRoster(idx + 1, team.id)
}));

export const FREE_AGENTS = ALL_FREE_AGENT_SEEDS.map((seed, idx) => makePlayer(seed, null, idx + 1000));

export const LEAGUE_TEAM_META = TEAM_DEFS.map((t) => ({
  id: t.id,
  name: t.name,
  city: t.city,
  arena: t.arena,
  conference: t.conference,
  division: t.division,
  primaryColor: t.primaryColor,
  secondaryColor: t.secondaryColor,
  accentColor: t.accentColor,
  symbol: t.symbol
}));
