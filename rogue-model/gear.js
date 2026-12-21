import { GUIDE_ITEMS } from "./gear-guides.js?v=11";
import { slotEnchant } from "./enchants.js?v=4";
import { rogueBaseStats } from "./character-stats.js?v=2";
import { meleeTalentBonuses } from "./simulator.js?v=51";

export const ARMOR_ENERGIZE_REFERENCE_PPM = 0.85;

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
  { id: "13358", icon: "inv_shoulder_24", name: "Wyrmtongue Shoulders", slot: "shoulders", agility: 23 },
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
  { id: "13209", icon: "inv_misc_armorkit_18", name: "Seal of the Dawn", slot: "trinket", unique: true, undeadAp: 78 },
  { id: "11815", icon: "inv_jewelry_talisman_01", name: "Hand of Justice", slot: "trinket", unique: true, attackPower: 12, handOfJustice: true },
  { id: "270275", icon: "inv_misc_coin_09", name: "Cleansed Vilebranch Medallion", slot: "trinket", unique: true, attackPower: 14, hit: 0.7, forestAp: 28 },
  {
    id: "280068", icon: "inv_misc_monsterclaw_01", name: "Bloody Claws of Attack", slot: "weapon", attackPower: 8, crit: 0.5,
    weapon: { type: "fist", minDamage: 73, maxDamage: 136, speed: 2.6, skillBonus: 1 },
  },
  {
    id: "13198", icon: "inv_gauntlets_11", name: "Hurd Smasher", slot: "weapon",
    weapon: { type: "fist", minDamage: 49, maxDamage: 93, speed: 1.8 },
  },
  {
    id: "14555", icon: "inv_sword_34", name: "Alcor’s Sunrazor", slot: "weapon", fireResistance: 10,
    weapon: { type: "dagger", minDamage: 41, maxDamage: 77, speed: 1.3, itemProc: "sunrazorFirebolt" },
  },
  {
    id: "19324", icon: "inv_sword_29", name: "The Lobotomizer", slot: "weapon", unique: true,
    weapon: { type: "dagger", minDamage: 54, maxDamage: 102, speed: 1.8, itemProc: "brainDamage" },
  },
  {
    id: "24222", icon: "inv_weapon_shortblade_18", name: "The Shadowfoot Stabber", slot: "weapon", attackPower: 18,
    weapon: { type: "dagger", minDamage: 47, maxDamage: 88, speed: 1.8 },
  },
  {
    id: "14024", icon: "inv_weapon_shortblade_16", name: "Frightalon", slot: "weapon", attackPower: 20,
    weapon: { type: "dagger", minDamage: 39, maxDamage: 73, speed: 1.4 },
  },
  {
    id: "12582", icon: "inv_weapon_shortblade_12", name: "Keris of Zul’Serak", slot: "weapon",
    weapon: { type: "dagger", minDamage: 49, maxDamage: 93, speed: 1.8, numbingPain: true },
  },
  {
    id: "810", icon: "inv_hammer_11", name: "Hammer of the Northern Wind", slot: "weapon", mainHandOnly: true,
    weapon: { type: "mace", minDamage: 58, maxDamage: 108, speed: 2.1, frostbolt: {} },
  },
  {
    id: "22384", icon: "inv_hammer_08", name: "Persuader", slot: "weapon", unique: true, hit: 1, crit: 1,
    weapon: { type: "mace", minDamage: 89, maxDamage: 167, speed: 2.8 },
  },
  {
    id: "13006", icon: "inv_hammer_17", name: "Mass of McGowan", slot: "weapon", mainHandOnly: true, strength: 10,
    weapon: { type: "mace", minDamage: 80, maxDamage: 149, speed: 2.8 },
  },
  {
    id: "5267", icon: "inv_weapon_shortblade_03", name: "Scarlet Kris", slot: "weapon", unique: true, agility: 10,
    weapon: { type: "dagger", minDamage: 43, maxDamage: 81, speed: 1.5 },
  },
  {
    id: "12794", icon: "inv_hammer_04", name: "Masterwork Stormhammer", slot: "weapon",
    weapon: { type: "mace", minDamage: 46, maxDamage: 86, speed: 1.6, itemProc: "stormhammerChainLightning" },
  },
  {
    id: "2244", icon: "inv_sword_18", name: "Krol Blade", slot: "weapon", mainHandOnly: true, strength: 7, crit: 1,
    weapon: { type: "sword", minDamage: 80, maxDamage: 149, speed: 2.8 },
  },
  {
    id: "279261", icon: "inv_mace_1h_raidhyjalc60_d_01", name: "Greenhammer", slot: "weapon", unique: true, agility: 8, hit: 1,
    weapon: { type: "mace", minDamage: 76, maxDamage: 142, speed: 2.3 },
  },
  {
    id: "279259", icon: "inv_sword_07", name: "Ironwood Blade", slot: "weapon", unique: true, strength: 8, hit: 1,
    weapon: { type: "sword", minDamage: 79, maxDamage: 148, speed: 2.4 },
  },
  {
    id: "6622", icon: "inv_sword_39", name: "Sword of Zeal", slot: "weapon", mainHandOnly: true,
    weapon: { type: "sword", minDamage: 81, maxDamage: 151, speed: 2.8, itemProc: "zeal" },
  },
  {
    id: "811", icon: "inv_axe_07", name: "Axe of the Deep Woods", slot: "weapon", mainHandOnly: true,
    weapon: { type: "axe", minDamage: 78, maxDamage: 146, speed: 2.7, itemProc: "deepWoodsWrath" },
  },
  {
    id: "280029", icon: "inv_axe_09", name: "Cinderedge Crescent", slot: "weapon", attackPower: 14, crit: 0.5,
    weapon: { type: "axe", minDamage: 69, maxDamage: 129, speed: 2.4 },
  },
  {
    id: "280012", icon: "inv_sword_35", name: "Talon of Tor’Rel", slot: "weapon", attackPower: 16, weaponDamage: 2,
    weapon: { type: "sword", minDamage: 52, maxDamage: 97, speed: 1.8 },
  },
  {
    id: "280021", icon: "spell_shadow_vampiricaura", name: "Tooth of the Matriarch", slot: "weapon", agility: 10, crit: 0.5,
    weapon: { type: "dagger", minDamage: 49, maxDamage: 92, speed: 1.7 },
  },
  { id: "18323", icon: "inv_weapon_bow_03", name: "Satyr’s Bow", slot: "ranged", attackPower: 4, hit: 1, elementalAp: 6 },
  // Stratholme Live
  { id: "13408", icon: "inv_weapon_halberd_05", name: "Soul Breaker", slot: "weapon", mainHandOnly: true,
    weapon: { type: "axe", minDamage: 42, maxDamage: 78, speed: 1.6, itemProc: "soulBreaker" } },
  { id: "13401", icon: "inv_misc_bone_elfskull_01", name: "The Cruel Hand of Timmy", slot: "weapon",
    weapon: { type: "mace", minDamage: 49, maxDamage: 93, speed: 1.8, itemProc: "handOfTimmy" } },
  { id: "276398", icon: "inv_hammer_11", name: "Scarlet Malice", slot: "weapon", attackPower: 16, undeadAp: 15,
    weapon: { type: "mace", minDamage: 63, maxDamage: 118, speed: 2.3 } },
  { id: "276419", icon: "inv_hammer_23", name: "Lightcrest Hammer", slot: "weapon",
    weapon: { type: "mace", minDamage: 66, maxDamage: 123, speed: 2.4, itemProc: "lightcrestSmite" } },
  { id: "276404", icon: "inv_hammer_02", name: "Masterwork Crimson Hammer", slot: "weapon", mainHandOnly: true,
    weapon: { type: "mace", minDamage: 44, maxDamage: 82, speed: 2.4 } },
  { id: "22404", icon: "inv_weapon_shortblade_16", name: "Willey’s Back Scratcher", slot: "weapon", mainHandOnly: true, attackPower: 16,
    weapon: { type: "fist", minDamage: 73, maxDamage: 136, speed: 2.6 } },
  { id: "13380", icon: "inv_weapon_rifle_07", name: "Willey’s Portable Howitzer", slot: "ranged", attackPower: 10,
    weapon: { type: "gun", minDamage: 63, maxDamage: 118, speed: 2.9 } },
  { id: "13360", icon: "inv_weapon_shortblade_15", name: "Gift of the Elven Magi", slot: "weapon", mainHandOnly: true,
    weapon: { type: "dagger", minDamage: 29, maxDamage: 54, speed: 1.5 } },
  // Stratholme Undead
  { id: "13399", icon: "inv_gauntlets_11", name: "Gargoyle Shredder Talons", slot: "weapon", offHandOnly: true,
    weapon: { type: "fist", minDamage: 51, maxDamage: 96, speed: 1.8, itemProc: "gargoyleRend" } },
  { id: "18729", icon: "inv_weapon_bow_12", name: "Screeching Bow", slot: "ranged",
    weapon: { type: "bow", minDamage: 70, maxDamage: 71, speed: 2.3 } },
  { id: "18738", icon: "inv_weapon_crossbow_04", name: "Carapace Spine Crossbow", slot: "ranged", agility: 5,
    weapon: { type: "crossbow", minDamage: 82, maxDamage: 124, speed: 3.3 } },
  { id: "18737", icon: "inv_axe_11", name: "Bone Slicing Hatchet", slot: "weapon", agility: 13, undeadAp: 9,
    weapon: { type: "axe", minDamage: 48, maxDamage: 90, speed: 1.7 } },
  { id: "13368", icon: "inv_weapon_shortblade_12", name: "Bonescraper", slot: "weapon", attackPower: 30,
    weapon: { type: "dagger", minDamage: 40, maxDamage: 74, speed: 1.4 } },
  { id: "13349", icon: "inv_mace_07", name: "Scepter of the Unholy", slot: "weapon", mainHandOnly: true,
    weapon: { type: "mace", minDamage: 46, maxDamage: 86, speed: 2.4 } },
  { id: "13361", icon: "inv_sword_12", name: "Skullforge Reaver", slot: "weapon",
    weapon: { type: "sword", minDamage: 72, maxDamage: 135, speed: 2.5, itemProc: "skullforgeBrand" } },
  { id: "13246", icon: "inv_sword_05", name: "Argent Avenger", slot: "weapon", unique: true, attackPower: 14, undeadAp: 12,
    weapon: { type: "sword", minDamage: 62, maxDamage: 117, speed: 2.2, itemProc: "argentAvenger" } },
  // Scholomance
  { id: "14487", icon: "inv_hammer_13", name: "Bonechill Hammer", slot: "weapon",
    weapon: { type: "mace", minDamage: 68, maxDamage: 127, speed: 2.4, itemProc: "bonechillFrostBlast" } },
  // Forever Rank 14 vendor weapons (item level 68).
  { id: "272693", icon: "inv_sword_11", name: "Premier Grand Marshal’s Longsword", slot: "weapon", attackPower: 21, crit: 0.5,
    weapon: { type: "sword", minDamage: 115, maxDamage: 173, speed: 2.9 } },
  { id: "272859", icon: "inv_sword_05", name: "Premier Grand Marshal’s Swiftblade", slot: "weapon", attackPower: 21, crit: 0.5,
    weapon: { type: "sword", minDamage: 71, maxDamage: 108, speed: 1.8 } },
  { id: "272839", icon: "inv_axe_24", name: "Premier Grand Marshal’s Handaxe", slot: "weapon", attackPower: 21, crit: 0.5,
    weapon: { type: "axe", minDamage: 115, maxDamage: 173, speed: 2.9 } },
  { id: "272847", icon: "inv_mace_13", name: "Premier Grand Marshal’s Punisher", slot: "weapon", attackPower: 21, crit: 0.5,
    weapon: { type: "mace", minDamage: 115, maxDamage: 173, speed: 2.9 } },
  { id: "272843", icon: "inv_weapon_shortblade_26", name: "Premier Grand Marshal’s Dirk", slot: "weapon", attackPower: 21, crit: 0.5,
    weapon: { type: "dagger", minDamage: 79, maxDamage: 120, speed: 2 } },
  { id: "272844", icon: "inv_weapon_shortblade_07", name: "Premier Grand Marshal’s Right Hand Blade", slot: "weapon", mainHandOnly: true, attackPower: 21, crit: 0.5,
    weapon: { type: "fist", minDamage: 115, maxDamage: 173, speed: 2.9 } },
  { id: "272845", icon: "ability_rogue_rupture", name: "Premier Grand Marshal’s Left Hand Blade", slot: "weapon", offHandOnly: true, attackPower: 21, crit: 0.5,
    weapon: { type: "fist", minDamage: 115, maxDamage: 173, speed: 2.9 } },
  { id: "272856", icon: "inv_weapon_shortblade_26", name: "Premier Grand Marshal’s Mageblade", slot: "weapon", mainHandOnly: true, crit: 0.5,
    unmodeled: "+96 spell damage and healing",
    weapon: { type: "dagger", minDamage: 46, maxDamage: 86, speed: 2 } },
  { id: "272857", icon: "inv_hammer_02", name: "Premier Grand Marshal’s Warhammer", slot: "weapon", mainHandOnly: true,
    unmodeled: "+60 spell damage and +180 healing",
    weapon: { type: "mace", minDamage: 67, maxDamage: 125, speed: 2.9 } },
  { id: "272841", icon: "inv_weapon_bow_12", name: "Premier Grand Marshal’s Bullseye", slot: "ranged", attackPower: 20,
    weapon: { type: "bow", minDamage: 55, maxDamage: 84, speed: 1.8 } },
  { id: "272842", icon: "inv_weapon_crossbow_04", name: "Premier Grand Marshal’s Repeater", slot: "ranged", attackPower: 20,
    weapon: { type: "crossbow", minDamage: 90, maxDamage: 135, speed: 2.9 } },
  { id: "272846", icon: "inv_weapon_rifle_08", name: "Premier Grand Marshal’s Hand Cannon", slot: "ranged", attackPower: 20,
    weapon: { type: "gun", minDamage: 90, maxDamage: 135, speed: 2.9 } },
  ...GUIDE_ITEMS,
];

const SET_BONUSES = {
  grimstitch: [
    { pieces: 2, hit: 1 },
    { pieces: 4, attackPower: 24, humanoidAp: 36 },
    { pieces: 5, finisherDiscount: 5 },
  ],
  eskhandar: [{ pieces: 2, humanoidAp: 30 }, { pieces: 3, crit: 1 }],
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

const CONDITIONAL_AP_LABELS = {
  humanoidAp: "vs. Humanoids",
  elementalAp: "vs. Elementals",
  dragonkinAp: "vs. Dragonkin",
  undeadAp: "vs. Undead",
  forestAp: "in Forest or Grassland",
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

function loadoutStats(loadout, enchants = {}) {
  const statKeys = Object.keys(GEAR_STATS);
  const items = Object.fromEntries(statKeys.map((key) => [key, 0]));
  const enchantStats = { ...items };
  const setStats = { ...items };
  const conditionalApKeys = Object.keys(CONDITIONAL_AP_LABELS);
  const conditionalAp = Object.fromEntries(conditionalApKeys.map((key) => [key, 0]));
  let weaponDamage = 0;
  let meleeHaste = 0;
  const weaponEnchants = {};
  let swordSkill = 0;
  let finisherDiscount = 0;
  let offHandHit = 0;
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
    for (const key of statKeys) {
      items[key] += item[key] ?? 0;
      enchantStats[key] += enchant?.[key] ?? 0;
    }
    meleeHaste += (enchant?.meleeHaste ?? 0) + (item.meleeHaste ?? 0);
    offHandHit += item.offHandHit ?? 0;
    if (enchant && item.weapon) weaponEnchants[slot] = enchant;
    for (const key of conditionalApKeys) conditionalAp[key] += item[key] ?? 0;
    weaponDamage += item.weaponDamage ?? 0;
    if (item.unmodeled) unmodeled.push(`${item.name} (${item.unmodeled})`);
    if (item.set) setCounts.set(item.set, (setCounts.get(item.set) ?? 0) + 1);
  }
  for (const [set, count] of setCounts) {
    for (const bonus of SET_BONUSES[set]) {
      if (count < bonus.pieces) continue;
      for (const key of statKeys) setStats[key] += bonus[key] ?? 0;
      swordSkill += bonus.swordSkill ?? 0;
      for (const key of conditionalApKeys) conditionalAp[key] += bonus[key] ?? 0;
      finisherDiscount += bonus.finisherDiscount ?? 0;
      armorEnergize ||= Boolean(bonus.armorEnergize);
      defiasJuggernaut ||= Boolean(bonus.defiasJuggernaut);
    }
  }
  return { items, enchantStats, setStats, conditionalAp, finisherDiscount, offHandHit, weaponDamage, weaponEnchants, meleeHaste, swordSkill, armorEnergize, defiasJuggernaut, unmodeled, setCounts };
}

function statContributions(base, talents, { items, enchantStats, setStats }) {
  const agility = base.agility + items.agility + enchantStats.agility + setStats.agility;
  const strength = base.strength + items.strength + enchantStats.strength + setStats.strength;
  return {
    attackPower: [
      ["Class attack power", base.classAttackPower],
      [`Strength (${strength})`, strength],
      [`Agility (${agility})`, agility],
      ["Flat attack power on gear", items.attackPower],
      ["Flat attack power on enchants", enchantStats.attackPower],
      ["Set bonuses", setStats.attackPower],
    ],
    hit: [
      ["Gear", items.hit],
      ["Enchants", enchantStats.hit],
      ["Set bonuses", setStats.hit],
      ["Precision", talents.hit],
    ],
    crit: [
      [`Agility (${agility})`, agility / base.agilityPerCrit],
      ["Flat crit on gear", items.crit],
      ["Flat crit on enchants", enchantStats.crit],
      ["Set bonuses", setStats.crit],
      ["Malice", talents.crit],
    ],
    expertise: [
      ["Gear", items.expertise],
      ["Enchants", enchantStats.expertise],
      ["Set bonuses", setStats.expertise],
      ["Weapon Expertise", talents.expertise],
    ],
  };
}

export function gearSetSummary(loadout) {
  const names = {
    shadowcraft: "Shadowcraft Armor",
    devilsaur: "Devilsaur Armor",
    dalRend: "Dal’Rend’s Arms",
    darkmantleQuest: "Darkmantle (quest)",
    darkmantleAlternate: "Darkmantle (alternate)",
    grimstitch: "Grimstitch Armor",
    eskhandar: "Spirit of Eskhandar",
    defias: "Defias Enforcer’s Garb",
  };
  const { setCounts } = loadoutStats(loadout);
  return [...setCounts].map(([set, pieces]) => ({
    name: names[set], pieces, active: SET_BONUSES[set].filter((bonus) => pieces >= bonus.pieces),
  }));
}

function applyLoadout(settings, loadout, bonuses, { targetIsDwarf, targetIsOrc, targetIsOgre, targetIsUndead, armorEnergizePpm, defiasProcPercent, swamp, frostbolt, flameLash, maelstrom, targetIsAquatic, numbingPainPpm }) {
  const { weaponDamage, weaponEnchants, meleeHaste, swordSkill } = bonuses;
  const result = { ...settings, targetIsDwarf, targetIsOrc, targetIsOgre, targetIsUndead, targetIsAquatic };
  result.meleeHaste = meleeHaste;
  result.finisherDiscount = bonuses.finisherDiscount;
  result.offHandHit = bonuses.offHandHit;
  for (const hand of ["mainHand", "offHand"]) {
    const weapon = loadout[hand]?.weapon;
    if (!weapon) throw new RangeError("Choose a main-hand and an off-hand weapon in Gear.");
    const enchant = weaponEnchants[hand];
    const bonusDamage = weaponDamage + (enchant?.weaponDamage ?? 0);
    result[hand] = {
      ...weapon,
      minDamage: weapon.minDamage + bonusDamage,
      maxDamage: weapon.maxDamage + bonusDamage,
      ...(enchant?.crusader && { crusader: true }),
      poisonRank: settings[hand]?.poisonRank,
      frostbolt: weapon.frostbolt && (frostbolt ?? weapon.frostbolt),
    };
  }
  if (swordSkill) {
    const hand = ["mainHand", "offHand"].find((hand) => result[hand].type === "sword");
    // The attack tables share item skill bonuses when both weapons have the same type.
    if (hand) result[hand] = { ...result[hand], skillBonus: (result[hand].skillBonus ?? 0) + swordSkill };
  }
  result.armorEnergizePpm = bonuses.armorEnergize ? armorEnergizePpm : 0;
  result.numbingPainPpm = numbingPainPpm;
  result.defiasJuggernaut = bonuses.defiasJuggernaut && defiasProcPercent > 0
    ? { chance: defiasProcPercent / 100, swamp } : undefined;
  const trinkets = [loadout.trinket1, loadout.trinket2];
  result.handOfJustice = trinkets.some((item) => item?.handOfJustice);
  result.heartOfWyrmthalak = trinkets.some((item) => item?.heartOfWyrmthalak) ? flameLash ?? {} : undefined;
  result.blackhandsBreadth = trinkets.some((item) => item?.blackhandsBreadth);
  result.maelstrom = trinkets.some((item) => item?.maelstrom) ? maelstrom ?? {} : undefined;
  result.adaptiveCombatAssistant = trinkets.some((item) => item?.adaptiveCombatAssistant);
  return result;
}

export function gearComparison(settings, equipped, proposed, {
  target, forest, swamp = false, armorEnergizePpm = ARMOR_ENERGIZE_REFERENCE_PPM,
  defiasProcPercent = 0, frostbolt, flameLash, maelstrom, numbingPainPpm,
}) {
  const targetIsDwarf = target === "dwarf";
  const targetIsOrc = target === "orc";
  const targetIsOgre = target === "ogre";
  const targetIsAquatic = target === "aquatic";
  const targetIsUndead = target === "undead";
  const context = {
    humanoidAp: targetIsDwarf || targetIsOrc || targetIsOgre || target === "humanoid",
    elementalAp: target === "elemental",
    dragonkinAp: target === "dragonkin",
    undeadAp: targetIsUndead,
    forestAp: forest,
  };
  const procSettings = { targetIsDwarf, targetIsOrc, targetIsOgre, targetIsUndead, armorEnergizePpm, defiasProcPercent, swamp, frostbolt, flameLash, maelstrom, targetIsAquatic, numbingPainPpm };
  const before = loadoutStats(equipped, settings.enchants);
  const after = equipped === proposed ? before : loadoutStats(proposed, settings.enchants);
  const base = rogueBaseStats(settings.level);
  const talents = meleeTalentBonuses(settings);
  function build(loadout, bonuses) {
    const sheetStatBreakdown = statContributions(base, talents, bonuses);
    const sheetStats = Object.fromEntries(Object.entries(sheetStatBreakdown).map(([key, rows]) => [
      key, rows.reduce((sum, [, value]) => sum + value, 0),
    ]));
    const apBonuses = Object.entries(bonuses.conditionalAp).flatMap(([key, amount]) => (
      amount ? [{ label: CONDITIONAL_AP_LABELS[key], amount, applies: context[key] }] : []
    ));
    const activeApBonuses = apBonuses.filter(({ applies }) => applies);
    const fightSettings = applyLoadout({
      ...settings, ...sheetStats,
      attackPower: activeApBonuses.reduce((total, { amount }) => total + amount, sheetStats.attackPower),
    }, loadout, bonuses, procSettings);
    return { sheetStats, sheetStatBreakdown, apBonuses, activeApBonuses, fightSettings };
  }
  const { sheetStats, sheetStatBreakdown, apBonuses, activeApBonuses, fightSettings: baseline } = build(equipped, before);
  const candidate = equipped === proposed ? baseline : build(proposed, after).fightSettings;
  const statBreakdown = activeApBonuses.length ? {
    ...sheetStatBreakdown,
    attackPower: [...sheetStatBreakdown.attackPower, ...activeApBonuses.map(({ label, amount }) => [`AP ${label}`, amount])],
  } : sheetStatBreakdown;
  const unmodeled = [...new Set([...before.unmodeled, ...after.unmodeled])];
  if ((before.defiasJuggernaut || after.defiasJuggernaut) && !defiasProcPercent) {
    unmodeled.push("Defias Juggernaut (enter a proc chance)");
  }
  return { baseline, candidate, sheetStats, sheetStatBreakdown, apBonuses, statBreakdown, unmodeled, agilityPerCrit: base.agilityPerCrit };
}
