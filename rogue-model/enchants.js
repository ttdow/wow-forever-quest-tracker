const arcanums = [
  { key: "deathsEmbrace", name: "Death’s Embrace", item: 19784, stats: "28 AP · 1% dodge", source: "Zul’Gurub", attackPower: 28 },
  { key: "voracity", name: "Lesser Arcanum of Voracity", item: 11647, stats: "8 Agility", source: "Libram quest", agility: 8 },
  { key: "rapidity", name: "Arcanum of Rapidity", item: 18329, stats: "1% haste", source: "Dire Maul libram", meleeHaste: 0.01 },
];

const weapons = [
  { key: "crusader", name: "Crusader", spell: 20034, stats: "100 Strength for 15 sec on proc", source: "Enchanting", crusader: true },
  { key: "weaponAgility", name: "Agility", spell: 23800, stats: "15 Agility", source: "Timbermaw Hold", agility: 15 },
  { key: "superiorStriking", name: "Superior Striking", spell: 20031, stats: "+5 damage with this weapon", source: "Enchanting", weaponDamage: 5 },
];

export const ENCHANT_SLOTS = [
  { id: "head", name: "Head", options: arcanums },
  { id: "shoulders", name: "Shoulders", options: [
    { key: "scourge", name: "Might of the Scourge", item: 23548, stats: "26 AP · 1% crit", source: "Naxxramas · Sapphiron", attackPower: 26, crit: 1 },
    { key: "zandalar", name: "Zandalar Signet of Might", item: 20077, stats: "30 AP", source: "Zul’Gurub", attackPower: 30 },
    { key: "dawn", name: "Chromatic Mantle of the Dawn", item: 18182, stats: "5 to all resistances", source: "Argent Dawn · utility" },
  ] },
  { id: "back", name: "Cloak", options: [
    { key: "cloakAgility", name: "Lesser Agility", spell: 13882, stats: "3 Agility", source: "Enchanting", agility: 3 },
    { key: "subtlety", name: "Subtlety", spell: 25084, stats: "2% less threat", source: "Raid recipe · utility" },
  ] },
  { id: "chest", name: "Chest", options: [
    { key: "greaterStats", name: "Greater Stats", spell: 20025, stats: "4 to all attributes", source: "Enchanting", strength: 4, agility: 4 },
  ] },
  { id: "wrists", name: "Bracers", options: [
    { key: "superiorStrength", name: "Superior Strength", spell: 20010, stats: "9 Strength", source: "Enchanting", strength: 9 },
  ] },
  { id: "hands", name: "Gloves", options: [
    { key: "superiorAgility", name: "Superior Agility", spell: 25080, stats: "15 Agility", source: "Raid recipe", agility: 15 },
    { key: "greaterAgility", name: "Greater Agility", spell: 20012, stats: "10 Agility", source: "Enchanting", agility: 10 },
  ] },
  { id: "legs", name: "Legs", options: arcanums },
  { id: "feet", name: "Boots", options: [
    { key: "bootAgility", name: "Greater Agility", spell: 20023, stats: "7 Agility", source: "Enchanting", agility: 7 },
    { key: "minorSpeed", name: "Minor Speed", spell: 13890, stats: "4% run speed", source: "Enchanting · utility" },
  ] },
  { id: "mainHand", name: "Main hand", options: weapons },
  { id: "offHand", name: "Off hand", options: [weapons[1], weapons[0], weapons[2]] },
];

const bySlot = new Map(ENCHANT_SLOTS.map(({ id, options }) => [id, options]));

export function slotEnchant(slot, key) {
  return bySlot.get(slot)?.find((option) => option.key === key);
}
