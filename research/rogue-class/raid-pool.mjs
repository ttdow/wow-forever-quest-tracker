import { readFileSync } from 'node:fs';
import { RAID_WEAPON_PROCS } from '../../rogue-model/simulator.js';

export const raidItems = JSON.parse(readFileSync(new URL('raid-items.json', import.meta.url)));
const labels = { strength: 'Strength', agility: 'Agility', attackPower: 'Attack power',
  hit: '% Hit', crit: '% Crit', expertise: '% Expertise', offHandHit: '% Off-hand hit' };

function tooltip(item) {
  const { name, raid, boss, weapon, slot, set, effect } = item;
  const stats = Object.entries(labels).filter(([key]) => item[key])
    .map(([key, label]) => '+' + item[key] + (label.startsWith('%') ? '' : ' ') + label);
  if (item.meleeHaste && !weapon) stats.push('+' + Number((100 * item.meleeHaste).toFixed(2)) + '% melee haste');
  const result = { name, source: [raid, boss].filter(Boolean).join(' · '), stats };
  if (weapon) {
    const { type, speed, minDamage, maxDamage, skillBonus, itemProc } = weapon;
    result.weapon = [slot + ' · ' + type, minDamage + '–' + maxDamage + ' damage · ' + speed +
      's · ' + ((minDamage + maxDamage) / (2 * speed)).toFixed(1) + ' DPS'];
    if (skillBonus) stats.push('+' + skillBonus + ' ' + type + ' skill');
    if (itemProc) result.effect = RAID_WEAPON_PROCS[itemProc].description + ' · estimated 1 PPM';
  }
  if (set === 'grimstitch') result.effect = 'Grimstitch · 2 pieces +1% hit · 4 pieces +24 AP · 5 pieces −5 Energy for Eviscerate and Death Mark';
  if (effect) result.effect = effect;
  return result;
}

export function expandRaidPool(data, items) {
  for (const item of raidItems) {
    const { id, slot } = item;
    if (data.items[id]) throw new Error('Raid item in pre-raid pool: ' + id);
    data.items[id] = tooltip(item);
    items.set(id, item);
    for (const row of data.slots) {
      if (slot === 'One-Hand' ? !['Main hand', 'Off hand'].includes(row.name)
        : row.name.toLowerCase() !== slot.toLowerCase()) continue;
      if (row.reference.length === 2) {
        // Pair with each earlier candidate once, including other raid drops.
        const others = new Set(row.options.flatMap(o => o.items));
        for (const other of others) row.options.push({ items: [other, id] });
      } else row.options.push({ items: [id] });
    }
  }
}
