import { gearSetSummary } from '../../rogue-model/gear.js';
import { rogueBaseStats } from '../../rogue-model/character-stats.js';

export const armourNames = ['Head', 'Shoulders', 'Chest', 'Wrists', 'Hands', 'Waist', 'Legs', 'Feet'];
// Keep fractional percentage points in integer units when comparing stat totals.
const { agilityPerCrit } = rogueBaseStats(60);
const percentUnits = value => Math.round(value * 10000);

// Compare partial outfits only within identical set counts. A piece that looks
// weaker on its own may still complete a set in a later slot.
function dominates(a, b) {
  return a.ap >= b.ap && a.hit >= b.hit && a.crit >= b.crit &&
    a.expertise >= b.expertise && a.damage >= b.damage && a.haste >= b.haste && a.offHit >= b.offHit;
}

function retain(groups, key, outfit) {
  const group = groups.get(key) ?? [];
  if (group.some(other => dominates(other, outfit))) return;
  groups.set(key, group.filter(other => !dominates(outfit, other)).concat(outfit));
}

// Raid gear adds independent haste, off-hand hit and tier combinations. Bound
// the intermediate frontier with several stat tradeoffs per identical set state.
// Weights only select candidates. Published DPS comes from the encounter model.
function shortlist(group, depth) {
  if (!depth || group.length <= depth) return group;
  const weights = [[16, 16, 20, 20], [23, 13, 25, 19], [12, 24, 15, 18],
    [14, 13, 28, 15], [12, 12, 12, 12], [15, 15, 18, 32]];
  const selected = new Set();
  for (const [hit, crit, expertise, haste] of weights) {
    const score = o => o.ap + o.damage * 6 + (o.hit * hit + o.offHit * hit * 0.45 +
      o.crit * crit + o.haste * haste) / 10000 + o.expertise * expertise;
    for (const o of group.toSorted((a, b) => score(b) - score(a)).slice(0, depth)) selected.add(o);
  }
  return [...selected];
}

export function armourCandidates(slots, items, raid = false) {
  let outfits = [{ ids: [], sets: [], ap: 0, crit: 0, hit: 0, expertise: 0, damage: 0, haste: 0, offHit: 0 }];
  for (const name of armourNames) {
    const groups = new Map();
    const { options } = slots.find(slot => slot.name === name);
    for (const { items: [id] } of options) {
      const item = items.get(id);
      const agility = item.agility ?? 0;
      for (const prev of outfits) {
        const sets = item.set ? [...prev.sets, item.set].sort() : prev.sets;
        retain(groups, sets.join(), {
          ids: [...prev.ids, id], sets,
          ap: prev.ap + agility + (item.strength ?? 0) + (item.attackPower ?? 0),
          crit: prev.crit + percentUnits(agility / agilityPerCrit + (item.crit ?? 0)),
          hit: prev.hit + percentUnits(item.hit ?? 0),
          expertise: prev.expertise + (item.expertise ?? 0),
          haste: prev.haste + percentUnits(item.meleeHaste ?? 0),
          offHit: prev.offHit + percentUnits(item.offHandHit ?? 0),
          damage: prev.damage + (item.weaponDamage ?? 0),
        });
      }
    }
    outfits = [...groups.values()].flatMap(group => shortlist(group, raid ? 6 : 0));
  }
  const groups = new Map();
  for (const outfit of outfits) {
    const gear = Object.fromEntries(outfit.ids.map((id, i) => [armourNames[i], items.get(id)]));
    const bonuses = gearSetSummary(gear).flatMap(set => set.active);
    for (const bonus of bonuses) {
      outfit.ap += bonus.attackPower ?? 0;
      outfit.hit += percentUnits(bonus.hit ?? 0);
    }
    const key = [bonuses.some(b => b.armorEnergize), bonuses.some(b => b.swordSkill), bonuses.some(b => b.finisherDiscount)].join();
    retain(groups, key, outfit);
  }
  return [...groups.values()].flatMap(group => shortlist(group, raid ? 32 : 0));
}

// Always show the reference, the previous reference (with and without
// Devilsaur), and the full Darkmantle outfit even when they are dominated.
export function armourBenchmarks(slots, items) {
  const full = armourNames.map(name => {
    const slot = slots.find(s => s.name === name);
    return slot.options.find(o => items.get(o.items[0]).set === 'darkmantleAlternate').items[0];
  });
  const reference = armourNames.map(name => slots.find(s => s.name === name).reference[0]);
  const previous = { Head: '287019', Chest: '252483' };
  const old = ids => ids.map((id, i) => previous[armourNames[i]] ?? id);
  const six = full.map((id, i) => ['Hands', 'Legs'].includes(armourNames[i]) ? reference[i] : id);
  return [full, reference, six, old(full), old(six)];
}

export function armourLabel(ids, items) {
  const counts = new Map();
  for (const id of ids) {
    const set = items.get(id).set;
    if (set) counts.set(set, (counts.get(set) ?? 0) + 1);
  }
  const labels = { grimstitch: 'Grimstitch', darkmantleAlternate: 'Darkmantle', shadowcraft: 'Shadowcraft',
    devilsaur: 'Devilsaur', defias: 'Defias' };
  return Object.entries(labels).filter(([key]) => counts.get(key) >= 2)
    .map(([key, label]) => counts.get(key) + ' ' + label).join(' + ') || 'Mixed armour';
}
