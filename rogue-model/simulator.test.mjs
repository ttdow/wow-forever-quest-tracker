import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { runEncounter } from "./encounter.js";
import { fitsGearSlot, gearComparison, GEAR_ITEMS, GEAR_SLOTS } from "./gear.js";
import { attackTable, DEADLY_POISON_RANKS, estimateDamage, INSTANT_POISON_RANKS, simulate } from "./simulator.js";

const item = (id) => GEAR_ITEMS.find((entry) => entry.id === id);
const weapons = { mainHand: item("280068"), offHand: item("13246") };
const settings = {
  level: 60, armour: 1000, duration: 60, position: "behind",
  strikeRank: "VIII", talents: {},
};

test("Premier Grand Marshal weapons use their Forever hand restrictions and offensive stats", () => {
  const pvp = GEAR_ITEMS.filter(entry => entry.name.startsWith("Premier Grand Marshal"));
  const eligible = id => pvp.filter(entry => fitsGearSlot(entry, GEAR_SLOTS.find(slot => slot.id === id)))
    .map(entry => entry.id).sort();
  const either = ["272693", "272839", "272843", "272847", "272859"];
  assert.equal(pvp.length, 12);
  assert.deepEqual(eligible("mainHand"), [...either, "272844", "272856", "272857"].sort());
  assert.deepEqual(eligible("offHand"), [...either, "272845"].sort());
  assert.deepEqual(eligible("ranged"), ["272841", "272842", "272846"]);

  const swords = { mainHand: item("272693"), offHand: item("272859"), ranged: item("272841") };
  const plain = { mainHand: { weapon: swords.mainHand.weapon }, offHand: { weapon: swords.offHand.weapon } };
  const { baseline, candidate } = gearComparison(settings, plain, swords, {});
  assert.equal(candidate.attackPower - baseline.attackPower, 62);
  assert.equal(candidate.crit - baseline.crit, 1);
  assert.equal(candidate.mainHand.speed, 2.9);
  assert.equal(candidate.offHand.speed, 1.8);
  const { attacks } = estimateDamage({ ...candidate, talents: { hackAndSlashRank: 5 } });
  assert.equal(attacks[0].procChance, 0.05);
  assert.equal(attacks[1].procChance, 0.05);
});

test("Onyxia gear is selectable and uses its weapon procs and creature bonuses", () => {
  const { instances } = JSON.parse(readFileSync(new URL("../data/drops.json", import.meta.url)));
  const drops = instances["Onyxia's Lair"].items;
  const slots = {
    "One-Hand": ["mainHand", "offHand"], "Main Hand": ["mainHand"], Thrown: ["ranged"],
    Neck: ["neck"], Back: ["back"], Wrist: ["wrists"], Hands: ["hands"], Waist: ["waist"],
    Finger: ["ring1", "ring2"], Trinket: ["trinket1", "trinket2"],
  };
  const rewards = [["280877", ["head"]], ["18404", ["neck"]], ["18403", slots.Finger], ["18406", slots.Trinket]];
  const choices = drops.filter(drop => drop.rogueUsable && slots[drop.slot]).map(drop => [drop.id, slots[drop.slot]]);
  for (const [id, allowed] of [...choices, ...rewards]) {
    assert.equal(GEAR_ITEMS.filter(entry => entry.id === id).length, 1);
    assert.deepEqual(GEAR_SLOTS.filter(slot => fitsGearSlot(item(id), slot)).map(slot => slot.id), allowed);
  }

  const raidGear = { mainHand: item("17075"), offHand: item("17068"), neck: item("18205"), ranged: item("228165") };
  const sheet = target => gearComparison(settings, raidGear, raidGear, { target }).baseline;
  const baseline = sheet("generic");
  assert.equal(sheet("humanoid").attackPower - baseline.attackPower, 27);
  assert.equal(sheet("dragonkin").attackPower - baseline.attackPower, 27);
  const { attacks } = estimateDamage({ ...baseline, weaponProcRates: { viskag: 2, deathbringer: 3 } });
  for (const [hand, key, ppm] of [[0, "viskag", 2], [1, "deathbringer", 3]]) {
    const { speed } = hand === 0 ? baseline.mainHand : baseline.offHand;
    assert.equal(attacks[hand].itemProc.chance, ppm * speed / 60);
    assert.ok(attacks.find(attack => attack.type === key).expectedDps > 0);
  }
});

test("Dal'Rend adds 50 AP once and only with both swords equipped", () => {
  const ap = (mainHand, offHand) => {
    const gear = { mainHand, offHand };
    return gearComparison(settings, gear, gear, {}).baseline.attackPower;
  };
  const charge = item("12940");
  const guardian = item("12939");
  const unpaired = weapon => ({ ...weapon, set: undefined });
  assert.equal(ap(charge, weapons.offHand), ap(unpaired(charge), weapons.offHand));
  assert.equal(ap(weapons.mainHand, guardian), ap(weapons.mainHand, unpaired(guardian)));
  assert.equal(ap(charge, guardian) - ap(unpaired(charge), unpaired(guardian)), 50);
});

test("a gear swap rebuilds sheet stats, target bonuses and procs from the current loadout", () => {
  const equipped = { ...weapons, trinket1: item("13209"), trinket2: item("11815") };
  const scenario = {
    ...settings, attackPower: 999, hit: 99, crit: 99, expertise: 99,
    enchants: { mainHand: "weaponAgility", chest: "greaterStats" },
    talents: { precision: 3, malice: 5, weaponExpertise: 2 },
  };
  const { baseline, candidate, sheetStats } = gearComparison(scenario, equipped, weapons, { target: "undead" });
  // Level 60 Night Elf, two weapons, Hand of Justice and the occupied weapon enchant.
  assert.equal(sheetStats.attackPower, 100 + 77 + 135 + 8 + 14 + 12 + 15);
  assert.equal(sheetStats.hit, 3);
  assert.equal(sheetStats.expertise, 2);
  assert.equal(sheetStats.crit, (135 + 15) * 0.0345 + 0.5 + 5);
  assert.equal(baseline.attackPower, sheetStats.attackPower + 78 + 12);
  assert.equal(candidate.attackPower, baseline.attackPower - 78 - 12);
  assert.equal(candidate.handOfJustice, false);
  const rebuilt = gearComparison(baseline, weapons, weapons, { target: "other" }).baseline;
  assert.equal(rebuilt.attackPower, sheetStats.attackPower - 12);
  assert.equal(rebuilt.handOfJustice, false);
});

test("Slice and Dice alone keeps building past the minimum and striking at the cap", () => {
  const { baseline } = gearComparison({
    ...settings, sliceAndDiceRank: "II", sliceAndDicePoints: 1, shankRank: "II",
    talents: { improvedSliceAndDice: 3, efficientStrikes: 2, flashOfSteel: 5 },
  }, weapons, weapons, {});
  const result = estimateDamage({ ...baseline, hit: 100, expertise: 100 });
  assert.equal(result.attacks[2].attempts, 22);
  assert.equal(result.sliceAndDice.casts, 3);
  assert.ok(result.sliceAndDice.uptime > 0.95);
});

test("Vigor alone sets maximum Energy even with an old saved 110 Energy setting", () => {
  for (const [vigor, cap] of [[0, 100], [1, 105], [2, 110]]) {
    const { baseline } = gearComparison({
      ...settings, energyCap: 110, talents: { vigor },
    }, weapons, weapons, {});
    assert.equal(estimateDamage(baseline).energyCap, cap);
    assert.equal(simulate(baseline).energyCap, cap);
  }
});

test("100 Energy and Vigor builds both spend remaining points on a final Eviscerate", () => {
  for (const vigor of [0, 1, 2]) {
    const { baseline } = gearComparison({
      // Four builders and a finisher cost 215 Energy without cost reductions.
      ...settings, talents: { vigor }, duration: 11.5, eviscerateRank: "VIII", evisceratePoints: 5,
    }, weapons, weapons, {});
    const result = estimateDamage({ ...baseline, hit: 100, expertise: 100 });
    assert.equal(result.energyCap, 100 + 5 * vigor);
    const finisher = result.attacks.find(({ type }) => type === "finisher");
    assert.equal(finisher.attempts, 1);
    assert.equal(finisher.averageComboPoints, 4);
  }
});

test("cleared talents remove specializations and stale overrides cannot change hand damage", () => {
  const { baseline } = gearComparison(settings, weapons, weapons, {});
  for (const rank of [0, 1, 2]) {
    const result = estimateDamage({
      ...baseline, offHandDamagePercent: 37, hackAndSlash: false,
      talents: { dualWieldSpecialization: rank, hackAndSlashRank: rank },
    });
    const expected = (62 + baseline.attackPower * 2.2 / 14) * (0.5 + rank * 0.25);
    assert.equal(result.attacks[1].min, expected);
    assert.equal(result.attacks[1].procChance, rank / 100);
    assert.equal(result.attacks[0].procChance, 0);
  }
});

test("Forever poison ranks use tooltip damage before AP and talents", () => {
  assert.deepEqual(INSTANT_POISON_RANKS.map(p => [p.minDamage, p.maxDamage]),
    [[16, 20], [25, 31], [35, 45], [54, 68], [74, 96], [91, 121]]);
  assert.deepEqual(DEADLY_POISON_RANKS.map(p => p.tickDamage), [8, 12, 19, 24, 31]);
});

function mixedPoisons(overrides = {}) {
  const { baseline } = gearComparison({
    ...settings, mainHand: { poisonRank: "VI" }, offHand: { poisonRank: "deadly:IV" }, ...overrides,
  }, weapons, weapons, {});
  const { attacks } = simulate(baseline);
  return [attacks.find(a => a.type === "poison"), attacks.find(a => a.type === "deadlyPoison")];
}

test("AP scales Instant procs and each stack of a Deadly tick before Vile Poisons", () => {
  const { baseline } = gearComparison({
    ...settings, mainHand: { poisonRank: "VI" }, offHand: { poisonRank: "deadly:IV" },
    talents: { vilePoisons: 5 }, poisonBaseCrit: 0,
  }, weapons, weapons, {});
  const at = attackPower => simulate({ ...baseline, attackPower }).attacks;
  const low = at(700);
  const high = at(800);
  for (const [type, delta] of [["poison", 1], ["deadlyPoison", 1.25]]) {
    const get = rows => rows.find(a => a.type === type);
    const difference = get(high).meanDamagePerLandedHit - get(low).meanDamagePerLandedHit;
    const stacks = get(low).periodic?.averageStacks ?? 1;
    assert.ok(Math.abs(difference - delta * 1.2 * stacks) < 1e-8);
  }
});

test("poison crit changes damage independently of application and stacking", () => {
  const normal = mixedPoisons({ poisonBaseCrit: 0 });
  const critical = mixedPoisons({ poisonBaseCrit: 100 });
  assert.deepEqual(normal[1].periodic, critical[1].periodic);
  for (const [index, source] of normal.entries()) {
    assert.ok(source.expectedDps > 0);
    assert.equal(source.attempts, critical[index].attempts);
    for (const key of ["expectedDps", "meanDps", "meanDamagePerLandedHit"]) {
      assert.ok(Math.abs(critical[index][key] / source[key] - 1.5) < 1e-9);
    }
  }
  for (const poisonBaseCrit of [NaN, -1, 101]) {
    assert.throws(() => mixedPoisons({ poisonBaseCrit }), /base poison crit/);
  }
});

test("effective resistance scales each poison independently, including Venom damage", () => {
  const scenario = { talents: { venom: 1, vilePoisons: 5 }, shankRank: "II", rotationSamples: 64, trials: 64 };
  const [instant, deadly] = mixedPoisons(scenario);
  const [resistedInstant, resistedDeadly] = mixedPoisons({ ...scenario, instantResisted: 48, deadlyResisted: 100 });
  assert.ok(instant.meanDps > 0 && deadly.meanDps > 0);
  assert.ok(Math.abs(resistedInstant.meanDps - instant.meanDps * 0.52) < 1e-8);
  assert.ok(Math.abs(resistedInstant.expectedDps - instant.expectedDps * 0.52) < 1e-8);
  assert.equal(resistedDeadly.meanDps, 0);
  assert.deepEqual(resistedDeadly.periodic, deadly.periodic);
  assert.deepEqual(resistedInstant.outcomes, instant.outcomes);
  assert.throws(() => mixedPoisons({ ...scenario, deadlyResisted: 101 }), /poison damage resisted/);
});

test("Cold Blood preserves avoidance and pays off only on the next eligible landed hit", () => {
  const { baseline } = gearComparison({
    ...settings, duration: 12, eviscerateRank: "VIII", evisceratePoints: 2,
    rotationSamples: 128, trials: 64, talents: { coldBlood: 1 },
  }, weapons, weapons, {});
  const ready = simulate(baseline);
  const disabled = simulate({ ...baseline, cooldowns: { coldBlood: false } });
  const unlearned = simulate({ ...baseline, talents: {}, cooldowns: { coldBlood: true } });
  const evis = result => result.attacks.find(row => row.type === "finisher");
  assert.deepEqual(disabled, unlearned);
  assert.equal(evis(ready).attempts, evis(disabled).attempts);
  assert.equal(evis(ready).outcomes[1].probability, evis(disabled).outcomes[1].probability);
  assert.ok(evis(ready).expectedDps > evis(disabled).expectedDps);
  assert.equal(ready.expectedDps, estimateDamage(baseline).expectedDps);
  assert.ok(ready.cooldownResults.find(row => row.name === "Cold Blood").casts > 0);

  const { encounter } = estimateDamage({ ...baseline, duration: 185, eviscerateRank: "" });
  const attempts = [];
  const { casts } = runEncounter(encounter, () => 0, (action, light, points, time, cold) => {
    if (cold) attempts.push(time);
    return time > 0;
  });
  assert.equal(casts.coldBlood, 2);
  assert.deepEqual(attempts.slice(0, 2), [0, 10]);
  assert.ok(attempts[2] >= 1800);
});

test("melee gaps retain existing Deadly stacks while target replacements reset them and combo points", () => {
  const overrides = { duration: 40, eviscerateRank: "VIII", evisceratePoints: 5, trials: 96, rotationSamples: 96 };
  const { baseline } = gearComparison({
    ...settings, ...overrides, mainHand: { poisonRank: "deadly:IV" }, offHand: { poisonRank: "deadly:IV" },
  }, weapons, weapons, {});
  const run = options => simulate({ ...baseline, ...options });
  const plain = run();
  const pause = run({ meleeInterruptions: { every: 10, length: 5 } });
  const replace = run({ targetSwitchSeconds: 2.5 });
  const both = run({ meleeInterruptions: { every: 10, length: 5 }, targetSwitchSeconds: 2.5 });
  const deadly = result => result.attacks.find(row => row.type === "deadlyPoison");
  assert.ok(pause.attacks[0].attempts < plain.attacks[0].attempts);
  assert.equal(replace.attacks[0].attempts, plain.attacks[0].attempts);
  assert.equal(both.attacks[0].attempts, pause.attacks[0].attempts);
  assert.ok(deadly(pause).attempts > 0 && deadly(pause).periodic.averageStacks > 1);
  for (const output of [replace, both]) {
    assert.equal(deadly(output).attempts, 0);
    assert.equal(output.attacks.find(row => row.type === "finisher").attempts, 0);
  }
  assert.throws(() => run({ meleeInterruptions: { every: 5, length: 5 } }), /downtime must be shorter/);
});

test("both poisons add Malice once and use live crit buffs at damage time", () => {
  const talents = { malice: 5, improvedPoisons: 5, vilePoisons: 5 };
  const checkCrit = ([instant, deadly], chance) => {
    const proc = instant.outcomes.find(o => o.name === "Critical poison proc");
    assert.ok(Math.abs(proc.probability - 0.30 * chance) < 1e-9);
    assert.ok(Math.abs(deadly.outcomes[1].probability - chance) < 1e-9);
  };
  checkCrit(mixedPoisons({ talents }), 0.12);
  const cooldowns = { elunesLight: true };
  checkCrit(mixedPoisons({ talents, cooldowns, duration: 12 }), 0.22);
  const [, long] = mixedPoisons({ talents, cooldowns, duration: 60 });
  assert.ok(long.outcomes[1].probability > 0.12 && long.outcomes[1].probability < 0.15);
  const [, short] = mixedPoisons({ duration: 2 });
  assert.equal(short.attempts, 0);
  assert.equal(short.expectedDps, 0);
  assert.equal(short.outcomes[1].probability, 0);
});

test("a mixed-poison comparison matches the sum of the simulated damage sources", () => {
  const { baseline } = gearComparison({
    ...settings, shankRank: "II", talents: { hackAndSlashRank: 5, flashOfSteel: 5 },
    mainHand: { poisonRank: "VI" }, offHand: { poisonRank: "deadly:IV" },
  }, weapons, weapons, { target: "undead" });
  const result = simulate(baseline);
  assert.equal(estimateDamage(baseline).expectedDps, result.expectedDps);
  assert.equal(result.attacks.reduce((sum, attack) => sum + attack.expectedDps, 0), result.expectedDps);
  for (const type of ["extraSwing", "poison", "deadlyPoison", "shank"]) {
    assert.ok(result.attacks.find((attack) => attack.type === type).expectedDps > 0);
  }
});

test("Maelstrom uses landed hits and each triggering hand's speed, independently of Flame Lash", () => {
  const card = item("19289");
  const heart = item("22321");
  const equipped = { ...weapons, trinket1: heart };
  const pair = { ...equipped, trinket2: card };
  const scenario = { ...settings, shankRank: "II", eviscerateRank: "VIII", talents: { hackAndSlashRank: 5 } };
  const { baseline, candidate } = gearComparison(scenario, equipped, pair, {});
  const lightning = (result) => result.attacks.find((attack) => attack.type === "maelstrom");
  const normal = estimateDamage(candidate);
  const proc = lightning(normal);
  assert.equal(lightning(estimateDamage(baseline)), undefined);
  assert.deepEqual(proc.baseRange, [200, 300]);
  const melee = normal.attacks.filter((a) => !["flameLash", "maelstrom"].includes(a.type));
  const procs = melee.reduce((sum, attack) => {
    const hand = attack.index === 1 || attack.type === "shank" ? candidate.offHand : candidate.mainHand;
    const landed = attack.outcomes.reduce((n, o) => n + (o.multiplier ? o.probability : 0), 0);
    return sum + attack.attempts * landed * hand.speed / 60;
  }, 0);
  assert.ok(Math.abs(proc.attempts - procs) < 1e-8);
  assert.ok(Math.abs(proc.expectedDps - procs * 250 * 1.075 / settings.duration) < 1e-8);
  const aquatic = gearComparison(scenario, { ...weapons, trinket1: card, trinket2: heart }, equipped,
    { target: "aquatic" }).baseline;
  assert.equal(lightning(simulate(aquatic)).expectedDps, 2 * lightning(simulate(candidate)).expectedDps);
  assert.equal(lightning(estimateDamage({ ...candidate, maelstrom: { ppm: 0 } })).expectedDps, 0);
  assert.throws(() => gearComparison(scenario, pair, { ...pair, trinket1: card }, {}), /only one Darkmoon/);
  assert.throws(() => estimateDamage({ ...candidate, maelstrom: { critPercent: 101 } }), /Maelstrom/);
});

test("The Lobotomizer is unique and Brain Damage uses its own hand and target armour", () => {
  const dagger = item("19324");
  const mh = { ...weapons, mainHand: dagger };
  const oh = { ...weapons, offHand: dagger };
  const scenario = { ...settings, shankRank: "II", eviscerateRank: "VIII" };
  const { baseline, candidate } = gearComparison(scenario, mh, oh, {});
  const proc = (result) => result.attacks.find((a) => a.type === "brainDamage");
  for (const [build, hand] of [[baseline, 0], [candidate, 1]]) {
    const result = estimateDamage(build);
    const effect = proc(result);
    assert.deepEqual(effect.baseRange, [200, 300]);
    assert.equal(result.attacks[hand].itemProc.chance, 0.4 * 1.8 / 60);
    assert.equal(result.attacks[1 - hand].itemProc, undefined);
    assert.equal(Boolean(result.attacks[2].itemProc), hand === 0);
    assert.equal(effect.damageMultiplier, result.damageAfterArmour);
    assert.ok(Math.abs(effect.expectedDps - 250 * effect.attempts * result.damageAfterArmour / build.duration) < 1e-8);
    assert.ok(proc(simulate(build)).meanDps > 0);
    assert.equal(proc(estimateDamage({ ...build, weaponProcRates: { brainDamage: 0 } })), undefined);
    const critical = proc(estimateDamage({ ...build, brainDamageCritPercent: 100, armour: 0 }));
    assert.ok(Math.abs(critical.meanDamagePerLandedHit - 375) < 1e-8);
  }
  assert.throws(() => gearComparison(settings, mh, { ...mh, offHand: dagger }, {}), /only one The Lobotomizer/);
});

test("Sunrazor can proc in either hand independently of Teebu’s Firebolt", () => {
  const dagger = item("14555");
  const mixed = { mainHand: item("1728"), offHand: dagger };
  const dual = { mainHand: dagger, offHand: dagger };
  const { baseline, candidate } = gearComparison(settings, mixed, dual, {});
  const proc = (result) => result.attacks.find((a) => a.type === "sunrazorFirebolt");
  const result = estimateDamage(baseline);
  assert.equal(result.attacks[1].itemProc.chance, 1.3 / 60);
  assert.deepEqual(proc(result).baseRange, [95, 116]);
  assert.equal(proc(result).damageMultiplier, 1);
  const disabled = estimateDamage({ ...baseline, weaponProcRates: { sunrazorFirebolt: 0 } });
  assert.equal(proc(disabled), undefined);
  assert.deepEqual(disabled.attacks.find((a) => a.type === "firebolt").baseRange, [140, 140]);
  const both = estimateDamage(candidate);
  for (const attack of both.attacks.slice(0, 3)) assert.equal(attack.itemProc.chance, 1.3 / 60);
  assert.ok(proc(both).attempts > proc(result).attempts);
  assert.ok(proc(simulate(candidate)).meanDps > 0);
  const critical = proc(estimateDamage({ ...candidate, sunrazorFireboltCritPercent: 100 }));
  assert.ok(Math.abs(critical.meanDamagePerLandedHit - 105.5 * 1.5) < 1e-8);
});

test("the Classic boss table distinguishes base skill and bonus skill", () => {
  const stats = { level: 60, targetDefense: 315, position: "front", expertise: 6.5, hit: 1, crit: 20 };
  for (const weaponSkill of [300, 305]) {
    const table = attackTable(stats, true, { weaponSkill });
    const outcome = (name) => table.find((entry) => entry.name === name);
    assert.equal(outcome("Glancing blow").probability, 0.4);
    assert.equal(outcome("Miss").probability, weaponSkill === 300 ? 0.27 : 0.24);
    assert.equal(outcome("Dodge").probability, 0);
    assert.equal(outcome("Parry").probability, 0.075);
    assert.ok(Math.abs(outcome("Glancing blow").multiplier - (weaponSkill === 300 ? 0.65 : 0.85)) < 1e-10);
  }
});

test("Shank rolls only off-hand Crusader and the triggering attack gets no bonus", () => {
  const { baseline } = gearComparison({ ...settings, shankRank: "II" }, weapons, weapons, {});
  // Before either auto, the opener lands at 0s and Shank at 1s.
  const result = simulate({
    ...baseline, duration: 2, hit: 100, expertise: 100,
    offHand: { ...baseline.offHand, crusader: true },
  });
  assert.equal(result.timedBuffs.mainCrusaderApplications, 0);
  const applications = result.timedBuffs.offCrusaderApplications;
  assert.ok(Math.abs(applications - 2.2 / 60) < 0.003);
  assert.equal(result.crusaderUptime[1], applications / 2);
  const shank = result.attacks.find((attack) => attack.type === "shank");
  assert.equal(shank.max, shank.baseRange[1]);
  assert.ok(result.attacks[2].max > result.attacks[2].baseRange[1]);
});

test("Shank can trigger an off-hand Flurry Axe before either autoattack", () => {
  const gear = { mainHand: item("22384"), offHand: item("871") };
  const { baseline } = gearComparison({ ...settings, shankRank: "II", duration: 1.2 }, gear, gear, {});
  const build = { ...baseline, hit: 100, expertise: 100 };
  const proc = result => result.attacks.find(attack => attack.type === "flurryAxe");
  const estimate = estimateDamage(build);
  assert.equal(estimate.attacks[0].attempts, 0);
  assert.equal(estimate.attacks[1].attempts, 0);
  assert.equal(estimate.attacks.find(attack => attack.type === "shank").attempts, 1);
  assert.equal(proc(estimate).attempts, 1.9 * build.offHand.speed / 60);
  assert.deepEqual(proc(estimate).baseRange, estimate.attacks[0].baseRange);

  const guaranteed = simulate({ ...build, weaponProcRates: { flurryAxe: 40 }, trials: 32 });
  assert.ok(proc(guaranteed).meanDps > 0);
  assert.equal(proc(estimateDamage({ ...build, weaponProcRates: { flurryAxe: 0 } })), undefined);
});

test("both Crusader buffs can overlap, refresh and expire independently", () => {
  const enchants = { mainHand: "crusader", offHand: "crusader" };
  const plain = { mainHand: weapons.mainHand, offHand: item("24222") };
  const { baseline } = gearComparison({ ...settings, enchants }, plain, plain, {});
  const result = simulate({ ...baseline, hit: 100, expertise: 100 });
  const [main, off] = result.crusaderUptime;
  assert.equal(result.crusaderAp, 100 * (main + off));
  assert.ok(main > off && off > 0);
  const swing = result.attacks[0];
  assert.equal(swing.min, swing.baseRange[0]);
  assert.equal(swing.max, swing.baseRange[1] + 200 * baseline.mainHand.speed / 14);
  // The off hand has exactly one eligible hit every 1.8 seconds.
  const p = baseline.offHand.speed / 60;
  let expectedUptime = 0;
  for (let tick = 0; tick < 600; tick++) {
    const activeRolls = Math.floor(tick / 18) - Math.max(0, Math.floor((tick - 150) / 18));
    expectedUptime += (1 - (1 - p) ** activeRolls) / 600;
  }
  assert.ok(Math.abs(off - expectedUptime) < 0.01);
});

test("Hack and Slash extra swings can proc main-hand Crusader", () => {
  const scenario = { ...settings, enchants: { mainHand: "crusader" }, talents: { hackAndSlashRank: 5 } };
  const { baseline } = gearComparison(scenario, weapons, weapons, {});
  const result = estimateDamage({ ...baseline, hit: 100, expertise: 100 });
  const attempts = result.attacks[0].attempts + result.attacks[2].attempts;
  const extra = result.attacks.find((attack) => attack.type === "extraSwing").attempts;
  const chance = baseline.mainHand.speed / 60;
  assert.ok(Math.abs(result.timedBuffs.mainCrusaderApplications - (attempts + extra) * chance) < 0.04);
});

test("the reference preset combines Dawn Armor and Assassin’s Waistguard with four Darkmantle and two Devilsaur", () => {
  const preset = JSON.parse(readFileSync(new URL("character.json", import.meta.url)));
  const gear = Object.fromEntries(Object.entries(preset.gear).map(([slot, id]) => [slot, item(id)]));
  assert.equal(Object.values(gear).filter(Boolean).length, 17);
  const scenario = { ...settings, enchants: preset.enchants, talents: preset.talents };
  const { baseline, sheetStats, candidate } = gearComparison(scenario, gear, { ...gear, ranged: null }, {});
  assert.deepEqual(sheetStats, { attackPower: 699, hit: 13.3, crit: 18.799, expertise: 1 });
  assert.equal(gear.chest.id, "252483");
  assert.equal(gear.waist.id, "272395");
  const previous = { ...gear, chest: item("226825"), waist: item("226832") };
  const { baseline: six } = gearComparison(scenario, previous, previous, {});
  assert.equal(six.attackPower, baseline.attackPower + 40);
  const full = { ...previous, hands: item("226828"), legs: item("226827") };
  const { candidate: eight } = gearComparison(scenario, gear, full, {});
  assert.equal(eight.attackPower, six.attackPower - 17);
  assert.equal(eight.hit, six.hit - 1.5);
  assert.equal(eight.armorEnergizePpm, baseline.armorEnergizePpm);
  assert.equal(baseline.attackPower - candidate.attackPower, 22);
  assert.deepEqual(baseline.mainHand, candidate.mainHand);
  assert.equal(baseline.armorEnergizePpm, 0.85);
  assert.ok(baseline.mainHand.crusader && baseline.offHand.crusader && baseline.handOfJustice && baseline.heartOfWyrmthalak);
  const shadowcraft = Object.fromEntries(GEAR_ITEMS.filter(x => x.set === "shadowcraft").slice(0, 5).map(x => [x.slot, x]));
  const five = { ...weapons, ...shadowcraft };
  assert.equal(gearComparison(scenario, five, five, {}).baseline.armorEnergizePpm, 0.85);
  const four = gear;
  const three = { ...four, head: item("22005") };
  const swap = gearComparison(scenario, four, three, { armorEnergizePpm: 0.92 });
  assert.equal(swap.baseline.armorEnergizePpm, 0.92);
  assert.equal(swap.candidate.armorEnergizePpm, 0);
  assert.equal(gearComparison(scenario, gear, gear, { armorEnergizePpm: 0 }).baseline.armorEnergizePpm, 0);
});

test("both hands can energize together, capped independently, with no direct proc on specials", () => {
  const strike = { type: "strike", energyCost: 25, landed: { cost: 25 }, avoided: { cost: 5 } };
  const encounter = {
    armorEnergizePpm: 0.85, speeds: [2, 2], energyCap: 110, durationTicks: 20, end: 20,
    rotation: {}, selected: {}, builders: [strike], finisherPoints: 0,
  };
  const run = (swing, random, wind) => runEncounter(encounter, () => 0, () => true, swing, random, wind).armorEnergize;
  assert.deepEqual(run(() => false, () => 0), { procs: 0, restored: 0, wasted: 0 });
  assert.deepEqual(run(() => true, () => 0.029), { procs: 0, restored: 0, wasted: 0 });
  assert.deepEqual(run(() => true, () => 0.028), { procs: 2, restored: 31, wasted: 9 });
  assert.equal(run(() => false, () => 0, () => true).procs, 3);
  assert.equal(run(() => true, () => 0, () => false).procs, 2);
});

test("optional Windfury adds a distinct attack, HoJ opportunities and Armor Energize in both simulation paths", () => {
  const loadout = { ...weapons, trinket1: item("11815") };
  const { baseline } = gearComparison({ ...settings, shankRank: "II" }, loadout, loadout, {});
  const plain = { ...baseline, armorEnergizePpm: 0.85, hit: 100, expertise: 100 };
  const unbuffed = estimateDamage(plain);
  assert.ok(!unbuffed.attacks.some(a => a.type === "windfury"));
  const buffed = simulate({ ...plain, windfuryTotem: true });
  const wind = buffed.attacks.find(a => a.type === "windfury");
  assert.ok(wind.attempts > 0 && wind.meanDps > 0);
  assert.ok(Math.abs(wind.meanDps - wind.expectedDps) < 2);
  assert.ok(buffed.armorEnergize.procs > unbuffed.armorEnergize.procs);
  assert.ok(buffed.attacks.find(a => a.type === "handOfJustice").attempts >
    unbuffed.attacks.find(a => a.type === "handOfJustice").attempts);
  assert.equal(buffed.armorEnergize.procs * 20, buffed.armorEnergize.restored + buffed.armorEnergize.wasted);
});

test("Windfury rolls the main-hand coating for Instant and Deadly Poison", () => {
  const { baseline } = gearComparison(settings, weapons, weapons, {});
  const fight = (mainPoison, offPoison, windfuryTotem) => simulate({
    ...baseline, hit: 100, expertise: 100, windfuryTotem,
    mainHand: { ...baseline.mainHand, poisonRank: mainPoison },
    offHand: { ...baseline.offHand, poisonRank: offPoison },
  });
  const attack = (result, type) => result.attacks.find(row => row.type === type);

  const plainInstant = fight("VI", "deadly:IV", false);
  const windInstant = fight("VI", "deadly:IV", true);
  const addedRolls = attack(windInstant, "poison").attempts - attack(plainInstant, "poison").attempts;
  assert.ok(Math.abs(addedRolls - attack(windInstant, "windfury").attempts) < 1e-8);
  assert.ok(attack(windInstant, "poison").meanDps > attack(plainInstant, "poison").meanDps);

  const plainDeadly = fight("deadly:IV", "VI", false);
  const windDeadly = fight("deadly:IV", "VI", true);
  assert.equal(attack(windDeadly, "poison").attempts, attack(plainDeadly, "poison").attempts);
  assert.ok(attack(windDeadly, "deadlyPoison").periodic.applications >
    attack(plainDeadly, "deadlyPoison").periodic.applications);
});
