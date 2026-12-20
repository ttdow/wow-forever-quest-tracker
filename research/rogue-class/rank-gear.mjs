// Node 24. Run with --build=combat, --build=venom or --build=subtlety.
// --check validates a saved snapshot. --baseline compares the two weapon pairs only.
import { BUILDS } from '../../rogue-model/builds.js';
import { Worker, workerData, parentPort } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { GEAR_ITEMS, GEAR_SLOTS, gearComparison } from '../../rogue-model/gear.js';
import { estimateDamage } from '../../rogue-model/simulator.js';

const build = process.argv.find(arg => arg.startsWith('--build='))?.slice(8) ?? 'combat';
assert.ok(Object.hasOwn(BUILDS, build));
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
  talents: BUILDS[build].talents,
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
const handNames = ['Main hand', 'Off hand'];
const hands = () => handNames.map(name => data.slots.find(slot => slot.name === name));
const rendIds = handNames.map(name => rend[name]);

function scores(set, swapSlot, replacement) {
  // Individual weapons must keep the comparison set's opposite hand.
  return scoreLoadout(data.slots.flatMap(slot => slot === swapSlot ? replacement : slot[set]));
}

function pairScores(set, weapons, disableBonus = false) {
  return scoreLoadout(data.slots.flatMap(slot => {
    const i = handNames.indexOf(slot.name);
    return i < 0 ? slot[set] : [weapons[i]];
  }), disableBonus);
}

function scoreLoadout(ids, disableBonus = false) {
  const key = JSON.stringify([ids, disableBonus]);
  if (cache.has(key)) return cache.get(key);
  assert.equal(ids.length, GEAR_SLOTS.length);
  const gear = Object.fromEntries(GEAR_SLOTS.map(({ id }, i) => {
    assert.ok(items.has(ids[i]), 'Missing simulator stats for ' + ids[i]);
    return [id, items.get(ids[i])];
  }));
  if (gear.mainHand === gear.offHand && gear.mainHand.unique) return null;
  const paired = gear.mainHand.id === rendIds[0] && gear.offHand.id === rendIds[1];
  const sheet = gearComparison(settings, gear, gear, { target: 'generic' }).baseline;
  if (disableBonus) {
    assert.ok(paired);
    const control = { ...gear, offHand: { ...gear.offHand, set: undefined } };
    const without = gearComparison(settings, control, control, { target: 'generic' }).baseline;
    assert.equal(sheet.attackPower - without.attackPower, 50, "Dal'Rend must grant exactly 50 AP");
    sheet.attackPower = without.attackPower;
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
const file = new URL('../../data/rogue-bis-' + build + '.json', import.meta.url);
const check = process.argv.includes('--check');
if (workerData) {
  data.slots.forEach((slot, i) => { slot.target = workerData.target[i]; });
} else if (build !== 'combat' && (check || existsSync(file))) {
  const snapshot = JSON.parse(readFileSync(file, 'utf8'));
  // Use the previous winning sets as search seeds, keeping today's candidate pool.
  if (check) {
    const pool = slot => slot.options.map(o => o.items.join()).sort();
    assert.equal(snapshot.slots.length, data.slots.length);
    snapshot.slots.forEach((slot, i) => {
      assert.equal(slot.name, data.slots[i].name);
      assert.deepEqual(slot.reference, data.slots[i].reference);
      assert.deepEqual(pool(slot), pool(data.slots[i]));
    });
    Object.assign(data, snapshot);
  } else {
    for (const slot of data.slots) {
      const previous = snapshot.slots.find(s => s.name === slot.name);
      if (slot.options.some(o => o.items.join() === previous?.target.join())) slot.target = previous.target;
    }
  }
}
if (process.argv.includes('--baseline')) {
  console.time(build);
  for (const set of ['reference', 'target']) {
    console.log(build, set, scores(set), 'Rend', pairScores(set, rendIds));
  }
  console.timeEnd(build);
  process.exit(0);
}
if (parentPort) {
  const { jobs, set } = workerData;
  parentPort.postMessage(jobs.map(([i, j]) => {
    const slot = data.slots[i];
    return [i, j, scores(set, slot, slot.options[j].items)];
  }));
} else {
  await generate();
}

async function rank(set, slots) {
  const jobs = slots.flatMap(slot => slot.options.map((_, j) => [data.slots.indexOf(slot), j]));
  const count = Math.min(14, availableParallelism(), jobs.length);
  const target = data.slots.map(s => s.target);
  const field = set === 'target' ? 'bisDps' : 'referenceDps';
  await Promise.all(Array.from({ length: count }, (_, k) => new Promise((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url), {
      argv: process.argv.slice(2), workerData: { set, target, jobs: jobs.filter((_, i) => i % count === k) },
    });
    worker.once('error', reject);
    worker.once('message', rows => {
      for (const [i, j, result] of rows) data.slots[i].options[j][field] = result;
      resolve();
    });
  })));
}
async function optimize() {
  let slots = data.slots;
  for (let pass = 0; pass < 10; pass++) {
    await rank('target', slots);
    const changes = [];
    const gain = best(pairScores('target', rendIds)) - best(scores('target'));
    if (gain > 0) changes.push([{ name: 'Weapon pairs' }, { items: rendIds }, gain]);
    for (const slot of slots) {
      const top = slot.options.toSorted((a,b) => best(b.bisDps) - best(a.bisDps))[0];
      const old = slot.options.find(o => o.items.toSorted().join() === slot.target.toSorted().join());
      if (best(top.bisDps) > best(old.bisDps)) changes.push([slot, top, best(top.bisDps) - best(old.bisDps)]);
    }
    console.log(build, pass, changes.map(([s,o,g]) => [s.name,o.items,g.toFixed(2)]));
    if (!changes.length) break;
    assert.ok(pass < 9, 'BiS search did not converge');
    // Re-evaluate the other slots after each change. This keeps set bonuses intact.
    const [slot, option] = changes.sort((a,b) => b[2] - a[2])[0];
    if (slot.name === 'Weapon pairs') {
      for (const s of data.slots) if (rend[s.name]) s.target = [rend[s.name]];
    } else slot.target = option.items;
    slots = data.slots.filter(s => s !== slot);
  }
  console.log(build, 'scoring reference swaps');
  await rank('reference', data.slots);
}
// Keep item tooltips and individual score rows compact for review.
function format(value, key = '', indent = '') {
  if (key === 'slots' || key === 'options' || key === 'weaponPairs') {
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

async function generate() {
  if (!check) await optimize();
  // These are three named comparisons, not a ranking of all possible pairs.
  const benchmarks = [hands().map(s => s.reference[0]), hands().map(s => s.target[0]), rendIds];
  const weaponPairs = benchmarks.filter((ids, i) => benchmarks.findIndex(p => p.join() === ids.join()) === i)
    .map(ids => ({
      items: ids,
      bisDps: pairScores('target', ids),
      referenceDps: pairScores('reference', ids),
      ...(ids.join() === rendIds.join() && { withoutBonusDps: pairScores('reference', ids, true) }),
    }));
  if (check) assert.deepEqual(data.weaponPairs, weaponPairs);
  data.weaponPairs = weaponPairs;
  for (const set of ['target', 'reference']) {
    const calculated = scores(set);
    if (check) assert.deepEqual(data[set + 'Dps'], calculated);
    data[set + 'Dps'] = calculated;
  }
  for (const slot of data.slots) {
    for (const option of slot.options) {
      if (!check) continue;
      for (const values of [option.bisDps, option.referenceDps]) {
        if (values) assert.ok(pairs.every(pair => Number.isFinite(values[pair])));
      }
      const checkOffHand = slot.name === 'Off hand' && ['279259', '13368', '280012', '22384'].includes(option.items[0]);
      if (!checkOffHand && option.items[0] !== rend[slot.name]) continue;
      const bis = scores('target', slot, option.items);
      const reference = scores('reference', slot, option.items);
      assert.deepEqual(option.bisDps, bis);
      assert.deepEqual(option.referenceDps, reference);
    }
    slot.options.sort((a, b) => best(b.bisDps) - best(a.bisDps));
    assert.deepEqual(slot.options[0].bisDps, data.targetDps, 'Revisit BiS equipment for ' + slot.name);
    const equipped = slot.options.find(o => o.items.toSorted().join() === slot.reference.toSorted().join());
    assert.deepEqual(equipped.referenceDps, data.referenceDps);
  }
  assert.ok(weaponPairs.every(p => best(p.bisDps) <= best(data.targetDps)), 'Revisit weapon pair');
  assert.deepEqual(weaponPairs[0].referenceDps, data.referenceDps);
  assert.ok(weaponPairs.some(p => p.withoutBonusDps && best(p.referenceDps) > best(p.withoutBonusDps)));

  const snapshot = build === 'combat' ? data : { targetDps: data.targetDps, referenceDps: data.referenceDps, slots: data.slots, weaponPairs };
  const json = format(snapshot);
  assert.deepEqual(JSON.parse(json), snapshot);
  if (!check) writeFileSync(build === 'combat' ? path : file, json + '\n');
  console.log(check ? 'Poison rankings verified.' : 'Poison rankings updated.');
}
