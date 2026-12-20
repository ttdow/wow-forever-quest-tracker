// Run with Node 24. Use --check for a quick snapshot and weapon regression check.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { GEAR_ITEMS, GEAR_SLOTS, gearComparison } from '../../rogue-model/gear.js';
import { estimateDamage } from '../../rogue-model/simulator.js';

const path = new URL('../../data/rogue-bis.json', import.meta.url);
const data = JSON.parse(readFileSync(path, 'utf8'));
const extra = JSON.parse(readFileSync(new URL('bis-items.json', import.meta.url), 'utf8'));
const character = JSON.parse(readFileSync(new URL('../../rogue-model/character.json', import.meta.url), 'utf8'));
const items = new Map(GEAR_ITEMS.map(item => [item.id, item]));
// Some candidates have only been listed in the tracker. Prefer the simulator's
// item definition if one is added for any of these IDs later.
for (const [id, stats] of Object.entries(extra)) {
  if (!items.has(id)) items.set(id, { id, ...stats, unique: true, name: data.items[id].name });
}

const settings = {
  level: 60, targetDefense: data.boss.defense, armour: data.boss.armour,
  duration: data.boss.seconds, position: 'behind', strikeRank: 'VIII',
  eviscerateRank: 'VIII', evisceratePoints: 2, shankRank: 'II',
  sliceAndDiceRank: 'II', sliceAndDicePoints: 1, cooldownTiming: 'align',
  cooldowns: { adrenalineRush: true, bladeFlurry: true, elunesLight: true },
  enchants: character.enchants,
  talents: {
    ...character.talents, weaponExpertise: 2, malice: 5, lethality: 2, vigor: 2, coldBlood: 1,
    composure: 2, improvedSprint: 2, endurance: 2, deflection: 1,
  },
};
// The Gain column follows the simulator's default equipment, independent of saved browser swaps.
let nextSlot = 0;
for (const slot of data.slots) {
  const reference = GEAR_SLOTS.slice(nextSlot, nextSlot + slot.reference.length).map(({ id }) => character.gear[id]);
  if (process.argv.includes('--check')) assert.deepEqual(slot.reference, reference);
  slot.reference = reference;
  nextSlot += reference.length;
}
const ranks = { I: 'VI', D: 'deadly:IV' };
const pairs = ['II', 'ID', 'DI', 'DD'];
const cache = new Map();
const rend = data.dalRend;

function scores(set, swapSlot, replacement) {
  // Both Dal'Rend rows evaluate the same loadout. gearComparison owns the two-piece bonus.
  const paired = swapSlot && replacement[0] === rend[swapSlot.name];
  const ids = data.slots.flatMap(slot => {
    if (paired && rend[slot.name]) return [rend[slot.name]];
    return slot === swapSlot ? replacement : slot[set];
  });
  const key = ids.join(',');
  if (cache.has(key)) return cache.get(key);
  assert.equal(ids.length, GEAR_SLOTS.length);
  const gear = Object.fromEntries(GEAR_SLOTS.map(({ id }, i) => {
    assert.ok(items.has(ids[i]), 'Missing simulator stats for ' + ids[i]);
    return [id, items.get(ids[i])];
  }));
  if (gear.mainHand === gear.offHand && gear.mainHand.unique) return null;
  const sheet = gearComparison(settings, gear, gear, { target: 'generic' }).baseline;
  if (paired) {
    const unpaired = { ...gear, offHand: { ...gear.offHand, set: undefined } };
    const withoutBonus = gearComparison(settings, unpaired, unpaired, { target: 'generic' }).baseline;
    assert.equal(sheet.attackPower - withoutBonus.attackPower, 50, "Dal'Rend must grant exactly 50 AP");
  }
  // Flamebreak gives 33 Agility for 30 seconds. Replace the original 22 Agility estimate.
  if ([gear.trinket1, gear.trinket2].some(item => item.id === '280071')) {
    const adjustment = 33 * Math.min(1, 30 / settings.duration) - extra['280071'].agility;
    sheet.attackPower += adjustment;
    sheet.crit += adjustment * 0.0345;
  }
  const result = {};
  for (const pair of pairs) {
    const { expectedDps } = estimateDamage({
      ...sheet,
      mainHand: { ...sheet.mainHand, poisonRank: ranks[pair[0]] },
      offHand: { ...sheet.offHand, poisonRank: ranks[pair[1]] },
    });
    assert.ok(Number.isFinite(expectedDps));
    result[pair] = Number(expectedDps.toFixed(5));
  }
  cache.set(key, result);
  return result;
}

const best = scores => scores ? Math.max(...Object.values(scores)) : -Infinity;
const check = process.argv.includes('--check');
for (const set of ['target', 'reference']) {
  const calculated = scores(set);
  if (check) assert.deepEqual(data[set + 'Dps'], calculated);
  data[set + 'Dps'] = calculated;
}
for (const slot of data.slots) {
  for (const option of slot.options) {
    if (check) {
      for (const values of [option.bisDps, option.referenceDps]) {
        if (values) assert.ok(pairs.every(pair => Number.isFinite(values[pair])));
      }
      const checkOffHand = slot.name === 'Off hand' && ['279259', '13368', '280012', '22384'].includes(option.items[0]);
      if (!checkOffHand && option.items[0] !== rend[slot.name]) continue;
    }
    const bis = scores('target', slot, option.items);
    const reference = scores('reference', slot, option.items);
    if (check) {
      assert.deepEqual(option.bisDps, bis);
      assert.deepEqual(option.referenceDps, reference);
    }
    option.bisDps = bis;
    option.referenceDps = reference;
  }
  slot.options.sort((a, b) => best(b.bisDps) - best(a.bisDps));
  assert.deepEqual(slot.options[0].bisDps, data.targetDps, 'Revisit BiS equipment for ' + slot.name);
  const equipped = slot.options.find(o => o.items.toSorted().join() === slot.reference.toSorted().join());
  assert.deepEqual(equipped.referenceDps, data.referenceDps);
}
const [sacredCharge, tribalGuardian] = Object.entries(rend).map(([name, id]) =>
  data.slots.find(slot => slot.name === name).options.find(option => option.items[0] === id));
assert.deepEqual(sacredCharge.bisDps, tribalGuardian.bisDps);
assert.deepEqual(sacredCharge.referenceDps, tribalGuardian.referenceDps);

// Keep item tooltips and individual score rows compact for review.
function format(value, key = '', indent = '') {
  if (key === 'slots' || key === 'options') {
    const rows = value.map(row => indent + '  ' + format(row, key === 'slots' ? 'slot' : 'option', indent + '  '));
    return '[\n' + rows.join(',\n') + '\n' + indent + ']';
  }
  if (!['', 'slot', 'items', 'boss'].includes(key)) {
    return JSON.stringify(value).replace(/":/g, '": ').replace(/,(?=")/g, ', ');
  }
  const entries = Object.entries(value).map(([name, entry]) =>
    indent + '  ' + JSON.stringify(name) + ': ' + format(entry, name, indent + '  '));
  return '{\n' + entries.join(',\n') + '\n' + indent + '}';
}
const json = format(data);
assert.deepEqual(JSON.parse(json), data);
if (!check) writeFileSync(path, json + '\n');
console.log(check ? 'Poison rankings verified.' : 'Poison rankings updated.');
