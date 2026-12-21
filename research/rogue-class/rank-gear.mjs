// Node 24. Run with --build=combat, --build=venom or --build=subtlety.
// --raid adds the three raid loot tables. --check validates a saved snapshot. --baseline compares the two weapon pairs only.
import { armourNames, armourCandidates, armourBenchmarks, armourLabel } from './armour-sets.mjs';
import { expandRaidPool, raidItems } from './raid-pool.mjs';
import { BUILDS } from '../../rogue-model/builds.js';
import { Worker, workerData, parentPort } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { GEAR_ITEMS, GEAR_SLOTS, gearComparison } from '../../rogue-model/gear.js';
import { estimateDamage } from '../../rogue-model/simulator.js';

const build = process.argv.find(arg => arg.startsWith('--build='))?.slice(8) ?? 'combat';
assert.ok(Object.hasOwn(BUILDS, build));
const raid = process.argv.includes('--raid');
const snapshotPath = (raid, build) => new URL('../../data/rogue-' + (raid ? 'raid-' : '') +
  'bis' + (build === 'combat' ? '' : '-' + build) + '.json', import.meta.url);
const path = snapshotPath(raid, build);
const data = JSON.parse(readFileSync(snapshotPath(false, 'combat'), 'utf8'));
assert.deepEqual(data.boss, { level: 63, defense: 315, armour: 3731, seconds: 180 });
const extra = JSON.parse(readFileSync(new URL('bis-items.json', import.meta.url), 'utf8'));
const character = JSON.parse(readFileSync(new URL('../../rogue-model/character.json', import.meta.url), 'utf8'));
const items = new Map(GEAR_ITEMS.map(item => [item.id, item]));
// Some candidates have only been listed in the tracker. Prefer the simulator's
// item definition if one is added for any of these IDs later.
for (const [id, stats] of Object.entries(extra)) {
  if (!items.has(id)) items.set(id, { id, ...stats, unique: true, name: data.items[id].name });
}

if (raid) expandRaidPool(data, items);

const settings = {
  level: 60, targetDefense: data.boss.defense, armour: data.boss.armour,
  duration: data.boss.seconds, position: 'behind', strikeRank: 'VIII',
  eviscerateRank: 'VIII', evisceratePoints: 2, shankRank: 'II',
  sliceAndDiceRank: 'II', sliceAndDicePoints: 1, cooldownTiming: 'align',
  cooldowns: { adrenalineRush: true, bladeFlurry: true, elunesLight: true },
  enchants: character.enchants,
  talents: BUILDS[build].talents,
  ...(workerData?.screen && { rotationSamples: 192, trials: 64 }),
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

function loadoutKey(ids, disableBonus = false) {
  return JSON.stringify([ids, disableBonus]);
}

function scoreLoadout(ids, disableBonus = false) {
  const key = loadoutKey(ids, disableBonus);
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
// The raid pool extends the corresponding pre-raid build. Reuse scores only
// for identical reference loadouts, never for the optimized target.
if (!workerData && raid) {
  const pre = JSON.parse(readFileSync(snapshotPath(false, build), 'utf8'));
  pre.slots.forEach((slot, i) => {
    assert.deepEqual(slot.reference, data.slots[i].reference);
    data.slots[i].target = slot.target;
    for (const option of slot.options) {
      const ids = pre.slots.flatMap(s => s === slot ? option.items : s.reference);
      cache.set(loadoutKey(ids), option.referenceDps);
    }
  });
}
const check = process.argv.includes('--check');
if (!workerData && (raid || build !== 'combat') && (check || existsSync(path))) {
  const snapshot = JSON.parse(readFileSync(path, 'utf8'));
  // Use the previous winning sets as search seeds, keeping today's candidate pool.
  if (check) {
    if (raid && build === 'combat') assert.deepEqual(snapshot.boss, data.boss);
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
const bestRows = (rows, field) => rows.toSorted((a,b) => best(b[field]) - best(a[field]));
if (parentPort) {
  parentPort.postMessage(workerData.jobs.map(ids => scoreLoadout(ids)));
} else {
  await generate();
}

async function evaluate(loadouts, screen = false) {
  const pending = new Map();
  for (const ids of loadouts) {
    const key = loadoutKey(ids);
    if (screen || !cache.has(key)) pending.set(key, ids);
  }
  const jobs = [...pending.entries()];
  const results = screen ? new Map() : cache;
  const count = Math.min(14, availableParallelism(), jobs.length);
  await Promise.all(Array.from({ length: count }, (_, k) => new Promise((resolve, reject) => {
    const batch = jobs.filter((_, i) => i % count === k);
    const worker = new Worker(new URL(import.meta.url), {
      argv: process.argv.slice(2), workerData: { screen, jobs: batch.map(([, ids]) => ids) },
    });
    worker.once('error', reject);
    worker.once('message', rows => {
      rows.forEach((result, i) => results.set(batch[i][0], result));
      resolve();
    });
  })));
  return loadouts.map(ids => results.get(loadoutKey(ids)));
}

async function rank(set, slots) {
  const swaps = slots.flatMap(slot => slot.options.map(option => ({ slot, option })));
  const rows = await evaluate(swaps.map(({ slot, option }) =>
    data.slots.flatMap(s => s === slot ? option.items : s[set])));
  const field = set === 'target' ? 'bisDps' : 'referenceDps';
  swaps.forEach(({ option }, i) => { option[field] = rows[i]; });
}

function armourIds(set) {
  return armourNames.map(name => data.slots.find(s => s.name === name)[set][0]);
}

function withArmour(set, ids) {
  return data.slots.flatMap(slot => {
    const index = armourNames.indexOf(slot.name);
    return index < 0 ? slot[set] : [ids[index]];
  });
}

async function rankArmour(candidates) {
  const benchmarks = armourBenchmarks(data.slots, items);
  const finalists = [...benchmarks, armourIds('target')];
  for (const set of ['target', 'reference']) {
    const screening = await evaluate(candidates.map(c => withArmour(set, c.ids)), true);
    const ranked = candidates.map(({ ids }, i) => ({ ids, score: screening[i] }));
    for (const { ids } of bestRows(ranked, 'score').slice(0, 24)) finalists.push(ids);
  }
  const unique = [...new Map(finalists.map(ids => [ids.join(), ids])).values()];
  const bis = await evaluate(unique.map(ids => withArmour('target', ids)));
  const gain = await evaluate(unique.map(ids => withArmour('reference', ids)));
  const rows = unique.map((ids, i) => ({
    items: ids, label: armourLabel(ids, items), bisDps: bis[i], referenceDps: gain[i],
  }));
  const chosen = new Set([...bestRows(rows, 'bisDps').slice(0, 5),
    ...bestRows(rows, 'referenceDps').slice(0, 5), ...rows.slice(0, benchmarks.length)]);
  return bestRows([...chosen], 'bisDps');
}

// Start close to a raid optimum before the full coordinate search. Screen
// jewellery, weapons and other non-tier slots together, then retest leaders.
async function seedRaid(candidates) {
  const slots = data.slots.filter(s => !armourNames.includes(s.name));
  const swaps = slots.flatMap(slot => slot.options.map(option => ({
    slot, option, ids: data.slots.flatMap(s => s === slot ? option.items : s.target),
  })));
  const screen = await evaluate(swaps.map(s => s.ids), true);
  swaps.forEach((s, i) => { s.score = screen[i]; });
  const leaders = slots.flatMap(slot => bestRows(swaps.filter(s => s.slot === slot), 'score').slice(0, 6));
  const full = await evaluate(leaders.map(s => s.ids));
  leaders.forEach((s, i) => { s.score = full[i]; });
  for (const slot of slots) {
    const other = hands().find(s => s !== slot);
    const eligible = leaders.filter(s => s.slot === slot && s.score && !(handNames.includes(slot.name) &&
      other.target[0] === s.option.items[0] && items.get(other.target[0]).unique));
    if (eligible.length) slot.target = bestRows(eligible, 'score')[0].option.items;
  }
  console.log(build, 'raid seed', data.slots.flatMap(s => s.target).join());
  const armour = await rankArmour(candidates);
  armourNames.forEach((name, i) => { data.slots.find(s => s.name === name).target = [armour[0].items[i]]; });
  return armour;
}

async function optimize() {
  const candidates = armourCandidates(data.slots, items, raid);
  console.log(build, 'screening', candidates.length, 'complete armour configurations per loadout');
  let slots = data.slots;
  let armour = raid ? await seedRaid(candidates) : undefined;
  for (let pass = 0; pass < 10; pass++) {
    if (!armour) armour = await rankArmour(candidates);
    console.log(build, 'best armour', armour[0].items.join(), best(armour[0].bisDps));
    // Refine a new raid seed cheaply before scoring the entire pool.
    const refine = raid && pass < 4;
    const shortlists = new Map();
    if (refine) {
      const ids = slots.flatMap(slot => slot.options.map(o => data.slots.flatMap(s => s === slot ? o.items : s.target)));
      const screen = await evaluate(ids, true);
      let i = 0;
      for (const slot of slots) {
        const pool = slot.options.map(o => ({ option: o, score: screen[i++] }));
        const leaders = bestRows(pool, 'score').slice(0, 4).map(e => e.option);
        const current = slot.options.find(o => o.items.join() === slot.target.join());
        shortlists.set(slot, slot.options);
        slot.options = [...new Set([...leaders, current])];
      }
    }
    await rank('target', slots);
    const changes = [];
    const armourGain = best(armour[0].bisDps) - best(scores('target'));
    if (armourGain > 0) changes.push([{ name: 'Armour sets' }, armour[0], armourGain]);
    const gain = best(pairScores('target', rendIds)) - best(scores('target'));
    if (gain > 0) changes.push([{ name: 'Weapon pairs' }, { items: rendIds }, gain]);
    for (const slot of slots) {
      const top = slot.options.toSorted((a,b) => best(b.bisDps) - best(a.bisDps))[0];
      const old = slot.options.find(o => o.items.toSorted().join() === slot.target.toSorted().join());
      if (best(top.bisDps) > best(old.bisDps)) changes.push([slot, top, best(top.bisDps) - best(old.bisDps)]);
    }
    console.log(build, pass, changes.map(([s,o,g]) => [s.name,o.items,g.toFixed(2)]));
    for (const [slot, options] of shortlists) slot.options = options;
    if (!changes.length && refine) {
      pass = 3;
      slots = data.slots;
      continue;
    }
    if (!changes.length) break;
    assert.ok(pass < 9, 'BiS search did not converge');
    // Re-evaluate the other slots after each change. This keeps set bonuses intact.
    const [slot, option] = changes.sort((a,b) => b[2] - a[2])[0];
    if (slot.name === 'Armour sets') {
      armourNames.forEach((name, i) => { data.slots.find(s => s.name === name).target = [option.items[i]]; });
    } else if (slot.name === 'Weapon pairs') {
      for (const s of data.slots) if (rend[s.name]) s.target = [rend[s.name]];
    } else slot.target = option.items;
    if (slot.name !== 'Armour sets') armour = null;
    // A shortlist leaves some options unscored. The first full sweep must
    // include even the slot changed on the last refinement pass.
    slots = refine && pass === 3 ? data.slots : data.slots.filter(s => s !== slot);
  }
  data.armourSets = armour;
  console.log(build, 'scoring reference swaps');
  await rank('reference', data.slots);
}
// Keep item tooltips and individual score rows compact for review.
function format(value, key = '', indent = '') {
  if (key === 'slots' || key === 'options' || key === 'weaponPairs' || key === 'armourSets') {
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

function verifySwap(slot, option) {
  const id = option.items[0];
  return (raid && ['280877', '278218', '17075'].includes(id)) || id === rend[slot.name] || (slot.name === 'Off hand' && ['279259', '13368', '280012', '22384'].includes(id));
}

async function generate() {
  if (!check) await optimize();
  const outfits = data.armourSets;
  const selected = new Set(outfits.map(row => row.items.join()));
  assert.equal(selected.size, outfits.length);
  for (const ids of armourBenchmarks(data.slots, items)) assert.ok(selected.has(ids.join()));
  for (const row of outfits) {
    assert.equal(row.items.length, armourNames.length);
    assert.equal(row.label, armourLabel(row.items, items));
    row.items.forEach((id, i) => {
      const slot = data.slots.find(s => s.name === armourNames[i]);
      assert.ok(slot.options.some(option => option.items[0] === id), 'Invalid armour item ' + id);
    });
  }
  if (check) {
    cache.clear();
    if (raid) {
      const pool = JSON.parse(readFileSync(snapshotPath(false, 'combat'), 'utf8'));
      expandRaidPool(pool, new Map());
      for (const item of raidItems) assert.deepEqual(data.items[item.id], pool.items[item.id]);
    }
    // Recompute all published outfits and a sample of single-slot comparisons in parallel.
    const checks = [];
    for (const set of ['target', 'reference']) {
      for (const row of outfits) checks.push(withArmour(set, row.items));
      for (const slot of data.slots) {
        for (const option of slot.options.filter(o => verifySwap(slot, o))) {
          checks.push(data.slots.flatMap(s => s === slot ? option.items : s[set]));
        }
      }
      for (const pair of data.weaponPairs) {
        checks.push(data.slots.flatMap(s => rend[s.name] ? [pair.items[handNames.indexOf(s.name)]] : s[set]));
      }
    }
    await evaluate(checks);
    for (const row of outfits) {
      assert.deepEqual(row.bisDps, scoreLoadout(withArmour('target', row.items)));
      assert.deepEqual(row.referenceDps, scoreLoadout(withArmour('reference', row.items)));
    }
  }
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
      if (!verifySwap(slot, option)) continue;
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
  assert.deepEqual(outfits[0].bisDps, data.targetDps);
  assert.deepEqual(outfits.find(row => row.items.join() === armourIds('reference').join()).referenceDps, data.referenceDps);
  assert.ok(weaponPairs.every(p => best(p.bisDps) <= best(data.targetDps)), 'Revisit weapon pair');
  assert.deepEqual(weaponPairs[0].referenceDps, data.referenceDps);
  assert.ok(weaponPairs.some(p => p.withoutBonusDps && best(p.referenceDps) > best(p.withoutBonusDps)));

  const snapshot = build === 'combat' ? data : { targetDps: data.targetDps, referenceDps: data.referenceDps, slots: data.slots, weaponPairs, armourSets: data.armourSets };
  const json = format(snapshot);
  assert.deepEqual(JSON.parse(json), snapshot);
  if (!check) writeFileSync(path, json + '\n');
  console.log(check ? 'Poison rankings verified.' : 'Poison rankings updated.');
}
