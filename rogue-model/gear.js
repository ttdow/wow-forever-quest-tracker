import { GUIDE_ITEMS } from "./gear-guides.js?v=7";
import { slotEnchant } from "./enchants.js?v=2";

export const ARMOR_ENERGIZE_REFERENCE_PPM = 1;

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
  { id: "287019", icon: "inv_misc_bandana_03", name: "Defias Enforcer’s Mask", slot: "head", attackPower: 30, expertise: 1, set: "defias" },
  { id: "280076", icon: "inv_helmet_55", name: "Horns of Varrox", slot: "head", attackPower: 48 },
  { id: "16707", icon: "inv_helmet_41", name: "Shadowcraft Cap", slot: "head", strength: 6, agility: 20, set: "shadowcraft" },
  { id: "11933", icon: "inv_misc_gem_sapphire_01", name: "Imperial Jewel", slot: "neck", attackPower: 32 },
  { id: "276741", icon: "inv_shoulder_08", name: "Defias Enforcer’s Shoulderpads", slot: "shoulders", attackPower: 28, crit: 0.5, set: "defias" },
  { id: "12082", icon: "inv_shoulder_16", name: "Wyrmhide Spaulders", slot: "shoulders", attackPower: 12, hit: 1.5, dragonkinAp: 18 },
  { id: "16708", icon: "inv_shoulder_07", name: "Shadowcraft Spaulders", slot: "shoulders", agility: 22, hit: 0.2, set: "shadowcraft" },
  { id: "10249?bonus=12728", icon: "inv_misc_cape_20", name: "Master’s Cloak of Agility", slot: "back", agility: 15 },
  { id: "15433?bonus=12728", icon: "inv_chest_leather_02", name: "Peerless Armor of Agility", slot: "chest", agility: 27 },
  { id: "287020", icon: "inv_chest_leather_08", name: "Defias Enforcer’s Chest", slot: "chest", strength: 14, agility: 22, set: "defias" },
  { id: "16721", icon: "inv_chest_leather_07", name: "Shadowcraft Tunic", slot: "chest", agility: 26, hit: 0.8, set: "shadowcraft" },
  { id: "16710", icon: "inv_bracer_07", name: "Shadowcraft Bracers", slot: "wrists", agility: 15, set: "shadowcraft" },
  { id: "274599", icon: "inv_bracer_12", name: "Oathbound Bracers", slot: "wrists", agility: 6, hit: 0.9 },
  { id: "10800?bonus=13018", icon: "inv_bracer_08", name: "Darkwater Bracers of the Tiger", slot: "wrists", strength: 10, agility: 10 },
  { id: "16712", icon: "inv_gauntlets_24", name: "Shadowcraft Gloves", slot: "hands", strength: 9, agility: 14, set: "shadowcraft" },
  { id: "16713", icon: "inv_belt_03", name: "Shadowcraft Belt", slot: "waist", strength: 9, agility: 14, set: "shadowcraft" },
  { id: "276746", icon: "inv_pants_06", name: "Defias Enforcer’s Legguards", slot: "legs", agility: 20, hit: 1, set: "defias" },
  { id: "16709", icon: "inv_pants_02", name: "Shadowcraft Pants", slot: "legs", agility: 25, set: "shadowcraft" },
  { id: "280078", icon: "inv_boots_08", name: "Apprentice’s Protective Treads", slot: "feet", agility: 11, crit: 1 },
  { id: "13210", icon: "inv_boots_wolf", name: "Pads of the Dread Wolf", slot: "feet", attackPower: 40 },
  { id: "17728", icon: "inv_boots_05", name: "Albino Crocscale Boots", slot: "feet", agility: 20 },
  { id: "287021", icon: "inv_boots_05", name: "Defias Enforcer’s Prowlers", slot: "feet", attackPower: 28, set: "defias" },
  { id: "16711", icon: "inv_boots_08", name: "Shadowcraft Boots", slot: "feet", agility: 21, hit: 0.3, set: "shadowcraft" },
  { id: "9533", icon: "inv_jewelry_ring_03", name: "Masons Fraternity Ring", slot: "ring", agility: 14 },
  { id: "17713", icon: "inv_jewelry_ring_17", name: "Blackstone Ring", slot: "ring", unique: true, attackPower: 20, hit: 1 },
  { id: "12548", icon: "inv_jewelry_ring_05", name: "Magni’s Will", slot: "ring", strength: 7, crit: 1 },
  { id: "260219", icon: "inv_jewelcrafting_70_lvlupring_purple", name: "Engraved Band", slot: "ring", unique: true, strength: 14, crit: 0.5 },
  { id: "18465", icon: "inv_jewelry_talisman_10", name: "Royal Seal of Eldre’Thalas", slot: "trinket", unique: true, hit: 1, humanoidAp: 45 },
  { id: "11815", icon: "inv_jewelry_talisman_01", name: "Hand of Justice", slot: "trinket", unique: true, attackPower: 12, handOfJustice: true },
  { id: "270275", icon: "inv_misc_coin_09", name: "Cleansed Vilebranch Medallion", slot: "trinket", unique: true, attackPower: 14, hit: 0.7, forestAp: 28 },
  {
    id: "280068", icon: "inv_misc_monsterclaw_01", name: "Bloody Claws of Attack", slot: "weapon", attackPower: 8, crit: 0.5,
    weapon: { type: "fist", minDamage: 73, maxDamage: 136, speed: 2.6, skillBonus: 1 },
  },
  {
    id: "13198", icon: "inv_gauntlets_11", name: "Hurd Smasher", slot: "weapon",
    weapon: { type: "fist", minDamage: 49, maxDamage: 93, speed: 1.8, itemProc: "hurdSmasher" },
  },
  {
    id: "24222", icon: "inv_weapon_shortblade_18", name: "The Shadowfoot Stabber", slot: "weapon", attackPower: 18,
    weapon: { type: "dagger", minDamage: 47, maxDamage: 88, speed: 1.8 },
  },
  {
    id: "12582", icon: "inv_weapon_shortblade_12", name: "Keris of Zul’Serak", slot: "weapon",
    weapon: { type: "dagger", minDamage: 49, maxDamage: 93, speed: 1.8, numbingPain: true },
  },
  {
    id: "810", icon: "inv_hammer_11", name: "Hammer of the Northern Wind", slot: "weapon", mainHandOnly: true,
    weapon: { type: "mace", minDamage: 58, maxDamage: 108, speed: 2.1, frostbolt: {} },
  },
  { id: "18323", icon: "inv_weapon_bow_03", name: "Satyr’s Bow", slot: "ranged", attackPower: 4, hit: 1, elementalAp: 6 },
  ...GUIDE_ITEMS,
];

const SET_BONUSES = {
  shadowcraft: [
    { pieces: 3, attackPower: 30 },
    { pieces: 5, armorEnergize: true },
  ],
  devilsaur: [{ pieces: 2, hit: 2 }],
  dalRend: [{ pieces: 2, attackPower: 50 }],
  darkmantleQuest: [
    { pieces: 4, armorEnergize: true },
    { pieces: 6, attackPower: 40 },
  ],
  darkmantleAlternate: [
    { pieces: 4, armorEnergize: true },
    { pieces: 6, attackPower: 40 },
  ],
  defias: [{ pieces: 4, swordSkill: 1 }, { pieces: 5, defiasJuggernaut: true }],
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

function loadoutStats(loadout, { humanoid, elemental, dragonkin, forest }, enchants = {}) {
  const stats = Object.fromEntries(Object.keys(GEAR_STATS).map((key) => [key, 0]));
  let conditionalAp = 0;
  let weaponDamage = 0;
  let meleeHaste = 0;
  const weaponEnchants = {};
  let swordSkill = 0;
  let armorEnergize = false;
  let defiasJuggernaut = false;
  const seen = new Set();
  const setCounts = new Map();
  const unmodeled = [];
  for (const [slot, item] of Object.entries(loadout)) {
    if (!item) continue;
    if (item.unique && seen.has(item.id)) throw new RangeError(`Equip only one ${item.name} in each set.`);
    seen.add(item.id);
    const enchant = slotEnchant(slot, enchants[slot]);
    for (const key of Object.keys(stats)) stats[key] += (item[key] ?? 0) + (enchant?.[key] ?? 0);
    meleeHaste += enchant?.meleeHaste ?? 0;
    if (enchant && item.weapon) weaponEnchants[slot] = enchant;
    if (humanoid) conditionalAp += item.humanoidAp ?? 0;
    if (elemental) conditionalAp += item.elementalAp ?? 0;
    if (dragonkin) conditionalAp += item.dragonkinAp ?? 0;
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
      swordSkill += bonus.swordSkill ?? 0;
      armorEnergize ||= Boolean(bonus.armorEnergize);
      defiasJuggernaut ||= Boolean(bonus.defiasJuggernaut);
    }
  }
  return { stats, conditionalAp, weaponDamage, weaponEnchants, meleeHaste, swordSkill, armorEnergize, defiasJuggernaut, unmodeled, setCounts };
}

export function gearSheetStats(loadout, enchants) {
  return loadoutStats(loadout, {}, enchants).stats;
}

export function gearSetSummary(loadout) {
  const names = {
    shadowcraft: "Shadowcraft Armor",
    devilsaur: "Devilsaur Armor",
    dalRend: "Dal’Rend’s Arms",
    darkmantleQuest: "Darkmantle (quest)",
    darkmantleAlternate: "Darkmantle (alternate)",
    defias: "Defias Enforcer’s Garb",
  };
  const { setCounts } = loadoutStats(loadout, {});
  return [...setCounts].map(([set, pieces]) => ({
    name: names[set], pieces, active: SET_BONUSES[set].filter((bonus) => pieces >= bonus.pieces),
  }));
}

function applyLoadout(settings, loadout, bonuses, { targetIsDwarf, targetIsOrc, targetIsOgre, armorEnergizePpm, defiasProcPercent, swamp, frostbolt, flameLash, numbingPainPpm }) {
  const { weaponDamage, weaponEnchants, meleeHaste, swordSkill } = bonuses;
  const result = { ...settings, targetIsDwarf, targetIsOrc, targetIsOgre };
  if (meleeHaste > 0) result.meleeHaste = meleeHaste;
  for (const hand of ["mainHand", "offHand"]) {
    const selected = loadout[hand]?.weapon;
    if (!selected && !weaponDamage) continue;
    const weapon = selected ?? settings[hand];
    const enchant = weaponEnchants[hand];
    const bonusDamage = weaponDamage + (enchant?.weaponDamage ?? 0);
    result[hand] = {
      ...weapon,
      minDamage: weapon.minDamage + bonusDamage,
      maxDamage: weapon.maxDamage + bonusDamage,
      ...(enchant?.crusader && { crusader: true }),
      poisonRank: settings[hand].poisonRank,
      frostbolt: weapon.frostbolt && (frostbolt ?? settings[hand].frostbolt ?? weapon.frostbolt),
    };
  }
  if (swordSkill) {
    const hand = ["mainHand", "offHand"].find((hand) => result[hand].type === "sword");
    // The attack tables share item skill bonuses when both weapons have the same type.
    if (hand) result[hand] = { ...result[hand], skillBonus: (result[hand].skillBonus ?? 0) + swordSkill };
  }
  if (bonuses.armorEnergize) result.armorEnergizePpm = armorEnergizePpm;
  if (numbingPainPpm !== undefined) result.numbingPainPpm = numbingPainPpm;
  if (bonuses.defiasJuggernaut && defiasProcPercent > 0) {
    result.defiasJuggernaut = { chance: defiasProcPercent / 100, swamp };
  }
  const trinkets = [loadout.trinket1, loadout.trinket2];
  if (trinkets.some((item) => item !== undefined)) {
    result.handOfJustice = trinkets.some((item) => item?.handOfJustice);
    result.heartOfWyrmthalak = trinkets.some((item) => item?.heartOfWyrmthalak) ? flameLash ?? {} : undefined;
    result.blackhandsBreadth = trinkets.some((item) => item?.blackhandsBreadth);
    result.adaptiveCombatAssistant = trinkets.some((item) => item?.adaptiveCombatAssistant);
  }
  return result;
}

export function gearComparison(settings, equipped, proposed, {
  target, forest, swamp = false, agilityPerCrit, armorEnergizePpm = ARMOR_ENERGIZE_REFERENCE_PPM,
  defiasProcPercent = 0, referenceStats, frostbolt, flameLash, numbingPainPpm,
}) {
  const targetIsDwarf = target === "dwarf";
  const targetIsOrc = target === "orc";
  const targetIsOgre = target === "ogre";
  const context = {
    humanoid: targetIsDwarf || targetIsOrc || targetIsOgre || target === "humanoid", elemental: target === "elemental", dragonkin: target === "dragonkin", forest,
  };
  const procSettings = { targetIsDwarf, targetIsOrc, targetIsOgre, armorEnergizePpm, defiasProcPercent, swamp, frostbolt, flameLash, numbingPainPpm };
  const before = loadoutStats(equipped, context, settings.enchants);
  const after = equipped === proposed ? before : loadoutStats(proposed, context, settings.enchants);
  const reference = referenceStats ?? before.stats;
  function build(loadout, bonuses) {
    const changes = Object.fromEntries(Object.keys(reference).map((key) => [key, bonuses.stats[key] - reference[key]]));
    const stats = withStatChanges(settings, changes, agilityPerCrit);
    return applyLoadout({ ...stats, attackPower: stats.attackPower + bonuses.conditionalAp }, loadout, bonuses, procSettings);
  }
  const baseline = build(equipped, before);
  const candidate = equipped === proposed ? baseline : build(proposed, after);
  const unmodeled = [...new Set([...before.unmodeled, ...after.unmodeled])];
  if ((before.defiasJuggernaut || after.defiasJuggernaut) && !defiasProcPercent) {
    unmodeled.push("Defias Juggernaut (enter a proc chance)");
  }
  return { baseline, candidate, unmodeled };
}
