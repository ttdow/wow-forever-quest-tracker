export const GUIDE_ITEMS = [
  { id: "22005", name: "Darkmantle Cap", variant: "Quest set", slot: "head", strength: 13, agility: 26, crit: 1, set: "darkmantleQuest" },
  { id: "226829", name: "Darkmantle Cap", variant: "Alternate set", slot: "head", agility: 25, crit: 1, set: "darkmantleAlternate" },
  { id: "13404", name: "Mask of the Unforgiven", slot: "head", hit: 2, crit: 1 },
  { id: "12587", name: "Eye of Rend", slot: "head", strength: 15, hit: 0.5, crit: 1.5 },
  { id: "15411", name: "Mark of Fordring", slot: "neck", attackPower: 26, crit: 1 },
  { id: "22150", name: "Beads of Ogre Might", slot: "neck", attackPower: 24, hit: 1 },
  { id: "22340", name: "Pendant of Celerity", slot: "neck", agility: 10, hit: 1 },
  { id: "22008", name: "Darkmantle Spaulders", variant: "Quest set", slot: "shoulders", agility: 24, set: "darkmantleQuest" },
  { id: "226826", name: "Darkmantle Spaulders", variant: "Alternate set", slot: "shoulders", agility: 23, hit: 0.6, set: "darkmantleAlternate" },
  { id: "12927", name: "Truestrike Shoulders", slot: "shoulders", attackPower: 24, hit: 1.5 },
  { id: "271955", name: "Theramore Pauldrons", slot: "shoulders", agility: 27, crit: 1 },
  { id: "272414", name: "Howler’s Furs", slot: "back", attackPower: 28, hit: 1 },
  { id: "13340", name: "Cape of the Black Baron", slot: "back", agility: 15, attackPower: 20 },
  { id: "252483", name: "Dawn Armor", slot: "chest", agility: 37, hit: 1, crit: 1 },
  { id: "252484", name: "Timbermaw Tunic", slot: "chest", strength: 33, agility: 18, crit: 1 },
  { id: "22009", name: "Darkmantle Tunic", variant: "Quest set", slot: "chest", agility: 31, hit: 2, set: "darkmantleQuest" },
  { id: "226825", name: "Darkmantle Tunic", variant: "Alternate set", slot: "chest", agility: 31, hit: 1.5, set: "darkmantleAlternate" },
  { id: "14637", name: "Cadaverous Armor", slot: "chest", attackPower: 60 },
  { id: "22004", name: "Darkmantle Bracers", variant: "Quest set", slot: "wrists", strength: 7, agility: 15, set: "darkmantleQuest" },
  { id: "226830", name: "Darkmantle Bracers", variant: "Alternate set", slot: "wrists", agility: 15, weaponDamage: 1, set: "darkmantleAlternate" },
  { id: "18375", name: "Bracers of the Eclipse", slot: "wrists", agility: 10, attackPower: 24 },
  { id: "15063", name: "Devilsaur Gauntlets", slot: "hands", attackPower: 28, crit: 1, set: "devilsaur" },
  { id: "22006", name: "Darkmantle Gloves", variant: "Quest set", slot: "hands", strength: 12, agility: 22, set: "darkmantleQuest" },
  { id: "226828", name: "Darkmantle Grips", variant: "Alternate set", slot: "hands", strength: 9, agility: 22, set: "darkmantleAlternate" },
  { id: "272395", name: "Assassin’s Waistguard", slot: "waist", agility: 21, hit: 2 },
  { id: "13252", name: "Cloudrunner Girdle", slot: "waist", strength: 13, agility: 14 },
  { id: "22002", name: "Darkmantle Belt", variant: "Quest set", slot: "waist", strength: 10, agility: 17, set: "darkmantleQuest" },
  { id: "226832", name: "Darkmantle Belt", variant: "Alternate set", slot: "waist", strength: 10, agility: 17, set: "darkmantleAlternate" },
  { id: "15062", name: "Devilsaur Leggings", slot: "legs", attackPower: 46, crit: 1, set: "devilsaur" },
  { id: "22007", name: "Darkmantle Pants", variant: "Quest set", slot: "legs", strength: 15, agility: 25, set: "darkmantleQuest" },
  { id: "226827", name: "Darkmantle Pants", variant: "Alternate set", slot: "legs", agility: 26, hit: 0.5, set: "darkmantleAlternate" },
  { id: "15065", name: "Warbear Woolies", slot: "legs", strength: 28, agility: 18 },
  { id: "22003", name: "Darkmantle Boots", variant: "Quest set", slot: "feet", agility: 24, set: "darkmantleQuest" },
  { id: "226831", name: "Darkmantle Footpads", variant: "Alternate set", slot: "feet", agility: 24, hit: 0.7, set: "darkmantleAlternate" },
  { id: "12553", name: "Swiftwalker Boots", slot: "feet", strength: 5, agility: 21 },
  { id: "19325", name: "Don Julio’s Band", slot: "ring", unique: true, attackPower: 14, hit: 1, crit: 1 },
  { id: "272408", name: "Cutthroat’s Signet", slot: "ring", unique: true, agility: 14, hit: 1 },
  { id: "13098", name: "Painweaver Band", slot: "ring", attackPower: 12, crit: 1 },
  { id: "18500", name: "Tarnished Elven Ring", slot: "ring", unique: true, agility: 10, hit: 1 },
  { id: "13965", name: "Blackhand’s Breadth", slot: "trinket", unique: true, crit: 1, unmodeled: "target mark" },
  { id: "22321", name: "Heart of Wyrmthalak", slot: "trinket", unique: true, unmodeled: "Fire damage proc" },
  { id: "280065", name: "Behemoth Bones", slot: "trinket", unique: true, attackPower: 34 },
  { id: "272437", name: "Adaptive Combat Assistant", slot: "trinket", unique: true, expertise: 1.1, unmodeled: "shield burst" },
  {
    id: "1728", name: "Teebu’s Blazing Longsword", slot: "weapon", unique: true, mainHandOnly: true, unmodeled: "Fire damage proc",
    weapon: { type: "sword", minDamage: 96, maxDamage: 178, speed: 2.9 },
  },
  {
    id: "871", name: "Flurry Axe", slot: "weapon", unmodeled: "extra attack proc",
    weapon: { type: "axe", minDamage: 37, maxDamage: 69, speed: 1.5 },
  },
  {
    id: "12940", name: "Dal’Rend’s Sacred Charge", slot: "weapon", mainHandOnly: true, strength: 4, crit: 1, set: "dalRend",
    weapon: { type: "sword", minDamage: 81, maxDamage: 151, speed: 2.8 },
  },
  {
    id: "12939", name: "Dal’Rend’s Tribal Guardian", slot: "weapon", offHandOnly: true, set: "dalRend",
    weapon: { type: "sword", minDamage: 52, maxDamage: 97, speed: 1.8 },
  },
  {
    id: "11684", name: "Ironfoe", slot: "weapon", unique: true, mainHandOnly: true, unmodeled: "extra attack proc",
    weapon: { type: "mace", minDamage: 73, maxDamage: 136, speed: 2.4 },
  },
  {
    id: "12590", name: "Felstriker", slot: "weapon", unique: true, unmodeled: "guaranteed-hit and crit proc",
    weapon: { type: "dagger", minDamage: 54, maxDamage: 101, speed: 1.7 },
  },
  {
    id: "12783", name: "Heartseeker", slot: "weapon", unique: true, agility: 4, crit: 1,
    weapon: { type: "dagger", minDamage: 55, maxDamage: 102, speed: 1.9 },
  },
  {
    id: "18392", name: "Distracting Dagger", slot: "weapon", offHandOnly: true, agility: 3, expertise: 0.5,
    weapon: { type: "dagger", minDamage: 37, maxDamage: 69, speed: 1.3, skillBonus: 1 },
  },
  {
    id: "15806", name: "Mirah’s Song", slot: "weapon", strength: 9, agility: 9,
    weapon: { type: "sword", minDamage: 50, maxDamage: 94, speed: 1.8 },
  },
  {
    id: "17705", name: "Thrash Blade", slot: "weapon", unique: true, unmodeled: "extra attack proc",
    weapon: { type: "sword", minDamage: 66, maxDamage: 124, speed: 2.7 },
  },
  { id: "2100", name: "Precisely Calibrated Boomstick", slot: "ranged", agility: 7, crit: 0.5 },
  { id: "12651", name: "Blackcrow", slot: "ranged", agility: 3, hit: 0.9 },
  { id: "280020", name: "Deep Jungle Rifle", slot: "ranged", attackPower: 14, hit: 0.5 },
];

export const GUIDE_LOADOUTS = [
  {
    id: "forever-phase-1",
    name: "WoW Forever Phase 1",
    items: {
      head: "22005", neck: "15411", shoulders: "22008", back: "272414", chest: "252483",
      wrists: "226830", hands: "15063", waist: "272395", legs: "15062", feet: "22003",
      ring1: "19325", ring2: "272408", trinket1: "13965", trinket2: "22321",
      mainHand: "1728", offHand: "871", ranged: "2100",
    },
  },
  {
    id: "classic-pre-raid",
    name: "Classic pre-raid · Forever stats",
    items: {
      head: "13404", neck: "15411", shoulders: "12927", back: "13340", chest: "14637",
      wrists: "16710", hands: "15063", waist: "13252", legs: "15062", feet: "12553",
      ring1: "13098", ring2: "17713", trinket1: "11815", trinket2: "13965",
      mainHand: "12940", offHand: "12939", ranged: "12651",
    },
  },
];

export const ARMOR_LOADOUTS = [
  {
    id: "shadowcraft",
    name: "Shadowcraft (Tier 0)",
    items: {
      head: "16707", shoulders: "16708", chest: "16721", wrists: "16710",
      hands: "16712", waist: "16713", legs: "16709", feet: "16711",
    },
  },
  {
    id: "darkmantle-quest",
    name: "Darkmantle (Tier 0.5 quest set)",
    items: {
      head: "22005", shoulders: "22008", chest: "22009", wrists: "22004",
      hands: "22006", waist: "22002", legs: "22007", feet: "22003",
    },
  },
  {
    id: "darkmantle-alternate",
    name: "Darkmantle (Tier 0.5 alternate set)",
    items: {
      head: "226829", shoulders: "226826", chest: "226825", wrists: "226830",
      hands: "226828", waist: "226832", legs: "226827", feet: "226831",
    },
  },
  {
    id: "defias-enforcer",
    name: "Defias Enforcer’s Garb",
    items: { head: "287019", shoulders: "276741", chest: "287020", legs: "276746", feet: "287021" },
  },
];
