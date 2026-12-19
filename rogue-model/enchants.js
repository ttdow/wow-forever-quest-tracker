const arcanums = [
  { key: "voracity", name: "Lesser Arcanum of Voracity", item: 11647, stats: "8 Agility", source: "Libram quest", agility: 8 },
  { key: "rapidity", name: "Arcanum of Rapidity", item: 18329, stats: "1% haste", source: "Dire Maul libram", meleeHaste: 0.01 },
];

const armorKits = [
  { key: "forcefulRuggedKit", name: "Forceful Rugged Armor Kit", item: 252488, stats: "10 Attack Power and 40 armour", source: "Leatherworking", attackPower: 10 },
  { key: "ruggedKit", name: "Rugged Armor Kit", item: 15564, stats: "5 Stamina and 40 armour", source: "Leatherworking", utility: true },
];

const merchantFavor = "Alynsia or Beneris · Merchant’s Favor";

const weapons = [
  { key: "crusader", name: "Crusader", spell: 20034, stats: "100 Strength for 15 sec on proc", source: "Enchanting", crusader: true },
  { key: "weaponAgility", name: "Agility", spell: 23800, stats: "15 Agility", source: "Timbermaw Hold", agility: 15 },
  { key: "superiorStriking", name: "Superior Striking", spell: 20031, stats: "+5 damage with this weapon", source: "Enchanting", weaponDamage: 5 },
];

export const ENCHANT_SLOTS = [
  { id: "head", name: "Head", options: arcanums },
  { id: "neck", name: "Neck", options: [
    { key: "neckAgility", name: "Agility", item: 249504, stats: "5 Agility", source: merchantFavor, agility: 5 },
    { key: "neckStrength", name: "Strength", item: 249496, stats: "5 Strength", source: merchantFavor, strength: 5 },
  ] },
  { id: "shoulders", name: "Shoulders", options: [
    { key: "dawn", name: "Chromatic Mantle of the Dawn", item: 18182, stats: "5 to all resistances", source: "Argent Dawn", utility: true },
  ] },
  { id: "back", name: "Cloak", options: [
    { key: "cloakAgilityForever", name: "Agility", item: 274399, stats: "5 Agility", source: merchantFavor, agility: 5 },
    { key: "cloakAgility", name: "Lesser Agility", spell: 13882, stats: "3 Agility", source: "Enchanting", agility: 3 },
  ] },
  { id: "chest", name: "Chest", options: [
    { key: "greaterStats", name: "Greater Stats", spell: 20025, stats: "4 to all attributes", source: "Enchanting", strength: 4, agility: 4 },
    ...armorKits,
  ] },
  { id: "wrists", name: "Bracers", options: [
    { key: "bracerSuperiorAgility", name: "Superior Agility", item: 249524, stats: "9 Agility", source: "Thuzadin Acolyte · Stratholme", agility: 9 },
    { key: "bracerGreaterAgility", name: "Greater Agility", item: 249514, stats: "7 Agility", source: "Deadwood Gardener · Felwood", agility: 7 },
    { key: "superiorStrength", name: "Superior Strength", spell: 20010, stats: "9 Strength", source: "Enchanting", strength: 9 },
  ] },
  { id: "hands", name: "Gloves", options: [
    { key: "greaterAgility", name: "Greater Agility", spell: 20012, stats: "10 Agility", source: "Enchanting", agility: 10 },
    { key: "gloveSuperiorStrength", name: "Superior Strength", item: 274398, stats: "15 Strength", source: merchantFavor, strength: 15 },
    ...armorKits,
  ] },
  { id: "legs", name: "Legs", options: [...arcanums, ...armorKits] },
  { id: "feet", name: "Boots", options: [
    { key: "bootAgility", name: "Greater Agility", spell: 20023, stats: "7 Agility", source: "Enchanting", agility: 7 },
    ...armorKits,
    { key: "bootSpeed", name: "Speed", item: 289560, stats: "8% run speed", source: merchantFavor, utility: true },
    { key: "minorSpeed", name: "Minor Speed", spell: 13890, stats: "4% run speed", source: "Enchanting", utility: true },
  ] },
  { id: "ranged", name: "Ranged", options: [
    { key: "sniperScope", name: "Sniper Scope", item: 10548, stats: "+7 ranged damage", source: "Engineering", utility: true },
  ] },
  { id: "mainHand", name: "Main hand", options: weapons },
  { id: "offHand", name: "Off hand", options: [weapons[1], weapons[0], weapons[2]] },
];

const bySlot = new Map(ENCHANT_SLOTS.map(({ id, options }) => [id, options]));

export function slotEnchant(slot, key) {
  return bySlot.get(slot)?.find((option) => option.key === key);
}
