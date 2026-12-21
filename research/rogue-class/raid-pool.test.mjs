import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { GEAR_ITEMS, gearComparison } from '../../rogue-model/gear.js';
import { BUILDS } from '../../rogue-model/builds.js';
import { estimateDamage } from '../../rogue-model/simulator.js';
import { expandRaidPool, raidItems } from './raid-pool.mjs';

const items = new Map(GEAR_ITEMS.map(i => [i.id, i]));
const weapons = { mainHand: items.get('22384'), offHand: items.get('279259') };
const scenario = { level: 60, targetDefense: 315, armour: 3731, position: 'behind',
  duration: 30, strikeRank: 'VIII', eviscerateRank: 'VIII', evisceratePoints: 2,
  rotationSamples: 16, trials: 10 };
const read = name => JSON.parse(readFileSync(new URL('../../data/' + name + '.json', import.meta.url)));

test('raid pool extends pre-raid options with legal weapon hands and distinct pairs', () => {
  const data = read('rogue-bis');
  assert.equal(new Set(raidItems.map(i => i.id)).size, raidItems.length);
  assert.deepEqual(new Set(raidItems.map(i => i.raid)), new Set(['The Barrow Deeps', 'Hyjal Summit', "Onyxia's Lair"]));
  expandRaidPool(data, new Map(items));
  const has = (name, id) => data.slots.find(s => s.name === name).options.some(o => o.items.includes(id));
  for (const item of raidItems) {
    assert.ok(data.slots.some(s => has(s.name, item.id)), item.name);
    if (item.weapon) {
      assert.equal(has('Main hand', item.id), item.slot !== 'Off Hand');
      assert.equal(has('Off hand', item.id), item.slot !== 'Main Hand');
    }
  }
  for (const slot of data.slots.filter(s => s.reference.length === 2)) {
    const pairs = slot.options.map(o => o.items.toSorted().join());
    assert.equal(new Set(pairs).size, pairs.length);
    assert.ok(slot.options.every(o => o.items[0] !== o.items[1]));
  }
});

test('Grimstitch bonuses apply at the right thresholds and discount only Eviscerate and Death Mark', () => {
  const tier = raidItems.filter(item => item.set === 'grimstitch');
  assert.equal(tier.length, 6);
  for (const { talents } of [BUILDS.combat, BUILDS.subtlety]) {
    const gear = { ...weapons };
    for (const [i, piece] of tier.entries()) {
      gear[piece.slot.toLowerCase()] = piece;
      const plain = Object.fromEntries(Object.entries(gear).map(([key, value]) => [key, { ...value, set: undefined }]));
      const compare = target => gearComparison({ ...scenario, talents }, plain, gear, { target });
      const { baseline, candidate } = compare('generic');
      assert.equal(candidate.attackPower - baseline.attackPower, i >= 3 ? 24 : 0);
      assert.ok(Math.abs(candidate.hit - baseline.hit - (i >= 1 ? 1 : 0)) < 1e-8);
      assert.equal(compare('humanoid').candidate.attackPower - candidate.attackPower, i >= 3 ? 36 : 0);
      const { encounter, rotation } = estimateDamage(candidate);
      const discount = i >= 4 ? 5 : 0;
      assert.equal(encounter.finishers[2].energyCost, (talents.flawlessExecution ? 20 : 35) - discount);
      if (talents.deathMark) {
        assert.equal(rotation.sub.mark.energyCost, 25 - discount);
        assert.equal(rotation.sub.rupture.energyCost, 25);
      }
    }
  }
});

test('Rumination retries misses only on the equipped hand and preserves a full attack table', () => {
  const offHand = raidItems.find(i => i.id === '278218');
  const control = { ...offHand, weapon: { ...offHand.weapon, retryMiss: false } };
  const { baseline, candidate } = gearComparison({ ...scenario, talents: BUILDS.combat.talents },
    { ...weapons, offHand: control }, { ...weapons, offHand }, {});
  const before = estimateDamage(baseline).attacks;
  const after = estimateDamage(candidate).attacks;
  assert.deepEqual(before[0].outcomes, after[0].outcomes);
  const miss = attack => attack.outcomes.find(row => row.name === 'Miss').probability;
  assert.ok(miss(after[1]) < miss(before[1]));
  assert.ok(miss(after[1]) > miss(before[1]) / 2);
  assert.ok(Math.abs(after[1].outcomes.reduce((sum, row) => sum + row.probability, 0) - 1) < 1e-10);
  const capped = estimateDamage({ ...candidate, hit: 100 });
  assert.equal(miss(capped.attacks[1]), 0);
});

test('raid ranking files share the pre-raid reference, but keep raid loot separate', () => {
  const base = read('rogue-bis');
  const raid = read('rogue-raid-bis');
  assert.deepEqual(raid.boss, { level: 63, defense: 315, armour: 3731, seconds: 180 });
  for (const item of raidItems) {
    assert.ok(!base.items[item.id]);
    assert.equal(raid.items[item.id].name, item.name);
  }
  for (const suffix of ['', '-venom', '-subtlety']) {
    const pre = read('rogue-bis' + suffix);
    const full = read('rogue-raid-bis' + suffix);
    assert.deepEqual(full.referenceDps, pre.referenceDps);
    assert.deepEqual(full.slots.map(s => s.reference), pre.slots.map(s => s.reference));
    assert.ok(Math.max(...Object.values(full.targetDps)) >= Math.max(...Object.values(pre.targetDps)));
    for (const slot of full.slots) {
      assert.deepEqual(slot.options[0].bisDps, full.targetDps);
      for (const option of slot.options) assert.ok(option.items.every(id => raid.items[id]));
    }
  }
});
