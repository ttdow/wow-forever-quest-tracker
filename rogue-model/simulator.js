import { subtletyActions, resolveSubtlety } from "./subtlety.js?v=3";
import { DAMAGE_COOLDOWNS, runEncounter, targetEnd, TICKS_PER_SECOND } from "./encounter.js?v=10";
import { TALENT_TREES } from "./talent-data.js?v=1";

export const SINISTER_STRIKE_RANKS = [
  { rank: "I", level: 1, bonusDamage: 3 },
  { rank: "II", level: 6, bonusDamage: 6 },
  { rank: "III", level: 14, bonusDamage: 10 },
  { rank: "IV", level: 22, bonusDamage: 15 },
  { rank: "V", level: 30, bonusDamage: 22 },
  { rank: "VI", level: 38, bonusDamage: 33 },
  { rank: "VII", level: 46, bonusDamage: 52 },
  { rank: "VIII", level: 54, bonusDamage: 68 },
];

export const EVISCERATE_RANKS = [
  { rank: "I", level: 1, minDamage: 1, maxDamage: 5, damagePerPoint: 5 },
  { rank: "II", level: 8, minDamage: 3, maxDamage: 11, damagePerPoint: 11 },
  { rank: "III", level: 16, minDamage: 6, maxDamage: 20, damagePerPoint: 19 },
  { rank: "IV", level: 24, minDamage: 10, maxDamage: 30, damagePerPoint: 31 },
  { rank: "V", level: 32, minDamage: 15, maxDamage: 45, damagePerPoint: 45 },
  { rank: "VI", level: 40, minDamage: 22, maxDamage: 66, damagePerPoint: 71 },
  { rank: "VII", level: 48, minDamage: 34, maxDamage: 102, damagePerPoint: 110 },
  { rank: "VIII", level: 56, minDamage: 48, maxDamage: 144, damagePerPoint: 151 },
  { rank: "IX", level: 60, minDamage: 54, maxDamage: 162, damagePerPoint: 170 },
];

export const SHANK_RANKS = [
  { rank: "I", level: 24, energyGain: 15 },
  { rank: "II", level: 44, energyGain: 25 },
];

export const SLICE_AND_DICE_RANKS = [
  { rank: "I", level: 10, haste: 0.20 },
  { rank: "II", level: 42, haste: 0.30 },
];

// Estimated before Malice and temporary buffs. See research.md for the log sample.
export const DEFAULT_POISON_BASE_CRIT = 7;
export const INSTANT_POISON_RANKS = [
  { rank: "I", level: 20, minDamage: 16, maxDamage: 20 },
  { rank: "II", level: 28, minDamage: 25, maxDamage: 31 },
  { rank: "III", level: 36, minDamage: 35, maxDamage: 45 },
  { rank: "IV", level: 44, minDamage: 54, maxDamage: 68 },
  { rank: "V", level: 52, minDamage: 74, maxDamage: 96 },
  { rank: "VI", level: 60, minDamage: 91, maxDamage: 121 },
];

export const DEADLY_POISON_RANKS = [
  { rank: "I", value: "deadly:I", level: 30, tickDamage: 8 },
  { rank: "II", value: "deadly:II", level: 38, tickDamage: 12 },
  { rank: "III", value: "deadly:III", level: 46, tickDamage: 19 },
  { rank: "IV", value: "deadly:IV", level: 54, tickDamage: 24 },
  { rank: "V", value: "deadly:V", level: 60, tickDamage: 31 },
];

export const HAMMER_FROSTBOLT = { minDamage: 40, maxDamage: 60, procPercent: 17, critPercent: 12 };
// Forever spells 23686/23687. Use WoWSims Classic's 1 PPM until we have a measured rate.
export const MAELSTROM = { minDamage: 200, maxDamage: 300, ppm: 1, critPercent: 15 };
export const FLAME_LASH = { minDamage: 112, maxDamage: 168, ppm: 2, critPercent: 15 };
export const NUMBING_PAIN = { damage: 10, interval: 1, duration: 10, attackSlow: 0.11, ppm: 1 };
export const RAID_WEAPON_PROCS = {
  // Raid ranking estimates until Forever proc rates can be measured.
  viskag: { name: "Vis’kag", rate: 1, school: "Physical", damageRange: [197, 275], executeBonus: 0.75,
    description: "197–275 Physical damage, +75% below 25% health" },
  deathbringer: { name: "Deathbringer", rate: 1, school: "Shadow", damageRange: [105, 175],
    description: "105–175 Shadow damage" },
  riftbite: { name: "Riftbite", rate: 1, school: "Arcane", damageRange: [58, 82],
    description: "58–82 Arcane damage against a non-casting target" },
  splitter: { name: "Amalgamation Splitter", rate: 1, school: "Shadow", damage: 14, interval: 1, duration: 5,
    description: "70 Shadow damage over 5s from behind" },
  eskhandarBleed: { name: "Eskhandar’s Left Claw", rate: 1, school: "Bleed", damage: 21, interval: 1, duration: 5,
    description: "105 bleed damage over 5s" },
};

// The Gear form has editable rate fields for these weapons only.
export const WEAPON_PROCS = {
  viskag: RAID_WEAPON_PROCS.viskag,
  deathbringer: RAID_WEAPON_PROCS.deathbringer,
  firebolt: { name: "Teebu’s · Firebolt", rate: 1, school: "Fire", damage: 140, description: "Firebolt · 140 Fire damage" },
  deepWoodsWrath: { name: "Axe of the Deep Woods · Wrath", rate: 1, school: "Nature", damageRange: [105, 147],
    description: "Wrath · 105–147 Nature damage" },
  // Forever spell 1290950. Physical damage and 0.4 PPM follow WoWSims Classic pending log data.
  brainDamage: { name: "The Lobotomizer · Brain Damage", rate: 0.4, school: "Physical", damageRange: [200, 300],
    description: "Brain Damage · 200–300 Physical damage · increases spell cast times by 25% for 30s" },
  // Forever spell 18833 has its own damage range. The provisional rate comes from WoWSims Classic.
  sunrazorFirebolt: { name: "Alcor’s Sunrazor · Firebolt", rate: 1, school: "Fire", damageRange: [95, 116],
    description: "Firebolt · 95–116 Fire damage" },
  bonechillFrostBlast: { name: "Bonechill Hammer · Frost Blast", rate: 1, school: "Frost", damage: 105,
    description: "Frost Blast · 105 Frost damage" },
  stormhammerChainLightning: { name: "Masterwork Stormhammer · Chain Lightning", rate: 0.5, school: "Nature", damageRange: [105, 145],
    description: "Chain Lightning · 105–145 Nature damage · up to 3 targets" },
  flurryAxe: { name: "Flurry Axe extra swings", rate: 1.9, extraSwing: true, description: "One extra main-hand attack" },
  thrashBlade: { name: "Thrash Blade extra swings", rate: 3, percent: true, extraSwing: true, description: "One extra main-hand attack" },
  felstriker: { name: "Felstriker", rate: 1, description: "3s · +100 percentage points to melee hit and crit" },
  soulBreaker: { name: "Soul Breaker", rate: 1, school: "Shadow", damage: 10, interval: 1, duration: 10,
    description: "10 Shadow damage per second for 10s" },
  handOfTimmy: { name: "Hand of Timmy", rate: 0.65, school: "Shadow", damage: 85,
    description: "85 Shadow damage from life steal" },
  lightcrestSmite: { name: "Lightcrest Hammer · Smite", rate: 1, school: "Holy", damage: 105, undeadMultiplier: 2,
    description: "Smite · 105 Holy damage · double against Undead" },
  gargoyleRend: { name: "Gargoyle Shredder Talons · Rend", rate: 1, school: "Bleed", damage: 20, interval: 2, duration: 14,
    description: "Rend · 20 bleed damage every 2s for 14s" },
  skullforgeBrand: { name: "Skullforge Reaver · Skullforge Brand", rate: 1.7, school: "Shadow", damage: 21, interval: 1, duration: 10,
    description: "Skullforge Brand · 21 Shadow damage per second for 10s" },
  argentAvenger: { name: "Argent Avenger", rate: 1, duration: 10, attackPower: 100, undeadMultiplier: 2,
    description: "10s · +100 AP · double against Undead" },
  zeal: { name: "Zeal", rate: 1, duration: 15, weaponDamage: 10, description: "15s · +10 weapon damage" },
};

const ALL_WEAPON_PROCS = { ...RAID_WEAPON_PROCS, ...WEAPON_PROCS };
const DAMAGE_PROCS = Object.entries(ALL_WEAPON_PROCS).filter(([, effect]) => (effect.damage || effect.damageRange) && !effect.interval);
const PERIODIC_PROCS = { numbingPain: { ...NUMBING_PAIN, school: "Nature", name: "Keris · Numbing Pain" },
  ...Object.fromEntries(Object.entries(ALL_WEAPON_PROCS).filter(([, effect]) => effect.interval)) };
const EXTRA_SWING_PROCS = Object.entries(ALL_WEAPON_PROCS).filter(([, effect]) => effect.extraSwing);
const INSTANT_WEAPON_PROCS = new Set([...DAMAGE_PROCS, ...EXTRA_SWING_PROCS].map(([type]) => type));

const talentDefinitions = TALENT_TREES.flatMap(({ talents }) => talents);
const HACK_AND_SLASH_MAX = talentDefinitions.find(({ key }) => key === "hackAndSlashRank").maxRank;

const INSTANT_POISON_PROC_CHANCE = 0.20;
const INSTANT_POISON_AP_COEFFICIENT = 0.01;
const DEADLY_POISON_PROC_CHANCE = 0.30;
// Estimated from adjacent equal-stack ticks across Holy Strength changes (research.md).
const DEADLY_POISON_AP_COEFFICIENT = 0.0125;
const DEADLY_POISON_INTERVAL = 3;
const DEADLY_POISON_DURATION = 12;
const DEADLY_POISON_STACK_LIMIT = 5;
const EFFICIENT_STRIKES_DISCOUNT = [0, 3, 5];
const COUP_DE_GRACE_MULTIPLIER = [1, 1.07, 1.13, 1.20];
const EVISCERATE_AP_PER_POINT = 0.03;
const SHANK_ENERGY_COST = 5;
const SLICE_AND_DICE_ENERGY_COST = 25;
const SHANK_WEAPON_MULTIPLIER = 0.50;
const BASE_ENERGY = 100;
const COMBO_POINT_CAP = 5;
const ELUNES_LIGHT = 1;
const BLACKHAND_MARK = 2;
const FELSTRIKER = 4;
const ARGENT_AVENGER = 8;
const ZEAL = 16;
const MAIN_CRUSADER = 32;
const OFF_CRUSADER = 64;
const TRINKET_COOLDOWN = 300 * TICKS_PER_SECOND;
const BLACKHAND_DURATION = 20 * TICKS_PER_SECOND;
const FELSTRIKER_DURATION = 3 * TICKS_PER_SECOND;
const PROC_ATTACK_TYPES = ["poison", "frostbolt", "flameLash", "maelstrom", ...DAMAGE_PROCS.map(([type]) => type)];
const HAND_OF_JUSTICE_COOLDOWN = 2 * TICKS_PER_SECOND;
const IRONFOE_COOLDOWN = 0.1 * TICKS_PER_SECOND;
const IRONFOE_EXTRA_SWINGS = 2;
const DEFIAS_CRIT_DURATION = 20 * TICKS_PER_SECOND;
// Optional rank 3 estimate. Only the bonus strike receives this AP.
const WINDFURY_CHANCE = 0.20;
const WINDFURY_AP = 315;
const CRUSADER_PPM = 1;
const CRUSADER_DURATION = 15 * TICKS_PER_SECOND;
const CRUSADER_STRENGTH = 100;
// A fixed seed gives repeatable comparisons across the Simulator, Gear and enchant comparisons.
const DEFAULT_SEED = 29;
const DEFAULT_TRIALS = 1000;
const DEFAULT_ROTATION_SAMPLES = 4096;
const encounterTimingCache = new Map();

function getTalentRanks(settings) {
  return Object.fromEntries(talentDefinitions.map(({ key, name, maxRank }) => {
    const rank = settings.talents?.[key] ?? 0;
    if (!Number.isInteger(rank) || rank < 0 || rank > maxRank) {
      throw new RangeError(`Set ${name} to 0–${maxRank} talent points.`);
    }
    return [key, rank];
  }));
}

export function maximumEnergy({ vigor = 0 }) {
  return BASE_ENERGY + 5 * vigor;
}

export function meleeTalentBonuses(settings) {
  const { precision, malice, weaponExpertise } = getTalentRanks(settings);
  return { hit: precision, crit: malice, expertise: weaponExpertise };
}

export function isSwordOrAxe(type) {
  return type === "sword" || type === "axe";
}

function weaponCritBonus(type, rank) {
  return type === "dagger" || type === "fist" ? rank : 0;
}

function hackAndSlashEffects({
  mainHand, offHand, offHandMaceArmour = false, maceArmourIgnored = 15,
}, rank) {
  const procChance = rank / 100;
  return {
    mainCrit: weaponCritBonus(mainHand.type, rank),
    offCrit: weaponCritBonus(offHand.type, rank),
    mainProc: isSwordOrAxe(mainHand.type) ? procChance : 0,
    offProc: isSwordOrAxe(offHand.type) ? procChance : 0,
    armourIgnored: mainHand.type === "mace" || (offHandMaceArmour && offHand.type === "mace")
      ? maceArmourIgnored * (rank / HACK_AND_SLASH_MAX) : 0,
  };
}

function specialAction(type, energyCost, points, landedPoints, avoid, returnChance = 0) {
  // Round the retained 20% up to a whole Energy for the cast schedule.
  const avoided = { cost: Math.ceil(energyCost / 5), points };
  const landed = { cost: energyCost, points: landedPoints };
  const comboPointReturn = returnChance > 0 ? { cost: energyCost, points: 1 } : undefined;
  return { type, energyCost, avoided, landed, comboPointReturn, returnChance, avoid };
}

function rotationActions(specialTable, { efficientStrikes, flawlessExecution, ruthlessness, hemorrhage }, eviscerate, finisherDiscount = 0) {
  const avoid = avoidChance(specialTable);
  const strikeCost = (hemorrhage ? 35 : 45) - EFFICIENT_STRIKES_DISCOUNT[efficientStrikes];
  const finisherCost = 35 - 15 * flawlessExecution - finisherDiscount;
  const builders = Array.from({ length: COMBO_POINT_CAP + 1 }, (_, points) =>
    specialAction("strike", strikeCost, points, Math.min(points + 1, COMBO_POINT_CAP), avoid));
  const finishers = eviscerate && builders.map((_, points) =>
    specialAction("finisher", finisherCost, points, 0, avoid, ruthlessness / 5));
  return { builders, finishers };
}

function sliceAndDiceActions(rank, threshold, talents) {
  return {
    haste: rank.haste,
    energyCost: SLICE_AND_DICE_ENERGY_COST,
    finishers: Array.from({ length: COMBO_POINT_CAP + 1 }, (_, points) => {
      if (points < threshold) return undefined;
      return {
        ...specialAction("slice", SLICE_AND_DICE_ENERGY_COST, points, 0, 0, talents.ruthlessness / 5),
        duration: (6 + 3 * points) * (100 + 15 * talents.improvedSliceAndDice) * TICKS_PER_SECOND / 100,
      };
    }),
  };
}

function shankAction(rank, flashOfSteelPoints, table) {
  const energyGain = rank.energyGain + 3 * flashOfSteelPoints;
  const avoid = avoidChance(table);
  const avoided = { cost: SHANK_ENERGY_COST };
  const landed = { cost: SHANK_ENERGY_COST - energyGain };
  return {
    type: "shank",
    energyCost: SHANK_ENERGY_COST,
    cooldown: (10 - 0.4 * flashOfSteelPoints) * TICKS_PER_SECOND,
    avoided,
    landed,
    avoid,
  };
}

export function attackTable({ hit, crit, expertise, position, level = 60, targetDefense = level * 5 },
  isSwing, { critBonus = 0, canMiss = true, weaponSkill = level * 5 } = {}) {
  const skillGap = targetDefense - weaponSkill;
  const levelSkill = level * 5;
  const defenseGap = targetDefense - levelSkill;
  const cappedSkill = Math.min(levelSkill, weaponSkill);
  const cappedGap = targetDefense - cappedSkill;
  const hitSuppression = Math.max(0, (skillGap - 10) * 0.20);
  const baseMiss = (5 + skillGap * (skillGap > 10 ? 0.20 : 0.10)) * Math.min(1, targetDefense / 50);
  const effectiveHit = Math.max(0, hit - hitSuppression);
  const miss = canMiss ? Math.min(100, Math.max(0, baseMiss + (isSwing ? 19 : 0) - effectiveHit)) : 0;
  const dodge = Math.min(100 - miss, Math.max(0, 5 + skillGap * 0.10 - expertise));
  // The Classic parry reference uses the level-based skill cap, independent of weapon bonuses.
  const baseParry = 5 + defenseGap * (defenseGap > 10 ? 0.6 : 0.1);
  const parry = position === "front" ? Math.min(100 - miss - dodge, Math.max(0, baseParry - expertise)) : 0;
  const remaining = 100 - miss - dodge - parry;
  const glance = isSwing ? Math.min(remaining, Math.max(0, 10 + cappedGap * 2)) : 0;
  const low = Math.max(0.01, Math.min(0.91, 1.3 - 0.05 * skillGap));
  const high = Math.max(0.20, Math.min(0.99, 1.2 - 0.03 * skillGap));
  const critGap = defenseGap > 0 ? cappedGap : skillGap;
  const attackCrit = Math.max(0, crit + critBonus - critGap * (critGap > 0 ? 0.20 : 0.04));
  const critical = Math.min(attackCrit, remaining - glance);
  return [
    { name: "Miss", probability: miss / 100, multiplier: 0 },
    { name: "Dodge", probability: dodge / 100, multiplier: 0 },
    { name: "Parry", probability: parry / 100, multiplier: 0 },
    { name: "Glancing blow", probability: glance / 100, multiplier: (low + high) / 2, damageRange: [low, high] },
    { name: "Critical hit", probability: critical / 100, multiplier: 2 },
    { name: "Normal hit", probability: (remaining - glance - critical) / 100, multiplier: 1 },
  ];
}

function avoidChance(outcomes) {
  return outcomes.reduce((sum, { probability, multiplier }) => sum + (multiplier === 0 ? probability : 0), 0);
}

function rawRange(weapon, apDamage, bonus = 0, multiplier = 1) {
  return [weapon.minDamage, weapon.maxDamage].map(
    (damage) => (damage + apDamage + bonus) * multiplier
  );
}

function getPoisonRank(rank, level) {
  if (!rank) return undefined;
  const poison = INSTANT_POISON_RANKS.find((entry) => entry.rank === rank)
    ?? DEADLY_POISON_RANKS.find((entry) => entry.value === rank);
  if (!poison || poison.level > level) {
    throw new RangeError("Select a poison rank available at your level.");
  }
  return poison;
}

function rollOutcome(outcomes, roll) {
  for (const outcome of outcomes) {
    if (roll < outcome.probability) return outcome;
    roll -= outcome.probability;
  }
  return outcomes.at(-1);
}

function bonusAttackPower(buffs, argentAp) {
  const main = buffs & MAIN_CRUSADER ? CRUSADER_STRENGTH : 0;
  const off = buffs & OFF_CRUSADER ? CRUSADER_STRENGTH : 0;
  return main + off + (buffs & ARGENT_AVENGER ? argentAp : 0);
}

function timedDamageBonus({ apCoefficient = 0, argentAp, zealDamage = 0, finisherRanges }, buffs, points) {
  const apDamage = bonusAttackPower(buffs, argentAp) * apCoefficient;
  return apDamage * (finisherRanges ? points : 1) + (buffs & ZEAL ? zealDamage : 0);
}

function venomActive(starts, time) {
  if (!starts) return false;
  // Delayed extra attacks and poison ticks may be resolved out of order.
  for (let i = starts.length - 1; i >= 0; i--) {
    if (starts[i] <= time) return time < starts[i] + 6 * TICKS_PER_SECOND;
  }
  return false;
}

function storeDamage(marks, time, damage) {
  if (!marks) return;
  for (let i = marks.length - 1; i >= 0; i--) {
    if (marks[i].time <= time) {
      if (time < marks[i].time + 60 && time < marks[i].targetEnd) marks[i].stored += damage;
      break;
    }
  }
}

function recordAttack(attack, random, damageBySource, extraSwing, procs, buffs = 0, points = 0, time = 0, cold = false) {
  const table = attack.outcomeTables[buffs];
  const outcome = rollOutcome(cold ? meleeCritOutcomes(table, 1) : table, random());
  const [min, max] = (points > 0 ? attack.finisherRanges?.[points] : undefined) ?? attack.baseRange;
  const rolledDamage = min + random() * (max - min) + timedDamageBonus(attack, buffs, points);
  const damageScale = outcome.damageRange
    ? outcome.damageRange[0] + procs.glanceRandom() * (outcome.damageRange[1] - outcome.damageRange[0])
    : outcome.multiplier;
  const damage = rolledDamage * damageScale;
  damageBySource[attack.index] += damage;
  if (procs?.marks) storeDamage(procs.marks, time, damage * attack.damageMultiplier);
  const landed = outcome.multiplier > 0;
  if (landed && attack.coating) {
    const instantPoison = procs.poisonByRank.get(attack.coating);
    const boosted = venomActive(procs.venomStarts, time);
    if (instantPoison) {
      const table = instantPoison.outcomeTables[buffs];
      const chance = 1 - table[0].probability;
      const critical = (table[2]?.probability ?? 0) / chance;
      const [low, high] = instantPoison.baseRange;
      const bonus = timedDamageBonus(instantPoison, buffs, 0);
      const roll = procs.poisonRandom();
      const amount = low + procs.poisonRandom() * (high - low) + bonus;
      const proc = chance + (boosted ? 0.20 : 0);
      const value = roll < 1 - proc ? 0 : amount * (boosted ? 1.30 : 1) * (roll >= 1 - proc * critical ? 1.5 : 1);
      damageBySource[instantPoison.index] += value;
      storeDamage(procs.marks, time, value);
      if (boosted) {
        // Add only the incremental expectation. The base row already counts these hits.
        instantPoison.boostedHits++;
        instantPoison.boostedCrit += critical;
        instantPoison.bonusDamage += ((low + high) / 2 + bonus) * (1 + 0.5 * critical) * (1.30 * proc - chance);
      }
    } else if (procs.deadlyRandom() < procs.deadlyChance + (boosted ? 0.20 : 0)) {
      procs.deadlyHits.push({ time, damagePerStack: procs.deadlyByRank.get(attack.coating) });
    }
  }
  if (landed && attack.triggersFrostbolt) {
    recordAttack(procs.frostbolt, procs.frostboltRandom, damageBySource, undefined, undefined, buffs);
  }
  if (landed && attack.flameLashChance && procs.flameLashRandom() < attack.flameLashChance) {
    recordAttack(procs.flameLash, procs.flameLashRandom, damageBySource, undefined, undefined, buffs);
  }
  if (landed && attack.maelstromChance && procs.maelstromRandom() < attack.maelstromChance) {
    recordAttack(procs.maelstrom, procs.maelstromRandom, damageBySource, undefined, undefined, buffs);
  }
  if (landed && attack.itemProc && procs.weaponRandom() < attack.itemProc.chance) {
    recordAttack(procs.itemAttacks.get(attack.itemProc.type), procs.weaponRandom, damageBySource, undefined, procs, buffs, 0, time);
  }
  if (extraSwing && attack.procChance && landed && random() < attack.procChance) {
    const extraLanded = recordAttack(extraSwing, random, damageBySource, undefined, procs, buffs, 0, time);
    if (extraLanded) procs.buffState?.onHackAndSlash(time);
  }
  return landed;
}

function summarizeDps(samples) {
  const meanDps = samples.reduce((sum, value) => sum + value, 0) / samples.length;
  const squaredDeviations = samples.reduce((sum, value) => sum + (value - meanDps) ** 2, 0);
  return {
    meanDps,
    dpsStandardDeviation: Math.sqrt(squaredDeviations / (samples.length - 1)),
  };
}

function attackCounts(counts, points = 0) {
  return typeof counts === "number"
    ? [{ count: counts, buffs: 0, points }]
    : counts.map((count, buffs) => ({ count, buffs, points }));
}

function landedCounts(sources, chance) {
  const counts = [0, 0];
  for (const attack of sources) {
    const procChance = chance(attack);
    if (!procChance) continue;
    for (const { count, buffs } of attack.variants) {
      const eligibleChance = (1 - avoidChance(attack.outcomeTables[buffs])) * procChance;
      counts[buffs] = (counts[buffs] ?? 0) + count * eligibleChance;
    }
  }
  return Array.from(counts, (count) => count ?? 0);
}

function meleeCritOutcomes(outcomes, bonus, uptime = 1) {
  const extraCrit = Math.min(bonus, outcomes.at(-1).probability) * uptime;
  if (!extraCrit) return outcomes;
  return outcomes.map((outcome) => {
    if (outcome.name === "Critical hit") return { ...outcome, probability: outcome.probability + extraCrit };
    if (outcome.name === "Normal hit") return { ...outcome, probability: outcome.probability - extraCrit };
    return outcome;
  });
}

function temporaryCritBonus(buffs, blackhandCrit) {
  return (buffs & ELUNES_LIGHT ? DAMAGE_COOLDOWNS.elunesLight.crit / 100 : 0)
    + (buffs & BLACKHAND_MARK ? blackhandCrit : 0);
}

function buffedOutcomes(outcomes, type, buffs, blackhandCrit, felstrikerTable) {
  if (PERIODIC_PROCS[type] || type === "adaptiveBurst" || type === "deadlyPoison") return outcomes;
  const bonus = temporaryCritBonus(buffs, blackhandCrit);
  if (!PROC_ATTACK_TYPES.includes(type)) {
    return buffs & FELSTRIKER && felstrikerTable ? felstrikerTable : meleeCritOutcomes(outcomes, bonus);
  }
  if (!bonus) return outcomes;
  const [noProc, proc, critical = { name: "Critical poison proc", probability: 0, multiplier: 1.5 }] = outcomes;
  const extraCrit = Math.min(proc.probability, bonus * (proc.probability + critical.probability));
  return [noProc, { ...proc, probability: proc.probability - extraCrit },
    { ...critical, probability: critical.probability + extraCrit }];
}

function summarizeAttack(source, index, duration, damageAfterArmour) {
  const { name, range, variants, outcomeTables, procChance, type, coating, poisonRank, finisherRanges, triggersFrostbolt, flameLashChance, maelstromChance, itemProc,
    apCoefficient, argentAp, zealDamage, countKind, periodic, damageMultiplier = damageAfterArmour } = source;
  const attempts = variants.reduce((sum, { count }) => sum + count, 0);
  // A zero-attempt row still shows the default damage range and outcomes.
  const active = attempts > 0 ? variants.filter(({ count }) => count > 0) : attackCounts(1);
  const mixedOutcomes = new Map();
  let damage = 0;
  let min = Infinity;
  let max = -Infinity;
  let totalPoints = 0;
  for (const { count, buffs, points, cold } of active) {
    const [baseLow, baseHigh] = (points > 0 ? finisherRanges?.[points] : undefined) ?? range;
    const bonus = timedDamageBonus(source, buffs, points);
    const low = baseLow + bonus;
    const high = baseHigh + bonus;
    min = Math.min(min, low);
    max = Math.max(max, high);
    totalPoints += count * points;
    const outcomes = cold ? meleeCritOutcomes(outcomeTables[buffs], 1) : outcomeTables[buffs];
    for (const outcome of outcomes) {
      const { name, probability, multiplier } = outcome;
      const previous = mixedOutcomes.get(name)?.probability ?? 0;
      mixedOutcomes.set(name, { ...outcome, probability: previous + probability * count / (attempts || 1) });
      damage += (low + high) / 2 * probability * multiplier * count * damageMultiplier;
    }
  }
  const outcomes = [...mixedOutcomes.values()];
  const landedChance = 1 - avoidChance(outcomes);
  return {
    index, name, min, max, attempts, outcomes, procChance, type, coating, poisonRank, damageMultiplier,
    baseRange: range, baseOutcomes: outcomeTables[0], lightOutcomes: outcomeTables[1], outcomeTables, finisherRanges,
    triggersFrostbolt, itemProc, apCoefficient, argentAp, zealDamage, countKind, periodic,
    ...(flameLashChance && { flameLashChance }),
    ...(maelstromChance && { maelstromChance }),
    averageComboPoints: finisherRanges && attempts > 0 ? totalPoints / attempts : undefined,
    expectedDps: attempts > 0 ? damage / duration : 0,
    meanDamagePerLandedHit: landedChance > 0 ? damage / (attempts || 1) / landedChance : 0,
  };
}

function encounterSchedule({ meleeInterruptions, targetSwitchSeconds }) {
  const ticks = seconds => {
    const value = seconds * TICKS_PER_SECOND;
    if (!Number.isSafeInteger(value) || value < 1 || typeof seconds !== "number") {
      throw new RangeError("Use positive intervals in steps of 0.1 seconds.");
    }
    return value;
  };
  const schedule = {};
  if (meleeInterruptions) {
    const every = ticks(meleeInterruptions.every);
    const length = ticks(meleeInterruptions.length);
    if (length >= every) throw new RangeError("Melee downtime must be shorter than the interruption interval.");
    schedule.interruptions = { every, length };
  }
  if (targetSwitchSeconds != null) schedule.switchTicks = ticks(targetSwitchSeconds);
  return schedule;
}

function prepareDamage(settings) {
  const {
    attackPower, armour, duration, level, strikeRank, mainHand, offHand, targetDefense = level * 5, weaponSkills = {},
    eviscerateRank, evisceratePoints = 5, shankRank, sliceAndDiceRank, sliceAndDicePoints = 1,
    cooldowns: requestedCooldowns = {}, cooldownTiming = "immediate",
    armorEnergizePpm = 0, defiasJuggernaut, meleeHaste = 0, numbingPainPpm = NUMBING_PAIN.ppm,
  } = settings;
  if (!Number.isSafeInteger(targetDefense) || targetDefense < 5) {
    throw new RangeError("Set target Defense to a whole number of at least 5.");
  }
  if (!Number.isFinite(armorEnergizePpm) || armorEnergizePpm < 0) {
    throw new RangeError("Enter a nonnegative Armor Energize rate.");
  }
  const defiasChance = defiasJuggernaut?.chance ?? 0;
  if (!Number.isFinite(defiasChance) || defiasChance < 0 || defiasChance > 1) {
    throw new RangeError("Set the Defias Juggernaut proc chance to 0–100%.");
  }
  for (const count of [settings.trials, settings.rotationSamples]) {
    if (count !== undefined && (!Number.isSafeInteger(count) || count < 2)) {
      throw new RangeError("Use at least two samples.");
    }
  }
  const talents = getTalentRanks(settings);
  const energyCap = maximumEnergy(talents);
  const cooldowns = {
    ...requestedCooldowns,
    coldBlood: Boolean(talents.coldBlood && requestedCooldowns.coldBlood !== false),
    ...(talents.bladeFlurry === 0 && { bladeFlurry: false }),
    ...(talents.adrenalineRush === 0 && { adrenalineRush: false }),
  };
  const offHandMultiplier = 0.5 + 0.25 * talents.dualWieldSpecialization;
  const strike = SINISTER_STRIKE_RANKS.find(({ rank }) => rank === strikeRank);
  if (!strike || strike.level > level) {
    throw new RangeError("Select a Sinister Strike rank available at your level.");
  }
  const eviscerate = EVISCERATE_RANKS.find(({ rank }) => rank === eviscerateRank);
  if (eviscerateRank && (!eviscerate || eviscerate.level > level)) {
    throw new RangeError("Select an Eviscerate rank available at your level.");
  }
  if (eviscerate && (!Number.isInteger(evisceratePoints) || evisceratePoints < 1 || evisceratePoints > COMBO_POINT_CAP)) {
    throw new RangeError("Set Eviscerate to spend 1 to 5 combo points.");
  }
  const deepSub = level === 60 && talents.deathMark > 0 && talents.hemorrhage > 0;
  const slice = SLICE_AND_DICE_RANKS.find(({ rank }) => rank === sliceAndDiceRank);
  if (sliceAndDiceRank && (!slice || slice.level > level)) {
    throw new RangeError("Select a Slice and Dice rank available at your level.");
  }
  if (slice && (!Number.isInteger(sliceAndDicePoints) || sliceAndDicePoints < 1 || sliceAndDicePoints > COMBO_POINT_CAP)) {
    throw new RangeError("Set Slice and Dice to spend 1 to 5 combo points.");
  }
  const shank = SHANK_RANKS.find(({ rank }) => rank === shankRank);
  if (shankRank && (!shank || shank.level > level)) {
    throw new RangeError("Select a Shank rank available at your level.");
  }
  for (const weapon of [mainHand, offHand]) {
    if (!Number.isFinite(weapon?.speed) || weapon.speed < 0.5 || weapon.speed > 10
        || !Number.isFinite(weapon.minDamage) || !Number.isFinite(weapon.maxDamage)
        || weapon.minDamage < 0 || weapon.maxDamage < weapon.minDamage) {
      throw new RangeError("Check weapon damage and speed in Gear.");
    }
  }
  const mainPoison = getPoisonRank(mainHand.poisonRank, level);
  const offPoison = getPoisonRank(offHand.poisonRank, level);
  const mainBonus = mainHand.skillBonus ?? 0;
  const offBonus = offHand.skillBonus ?? 0;
  if ([mainBonus, offBonus].some((skill) => !Number.isSafeInteger(skill) || skill < 0)) {
    throw new RangeError("Enter whole, nonnegative weapon skill bonuses.");
  }
  const mainBase = weaponSkills[mainHand.type] ?? level * 5;
  const offBase = weaponSkills[offHand.type] ?? level * 5;
  if ([mainBase, offBase].some((skill) => !Number.isSafeInteger(skill) || skill < 0)) {
    throw new RangeError("Enter whole, nonnegative base weapon skills.");
  }
  const sameWeaponType = mainHand.type === offHand.type;
  const mainSkill = mainBase + mainBonus + (sameWeaponType ? offBonus : 0);
  const offSkill = offBase + offBonus + (sameWeaponType ? mainBonus : 0);
  const frostbolt = mainHand.frostbolt && { ...HAMMER_FROSTBOLT, ...mainHand.frostbolt };
  if (frostbolt && [frostbolt.procPercent, frostbolt.critPercent]
    .some((value) => !Number.isFinite(value) || value < 0 || value > 100)) {
    throw new RangeError("Set Frostbolt proc and crit chances to 0–100%.");
  }
  const flameLash = settings.heartOfWyrmthalak && { ...FLAME_LASH, ...settings.heartOfWyrmthalak };
  const maelstrom = settings.maelstrom && { ...MAELSTROM, ...settings.maelstrom };
  for (const [name, effect] of [["Flame Lash", flameLash], ["Maelstrom", maelstrom]]) {
    if (effect && (!Number.isFinite(effect.ppm) || effect.ppm < 0 ||
        !Number.isFinite(effect.critPercent) || effect.critPercent < 0 || effect.critPercent > 100)) {
      throw new RangeError(`Enter a nonnegative ${name} proc rate and a 0–100% crit chance.`);
    }
  }
  const trinketChances = ({ speed }) => ({
    flameLashChance: flameLash && Math.min(1, flameLash.ppm * speed / 60),
    maelstromChance: maelstrom && Math.min(1, maelstrom.ppm * speed / 60),
  });
  const normalizedSpeed = mainHand.type === "dagger" ? 1.7 : 2.4;
  const effects = hackAndSlashEffects(settings, talents.hackAndSlashRank);
  const mainTableOptions = { critBonus: effects.mainCrit, weaponSkill: mainSkill };
  const offTableOptions = { critBonus: effects.offCrit, weaponSkill: offSkill };
  const effectiveArmour = armour * (1 - effects.armourIgnored / 100) * (1 - 0.03 * talents.serratedBlades);
  const armourReduction = Math.min(0.75, effectiveArmour / (effectiveArmour + 400 + 85 * level));
  const damageAfterArmour = 1 - armourReduction;
  const combatStats = { hit: settings.hit, crit: settings.crit, expertise: settings.expertise, position: settings.position, level, targetDefense };
  function swingTable(weapon, options, extraHit = 0) {
    const table = attackTable({ ...combatStats, hit: combatStats.hit + extraHit }, true, options);
    if (weapon.retryMiss) {
      // Rumination rerolls a white miss. Approximate ICD availability using base swing speed.
      const miss = table.find(row => row.name === "Miss");
      const chance = miss.probability * 0.5;
      const retry = chance / (1 + chance * 6 / weapon.speed);
      for (const row of table) row.probability *= 1 + retry;
      miss.probability -= retry;
    }
    return table;
  }
  const mainSwingTable = swingTable(mainHand, mainTableOptions);
  const offSwingTable = swingTable(offHand, offTableOptions, settings.offHandHit);
  const swingAvoidance = [avoidChance(mainSwingTable), avoidChance(offSwingTable)];
  // December 8–11 logs support one PPM per enchanted weapon, using unhasted speed.
  const crusaderChances = [mainHand, offHand].map((weapon) =>
    weapon.crusader ? Math.min(1, CRUSADER_PPM * weapon.speed / 60) : 0);
  const hasCrusader = crusaderChances.some(Boolean);
  const handOfJustice = settings.handOfJustice && {
    chance: settings.targetIsDwarf ? 0.03 : 0.01,
  };
  const ironfoeChance = mainHand.ironfoe ? (settings.targetIsOrc ? 0.12 : 0.06) : 0;
  const hasNumbingPain = mainHand.numbingPain || offHand.numbingPain;
  if (hasNumbingPain && (!Number.isFinite(numbingPainPpm) || numbingPainPpm < 0)) {
    throw new RangeError("Enter a nonnegative Numbing Pain proc rate.");
  }
  const numbingChances = hasNumbingPain ? [mainHand, offHand].map((weapon) =>
    weapon.numbingPain ? Math.min(1, numbingPainPpm * weapon.speed / 60) : 0) : undefined;
  const specialTable = attackTable(combatStats, false, mainTableOptions);
  const strikeTable = talents.lethality > 0 ? specialTable.map((outcome) =>
    outcome.name === "Critical hit" ? { ...outcome, multiplier: 2 + 0.10 * talents.lethality } : outcome
  ) : specialTable;
  const shankTable = shank ? attackTable(combatStats, false, { ...offTableOptions, canMiss: false }) : undefined;
  const weapons = [mainHand, offHand];
  const itemChances = weapons.map(({ itemProc, speed }) => {
    if (!itemProc) return 0;
    const effect = ALL_WEAPON_PROCS[itemProc];
    if (!effect) throw new RangeError("Select a supported weapon proc.");
    const rate = settings.weaponProcRates?.[itemProc] ?? effect.rate;
    if (!Number.isFinite(rate) || rate < 0 || (effect.percent && rate > 100)) {
      throw new RangeError(`Check the ${effect.name} proc rate in Gear assumptions.`);
    }
    return effect.percent ? rate / 100 : Math.min(1, rate * speed / 60);
  });
  const chancesFor = (type) => weapons.map((weapon, hand) => weapon.itemProc === type ? itemChances[hand] : 0);
  const periodicChances = numbingChances ? { numbingPain: numbingChances } : {};
  for (const weapon of weapons) {
    const type = weapon.itemProc;
    if (!PERIODIC_PROCS[type]) continue;
    periodicChances[type] = PERIODIC_PROCS[type].school === "Bleed" && settings.targetBleedImmune ? [0, 0] : chancesFor(type);
  }
  const argentChances = chancesFor("argentAvenger");
  const { attackPower: argentBuff, undeadMultiplier } = WEAPON_PROCS.argentAvenger;
  const argentAp = argentChances.some(Boolean) ? argentBuff * (settings.targetIsUndead ? undeadMultiplier : 1) : 0;
  const zealChances = chancesFor("zeal");
  const zealDamage = zealChances.some(Boolean) ? WEAPON_PROCS.zeal.weaponDamage : 0;
  const felstrikerChances = chancesFor("felstriker");
  const hasFelstriker = felstrikerChances.some(Boolean);
  const felstrikerStats = { ...combatStats, hit: combatStats.hit + 100, crit: combatStats.crit + 100 };
  const felstrikerTable = (isSwing, options) => hasFelstriker ? attackTable(felstrikerStats, isSwing, options) : undefined;
  const felstrikerMainSwing = felstrikerTable(true, mainTableOptions);
  const felstrikerOffSwing = felstrikerTable(true, offTableOptions);
  const felstrikerSpecial = felstrikerTable(false, mainTableOptions);
  const doubledRacialEffect = settings.targetIsOrc || settings.targetIsOgre;
  const blackhandCrit = settings.blackhandsBreadth ? (doubledRacialEffect ? 0.10 : 0.05) : 0;
  const timedBuffs = hasCrusader || hasFelstriker || blackhandCrit > 0 || argentAp > 0 || zealDamage > 0;
  const buffStates = hasCrusader ? OFF_CRUSADER * 2 : zealDamage ? ZEAL * 2
    : argentAp ? ARGENT_AVENGER * 2 : timedBuffs ? FELSTRIKER * 2 : 2;
  const gearEffects = { ironfoeChance, periodicChances };
  const aggressionMultiplier = 1 + 0.05 * talents.aggression;
  if (!Number.isFinite(duration) || duration <= 0) throw new RangeError("Enter a positive fight length.");
  const durationTicks = duration * TICKS_PER_SECOND;
  const fightEnd = Math.floor(durationTicks + 1e-9);
  const finisherPoints = eviscerate ? evisceratePoints : 0;
  const rotation = {
    shank: shank ? shankAction(shank, talents.flashOfSteel, shankTable) : undefined,
    sub: deepSub ? subtletyActions(talents, avoidChance(specialTable), settings.targetBleedImmune, settings.finisherDiscount) : undefined,
    slice: slice && !deepSub ? sliceAndDiceActions(slice, sliceAndDicePoints, talents) : undefined,
  };
  const encounter = {
    ...encounterSchedule(settings),
    rotationSamples: settings.rotationSamples ?? DEFAULT_ROTATION_SAMPLES,
    rotation, energyCap, durationTicks, end: fightEnd, speeds: [mainHand.speed, offHand.speed],
    selected: cooldowns, timing: cooldownTiming, slicePoints: slice ? sliceAndDicePoints : 0, finisherPoints,
    ...rotationActions(specialTable, talents, eviscerate, settings.finisherDiscount),
    meleeHaste, armorEnergizePpm, buffStates,
    ...(settings.windfuryTotem && { windfury: { avoid: avoidChance(specialTable) } }),
    ...(timedBuffs && { orderedSwings: true, blackhandCrit, felstrikerChances, argentChances, argentAp, zealChances }),
    ...(hasCrusader && { crusaderChances, hackChances: [effects.mainProc, effects.offProc] }),
    ...(hasFelstriker && { felstrikerAvoidance: [felstrikerMainSwing, felstrikerOffSwing, felstrikerSpecial].map(avoidChance) }),
  };
  const tracksMeleeEvents = ironfoeChance || Object.keys(periodicChances).length;
  const swingAvoidanceForProcs = encounter.windfury || armorEnergizePpm || defiasChance || handOfJustice || tracksMeleeEvents || timedBuffs
    ? swingAvoidance : undefined;
  const timing = sampleEncounter(encounter, handOfJustice, swingAvoidanceForProcs, defiasChance, gearEffects);
  const crusaderUptime = hasCrusader && [timing.timedBuffs.mainCrusaderUptime, timing.timedBuffs.offCrusaderUptime];
  const crusaderAp = hasCrusader ? CRUSADER_STRENGTH * (crusaderUptime[0] + crusaderUptime[1]) : 0;
  const apDps = attackPower / 14;
  const casts = timing.counts;
  function specialCounts(name, points = 0) {
    const variants = attackCounts(casts[name], points);
    const cold = casts[`cold_${name}`];
    if (cold) cold.forEach((count, buffs) => {
      if (count) variants.push({ count, buffs, points, cold: true });
    });
    return variants;
  }
  const defiasUptime = timing.defiasUptime;
  const defiasCrit = defiasJuggernaut?.swamp ? 0.04 : 0.02;
  const withDefias = (outcomes) => meleeCritOutcomes(outcomes, defiasCrit, defiasUptime);
  const procFor = (hand) => {
    const type = weapons[hand].itemProc;
    if (itemChances[hand] && INSTANT_WEAPON_PROCS.has(type)) return { type, chance: itemChances[hand] };
  };

  const mainSwing = {
    name: "Main-hand swings",
    range: rawRange(mainHand, apDps * mainHand.speed),
    apCoefficient: mainHand.speed / 14,
    zealDamage,
    variants: attackCounts(casts.main),
    outcomes: withDefias(mainSwingTable),
    felstrikerTable: felstrikerMainSwing,
    procChance: effects.mainProc,
    itemProc: procFor(0),
    coating: mainHand.poisonRank,
    triggersFrostbolt: Boolean(frostbolt),
    ...trinketChances(mainHand),
  };
  const offSwing = {
    name: "Off-hand swings",
    range: rawRange(offHand, apDps * offHand.speed, 0, offHandMultiplier),
    apCoefficient: offHand.speed / 14 * offHandMultiplier,
    zealDamage: zealDamage * offHandMultiplier,
    variants: attackCounts(casts.off),
    outcomes: withDefias(offSwingTable),
    felstrikerTable: felstrikerOffSwing,
    procChance: effects.offProc,
    itemProc: procFor(1),
    coating: offHand.poisonRank,
    ...trinketChances(offHand),
  };
  const sinisterStrike = {
    name: `Sinister Strike ${strike.rank}`,
    range: rawRange(mainHand, apDps * normalizedSpeed,
      strike.bonusDamage, aggressionMultiplier),
    apCoefficient: normalizedSpeed / 14 * aggressionMultiplier,
    zealDamage: zealDamage * aggressionMultiplier,
    variants: specialCounts("strike"),
    outcomes: withDefias(strikeTable),
    felstrikerTable: felstrikerSpecial?.map((outcome, index) => ({ ...outcome, multiplier: strikeTable[index].multiplier })),
    procChance: effects.mainProc,
    itemProc: procFor(0),
    coating: mainHand.poisonRank,
    triggersFrostbolt: Boolean(frostbolt),
    ...trinketChances(mainHand),
  };
  function weaponStrike(multiplier, name, variants, type) {
    return { ...sinisterStrike, type, name, variants,
      range: rawRange(mainHand, apDps * normalizedSpeed, 0, multiplier),
      apCoefficient: normalizedSpeed / 14 * multiplier, zealDamage: zealDamage * multiplier };
  }
  const dagger = mainHand.type === "dagger";
  const sources = [mainSwing, offSwing, talents.hemorrhage
    ? weaponStrike(dagger ? 2.1 : 1.45, "Hemorrhage", sinisterStrike.variants, "hemorrhage") : sinisterStrike];
  if (deepSub && talents.ghostlyStrike && !settings.targetBleedImmune) {
    sources.push(weaponStrike(dagger ? 1.8 : 1.25, "Ghostly Strike", attackCounts(casts.ghost), "ghost"));
  }
  if (eviscerate) {
    const damagePerPoint = eviscerate.damagePerPoint + attackPower * EVISCERATE_AP_PER_POINT;
    const finisherMultiplier = aggressionMultiplier * COUP_DE_GRACE_MULTIPLIER[talents.coupDeGrace];
    const finisherRanges = Array.from({ length: COMBO_POINT_CAP + 1 }, (_, points) => rawRange(eviscerate, damagePerPoint * points, 0, finisherMultiplier));
    sources.push({
      type: "finisher",
      name: `Eviscerate ${eviscerate.rank}`,
      range: finisherRanges[evisceratePoints],
      finisherRanges,
      apCoefficient: EVISCERATE_AP_PER_POINT * finisherMultiplier,
      variants: finisherRanges.slice(1).flatMap((_, index) => specialCounts(`finisher${index + 1}`, index + 1)),
      outcomes: withDefias(specialTable),
      felstrikerTable: felstrikerSpecial,
      procChance: effects.mainProc,
      itemProc: procFor(0),
      coating: mainHand.poisonRank,
      triggersFrostbolt: Boolean(frostbolt),
      ...trinketChances(mainHand),
    });
  }
  if (shank) {
    sources.push({
      type: "shank",
      name: `Shank ${shank.rank}`,
      range: rawRange(offHand, apDps * offHand.speed, 0, SHANK_WEAPON_MULTIPLIER * offHandMultiplier),
      apCoefficient: offHand.speed / 14 * SHANK_WEAPON_MULTIPLIER * offHandMultiplier,
      zealDamage: zealDamage * SHANK_WEAPON_MULTIPLIER * offHandMultiplier,
      variants: attackCounts(casts.shank),
      outcomes: withDefias(shankTable),
      felstrikerTable: felstrikerTable(false, { ...offTableOptions, canMiss: false }),
      coating: offHand.poisonRank,
      procChance: effects.offProc,
      itemProc: offHand.itemProc === "flurryAxe" ? procFor(1) : undefined,
      ...trinketChances(offHand),
    });
  }
  const setOutcomeTables = (source) => {
    source.argentAp = argentAp;
    // Only crit and hit buffs change the attack table. AP buffs change raw damage.
    const tables = Array.from({ length: Math.min(buffStates, FELSTRIKER * 2) }, (_, buffs) =>
      buffedOutcomes(source.outcomes, source.type, buffs, blackhandCrit, source.felstrikerTable));
    source.outcomeTables = Array.from({ length: buffStates }, (_, buffs) => tables[buffs % tables.length]);
    return source;
  };
  if (encounter.windfury) {
    sources.push({
      type: "windfury", name: "Windfury Totem",
      range: rawRange(mainHand, (attackPower + WINDFURY_AP) * mainHand.speed / 14),
      apCoefficient: mainHand.speed / 14, zealDamage,
      variants: attackCounts(casts.windfury),
      outcomes: withDefias(specialTable), felstrikerTable: felstrikerSpecial,
      procChance: 0,
      coating: mainHand.poisonRank,
    });
  }
  sources.forEach(setOutcomeTables);
  const addSource = (source) => sources.push(setOutcomeTables(source));
  const bonusSwing = { ...mainSwing, procChance: 0, itemProc: undefined };
  const countWeaponProc = (type) => landedCounts(sources, (attack) => attack.itemProc?.type === type ? attack.itemProc.chance : 0);
  for (const [type, { name }] of EXTRA_SWING_PROCS) {
    if (chancesFor(type).some(Boolean)) addSource({ ...bonusSwing, type, name, variants: attackCounts(countWeaponProc(type)) });
  }
  if (effects.mainProc || effects.offProc) {
    const extraAttempts = landedCounts(sources, (attack) => attack.procChance);
    addSource({ ...bonusSwing, type: "extraSwing", name: "Hack and Slash extra swings", variants: attackCounts(extraAttempts) });
  }
  if (handOfJustice) {
    addSource({ ...bonusSwing, type: "handOfJustice", name: "Hand of Justice extra swings", variants: attackCounts(timing.counts.handOfJustice) });
  }
  if (ironfoeChance) {
    addSource({ ...bonusSwing, type: "ironfoe", name: "Ironfoe extra swings", variants: attackCounts(timing.counts.ironfoe) });
  }
  for (const [type, result] of Object.entries(timing.periodic)) {
    const { name, damage, school } = PERIODIC_PROCS[type];
    addSource({
      type, name, countKind: "tick", periodic: result,
      range: [damage, damage],
      variants: attackCounts(result.ticks),
      outcomes: [{ name: `${school} damage`, probability: 1, multiplier: 1 }],
      procChance: 0,
      damageMultiplier: 1,
    });
  }
  if (frostbolt) {
    const proc = frostbolt.procPercent / 100;
    const crit = frostbolt.critPercent / 100;
    addSource({
      type: "frostbolt",
      name: "Hammer Frostbolt",
      range: [HAMMER_FROSTBOLT.minDamage, HAMMER_FROSTBOLT.maxDamage],
      variants: attackCounts(landedCounts(sources, (attack) => Number(attack.triggersFrostbolt ?? false))),
      outcomes: [
        { name: "No proc", probability: 1 - proc, multiplier: 0 },
        { name: "Frostbolt proc", probability: proc * (1 - crit), multiplier: 1 },
        { name: "Critical Frostbolt proc", probability: proc * crit, multiplier: 1.5 },
      ],
      procChance: 0,
      damageMultiplier: 1,
    });
  }
  function addTrinketProc(type, item, spell, effect, multiplier, chance) {
    if (!effect) return;
    const crit = effect.critPercent / 100;
    const expectedProcs = landedCounts(sources, (attack) => chance(attack) ?? 0);
    addSource({
      type, name: `${item} · ${spell}`, countKind: "proc",
      range: [effect.minDamage * multiplier, effect.maxDamage * multiplier],
      variants: attackCounts(expectedProcs),
      outcomes: [
        { name: "No proc", probability: 0, multiplier: 0 },
        { name: `${spell} hit`, probability: 1 - crit, multiplier: 1 },
        { name: `Critical ${spell}`, probability: crit, multiplier: 1.5 },
      ],
      procChance: 0,
      damageMultiplier: 1,
    });
  }
  addTrinketProc("flameLash", "Heart of Wyrmthalak", "Flame Lash", flameLash,
    settings.targetIsOrc ? 3 : 1, (attack) => attack.flameLashChance);
  addTrinketProc("maelstrom", "Darkmoon Card: Maelstrom", "Lightning Strike", maelstrom,
    settings.targetIsAquatic ? 2 : 1, (attack) => attack.maelstromChance);
  for (const [type, effect] of DAMAGE_PROCS) {
    if (!chancesFor(type).some(Boolean)) continue;
    const { name, school, damage, damageRange = [damage, damage], undeadMultiplier = 1 } = effect;
    const crit = settings[`${type}CritPercent`] ?? 0;
    if (!Number.isFinite(crit) || crit < 0 || crit > 100) throw new RangeError(`Enter a crit chance from 0 to 100% for ${name}.`);
    // Assume a linear boss health decline for execute effects.
    const multiplier = (settings.targetIsUndead ? undeadMultiplier : 1) * (1 + (effect.executeBonus ?? 0) * 0.25);
    const label = type === "firebolt" || type === "sunrazorFirebolt" ? "Firebolt" : school;
    addSource({ type, name, countKind: "proc", range: damageRange.map((amount) => amount * multiplier),
      damageMultiplier: school === "Physical" ? damageAfterArmour : 1,
      variants: attackCounts(countWeaponProc(type)), outcomes: [
        { name: "No proc", probability: 0, multiplier: 0 },
        { name: `${label} hit`, probability: 1 - crit / 100, multiplier: 1 },
        { name: `Critical ${label}`, probability: crit / 100, multiplier: 1.5 },
      ] });
  }
  if (settings.adaptiveCombatAssistant) {
    const breakDelay = settings.adaptiveBreakDelay ?? 0;
    if (!Number.isFinite(breakDelay) || breakDelay < 0 || breakDelay >= 15) {
      throw new RangeError("Enter a shield break delay from 0 to under 15 seconds.");
    }
    // The shared on-use cooldown starts with the mark when both trinkets are equipped.
    const firstBurst = Number(Boolean(blackhandCrit)) * BLACKHAND_DURATION + breakDelay * TICKS_PER_SECOND;
    const count = breakDelay > 0 ? Math.max(0, 1 + Math.floor((durationTicks - firstBurst + 1e-8) / TRINKET_COOLDOWN)) : 0;
    addSource({ type: "adaptiveBurst", name: "Adaptive Combat Assistant · Damage Sigmoid", range: [90, 110], damageMultiplier: 1,
      variants: attackCounts(count), outcomes: [{ name: "Nature damage", probability: 1, multiplier: 1 }] });
  }
  const poisonChance = INSTANT_POISON_PROC_CHANCE + 0.02 * talents.improvedPoisons;
  const poisonDamageMultiplier = 1 + 0.04 * talents.vilePoisons;
  // Effective partial resistance scales the whole hit, including AP and Venom, without rerolling applications.
  function poisonScale(resisted = 0) {
    if (!Number.isFinite(resisted) || resisted < 0 || resisted > 100) {
      throw new RangeError("Set poison damage resisted to 0–100%.");
    }
    return poisonDamageMultiplier * (1 - resisted / 100);
  }
  const instantScale = poisonScale(settings.instantResisted);
  const deadlyScale = poisonScale(settings.deadlyResisted);
  const poisonBaseCrit = settings.poisonBaseCrit ?? DEFAULT_POISON_BASE_CRIT;
  if (!Number.isFinite(poisonBaseCrit) || poisonBaseCrit < 0 || poisonBaseCrit > 100) {
    throw new RangeError("Enter a base poison crit chance from 0 to 100%.");
  }
  const poisonCritChance = Math.min(1, (poisonBaseCrit + talents.malice) / 100);
  const poisonCrit = poisonChance * poisonCritChance;
  const poisonOutcomes = [
    { name: "No proc", probability: 1 - poisonChance, multiplier: 0 },
    { name: "Poison proc", probability: poisonChance - poisonCrit, multiplier: 1 },
  ];
  if (poisonCrit) poisonOutcomes.push({ name: "Critical poison proc", probability: poisonCrit, multiplier: 1.5 });
  const poisons = new Set([mainPoison, offPoison].filter(Boolean));
  for (const poison of poisons) {
    if (poison.value) continue;
    const eligibleHits = landedCounts(sources, (attack) => Number(attack.coating === poison.rank));
    addSource({
      type: "poison",
      poisonRank: poison.rank,
      name: `Instant Poison ${poison.rank}`,
      range: rawRange(poison, attackPower * INSTANT_POISON_AP_COEFFICIENT, 0, instantScale),
      apCoefficient: INSTANT_POISON_AP_COEFFICIENT * instantScale,
      variants: attackCounts(eligibleHits),
      outcomes: poisonOutcomes,
      procChance: 0,
      damageMultiplier: 1,
    });
  }
  const deadlyCoefficient = DEADLY_POISON_AP_COEFFICIENT * deadlyScale;
  const deadlyByRank = new Map([...poisons].filter(({ value }) => value).map(({ value, tickDamage }) =>
    [value, tickDamage * deadlyScale + attackPower * deadlyCoefficient]));
  if (deadlyByRank.size) {
    const tickDamage = [...deadlyByRank.values()];
    const maxBuffAp = argentAp + CRUSADER_STRENGTH * crusaderChances.filter(Boolean).length;
    const ranks = [...poisons].filter(({ value }) => value).map(({ rank }) => rank).join(" / ");
    addSource({
      type: "deadlyPoison", name: `Deadly Poison ${ranks}`, countKind: "tick",
      range: [Math.min(...tickDamage), (Math.max(...tickDamage) + maxBuffAp * deadlyCoefficient) * DEADLY_POISON_STACK_LIMIT],
      apCoefficient: deadlyCoefficient,
      variants: attackCounts(0),
      outcomes: deadlyOutcomes(poisonCritChance),
      procChance: 0, damageMultiplier: 1,
    });
  }
  if (deepSub) {
    for (const [type, name] of [["garrote", "Garrote VI"], ["rupture", "Rupture VI"], ["mark", "Death Mark IV"]]) {
      if (settings.targetBleedImmune && type !== "mark") continue;
      addSource({ type, name, range: [0, 0], variants: [], countKind: type === "mark" ? "hit" : "tick",
        damageMultiplier: 1, outcomes: [{ name: type === "mark" ? "Detonation" : "Tick", probability: 1, multiplier: 1 }] });
    }
  }
  const attacks = sources.map((source, index) => summarizeAttack(source, index, duration, damageAfterArmour));

  return {
    attacks,
    targetDefense,
    energyCap,
    effectiveWeaponSkills: [mainSkill, offSkill],
    effectiveArmour,
    armourReduction,
    expectedDps: attacks.reduce((sum, attack) => sum + attack.expectedDps, 0),
    fightEnd,
    damageAfterArmour,
    rotation,
    encounter,
    ...(deadlyByRank.size && { deadlyByRank, poisonCritChance, deadlyChance: DEADLY_POISON_PROC_CHANCE + 0.02 * talents.improvedPoisons }),
    ...(handOfJustice && { handOfJustice }),
    ...(ironfoeChance && { ironfoeChance }),
    periodicChances,
    ...(numbingChances && { numbingChances, numbingPain: timing.periodic.numbingPain }),
    ...(timedBuffs && { timedBuffs: timing.timedBuffs }),
    ...(armorEnergizePpm > 0 && { armorEnergize: timing.armorEnergize }),
    ...(defiasChance > 0 && { defiasUptime }),
    ...(crusaderUptime && { crusaderUptime, crusaderAp }),
    ...(rotation.slice && { sliceAndDice: { uptime: timing.uptime.slice, casts: timing.casts.slice } }),
    cooldownResults: Object.entries(DAMAGE_COOLDOWNS)
      .filter(([key]) => cooldowns[key])
      .map(([key, { name }]) => ({ name, casts: timing.casts[key], uptime: timing.uptime[key] }))
      .concat(cooldowns.coldBlood ? [{ name: "Cold Blood", casts: timing.casts.coldBlood }] : []),
  };
}

function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function countHandOfJusticeProcs(hits, chance, counts) {
  let firstActive = 0;
  let blocked = 0;
  for (const hit of hits) {
    while (hits[firstActive].time + HAND_OF_JUSTICE_COOLDOWN <= hit.time + 1e-8) {
      blocked -= hits[firstActive++].procProbability;
    }
    // Successful procs within the cooldown are mutually exclusive.
    hit.procProbability = chance * (1 - blocked);
    blocked += hit.procProbability;
    counts[hit.buffs] += hit.procProbability;
  }
}

function expectedProcUptime(hits, chance, duration, buffLength) {
  let entered = 0;
  let expired = 0;
  let time = 0;
  let activeTicks = 0;
  while (time < duration) {
    const nextHit = hits[entered]?.time ?? Infinity;
    const nextExpiry = entered > expired ? hits[expired].time + buffLength : Infinity;
    const next = Math.min(nextHit, nextExpiry, duration);
    // At least one eligible hit during the buff window must have procced.
    activeTicks += (next - time) * (1 - (1 - chance) ** (entered - expired));
    time = next;
    if (time === duration) break;
    if (nextHit <= nextExpiry) entered++;
    else expired++;
  }
  return activeTicks / duration;
}

function sortMeleeEvents(events) {
  events.sort((first, second) => first.time - second.time || Number(second.mainSwing) - Number(first.mainSwing));
}

function resolveIronfoe(events, chance, random, fire) {
  let queued = false;
  let readyAt = 0;
  for (const { time, mainSwing, landed, buffs, hand } of events) {
    if (mainSwing && queued) {
      queued = false;
      fire(buffs, time);
    }
    if (hand === 0 && landed && !queued && time + 1e-8 >= readyAt && random() < chance) {
      queued = true;
      readyAt = time + IRONFOE_COOLDOWN;
    }
  }
}

function resolvePeriodicProc(events, chances, random, encounter, effect) {
  const duration = encounter.durationTicks;
  const interval = effect.interval * TICKS_PER_SECOND;
  const activeTicks = effect.duration * TICKS_PER_SECOND;
  let expiry = 0;
  let nextTick = Infinity;
  let uptimeTicks = 0;
  let applications = 0;
  let ticks = 0;

  function tickThrough(time) {
    const end = Math.min(time, expiry);
    while (nextTick <= end + 1e-8) {
      ticks++;
      nextTick += interval;
    }
  }

  for (const { time, hand, landed } of events) {
    if (!landed || !chances[hand] || random() >= chances[hand]) continue;
    tickThrough(time);
    const end = Math.min(targetEnd(time, duration, encounter.switchTicks), time + activeTicks);
    uptimeTicks += end - Math.min(duration, Math.max(time, expiry));
    expiry = end;
    nextTick = time + interval;
    applications++;
  }
  tickThrough(duration);
  return { applications, ticks, uptime: uptimeTicks / duration };
}

function deadlyOutcomes(crit) {
  return [
    { name: "Normal tick", probability: 1 - crit, multiplier: 1 },
    { name: "Critical tick", probability: crit, multiplier: 1.5 },
  ];
}

function resolveDeadlyPoison(hits, encounter, apCoefficient, critChance, critRandom, lightStarts, apWindows = [], procs) {
  const { durationTicks: duration, blackhandCrit = 0 } = encounter;
  hits.sort((first, second) => first.time - second.time);
  const interval = DEADLY_POISON_INTERVAL * TICKS_PER_SECOND;
  const lifetime = DEADLY_POISON_DURATION * TICKS_PER_SECOND;
  let stacks = 0;
  let damagePerStack = 0;
  let nextTick = Infinity;
  let expiry = 0;
  let uptime = 0;
  let ticks = 0;
  let stackTicks = 0;
  let expectedCritTicks = 0;
  let damage = 0;
  let rolledDamage = 0;

  function tickThrough(time) {
    while (nextTick <= Math.min(time, expiry) + 1e-8) {
      ticks++;
      stackTicks += stacks;
      let bonusAp = 0;
      for (const { start, end, amount } of apWindows) {
        if (start > nextTick) break;
        if (nextTick < end) bonusAp += amount;
      }
      const light = lightStarts.some(start => start <= nextTick && nextTick < start + DAMAGE_COOLDOWNS.elunesLight.duration);
      const marked = nextTick % TRINKET_COOLDOWN < BLACKHAND_DURATION;
      const buffs = (light ? ELUNES_LIGHT : 0) | (marked ? BLACKHAND_MARK : 0);
      const crit = Math.min(1, critChance + temporaryCritBonus(buffs, blackhandCrit));
      const base = stacks * (damagePerStack + bonusAp * apCoefficient) * (venomActive(procs.venomStarts, nextTick) ? 1.30 : 1);
      // Average the crit roll for comparisons, sample once per whole tick for fight variance.
      expectedCritTicks += crit;
      damage += base * (1 + 0.5 * crit);
      const rolled = base * (critRandom() < crit ? 1.5 : 1);
      rolledDamage += rolled;
      storeDamage(procs.marks, nextTick, rolled);
      nextTick += interval;
    }
  }

  for (const hit of hits) {
    tickThrough(hit.time);
    if (!stacks || hit.time + 1e-8 >= expiry) {
      stacks = 0;
      damagePerStack = 0;
      nextTick = hit.time + interval;
    }
    stacks = Math.min(stacks + 1, DEADLY_POISON_STACK_LIMIT);
    damagePerStack = Math.max(damagePerStack, hit.damagePerStack);
    const end = Math.min(targetEnd(hit.time, duration, encounter.switchTicks), hit.time + lifetime);
    uptime += end - Math.min(duration, Math.max(hit.time, expiry));
    expiry = end;
  }
  tickThrough(duration);
  return { applications: hits.length, ticks, stackTicks, uptime: uptime / duration, damage, rolledDamage, expectedCritTicks };
}

function trackTimedGearBuffs(encounter, random, crusaderRandom, trackPoisonTicks = false) {
  const { felstrikerChances, argentChances, zealChances, blackhandCrit, durationTicks } = encounter;
  const argentDuration = WEAPON_PROCS.argentAvenger.duration * TICKS_PER_SECOND;
  const zealDuration = WEAPON_PROCS.zeal.duration * TICKS_PER_SECOND;
  // Deadly Poison ticks are resolved after the full, time-ordered melee timeline.
  const apWindows = trackPoisonTicks ? [] : undefined;
  function trackAura(duration, flag, amount = 0, roll = random) {
    let window;
    let until = 0;
    let ticks = 0;
    let applications = 0;
    return {
      at: (time) => time < until ? flag : 0,
      onHit(time, chance) {
        if (!chance || roll() >= chance) return;
        if (amount && apWindows) {
          if (!window || time >= until) {
            window = { start: time, end: time + duration, amount };
            apWindows.push(window);
          } else {
            window.end = time + duration;
          }
        }
        ticks += Math.min(durationTicks, time + duration) - Math.min(durationTicks, Math.max(time, until));
        until = time + duration;
        applications++;
      },
      get uptime() { return ticks / durationTicks; },
      get applications() { return applications; },
    };
  }
  const felstriker = trackAura(FELSTRIKER_DURATION, FELSTRIKER);
  const argent = trackAura(argentDuration, ARGENT_AVENGER, encounter.argentAp);
  const zeal = trackAura(zealDuration, ZEAL);
  const { crusaderChances } = encounter;
  const crusader = crusaderChances && [MAIN_CRUSADER, OFF_CRUSADER].map((flag) =>
    trackAura(CRUSADER_DURATION, flag, CRUSADER_STRENGTH, crusaderRandom));
  return {
    apWindows,
    at(time, light) {
      const cycleTime = time % TRINKET_COOLDOWN;
      const marked = blackhandCrit && cycleTime < BLACKHAND_DURATION && time - cycleTime < durationTicks;
      const strength = crusader ? crusader[0].at(time) | crusader[1].at(time) : 0;
      return Number(light) | (marked ? BLACKHAND_MARK : 0) | felstriker.at(time) | argent.at(time) | zeal.at(time) | strength;
    },
    onHit(time, hand, shank = false) {
      if (!shank) felstriker.onHit(time, felstrikerChances[hand]);
      argent.onHit(time, argentChances[hand]);
      if (!shank) zeal.onHit(time, zealChances[hand]);
      crusader?.[hand].onHit(time, crusaderChances[hand]);
    },
    onHackAndSlash(time) {
      crusader?.[0].onHit(time, crusaderChances[0]);
    },
    get mainCrusaderUptime() { return crusader[0].uptime; },
    get offCrusaderUptime() { return crusader[1].uptime; },
    get mainCrusaderApplications() { return crusader[0].applications; },
    get offCrusaderApplications() { return crusader[1].applications; },
    get felstrikerUptime() { return felstriker.uptime; },
    get felstrikerApplications() { return felstriker.applications; },
    get argentUptime() { return argent.uptime; },
    get argentApplications() { return argent.applications; },
    get zealUptime() { return zeal.uptime; },
    get zealApplications() { return zeal.applications; },
  };
}

function sampleEncounter(encounter, handOfJustice, swingAvoidance, defiasChance, gearEffects) {
  const ROTATION_SAMPLES = encounter.rotationSamples;
  const { ironfoeChance, periodicChances } = gearEffects;
  // AP and crit swaps can reuse schedules with the same avoidance and energy rules.
  const key = JSON.stringify([encounter, handOfJustice, swingAvoidance, defiasChance, gearEffects]);
  if (encounterTimingCache.has(key)) return encounterTimingCache.get(key);
  const newCounts = () => Array(encounter.buffStates).fill(0);
  const counts = { main: newCounts(), off: newCounts(), strike: newCounts(), shank: newCounts() };
  if (encounter.rotation.sub) counts.ghost = newCounts();
  if (encounter.windfury) counts.windfury = newCounts();
  if (handOfJustice) counts.handOfJustice = newCounts();
  if (ironfoeChance) counts.ironfoe = newCounts();
  for (let points = 1; points <= COMBO_POINT_CAP; points++) counts[`finisher${points}`] = newCounts();
  const casts = { bladeFlurry: 0, adrenalineRush: 0, elunesLight: 0, slice: 0, coldBlood: 0 };
  const uptime = { ...casts };
  const armorEnergize = { procs: 0, restored: 0, wasted: 0 };
  let defiasUptime = 0;
  const periodicEntries = Object.entries(periodicChances);
  const periodic = Object.fromEntries(periodicEntries.map(([type]) => [type, { applications: 0, ticks: 0, uptime: 0 }]));
  const timedBuffs = encounter.orderedSwings && {
    ...(encounter.crusaderChances && {
      mainCrusaderUptime: 0, offCrusaderUptime: 0, mainCrusaderApplications: 0, offCrusaderApplications: 0,
    }),
    ...(encounter.felstrikerChances.some(Boolean) && { felstrikerApplications: 0, felstrikerUptime: 0 }),
    ...(encounter.argentAp && { argentApplications: 0, argentUptime: 0 }),
    ...(encounter.zealChances.some(Boolean) && { zealApplications: 0, zealUptime: 0 }),
  };
  const buffStats = Object.keys(timedBuffs || {});
  for (let trial = 0; trial < ROTATION_SAMPLES; trial++) {
    const random = seededRandom(DEFAULT_SEED + trial * 0x9e3779b9);
    const hits = (handOfJustice || defiasChance) && [];
    const meleeEvents = ironfoeChance || periodicEntries.length ? [] : null;
    const crusaderRandom = encounter.crusaderChances && seededRandom(103 + trial * 0x9e3779b9);
    const buffState = timedBuffs && trackTimedGearBuffs(encounter, seededRandom(131 + trial * 0xa1b7d955), crusaderRandom);
    function landedHit(time, buffs, hand, shank = false) {
      buffState?.onHit(time, hand, shank);
      // Expected swing counts are calculated separately. Sample only the landed
      // Hack and Slash attacks needed to advance the main-hand enchant window.
      if (!encounter.crusaderChances?.[0] || !encounter.hackChances[hand]) return;
      const avoidance = buffs & FELSTRIKER ? encounter.felstrikerAvoidance[0] : swingAvoidance[0];
      if (crusaderRandom() < encounter.hackChances[hand] * (1 - avoidance)) buffState.onHackAndSlash(time);
    }
    const swingRandom = swingAvoidance && seededRandom(43 + trial * 0x85ebca6b);
    const armorProcRandom = encounter.armorEnergizePpm && seededRandom(57 + trial * 0x165667b1);
    const swing = swingAvoidance && ((hand, light, time) => {
      const buffs = buffState ? buffState.at(time, light) : Number(light);
      if (buffState) counts[hand === 0 ? "main" : "off"][buffs]++;
      const landed = swingRandom() >= (buffs & FELSTRIKER ? encounter.felstrikerAvoidance[hand] : swingAvoidance[hand]);
      if (landed) landedHit(time, buffs, hand);
      if (hits && landed) hits.push({ time, buffs });
      if (landed || hand === 0) meleeEvents?.push({ time, buffs, landed, hand, mainSwing: hand === 0 });
      return landed;
    });
    const cast = (action, light, points, time, cold) => {
      const buffs = buffState ? buffState.at(time, light) : Number(light);
      const shank = action.type === "shank";
      if (action.type === "mark" || action.type === "rupture" || action.type === "garrote") return random() >= action.avoid;
      const name = action.type === "finisher" ? `finisher${points}` : action.type;
      if (cold) (counts[`cold_${name}`] ??= newCounts())[buffs]++;
      else counts[name][buffs]++;
      const avoidance = buffs & FELSTRIKER && !shank
        ? encounter.felstrikerAvoidance[2] : action.avoid;
      const landed = random() >= avoidance;
      if (hits && landed && (!shank || handOfJustice)) hits.push({ time, buffs, shank });
      if (landed) landedHit(time, buffs, shank ? 1 : 0, shank);
      if (landed && !shank) {
        meleeEvents?.push({ time, buffs, landed, hand: 0, mainSwing: false });
      }
      return landed;
    };
    const windRandom = encounter.windfury && seededRandom(149 + trial * 0x27d4eb2f);
    const windfury = windRandom && ((light, time) => {
      if (windRandom() >= WINDFURY_CHANCE) return false;
      const buffs = buffState ? buffState.at(time, light) : Number(light);
      counts.windfury[buffs]++;
      if (windRandom() < (buffs & FELSTRIKER ? encounter.felstrikerAvoidance[2] : encounter.windfury.avoid)) return false;
      if (handOfJustice) hits.push({ time, buffs, windfury: true });
      return true;
    });
    const result = runEncounter(encounter, random, cast, swing, armorProcRandom, windfury);
    armorEnergize.wasted += result.armorEnergize.wasted;
    armorEnergize.procs += result.armorEnergize.procs;
    armorEnergize.restored += result.armorEnergize.restored;
    for (const buff of Object.keys(casts)) {
      casts[buff] += result.casts[buff];
      uptime[buff] += result.uptime[buff] ?? 0;
    }
    for (let light = 0; !buffState && light <= 1; light++) {
      counts.main[light] += result.swings[0][light];
      counts.off[light] += result.swings[1][light];
    }
    if (hits) {
      hits.sort((a, b) => a.time - b.time);
      if (handOfJustice) countHandOfJusticeProcs(hits, handOfJustice.chance, counts.handOfJustice);
      if (defiasChance) {
        const defiasHits = handOfJustice ? hits.filter(({ shank, windfury }) => !shank && !windfury) : hits;
        defiasUptime += expectedProcUptime(defiasHits, defiasChance, encounter.durationTicks, DEFIAS_CRIT_DURATION);
      }
    }
    if (meleeEvents) sortMeleeEvents(meleeEvents);
    if (ironfoeChance) {
      const procRandom = seededRandom(71 + trial * 0x27d4eb2f);
      resolveIronfoe(meleeEvents, ironfoeChance, procRandom, (buffs) => {
        counts.ironfoe[buffs] += IRONFOE_EXTRA_SWINGS;
      });
    }
    for (const [index, [type, chances]] of periodicEntries.entries()) {
      if (!chances.some(Boolean)) continue;
      const procRandom = seededRandom(89 + trial * 0x4a9f81d7 + index * 0x9e3779b9);
      const result = resolvePeriodicProc(meleeEvents, chances, procRandom, encounter, PERIODIC_PROCS[type]);
      for (const key of Object.keys(result)) periodic[type][key] += result[key];
    }
    if (buffState) {
      for (const key of buffStats) timedBuffs[key] += buffState[key];
    }
  }
  for (const buff of Object.keys(casts)) {
    casts[buff] /= ROTATION_SAMPLES;
    uptime[buff] /= ROTATION_SAMPLES * encounter.durationTicks;
  }
  for (const pair of Object.values(counts)) {
    for (const [index, count] of pair.entries()) pair[index] = count / ROTATION_SAMPLES;
  }
  armorEnergize.procs /= ROTATION_SAMPLES;
  armorEnergize.restored /= ROTATION_SAMPLES;
  armorEnergize.wasted /= ROTATION_SAMPLES;
  for (const effect of [...Object.values(periodic), ...(timedBuffs ? [timedBuffs] : [])]) {
    for (const key of Object.keys(effect)) effect[key] /= ROTATION_SAMPLES;
  }
  if (encounter.argentAp) timedBuffs.argentAp = encounter.argentAp;
  if (timedBuffs && encounter.blackhandCrit) {
    const remaining = encounter.durationTicks % TRINKET_COOLDOWN;
    const activeTicks = Math.floor(encounter.durationTicks / TRINKET_COOLDOWN) * BLACKHAND_DURATION
      + Math.min(remaining, BLACKHAND_DURATION);
    timedBuffs.blackhandUptime = activeTicks / encounter.durationTicks;
    timedBuffs.blackhandCrit = encounter.blackhandCrit;
  }
  const timing = {
    casts, uptime, counts, armorEnergize, defiasUptime: defiasUptime / ROTATION_SAMPLES,
    periodic, timedBuffs,
  };
  if (encounterTimingCache.size >= 12) encounterTimingCache.delete(encounterTimingCache.keys().next().value);
  encounterTimingCache.set(key, timing);
  return timing;
}

function sampleDamage(settings, estimate, seed) {
  const TRIALS = settings.trials ?? DEFAULT_TRIALS;
  const { attacks, encounter, effectiveArmour, armourReduction, expectedDps, sliceAndDice, timedBuffs,
    cooldownResults, handOfJustice, armorEnergize, defiasUptime, targetDefense, effectiveWeaponSkills,
    crusaderUptime, crusaderAp, ironfoeChance, periodicChances, numbingPain, deadlyByRank, deadlyChance } = estimate;
  const random = seededRandom(seed);
  const maelstrom = attacks.find((attack) => attack.type === "maelstrom");
  const flameLash = attacks.find((attack) => attack.type === "flameLash");
  const deadlyAttack = attacks.find(({ type }) => type === "deadlyPoison");
  const deadlyCritRandom = deadlyAttack && seededRandom(seed ^ 0x907a35cf);
  const deadlyTotals = deadlyAttack && { ticks: 0, stackTicks: 0, applications: 0, uptime: 0, damage: 0, expectedCritTicks: 0 };
  // Separate proc rolls preserve physical rolls and let each proc be toggled independently.
  const procs = {
    glanceRandom: seededRandom(seed ^ 0xc2b2ae35 ^ 0x85ebca6b),
    poisonRandom: seededRandom(seed ^ 0x9e3779b9),
    poisonByRank: new Map(attacks.filter((attack) => attack.type === "poison").map((attack) => [attack.poisonRank, attack])),
    ...(deadlyAttack && { deadlyByRank, deadlyChance, deadlyHits: [], deadlyRandom: seededRandom(seed ^ 0xbe72af49) }),
    frostboltRandom: seededRandom(seed ^ 0x85ebca6b),
    frostbolt: attacks.find((attack) => attack.type === "frostbolt"),
    flameLash,
    flameLashRandom: flameLash && seededRandom(seed ^ 0x94d049bb),
    maelstrom,
    maelstromRandom: maelstrom && seededRandom(seed ^ 0x76b1dc1f),
    itemAttacks: new Map(attacks.filter(({ type }) => INSTANT_WEAPON_PROCS.has(type))
      .map((attack) => [attack.type, attack])),
    weaponRandom: seededRandom(seed ^ 0x4e4cf79b),
  };
  for (const row of procs.poisonByRank.values()) {
    Object.assign(row, { boostedHits: 0, boostedCrit: 0, bonusDamage: 0 });
  }
  const [mainAttack, offAttack, strikeAttack] = attacks;
  const abilityAttacks = {
    strike: strikeAttack,
    finisher: attacks.find((attack) => attack.type === "finisher"),
    ghost: attacks.find(attack => attack.type === "ghost"),
    shank: attacks.find((attack) => attack.type === "shank"),
  };
  const extraSwing = attacks.find((attack) => attack.type === "extraSwing");
  const trinketSwing = attacks.find((attack) => attack.type === "handOfJustice");
  const trinketRandom = handOfJustice && seededRandom(seed ^ 0x27d4eb2f);
  const trinketDamageRandom = handOfJustice && seededRandom(seed ^ 0x165667b1);
  const ironfoeSwing = attacks.find((attack) => attack.type === "ironfoe");
  const ironfoeProcRandom = ironfoeSwing && seededRandom(seed ^ 0x63d83595);
  const ironfoeDamageRandom = ironfoeSwing && seededRandom(seed ^ 0x4a9f81d7);
  const periodicAttacks = attacks.filter(({ type }) => PERIODIC_PROCS[type]).map((attack, index) => ({
    attack, effect: PERIODIC_PROCS[attack.type], chances: periodicChances[attack.type],
    random: seededRandom(seed ^ (0x7f4a7c15 + index * 0x9e3779b9)),
  })).filter(({ chances }) => chances.some(Boolean));
  const gearBuffRandom = timedBuffs && seededRandom(seed ^ 0x4864a63d);
  const crusaderRandom = crusaderUptime && seededRandom(seed ^ 0xd1b54a35);
  const adaptiveBurst = attacks.find((attack) => attack.type === "adaptiveBurst");
  const adaptiveRandom = adaptiveBurst && seededRandom(seed ^ 0x63ffd997);
  const swingRandom = (encounter.rotation.sub || settings.talents?.venom || encounter.windfury || handOfJustice || armorEnergize || ironfoeSwing || periodicAttacks.length || numbingPain || timedBuffs || deadlyAttack)
    && seededRandom(seed ^ 0xc2b2ae35);
  const armorProcRandom = armorEnergize && seededRandom(seed ^ 0x4cf5ad43);
  const windAttack = attacks.find(({ type }) => type === "windfury");
  const windRandom = windAttack && seededRandom(seed ^ 0x722ba30b);
  const swingAttacks = [mainAttack, offAttack];
  const damageBySource = new Float64Array(attacks.length);
  const sourceDps = attacks.map(() => []);
  const trialDps = [];
  const hits = handOfJustice && [];
  const meleeEvents = ironfoeSwing || periodicAttacks.length ? [] : null;
  let buffState;
  const windfury = windAttack && ((light, time) => {
    if (windRandom() >= WINDFURY_CHANCE) return false;
    const buffs = buffState ? buffState.at(time, light) : Number(light);
    const landed = recordAttack(windAttack, windRandom, damageBySource, undefined, procs, buffs, 0, time);
    if (landed && hits) hits.push({ time, buffs });
    return landed;
  });
  const sub = encounter.rotation.sub;
  const venom = settings.talents?.venom && encounter.rotation.shank;
  const special = new Map(attacks.filter(a => ["garrote", "rupture", "mark"].includes(a.type)).map(a => [a.type, a]));
  const events = [];
  const bleedRandom = sub && seededRandom(seed ^ 0xc0b04041);
  function deal(type, value, normal = value, crit = 0) {
    const row = special.get(type);
    damageBySource[row.index] += value;
    row.min = row.attempts ? Math.min(row.min, normal) : normal;
    row.max = Math.max(row.max, normal);
    row.critTicks = (row.critTicks ?? 0) + crit;
    row.tickDamage = (row.tickDamage ?? 0) + normal * (1 + crit);
    row.attempts++;
  }
  const cast = (action, light, points, time, cold) => {
    const buffs = buffState ? buffState.at(time, light) : Number(light);
    if (venom && action.type === "shank") procs.venomStarts.push(time);
    if (sub && special.has(action.type)) {
      if (random() < action.avoid) return false;
      const event = { type: action.type, time, points, stored: 0,
        targetEnd: targetEnd(time, encounter.durationTicks, encounter.switchTicks),
        ap: settings.attackPower + bonusAttackPower(buffs, encounter.argentAp ?? 0),
        crit: settings.crit + 100 * temporaryCritBonus(buffs, encounter.blackhandCrit ?? 0) };
      events.push(event);
      if (action.type === "mark") procs.marks.push(event);
      return true;
    }
    const landed = recordAttack(abilityAttacks[action.type], random, damageBySource, extraSwing, procs, buffs, points, time, cold);
    if (sub && landed && action.type === "strike") {
      events.push({ time, type: "strike", targetEnd: targetEnd(time, encounter.durationTicks, encounter.switchTicks) });
    }
    const shank = action.type === "shank";
    if (hits && landed) hits.push({ time, buffs });
    if (landed) buffState?.onHit(time, shank ? 1 : 0, shank);
    if (landed && !shank) {
      meleeEvents?.push({ time, buffs, landed, hand: 0, mainSwing: false });
    }
    return landed;
  };
  const swing = swingRandom && ((hand, light, time) => {
    const buffs = buffState ? buffState.at(time, light) : Number(light);
    const landed = recordAttack(swingAttacks[hand], swingRandom, damageBySource, extraSwing, procs, buffs, 0, time);
    if (landed) {
      buffState?.onHit(time, hand);
      if (hits) hits.push({ time, buffs });
    }
    if (landed || hand === 0) meleeEvents?.push({ time, buffs, landed, hand, mainSwing: hand === 0 });
    return landed;
  });
  for (let trial = 0; trial < TRIALS; trial++) {
    damageBySource.fill(0);
    if (sub) { events.length = 0; procs.marks = []; }
    if (venom) procs.venomStarts = [];
    if (deadlyAttack) procs.deadlyHits.length = 0;
    if (hits) hits.length = 0;
    if (meleeEvents) meleeEvents.length = 0;
    if (timedBuffs) {
      buffState = trackTimedGearBuffs(encounter, gearBuffRandom, crusaderRandom, Boolean(deadlyAttack));
      procs.buffState = buffState;
    }
    const timeline = runEncounter(encounter, random, cast, swing, armorProcRandom, windfury);
    if (!swing) {
      // With no time-sensitive swing effects, only the swing count in each crit window matters.
      for (const [hand, counts] of timeline.swings.entries()) {
        for (const [light, attempts] of counts.entries()) {
          for (let attempt = 0; attempt < attempts; attempt++) {
            recordAttack(swingAttacks[hand], random, damageBySource, extraSwing, procs, light);
          }
        }
      }
    }
    if (hits) {
      hits.sort((a, b) => a.time - b.time);
      let readyAt = 0;
      for (const { time, buffs } of hits) {
        if (time + 1e-8 < readyAt || trinketRandom() >= handOfJustice.chance) continue;
        readyAt = time + HAND_OF_JUSTICE_COOLDOWN;
        recordAttack(trinketSwing, trinketDamageRandom, damageBySource, undefined, procs, buffs, 0, time);
      }
    }
    if (meleeEvents) sortMeleeEvents(meleeEvents);
    if (ironfoeSwing) {
      resolveIronfoe(meleeEvents, ironfoeChance, ironfoeProcRandom, (buffs, time) => {
        for (let index = 0; index < IRONFOE_EXTRA_SWINGS; index++) {
          recordAttack(ironfoeSwing, ironfoeDamageRandom, damageBySource, undefined, procs, buffs, 0, time);
        }
      });
    }
    for (const { attack, effect, chances, random } of periodicAttacks) {
      const { ticks } = resolvePeriodicProc(meleeEvents, chances, random, encounter, effect);
      damageBySource[attack.index] += ticks * effect.damage;
    }
    if (deadlyAttack) {
      const result = resolveDeadlyPoison(procs.deadlyHits, encounter, deadlyAttack.apCoefficient,
        estimate.poisonCritChance, deadlyCritRandom, timeline.lightStarts, buffState?.apWindows, procs);
      for (const key of Object.keys(deadlyTotals)) deadlyTotals[key] += result[key];
      damageBySource[deadlyAttack.index] = result.rolledDamage;
    }
    if (adaptiveBurst) {
      for (let use = 0; use < adaptiveBurst.attempts; use++) {
        recordAttack(adaptiveBurst, adaptiveRandom, damageBySource);
      }
    }
    if (sub) resolveSubtlety(events, encounter.durationTicks, sub.talents, deal, bleedRandom);
    let totalDps = 0;
    for (const [index, damage] of damageBySource.entries()) {
      const dps = damage * attacks[index].damageMultiplier / settings.duration;
      sourceDps[index].push(dps);
      totalDps += dps;
    }
    trialDps.push(totalDps);
  }
  let extraDps = 0;
  for (const row of procs.poisonByRank.values()) {
    if (!row.boostedHits || !row.attempts) continue;
    const fraction = Math.min(1, row.boostedHits / (TRIALS * row.attempts));
    const bonus = row.bonusDamage / (TRIALS * settings.duration);
    const crit = row.boostedCrit / row.boostedHits;
    row.outcomes = row.outcomes.map((o, i) => ({ ...o,
      probability: o.probability + 0.20 * fraction * [-1, 1 - crit, crit][i] }));
    row.expectedDps += bonus;
    row.max *= 1.30;
    row.meanDamagePerLandedHit = row.expectedDps * settings.duration / (row.attempts * (1 - row.outcomes[0].probability));
    extraDps += bonus;
  }
  for (const row of special.values()) {
    if (row.type !== "mark" && row.attempts) {
      const crit = row.critTicks / row.attempts;
      row.outcomes = [{ name: "Tick", probability: 1 - crit, multiplier: 1 },
        { name: "Critical tick", probability: crit, multiplier: 2 }];
    }
    row.expectedDps = (row.tickDamage ?? 0) / (TRIALS * settings.duration);
    row.attempts /= TRIALS;
    row.meanDamagePerLandedHit = row.attempts ? row.expectedDps * settings.duration / row.attempts : 0;
    extraDps += row.expectedDps;
  }
  const totalStats = summarizeDps(trialDps);
  trialDps.sort((a, b) => a - b);
  if (deadlyAttack) {
    const { ticks, stackTicks, applications, uptime, damage } = deadlyTotals;
    Object.assign(deadlyAttack, {
      attempts: ticks / TRIALS,
      outcomes: deadlyOutcomes(ticks ? deadlyTotals.expectedCritTicks / ticks : 0),
      periodic: {
        applications: applications / TRIALS, uptime: uptime / TRIALS, averageStacks: ticks ? stackTicks / ticks : 0,
      },
      expectedDps: damage / (TRIALS * settings.duration),
      meanDamagePerLandedHit: ticks ? damage / ticks : 0,
    });
  }
  return {
    targetDefense,
    energyCap: encounter.energyCap,
    effectiveWeaponSkills,
    effectiveArmour,
    armourReduction,
    expectedDps: expectedDps + extraDps + (deadlyAttack?.expectedDps ?? 0),
    ...(sliceAndDice && { sliceAndDice }),
    ...(cooldownResults?.length && { cooldownResults }),
    ...(armorEnergize && { armorEnergize }),
    ...(defiasUptime !== undefined && { defiasUptime }),
    ...(crusaderUptime && { crusaderUptime, crusaderAp }),
    ...(numbingPain && { numbingPain }),
    ...(timedBuffs && { timedBuffs }),
    attacks: attacks.map((attack, index) => ({ ...attack, ...summarizeDps(sourceDps[index]) })),
    ...totalStats,
    lowDps: trialDps[Math.floor(TRIALS * 0.05)],
    highDps: trialDps[Math.ceil(TRIALS * 0.95) - 1],
    trials: TRIALS,
  };
}

export function estimateDamage(settings) {
  const estimate = prepareDamage(settings);
  if (estimate.deadlyByRank || estimate.rotation.sub || settings.talents?.venom) estimate.expectedDps = sampleDamage(settings, estimate, DEFAULT_SEED).expectedDps;
  return estimate;
}

export function simulate(settings, seed = DEFAULT_SEED) {
  return sampleDamage(settings, prepareDamage(settings), seed);
}
