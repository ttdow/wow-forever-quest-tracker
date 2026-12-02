import { GUIDE_ITEMS } from "./gear-guides.js?v=2";

export const GEAR_SLOTS = [
  ["head", "Head"], ["neck", "Neck"], ["shoulders", "Shoulders"], ["back", "Back"],
  ["chest", "Chest"], ["wrists", "Wrists"], ["hands", "Hands"], ["waist", "Waist"],
  ["legs", "Legs"], ["feet", "Feet"], ["ring1", "Ring 1", "ring"], ["ring2", "Ring 2", "ring"],
  ["trinket1", "Trinket 1", "trinket"], ["trinket2", "Trinket 2", "trinket"],
  ["mainHand", "Main hand", "weapon"], ["offHand", "Off hand", "weapon"], ["ranged", "Ranged"],
].map(([id, name, slot = id]) => ({ id, name, slot }));

export const GEAR_STATS = {
  strength: "Strength", agility: "Agility", attackPower: "Attack power",
  hit: "Hit (%)", crit: "Crit (%)", expertise: "Expertise (%)",
};

export const GEAR_ITEMS = [
  { id: "287019", name: "Defias Enforcer’s Mask", slot: "head", attackPower: 30, expertise: 1 },
  { id: "16707", name: "Shadowcraft Cap", slot: "head", strength: 6, agility: 20, set: "shadowcraft" },
  { id: "11933", name: "Imperial Jewel", slot: "neck", attackPower: 32 },
  { id: "276741", name: "Defias Enforcer’s Shoulderpads", slot: "shoulders", attackPower: 28, crit: 0.5 },
  { id: "16708", name: "Shadowcraft Spaulders", slot: "shoulders", agility: 22, hit: 0.2, set: "shadowcraft" },
  { id: "10249?bonus=12728", name: "Master’s Cloak of Agility", slot: "back", agility: 15 },
  { id: "15433?bonus=12728", name: "Peerless Armor of Agility", slot: "chest", agility: 27 },
  { id: "16721", name: "Shadowcraft Tunic", slot: "chest", agility: 26, hit: 0.8, set: "shadowcraft" },
  { id: "16710", name: "Shadowcraft Bracers", slot: "wrists", agility: 15, set: "shadowcraft" },
  { id: "274599", name: "Oathbound Bracers", slot: "wrists", agility: 6, hit: 0.9 },
  { id: "10800?bonus=13018", name: "Darkwater Bracers of the Tiger", slot: "wrists", strength: 10, agility: 10 },
  { id: "16712", name: "Shadowcraft Gloves", slot: "hands", strength: 9, agility: 14, set: "shadowcraft" },
  { id: "16713", name: "Shadowcraft Belt", slot: "waist", strength: 9, agility: 14, set: "shadowcraft" },
  { id: "276746", name: "Defias Enforcer’s Legguards", slot: "legs", agility: 20, hit: 1 },
  { id: "16709", name: "Shadowcraft Pants", slot: "legs", agility: 25, set: "shadowcraft" },
  { id: "280078", name: "Apprentice’s Protective Treads", slot: "feet", agility: 11, crit: 1 },
  { id: "16711", name: "Shadowcraft Boots", slot: "feet", agility: 21, hit: 0.3, set: "shadowcraft" },
  { id: "9533", name: "Masons Fraternity Ring", slot: "ring", agility: 14 },
  { id: "17713", name: "Blackstone Ring", slot: "ring", unique: true, attackPower: 20, hit: 1 },
  { id: "18465", name: "Royal Seal of Eldre’Thalas", slot: "trinket", unique: true, hit: 1, humanoidAp: 45 },
  { id: "11815", name: "Hand of Justice", slot: "trinket", unique: true, attackPower: 12, handOfJustice: true },
  { id: "270275", name: "Cleansed Vilebranch Medallion", slot: "trinket", unique: true, attackPower: 14, hit: 0.7, forestAp: 28 },
  {
    id: "280068", name: "Bloody Claws of Attack", slot: "weapon", attackPower: 8, crit: 0.5,
    weapon: { type: "fist", minDamage: 73, maxDamage: 136, speed: 2.6, skillBonus: 1 },
  },
  {
    id: "24222", name: "The Shadowfoot Stabber", slot: "weapon", attackPower: 18,
    weapon: { type: "dagger", minDamage: 47, maxDamage: 88, speed: 1.8 },
  },
  {
    id: "810", name: "Hammer of the Northern Wind", slot: "weapon", mainHandOnly: true,
    weapon: { type: "mace", minDamage: 58, maxDamage: 108, speed: 2.1, frostbolt: {} },
  },
  { id: "18323", name: "Satyr’s Bow", slot: "ranged", attackPower: 4, hit: 1, elementalAp: 6 },
  ...GUIDE_ITEMS,
];

const SET_BONUSES = {
  shadowcraft: [
    { pieces: 3, attackPower: 30 },
    { pieces: 5, unmodeled: "Shadowcraft Armor’s five-piece energy proc" },
  ],
  devilsaur: [{ pieces: 2, hit: 2 }],
  dalRend: [{ pieces: 2, attackPower: 50 }],
  darkmantleQuest: [
    { pieces: 4, unmodeled: "Darkmantle Armor’s four-piece energy proc (quest set)" },
    { pieces: 6, attackPower: 40 },
  ],
  darkmantleAlternate: [
    { pieces: 4, unmodeled: "Darkmantle Armor’s four-piece energy proc (alternate set)" },
    { pieces: 6, attackPower: 40 },
  ],
};

export function fitsGearSlot(item, slot) {
  return item.slot === slot.slot
    && (!item.mainHandOnly || slot.id === "mainHand")
    && (!item.offHandOnly || slot.id === "offHand");
}

export function withStatChanges(settings, changes, agilityPerCrit) {
  return {
    ...settings,
    attackPower: settings.attackPower + changes.attackPower + (changes.strength ?? 0) + changes.agility,
    hit: settings.hit + changes.hit,
    crit: settings.crit + changes.crit + changes.agility / agilityPerCrit,
    expertise: settings.expertise + (changes.expertise ?? 0),
  };
}

function loadoutStats(loadout, { humanoid, elemental, forest }) {
  const stats = Object.fromEntries(Object.keys(GEAR_STATS).map((key) => [key, 0]));
  let conditionalAp = 0;
  let weaponDamage = 0;
  const seen = new Set();
  const setCounts = new Map();
  const unmodeled = [];
  for (const item of Object.values(loadout)) {
    if (!item) continue;
    if (item.unique && seen.has(item.id)) throw new RangeError(`Equip only one ${item.name} in each set.`);
    seen.add(item.id);
    for (const key of Object.keys(stats)) stats[key] += item[key] ?? 0;
    if (humanoid) conditionalAp += item.humanoidAp ?? 0;
    if (elemental) conditionalAp += item.elementalAp ?? 0;
    if (forest) conditionalAp += item.forestAp ?? 0;
    weaponDamage += item.weaponDamage ?? 0;
    if (item.unmodeled) unmodeled.push(`${item.name} (${item.unmodeled})`);
    if (item.set) setCounts.set(item.set, (setCounts.get(item.set) ?? 0) + 1);
  }
  for (const [set, count] of setCounts) {
    for (const bonus of SET_BONUSES[set]) {
      if (count < bonus.pieces) continue;
      stats.attackPower += bonus.attackPower ?? 0;
      stats.hit += bonus.hit ?? 0;
      if (bonus.unmodeled) unmodeled.push(bonus.unmodeled);
    }
  }
  return { stats, conditionalAp, weaponDamage, unmodeled };
}

function applyLoadout(settings, loadout, targetIsDwarf, weaponDamage) {
  const result = { ...settings, targetIsDwarf };
  for (const hand of ["mainHand", "offHand"]) {
    const selected = loadout[hand]?.weapon;
    if (!selected && !weaponDamage) continue;
    const weapon = selected ?? settings[hand];
    result[hand] = {
      ...weapon,
      minDamage: weapon.minDamage + weaponDamage,
      maxDamage: weapon.maxDamage + weaponDamage,
      poisonRank: settings[hand].poisonRank,
      frostbolt: weapon.frostbolt && (settings[hand].frostbolt ?? weapon.frostbolt),
    };
  }
  const trinkets = [loadout.trinket1, loadout.trinket2];
  if (trinkets.some((item) => item !== undefined)) {
    result.handOfJustice = trinkets.some((item) => item?.handOfJustice);
  }
  return result;
}

export function gearComparison(settings, equipped, proposed, { target, forest, agilityPerCrit }) {
  const targetIsDwarf = target === "dwarf";
  const context = { humanoid: targetIsDwarf || target === "humanoid", elemental: target === "elemental", forest };
  const before = loadoutStats(equipped, context);
  const after = loadoutStats(proposed, context);
  const changes = Object.fromEntries(Object.keys(before.stats).map((key) => [key, after.stats[key] - before.stats[key]]));
  const baseline = applyLoadout(
    { ...settings, attackPower: settings.attackPower + before.conditionalAp },
    equipped, targetIsDwarf, before.weaponDamage,
  );
  const candidate = applyLoadout(withStatChanges(
    { ...settings, attackPower: settings.attackPower + after.conditionalAp }, changes, agilityPerCrit,
  ), proposed, targetIsDwarf, after.weaponDamage);
  return { baseline, candidate, unmodeled: [...new Set([...before.unmodeled, ...after.unmodeled])] };
}
