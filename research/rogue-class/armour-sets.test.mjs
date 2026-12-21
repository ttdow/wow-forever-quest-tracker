import assert from 'node:assert/strict';
import test from 'node:test';
import { armourCandidates, armourNames } from './armour-sets.mjs';
import { GEAR_ITEMS, GEAR_SLOTS } from '../../rogue-model/gear.js';

test('keeps apparently weaker pieces until the full set bonus can be evaluated', () => {
  const items = new Map(GEAR_ITEMS.map(item => [item.id, item]));
  const slots = armourNames.map(name => {
    const slot = GEAR_SLOTS.find(s => s.name === name).id;
    const piece = GEAR_ITEMS.find(i => i.slot === slot && i.set === 'darkmantleAlternate');
    const options = [{ items: [piece.id] }];
    if (slot === 'hands' || slot === 'legs') {
      // Each lookalike beats one Devilsaur piece on AP and matches it on crit.
      const devil = GEAR_ITEMS.find(i => i.slot === slot && i.set === 'devilsaur');
      items.set(slot, { id: slot, attackPower: devil.attackPower + 1, crit: devil.crit });
      options.push({ items: [slot] }, { items: [devil.id] });
    }
    return { name, options };
  });
  const outfits = armourCandidates(slots, items);
  const pair = outfits.find(o => o.ids.includes('15063') && o.ids.includes('15062'));
  const plain = outfits.find(o => o.ids.includes('hands') && o.ids.includes('legs'));
  assert.equal(pair.hit - plain.hit, 20000);
  assert.equal(pair.ap - plain.ap, -2);
  assert.equal(pair.sets.filter(s => s === 'darkmantleAlternate').length, 6);
  assert.ok(!outfits.some(o => o.ids.includes('15063') !== o.ids.includes('15062')));
});
