import test from 'node:test';
import assert from 'node:assert/strict';
import { BUILDS } from './builds.js';
import { TALENT_TREES } from './talent-data.js';
import { estimateDamage, simulate } from './simulator.js';
import { resolveSubtlety } from './subtlety.js';
import { GEAR_ITEMS, gearComparison } from './gear.js';
import { readFileSync } from 'node:fs';

const character = JSON.parse(readFileSync(new URL('./character.json', import.meta.url)));
const gear = Object.fromEntries(Object.entries(character.gear).map(([slot, id]) =>
  [slot, GEAR_ITEMS.find(item => item.id === id)]));
function settings(build) {
  return gearComparison({
    level: 60, armour: 3731, duration: 60, position: 'behind', targetDefense: 315,
    mainHand: { poisonRank: 'VI' }, offHand: { poisonRank: 'deadly:IV' },
    strikeRank: 'VIII', eviscerateRank: 'VIII', evisceratePoints: 2, shankRank: 'II',
    sliceAndDiceRank: 'II', sliceAndDicePoints: 1, talents: BUILDS[build].talents,
    cooldowns: { adrenalineRush: true, bladeFlurry: true, elunesLight: true },
    enchants: character.enchants, rotationSamples: 128, trials: 120,
  }, gear, gear, {}).baseline;
}
const row = (result, type) => result.attacks.find(a => a.type === type);

test('all three talent presets spend legal ranks and match the advertised trees', () => {
  for (const { name, talents } of Object.values(BUILDS)) {
    const split = TALENT_TREES.map(tree => {
      let used = 0;
      for (const t of tree.talents) {
        if (!talents[t.key]) continue;
        assert.ok(talents[t.key] <= t.maxRank);
        for (const req of t.requires ?? []) assert.ok(talents[req.key] >= req.rank);
        const lower = tree.talents.filter(a => a.row < t.row).reduce((n,a) => n + (talents[a.key] ?? 0), 0);
        assert.ok(lower >= t.requiredPoints, name + ' ' + t.key);
        used += talents[t.key];
      }
      return used;
    });
    assert.equal(split.reduce((a,b) => a+b), 51);
    assert.ok(name.endsWith(split.join('/')));
  }
});

test('Venom affects both coatings during Shank windows and never grants a passive bonus', () => {
  const hybrid = settings('venom');
  const without = { ...hybrid, talents: { ...hybrid.talents, venom: 0 } };
  for (const shankRank of ['', 'II']) {
    const on = simulate({ ...hybrid, shankRank });
    const off = simulate({ ...without, shankRank });
    assert.equal(on.energyCap, 110);
    assert.equal(on.effectiveArmour, 3731 * 0.97);
    assert.ok(!on.cooldownResults.some(c => c.name === 'Adrenaline Rush'));
    for (const type of ['poison', 'deadlyPoison']) {
      if (shankRank) assert.ok(row(on,type).expectedDps > row(off,type).expectedDps);
      else assert.equal(row(on,type).expectedDps, row(off,type).expectedDps);
    }
    const chance = 1 - row(on,'poison').outcomes[0].probability;
    assert.ok(shankRank ? chance > .20 && chance < .40 : Math.abs(chance - .20) < 1e-8);
    assert.equal(estimateDamage({ ...hybrid, shankRank }).expectedDps, on.expectedDps);
  }
});

test('Subtlety spends points on its own finishers and respects bleed immunity', () => {
  const sub = settings('subtlety');
  const result = simulate(sub);
  assert.equal(result.energyCap, 100);
  assert.equal(result.effectiveArmour, sub.armour * .91);
  assert.equal(result.sliceAndDice, undefined);
  assert.ok(!result.attacks.some(a => a.name.startsWith('Sinister Strike')));
  for (const type of ['hemorrhage','ghost','garrote','rupture','mark']) {
    assert.ok(row(result,type).expectedDps > 0, type);
    assert.ok(row(result,type).meanDps > 0, type);
  }
  assert.ok(Math.abs(result.expectedDps - result.attacks.reduce((s,r) => s + r.expectedDps,0)) < 1e-8);
  assert.equal(estimateDamage(sub).expectedDps, result.expectedDps);
  const immune = simulate({ ...sub, targetBleedImmune: true });
  assert.equal(row(immune,'garrote'), undefined);
  assert.equal(row(immune,'rupture'), undefined);
  assert.ok(row(immune,'mark').expectedDps > 0);
  assert.equal(row(simulate({ ...sub, duration: 5 }), 'mark').expectedDps, 0);
});

test('a critical bleed tick contributes double its actual damage to the mark', () => {
  const values = [];
  resolveSubtlety([{ type: 'mark', time: 0, stored: 0, points: 5, ap: 0, crit: 0 },
    { type: 'garrote', time: 1, ap: 0, crit: 20 }], 60, { opportunity: 0, bloodSplatter: 0 },
    (type, value) => values.push(value), () => .10);
  assert.equal(values[0], 218);
  assert.ok(Math.abs(values[1] - 218 * 2 * .6) < 1e-8);
});

test('Death Mark doubles bleed storage, caps the payout and cannot detonate after the kill', () => {
  const marks = [];
  const trigger = (time,stored) => ({ type:'mark', time, points:5, ap:1000, crit:20, stored });
  resolveSubtlety([trigger(0,0), {type:'garrote',time:10,ap:0}, trigger(200,100000), trigger(400,10)],
    450, { opportunity:0,bloodSplatter:0 }, (type,value) => { if (type==='mark') marks.push(value); });
  assert.equal(marks.length, 2);
  assert.ok(Math.abs(marks[0] - 109 * 2 * 0.60) < 1e-8);
  assert.equal(marks[1], (156 + 5 * 285) * 1.2 * 1.5);
});
