import { DAMAGE_COOLDOWNS, runEncounter } from "./encounter.js?v=5";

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

export const INSTANT_POISON_RANKS = [
  { rank: "I", level: 20, minDamage: 13, maxDamage: 17 },
  { rank: "II", level: 28, minDamage: 20, maxDamage: 26 },
  { rank: "III", level: 36, minDamage: 29, maxDamage: 37 },
  { rank: "IV", level: 44, minDamage: 45, maxDamage: 57 },
  { rank: "V", level: 52, minDamage: 62, maxDamage: 80 },
  { rank: "VI", level: 60, minDamage: 76, maxDamage: 100 },
];

export const DEADLY_POISON_RANKS = [
  { rank: "I", value: "deadly:I", level: 30, tickDamage: 6 },
  { rank: "II", value: "deadly:II", level: 38, tickDamage: 9 },
  { rank: "III", value: "deadly:III", level: 46, tickDamage: 14 },
  { rank: "IV", value: "deadly:IV", level: 54, tickDamage: 18 },
  { rank: "V", value: "deadly:V", level: 60, tickDamage: 23 },
];

export const HAMMER_FROSTBOLT = { minDamage: 40, maxDamage: 60, procPercent: 17, critPercent: 12 };
export const FLAME_LASH = { minDamage: 112, maxDamage: 168, ppm: 2, critPercent: 15 };
export const NUMBING_PAIN = { damage: 10, interval: 1, duration: 10, attackSlow: 0.11, ppm: 1 };
export const WEAPON_PROCS = {
  firebolt: { name: "Teebu’s · Firebolt", rate: 1, school: "Fire", damage: 140, description: "Firebolt · 140 Fire damage" },
  deepWoodsWrath: { name: "Axe of the Deep Woods · Wrath", rate: 1, school: "Nature", damageRange: [105, 147],
    description: "Wrath · 105–147 Nature damage" },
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

const DAMAGE_PROCS = Object.entries(WEAPON_PROCS).filter(([, effect]) => (effect.damage || effect.damageRange) && !effect.interval);
const PERIODIC_PROCS = { numbingPain: { ...NUMBING_PAIN, school: "Nature", name: "Keris · Numbing Pain" },
  ...Object.fromEntries(Object.entries(WEAPON_PROCS).filter(([, effect]) => effect.interval)) };
const EXTRA_SWING_PROCS = Object.entries(WEAPON_PROCS).filter(([, effect]) => effect.extraSwing);
const INSTANT_WEAPON_PROCS = new Set([...DAMAGE_PROCS, ...EXTRA_SWING_PROCS].map(([type]) => type));

export const ROGUE_TALENTS = {
  coupDeGrace: { name: "Coup de Grace", tree: "combat", maxRank: 3, defaultRank: 3 },
  efficientStrikes: { name: "Efficient Strikes", tree: "combat", maxRank: 2, defaultRank: 2 },
  improvedSliceAndDice: { name: "Improved Slice and Dice", tree: "assassination", maxRank: 3, defaultRank: 3 },
  precision: { name: "Precision", tree: "combat", maxRank: 3, defaultRank: 3 },
  aggression: { name: "Aggression", tree: "combat", maxRank: 3, defaultRank: 3 },
  flawlessExecution: { name: "Flawless Execution", tree: "combat", maxRank: 1, defaultRank: 1 },
  weaponExpertise: { name: "Weapon Expertise", tree: "combat", maxRank: 2, defaultRank: 1 },
  dualWieldSpecialization: { name: "Dual Wield Specialization", tree: "combat", maxRank: 2, defaultRank: 2 },
  hackAndSlashRank: { name: "Hack and Slash", tree: "combat", maxRank: 5, defaultRank: 5 },
  flashOfSteel: { name: "Flash of Steel", tree: "combat", maxRank: 5, defaultRank: 5 },
  bladeFlurry: { name: "Blade Flurry", tree: "combat", maxRank: 1, defaultRank: 1 },
  adrenalineRush: { name: "Adrenaline Rush", tree: "combat", maxRank: 1, defaultRank: 1 },
  malice: { name: "Malice", tree: "assassination", maxRank: 5, defaultRank: 0 },
  ruthlessness: { name: "Ruthlessness", tree: "assassination", maxRank: 3, defaultRank: 2 },
  lethality: { name: "Lethality", tree: "assassination", maxRank: 2, defaultRank: 0 },
  vilePoisons: { name: "Vile Poisons", tree: "assassination", maxRank: 5, defaultRank: 0 },
  improvedPoisons: { name: "Improved Poisons", tree: "assassination", maxRank: 5, defaultRank: 0 },
  vigor: { name: "Vigor", tree: "assassination", maxRank: 2, defaultRank: 0 },
};

const INSTANT_POISON_PROC_CHANCE = 0.20;
const INSTANT_POISON_AP_COEFFICIENT = 0.01;
const DEADLY_POISON_PROC_CHANCE = 0.30;
const DEADLY_POISON_AP_COEFFICIENT = 0.009;
const DEADLY_POISON_INTERVAL = 3;
const DEADLY_POISON_DURATION = 12;
const DEADLY_POISON_STACK_LIMIT = 5;
const EFFICIENT_STRIKES_DISCOUNT = [0, 3, 5];
const COUP_DE_GRACE_MULTIPLIER = [1, 1.07, 1.13, 1.20];
const EVISCERATE_AP_PER_POINT = 0.03;
const SHANK_ENERGY_COST = 5;
const SLICE_AND_DICE_ENERGY_COST = 25;
const SHANK_WEAPON_MULTIPLIER = 0.50;
const ENERGY_CAP = 100;
const ENERGY_PER_SECOND = 10;
const ELUNES_LIGHT = 1;
const BLACKHAND_MARK = 2;
const FELSTRIKER = 4;
const ARGENT_AVENGER = 8;
const ZEAL = 16;
const TRINKET_COOLDOWN = 300 * ENERGY_PER_SECOND;
const BLACKHAND_DURATION = 20 * ENERGY_PER_SECOND;
const FELSTRIKER_DURATION = 3 * ENERGY_PER_SECOND;
const PROC_ATTACK_TYPES = ["poison", "frostbolt", "flameLash", ...DAMAGE_PROCS.map(([type]) => type)];
const HAND_OF_JUSTICE_COOLDOWN = 2 * ENERGY_PER_SECOND;
const IRONFOE_COOLDOWN = 0.1 * ENERGY_PER_SECOND;
const IRONFOE_EXTRA_SWINGS = 2;
const DEFIAS_CRIT_DURATION = 20 * ENERGY_PER_SECOND;
const CRUSADER_DURATION = 15 * ENERGY_PER_SECOND;
const CRUSADER_STRENGTH = 100;
const GLOBAL_COOLDOWN_TICKS = ENERGY_PER_SECOND;
const TRIALS = 1000;
const ROTATION_SAMPLES = 4096;
const expectedCastCache = new Map();
const encounterTimingCache = new Map();

function getTalentRanks(settings) {
  const selected = {
    dualWieldSpecialization: 0,
    flashOfSteel: settings.flashOfSteelPoints,
    ...settings.talents,
  };
  return Object.fromEntries(Object.entries(ROGUE_TALENTS).map(([key, { name, maxRank, defaultRank }]) => {
    const rank = selected[key] ?? defaultRank;
    if (!Number.isInteger(rank) || rank < 0 || rank > maxRank) {
      throw new RangeError(`Set ${name} to 0–${maxRank} talent points.`);
    }
    return [key, rank];
  }));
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
  mainHand, offHand, hackAndSlash = true, offHandMaceArmour = false, maceArmourIgnored = 15,
}, talentRank) {
  const rank = hackAndSlash ? talentRank : 0;
  const procChance = rank / 100;
  return {
    mainCrit: weaponCritBonus(mainHand.type, rank),
    offCrit: weaponCritBonus(offHand.type, rank),
    mainProc: isSwordOrAxe(mainHand.type) ? procChance : 0,
    offProc: isSwordOrAxe(offHand.type) ? procChance : 0,
    armourIgnored: mainHand.type === "mace" || (offHandMaceArmour && offHand.type === "mace")
      ? maceArmourIgnored * (rank / ROGUE_TALENTS.hackAndSlashRank.maxRank) : 0,
  };
}

function nextCast(energy, points, cooldown, action, outcome, { actions, shank }) {
  const remaining = energy - outcome.cost;
  const nextPoints = outcome.points ?? points;
  const shankCooldown = action === shank ? shank.cooldown : cooldown;
  // One time step is the time needed to regenerate one Energy.
  const regularDelay = Math.max(GLOBAL_COOLDOWN_TICKS, actions[nextPoints].energyCost - remaining);
  const shankDelay = Math.max(GLOBAL_COOLDOWN_TICKS, shankCooldown, SHANK_ENERGY_COST - remaining);
  const delay = shank && remaining + shankDelay <= shank.maxEnergy
    ? Math.min(regularDelay, shankDelay) : regularDelay;
  return {
    delay,
    energy: Math.min(ENERGY_CAP, remaining + delay),
    points: nextPoints,
    cooldown: Math.max(0, shankCooldown - delay),
  };
}

function specialAction(type, energyCost, points, landedPoints, avoid, returnChance = 0) {
  // Round the retained 20% up to a whole Energy for the cast schedule.
  const avoided = { cost: Math.ceil(energyCost / 5), points };
  const landed = { cost: energyCost, points: landedPoints };
  const comboPointReturn = returnChance > 0 ? { cost: energyCost, points: 1 } : undefined;
  const outcomes = [[avoided, avoid], [landed, (1 - avoid) * (1 - returnChance)]];
  if (comboPointReturn) outcomes.push([comboPointReturn, (1 - avoid) * returnChance]);
  return { type, energyCost, avoided, landed, comboPointReturn, returnChance, outcomes };
}

function rotationActions(finisherPoints, pointCap, specialTable, { efficientStrikes, flawlessExecution, ruthlessness }) {
  const avoid = avoidChance(specialTable);
  const strikeCost = 45 - EFFICIENT_STRIKES_DISCOUNT[efficientStrikes];
  const finisherCost = 35 - 15 * flawlessExecution;
  const ruthlessnessChance = ruthlessness / 5;
  return Array.from({ length: pointCap + 1 }, (_, points) =>
    finisherPoints > 0 && points >= finisherPoints
      ? specialAction("finisher", finisherCost, points, 0, avoid, ruthlessnessChance)
      : specialAction("strike", strikeCost, points, Math.min(points + 1, pointCap), avoid)
  );
}

function sliceAndDiceActions(rank, threshold, pointCap, specialTable, talents) {
  return {
    haste: rank.haste,
    energyCost: SLICE_AND_DICE_ENERGY_COST,
    builders: rotationActions(0, pointCap, specialTable, talents),
    finishers: Array.from({ length: pointCap + 1 }, (_, points) => {
      if (points < threshold) return undefined;
      return {
        ...specialAction("slice", SLICE_AND_DICE_ENERGY_COST, points, 0, 0, talents.ruthlessness / 5),
        duration: (100 + 15 * talents.improvedSliceAndDice) * (6 + 3 * points) / 10,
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
    cooldown: 10 * ENERGY_PER_SECOND - 4 * flashOfSteelPoints,
    maxEnergy: ENERGY_CAP - energyGain,
    avoided,
    landed,
    outcomes: [[avoided, avoid], [landed, 1 - avoid]],
  };
}

function selectAction({ actions, shank }, energy, points, cooldown) {
  if (shank && cooldown === 0 && energy >= SHANK_ENERGY_COST && energy <= shank.maxEnergy) return shank;
  return actions[points];
}

function expectedCasts(end, rotation) {
  // AP and crit comparisons can reuse a rotation with the same Energy, cooldown and avoidance rules.
  const cacheKey = rotation.shank && JSON.stringify([end, rotation]);
  if (cacheKey && expectedCastCache.has(cacheKey)) return expectedCastCache.get(cacheKey);
  // Encode Energy, combo points and remaining Shank cooldown for each possible next cast time.
  const pointStates = rotation.actions.length;
  const cooldownStates = rotation.shank ? rotation.shank.cooldown + 1 : 1;
  const stateCount = (ENERGY_CAP + 1) * pointStates * cooldownStates;
  // Waiting for the regular action bounds the delay, even when Shank is still on cooldown.
  const maxDelay = Math.max(GLOBAL_COOLDOWN_TICKS, ...rotation.actions.map((action) => action.energyCost));
  const scheduled = Array.from({ length: maxDelay + 1 }, () => ({
    weights: new Float64Array(stateCount),
    active: [],
  }));
  const transitions = new Array(stateCount);
  const initialState = ENERGY_CAP * pointStates * cooldownStates;
  scheduled[0].weights[initialState] = 1;
  scheduled[0].active.push(initialState);
  const casts = { strike: 0, finisher: 0, shank: 0 };

  for (let time = 0; time <= end; time++) {
    const { weights, active } = scheduled[time % scheduled.length];
    for (const state of active) {
      const probability = weights[state];
      weights[state] = 0;
      let transition = transitions[state];
      if (!transition) {
        const cooldown = state % cooldownStates;
        const resources = Math.floor(state / cooldownStates);
        const points = resources % pointStates;
        const energy = Math.floor(resources / pointStates);
        const action = selectAction(rotation, energy, points, cooldown);
        const nextStates = [];
        for (const [outcome, chance] of action.outcomes) {
          if (chance === 0) continue;
          const next = nextCast(energy, points, cooldown, action, outcome, rotation);
          const key = (next.energy * pointStates + next.points) * cooldownStates + next.cooldown;
          nextStates.push({ key, delay: next.delay, chance });
        }
        transition = { type: action.type, nextStates };
        transitions[state] = transition;
      }
      casts[transition.type] += probability;
      for (const { key, delay, chance } of transition.nextStates) {
        const nextTime = time + delay;
        const weight = probability * chance;
        if (nextTime > end || weight === 0) continue;
        const destination = scheduled[nextTime % scheduled.length];
        if (destination.weights[key] === 0) destination.active.push(key);
        destination.weights[key] += weight;
      }
    }
    active.length = 0;
  }
  if (cacheKey) {
    if (expectedCastCache.size >= 12) expectedCastCache.delete(expectedCastCache.keys().next().value);
    expectedCastCache.set(cacheKey, casts);
  }
  return casts;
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

function timedDamageBonus({ argentDamage = 0, zealDamage = 0, finisherRanges }, buffs, points) {
  const attackPowerBonus = buffs & ARGENT_AVENGER ? argentDamage * (finisherRanges ? points : 1) : 0;
  return attackPowerBonus + (buffs & ZEAL ? zealDamage : 0);
}

function recordAttack(attack, random, damageBySource, extraSwing, procs, buffs = 0, points = 0, time = 0) {
  const outcome = rollOutcome(attack.outcomeTables[buffs], random());
  const [min, max] = (points > 0 ? attack.finisherRanges?.[points] : undefined) ?? attack.baseRange;
  const rolledDamage = min + random() * (max - min) + timedDamageBonus(attack, buffs, points);
  const damageScale = outcome.damageRange
    ? outcome.damageRange[0] + procs.glanceRandom() * (outcome.damageRange[1] - outcome.damageRange[0])
    : outcome.multiplier;
  const damage = rolledDamage * damageScale;
  damageBySource[attack.index] += damage;
  const landed = outcome.multiplier > 0;
  if (landed && attack.coating) {
    const instantPoison = procs.poisonByRank.get(attack.coating);
    if (instantPoison) {
      recordAttack(instantPoison, procs.poisonRandom, damageBySource, undefined, undefined, buffs);
    } else if (procs.deadlyRandom() < procs.deadlyChance) {
      procs.deadlyHits.push({ time, damagePerStack: procs.deadlyByRank.get(attack.coating) });
    }
  }
  if (landed && attack.triggersFrostbolt) {
    recordAttack(procs.frostbolt, procs.frostboltRandom, damageBySource, undefined, undefined, buffs);
  }
  if (landed && attack.flameLashChance && procs.flameLashRandom() < attack.flameLashChance) {
    recordAttack(procs.flameLash, procs.flameLashRandom, damageBySource, undefined, undefined, buffs);
  }
  if (landed && attack.itemProc && procs.weaponRandom() < attack.itemProc.chance) {
    recordAttack(procs.itemAttacks.get(attack.itemProc.type), procs.weaponRandom, damageBySource, undefined, procs, buffs, 0, time);
  }
  if (extraSwing && attack.procChance && landed && random() < attack.procChance) {
    recordAttack(extraSwing, random, damageBySource, undefined, procs, buffs, 0, time);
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

function buffedOutcomes(outcomes, type, buffs, blackhandCrit, felstrikerTable) {
  if (PERIODIC_PROCS[type] || type === "adaptiveBurst") return outcomes;
  const bonus = (buffs & ELUNES_LIGHT ? DAMAGE_COOLDOWNS.elunesLight.crit / 100 : 0)
    + (buffs & BLACKHAND_MARK ? blackhandCrit : 0);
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
  const { name, range, variants, outcomeTables, procChance, type, coating, poisonRank, finisherRanges, triggersFrostbolt, flameLashChance, itemProc,
    argentDamage, zealDamage, countKind, periodic, damageMultiplier = damageAfterArmour } = source;
  const attempts = variants.reduce((sum, { count }) => sum + count, 0);
  // A zero-attempt row still shows the default damage range and outcomes.
  const active = attempts > 0 ? variants.filter(({ count }) => count > 0) : attackCounts(1);
  const mixedOutcomes = new Map();
  let damage = 0;
  let min = Infinity;
  let max = -Infinity;
  let totalPoints = 0;
  for (const { count, buffs, points } of active) {
    const [baseLow, baseHigh] = (points > 0 ? finisherRanges?.[points] : undefined) ?? range;
    const bonus = timedDamageBonus(source, buffs, points);
    const low = baseLow + bonus;
    const high = baseHigh + bonus;
    min = Math.min(min, low);
    max = Math.max(max, high);
    totalPoints += count * points;
    const outcomes = outcomeTables[buffs];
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
    triggersFrostbolt, itemProc, argentDamage, zealDamage, countKind, periodic,
    ...(flameLashChance && { flameLashChance }),
    averageComboPoints: finisherRanges && attempts > 0 ? totalPoints / attempts : undefined,
    expectedDps: attempts > 0 ? damage / duration : 0,
    meanDamagePerLandedHit: landedChance > 0 ? damage / (attempts || 1) / landedChance : 0,
  };
}

function prepareDamage(settings) {
  const {
    attackPower, armour, duration, level, strikeRank, mainHand, offHand, targetDefense = level * 5, weaponSkills = {},
    eviscerateRank, evisceratePoints = 5, shankRank, sliceAndDiceRank, sliceAndDicePoints = 1,
    energyCap: baseEnergyCap = ENERGY_CAP, cooldowns: requestedCooldowns = {}, cooldownTiming = "immediate",
    armorEnergizePpm = 0, defiasJuggernaut, meleeHaste = 0, numbingPainPpm = NUMBING_PAIN.ppm,
  } = settings;
  if (!Number.isSafeInteger(targetDefense) || targetDefense < 5) {
    throw new RangeError("Set target Defense to a whole number of at least 5.");
  }
  if (!Number.isInteger(baseEnergyCap) || baseEnergyCap < 100 || baseEnergyCap > 200) {
    throw new RangeError("Set maximum Energy before Vigor to 100–200.");
  }
  if (!Number.isFinite(armorEnergizePpm) || armorEnergizePpm < 0) {
    throw new RangeError("Enter a nonnegative Armor Energize rate.");
  }
  const defiasChance = defiasJuggernaut?.chance ?? 0;
  if (!Number.isFinite(defiasChance) || defiasChance < 0 || defiasChance > 1) {
    throw new RangeError("Set the Defias Juggernaut proc chance to 0–100%.");
  }
  const talents = getTalentRanks(settings);
  const energyCap = baseEnergyCap + 5 * talents.vigor;
  const cooldowns = {
    ...requestedCooldowns,
    ...(talents.bladeFlurry === 0 && { bladeFlurry: false }),
    ...(talents.adrenalineRush === 0 && { adrenalineRush: false }),
  };
  const offHandDamagePercent = settings.offHandDamagePercent ?? 50 * (1 + 0.5 * talents.dualWieldSpecialization);
  const strike = SINISTER_STRIKE_RANKS.find(({ rank }) => rank === strikeRank);
  if (!strike || strike.level > level) {
    throw new RangeError("Select a Sinister Strike rank available at your level.");
  }
  const eviscerate = EVISCERATE_RANKS.find(({ rank }) => rank === eviscerateRank);
  if (eviscerateRank && (!eviscerate || eviscerate.level > level)) {
    throw new RangeError("Select an Eviscerate rank available at your level.");
  }
  if (eviscerate && (!Number.isInteger(evisceratePoints) || evisceratePoints < 1 || evisceratePoints > 5)) {
    throw new RangeError("Set Eviscerate to spend 1 to 5 combo points.");
  }
  const slice = SLICE_AND_DICE_RANKS.find(({ rank }) => rank === sliceAndDiceRank);
  if (sliceAndDiceRank && (!slice || slice.level > level)) {
    throw new RangeError("Select a Slice and Dice rank available at your level.");
  }
  if (slice && (!Number.isInteger(sliceAndDicePoints) || sliceAndDicePoints < 1 || sliceAndDicePoints > 5)) {
    throw new RangeError("Set Slice and Dice to spend 1 to 5 combo points.");
  }
  const shank = SHANK_RANKS.find(({ rank }) => rank === shankRank);
  if (shankRank && (!shank || shank.level > level)) {
    throw new RangeError("Select a Shank rank available at your level.");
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
  if (flameLash && (!Number.isFinite(flameLash.ppm) || flameLash.ppm < 0 ||
      !Number.isFinite(flameLash.critPercent) || flameLash.critPercent < 0 || flameLash.critPercent > 100)) {
    throw new RangeError("Enter a nonnegative Flame Lash proc rate and a 0–100% crit chance.");
  }
  const mainFlameLashChance = flameLash && Math.min(1, flameLash.ppm * mainHand.speed / 60);
  const offFlameLashChance = flameLash && Math.min(1, flameLash.ppm * offHand.speed / 60);
  const normalizedSpeed = mainHand.type === "dagger" ? 1.7 : 2.4;
  const effects = hackAndSlashEffects(settings, talents.hackAndSlashRank);
  const mainTableOptions = { critBonus: effects.mainCrit, weaponSkill: mainSkill };
  const offTableOptions = { critBonus: effects.offCrit, weaponSkill: offSkill };
  const effectiveArmour = armour * (1 - effects.armourIgnored / 100);
  const armourReduction = Math.min(0.75, effectiveArmour / (effectiveArmour + 400 + 85 * level));
  const damageAfterArmour = 1 - armourReduction;
  const combatStats = { hit: settings.hit, crit: settings.crit, expertise: settings.expertise, position: settings.position, level, targetDefense };
  const mainSwingTable = attackTable(combatStats, true, mainTableOptions);
  const offSwingTable = attackTable(combatStats, true, offTableOptions);
  const swingAvoidance = [avoidChance(mainSwingTable), avoidChance(offSwingTable)];
  // At the Classic reference of one proc per minute, each hand uses its unhasted speed.
  const crusaderChances = [mainHand, offHand].map((weapon) => weapon.crusader ? Math.min(1, weapon.speed / 60) : 0);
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
    const effect = WEAPON_PROCS[itemProc];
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
    periodicChances[type] = type === "gargoyleRend" && settings.targetBleedImmune ? [0, 0] : chancesFor(type);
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
  const timedBuffs = hasFelstriker || blackhandCrit > 0 || argentAp > 0 || zealDamage > 0;
  const buffStates = zealDamage ? ZEAL * 2 : argentAp ? ARGENT_AVENGER * 2 : timedBuffs ? FELSTRIKER * 2 : 2;
  const gearEffects = { ironfoeChance, periodicChances };
  const aggressionMultiplier = 1 + 0.05 * talents.aggression;
  const durationTicks = duration * ENERGY_PER_SECOND;
  const fightEnd = Math.floor(durationTicks + 1e-9);
  const finisherPoints = eviscerate ? evisceratePoints : 0;
  const pointCap = Math.max(finisherPoints, slice ? sliceAndDicePoints : 0);
  const rotation = {
    actions: rotationActions(finisherPoints, pointCap, specialTable, talents),
    shank: shank ? shankAction(shank, talents.flashOfSteel, shankTable) : undefined,
    slice: slice ? sliceAndDiceActions(slice, sliceAndDicePoints, pointCap, specialTable, talents) : undefined,
  };
  const usesEncounterPolicy = slice || energyCap !== ENERGY_CAP || Object.keys(DAMAGE_COOLDOWNS).some((key) => cooldowns[key]);
  const encounter = usesEncounterPolicy || armorEnergizePpm || timedBuffs
    ? {
      rotation, energyCap, durationTicks, end: fightEnd, speeds: [mainHand.speed, offHand.speed],
      selected: cooldowns, timing: cooldownTiming, slicePoints: slice ? sliceAndDicePoints : 0, finisherPoints,
      builders: rotation.slice?.builders ?? rotationActions(0, pointCap, specialTable, talents),
      finishers: eviscerate ? rotationActions(1, pointCap, specialTable, talents) : undefined,
      ...(meleeHaste > 0 && { meleeHaste }),
      ...(armorEnergizePpm > 0 && { armorEnergizePpm }),
      legacyPolicy: !usesEncounterPolicy,
      buffStates,
      ...(timedBuffs && { orderedSwings: true, blackhandCrit, felstrikerChances, argentChances, argentAp, zealChances }),
      ...(hasFelstriker && { felstrikerAvoidance: [felstrikerMainSwing, felstrikerOffSwing, felstrikerSpecial].map(avoidChance) }),
    } : undefined;
  const tracksMeleeEvents = ironfoeChance || Object.keys(periodicChances).length;
  const swingAvoidanceForProcs = armorEnergizePpm || defiasChance || handOfJustice || hasCrusader || tracksMeleeEvents || timedBuffs
    ? swingAvoidance : undefined;
  const timing = encounter || handOfJustice || defiasChance || hasCrusader || tracksMeleeEvents
    ? sampleEncounter(encounter ?? {
      legacy: true, rotation, end: fightEnd, durationTicks, speeds: [mainHand.speed, offHand.speed],
      ...(meleeHaste > 0 && { meleeHaste }),
    }, handOfJustice, swingAvoidanceForProcs, defiasChance, hasCrusader ? crusaderChances : undefined, gearEffects)
    : undefined;
  const crusaderUptime = timing?.crusaderUptime;
  const crusaderAp = crusaderUptime ? CRUSADER_STRENGTH * (crusaderUptime[0] + crusaderUptime[1]) : 0;
  const averageAttackPower = attackPower + crusaderAp;
  const apDps = averageAttackPower / 14;
  const casts = encounter ? timing.counts : expectedCasts(fightEnd, rotation);
  const defiasUptime = timing?.defiasUptime ?? 0;
  const defiasCrit = defiasJuggernaut?.swamp ? 0.04 : 0.02;
  const withDefias = (outcomes) => meleeCritOutcomes(outcomes, defiasCrit, defiasUptime);
  const procFor = (hand) => {
    const type = weapons[hand].itemProc;
    if (itemChances[hand] && INSTANT_WEAPON_PROCS.has(type)) return { type, chance: itemChances[hand] };
  };

  const mainSwing = {
    name: "Main-hand swings",
    range: rawRange(mainHand, apDps * mainHand.speed),
    argentDamage: argentAp * mainHand.speed / 14,
    zealDamage,
    variants: attackCounts(encounter ? timing.counts.main : swingAttempts(duration, mainHand.speed / (1 + meleeHaste))),
    outcomes: withDefias(mainSwingTable),
    felstrikerTable: felstrikerMainSwing,
    procChance: effects.mainProc,
    itemProc: procFor(0),
    coating: mainHand.poisonRank,
    triggersFrostbolt: Boolean(frostbolt),
    flameLashChance: mainFlameLashChance,
  };
  const offSwing = {
    name: "Off-hand swings",
    range: rawRange(offHand, apDps * offHand.speed, 0, offHandDamagePercent / 100),
    argentDamage: argentAp * offHand.speed / 14 * offHandDamagePercent / 100,
    zealDamage: zealDamage * offHandDamagePercent / 100,
    variants: attackCounts(encounter ? timing.counts.off : swingAttempts(duration, offHand.speed / (1 + meleeHaste))),
    outcomes: withDefias(offSwingTable),
    felstrikerTable: felstrikerOffSwing,
    procChance: effects.offProc,
    itemProc: procFor(1),
    coating: offHand.poisonRank,
    flameLashChance: offFlameLashChance,
  };
  const sinisterStrike = {
    name: `Sinister Strike ${strike.rank}`,
    range: rawRange(mainHand, apDps * normalizedSpeed,
      strike.bonusDamage, aggressionMultiplier),
    argentDamage: argentAp * normalizedSpeed / 14 * aggressionMultiplier,
    zealDamage: zealDamage * aggressionMultiplier,
    variants: attackCounts(casts.strike),
    outcomes: withDefias(strikeTable),
    felstrikerTable: felstrikerSpecial?.map((outcome, index) => ({ ...outcome, multiplier: strikeTable[index].multiplier })),
    procChance: effects.mainProc,
    itemProc: procFor(0),
    coating: mainHand.poisonRank,
    triggersFrostbolt: Boolean(frostbolt),
    flameLashChance: mainFlameLashChance,
  };
  const sources = [mainSwing, offSwing, sinisterStrike];
  if (eviscerate) {
    const damagePerPoint = eviscerate.damagePerPoint + averageAttackPower * EVISCERATE_AP_PER_POINT;
    const finisherMultiplier = aggressionMultiplier * COUP_DE_GRACE_MULTIPLIER[talents.coupDeGrace];
    const finisherRanges = Array.from({ length: 6 }, (_, points) => rawRange(eviscerate, damagePerPoint * points, 0, finisherMultiplier));
    sources.push({
      type: "finisher",
      name: encounter ? `Eviscerate ${eviscerate.rank}` : `Eviscerate ${eviscerate.rank} (${evisceratePoints} CP)`,
      range: finisherRanges[evisceratePoints],
      finisherRanges,
      argentDamage: argentAp * EVISCERATE_AP_PER_POINT * finisherMultiplier,
      variants: encounter
        ? finisherRanges.slice(1).flatMap((_, index) => attackCounts(casts[`finisher${index + 1}`], index + 1))
        : attackCounts(casts.finisher, evisceratePoints),
      outcomes: withDefias(specialTable),
      felstrikerTable: felstrikerSpecial,
      procChance: effects.mainProc,
      itemProc: procFor(0),
      coating: mainHand.poisonRank,
      triggersFrostbolt: Boolean(frostbolt),
      flameLashChance: mainFlameLashChance,
    });
  }
  if (shank) {
    sources.push({
      type: "shank",
      name: `Shank ${shank.rank}`,
      range: rawRange(offHand, apDps * offHand.speed, 0, SHANK_WEAPON_MULTIPLIER * offHandDamagePercent / 100),
      argentDamage: argentAp * offHand.speed / 14 * SHANK_WEAPON_MULTIPLIER * offHandDamagePercent / 100,
      zealDamage: zealDamage * SHANK_WEAPON_MULTIPLIER * offHandDamagePercent / 100,
      variants: attackCounts(casts.shank),
      outcomes: withDefias(shankTable),
      felstrikerTable: felstrikerTable(false, { ...offTableOptions, canMiss: false }),
      coating: offHand.poisonRank,
      procChance: effects.offProc,
      flameLashChance: offFlameLashChance,
    });
  }
  const setOutcomeTables = (source) => {
    source.outcomeTables = Array.from({ length: buffStates }, (_, buffs) =>
      buffedOutcomes(source.outcomes, source.type, buffs, blackhandCrit, source.felstrikerTable));
    return source;
  };
  sources.forEach(setOutcomeTables);
  const addSource = (source) => sources.push(setOutcomeTables(source));
  const bonusSwing = { ...mainSwing, procChance: 0, itemProc: undefined };
  const countWeaponProc = (type) => landedCounts(sources, (attack) => attack.itemProc?.type === type ? attack.itemProc.chance : 0);
  for (const [type, { name }] of EXTRA_SWING_PROCS) {
    if (chancesFor(type).some(Boolean)) addSource({ ...bonusSwing, type, name, variants: attackCounts(countWeaponProc(type)) });
  }
  const extraAttempts = landedCounts(sources, (attack) => attack.procChance);
  if (extraAttempts.some((count) => count > 0)) {
    addSource({ ...bonusSwing, type: "extraSwing", name: "Hack and Slash extra swings", variants: attackCounts(extraAttempts) });
  }
  if (handOfJustice) {
    addSource({ ...bonusSwing, type: "handOfJustice", name: "Hand of Justice extra swings", variants: attackCounts(timing.counts.handOfJustice) });
  }
  if (ironfoeChance) {
    addSource({ ...bonusSwing, type: "ironfoe", name: "Ironfoe extra swings", variants: attackCounts(timing.counts.ironfoe) });
  }
  for (const [type, result] of Object.entries(timing?.periodic ?? {})) {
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
  if (flameLash) {
    const crit = flameLash.critPercent / 100;
    const orcMultiplier = settings.targetIsOrc ? 3 : 1;
    const expectedProcs = landedCounts(sources, (attack) => attack.flameLashChance ?? 0);
    addSource({
      type: "flameLash",
      name: "Heart of Wyrmthalak · Flame Lash",
      range: [FLAME_LASH.minDamage * orcMultiplier, FLAME_LASH.maxDamage * orcMultiplier],
      variants: attackCounts(expectedProcs),
      outcomes: [
        { name: "No proc", probability: 0, multiplier: 0 },
        { name: "Flame Lash hit", probability: 1 - crit, multiplier: 1 },
        { name: "Critical Flame Lash", probability: crit, multiplier: 1.5 },
      ],
      procChance: 0,
      damageMultiplier: 1,
    });
  }
  for (const [type, effect] of DAMAGE_PROCS) {
    if (!chancesFor(type).some(Boolean)) continue;
    const { name, school, damage, damageRange = [damage, damage], undeadMultiplier = 1 } = effect;
    const crit = type === "firebolt" ? (settings.fireboltCritPercent ?? 0) : 0;
    if (!Number.isFinite(crit) || crit < 0 || crit > 100) throw new RangeError("Enter a Firebolt crit chance from 0 to 100%.");
    const multiplier = settings.targetIsUndead ? undeadMultiplier : 1;
    const label = type === "firebolt" ? "Firebolt" : school;
    addSource({ type, name, countKind: "proc", range: damageRange.map((amount) => amount * multiplier), damageMultiplier: 1,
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
    const firstBurst = Number(Boolean(blackhandCrit)) * BLACKHAND_DURATION + breakDelay * ENERGY_PER_SECOND;
    const count = breakDelay > 0 ? Math.max(0, 1 + Math.floor((durationTicks - firstBurst + 1e-8) / TRINKET_COOLDOWN)) : 0;
    addSource({ type: "adaptiveBurst", name: "Adaptive Combat Assistant · Damage Sigmoid", range: [90, 110], damageMultiplier: 1,
      variants: attackCounts(count), outcomes: [{ name: "Nature damage", probability: 1, multiplier: 1 }] });
  }
  const poisonChance = INSTANT_POISON_PROC_CHANCE + 0.02 * talents.improvedPoisons;
  const poisonDamageMultiplier = 1 + 0.04 * talents.vilePoisons;
  const poisonCrit = poisonChance * talents.malice / 100;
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
      range: rawRange(poison, averageAttackPower * INSTANT_POISON_AP_COEFFICIENT, 0, poisonDamageMultiplier),
      argentDamage: argentAp * INSTANT_POISON_AP_COEFFICIENT * poisonDamageMultiplier,
      variants: attackCounts(eligibleHits),
      outcomes: poisonOutcomes,
      procChance: 0,
      damageMultiplier: 1,
    });
  }
  const deadlyByRank = new Map([...poisons].filter(({ value }) => value).map(({ value, tickDamage }) =>
    [value, (tickDamage + (averageAttackPower + argentAp * (timing?.timedBuffs?.argentUptime ?? 0))
      * DEADLY_POISON_AP_COEFFICIENT) * poisonDamageMultiplier]));
  if (deadlyByRank.size) {
    const tickDamage = [...deadlyByRank.values()];
    const ranks = [...poisons].filter(({ value }) => value).map(({ rank }) => rank).join(" / ");
    addSource({
      type: "deadlyPoison", name: `Deadly Poison ${ranks}`, countKind: "tick",
      range: [Math.min(...tickDamage), Math.max(...tickDamage) * DEADLY_POISON_STACK_LIMIT],
      variants: attackCounts(0),
      outcomes: [{ name: "Nature damage", probability: 1, multiplier: 1 }],
      procChance: 0, damageMultiplier: 1,
    });
  }
  const attacks = sources.map((source, index) => summarizeAttack(source, index, duration, damageAfterArmour));

  return {
    attacks,
    targetDefense,
    effectiveWeaponSkills: [mainSkill, offSkill],
    effectiveArmour,
    armourReduction,
    expectedDps: attacks.reduce((sum, attack) => sum + attack.expectedDps, 0),
    fightEnd,
    damageAfterArmour,
    rotation,
    encounter,
    ...(deadlyByRank.size && { deadlyByRank, deadlyChance: DEADLY_POISON_PROC_CHANCE + 0.02 * talents.improvedPoisons }),
    ...(handOfJustice && { handOfJustice }),
    ...(ironfoeChance && { ironfoeChance }),
    periodicChances,
    ...(numbingChances && { numbingChances, numbingPain: timing.periodic.numbingPain }),
    ...(timedBuffs && { timedBuffs: timing.timedBuffs }),
    ...(armorEnergizePpm > 0 && { armorEnergize: timing.armorEnergize }),
    ...(defiasChance > 0 && { defiasUptime }),
    ...(crusaderUptime && { crusaderUptime, crusaderAp }),
    ...(slice && { sliceAndDice: { uptime: timing.uptime.slice, casts: timing.casts.slice } }),
    ...(encounter && { cooldownResults: Object.entries(DAMAGE_COOLDOWNS)
      .filter(([key]) => cooldowns[key])
      .map(([key, { name }]) => ({ name, casts: timing.casts[key], uptime: timing.uptime[key] })) }),
  };
}

function swingAttempts(duration, speed) {
  return Math.floor(duration / speed + 1e-9);
}

function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function runRotation(rotation, fightEnd, random, cast) {
  let time = 0;
  let energy = ENERGY_CAP;
  let points = 0;
  let cooldown = 0;
  while (time <= fightEnd) {
    const action = selectAction(rotation, energy, points, cooldown);
    const landed = cast(action, false, points, time);
    let outcome = landed ? action.landed : action.avoided;
    if (landed && action.comboPointReturn && random() < action.returnChance) {
      outcome = action.comboPointReturn;
    }
    const next = nextCast(energy, points, cooldown, action, outcome, rotation);
    time += next.delay;
    energy = next.energy;
    points = next.points;
    cooldown = next.cooldown;
  }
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

function resolvePeriodicProc(events, chances, random, duration, effect) {
  const interval = effect.interval * ENERGY_PER_SECOND;
  const activeTicks = effect.duration * ENERGY_PER_SECOND;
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
    uptimeTicks += Math.min(duration, time + activeTicks) - Math.min(duration, Math.max(time, expiry));
    expiry = time + activeTicks;
    nextTick = time + interval;
    applications++;
  }
  tickThrough(duration);
  return { applications, ticks, uptime: uptimeTicks / duration };
}

function resolveDeadlyPoison(hits, duration) {
  hits.sort((first, second) => first.time - second.time);
  const interval = DEADLY_POISON_INTERVAL * ENERGY_PER_SECOND;
  const lifetime = DEADLY_POISON_DURATION * ENERGY_PER_SECOND;
  let stacks = 0;
  let damagePerStack = 0;
  let nextTick = Infinity;
  let expiry = 0;
  let uptime = 0;
  let ticks = 0;
  let stackTicks = 0;
  let damage = 0;

  function tickThrough(time) {
    while (nextTick <= Math.min(time, expiry) + 1e-8) {
      ticks++;
      stackTicks += stacks;
      damage += stacks * damagePerStack;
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
    uptime += Math.min(duration, hit.time + lifetime) - Math.min(duration, Math.max(hit.time, expiry));
    expiry = hit.time + lifetime;
  }
  tickThrough(duration);
  return { applications: hits.length, ticks, stackTicks, uptime: uptime / duration, damage };
}

function trackTimedGearBuffs(encounter, random) {
  const { felstrikerChances, argentChances, zealChances, blackhandCrit, durationTicks } = encounter;
  const argentDuration = WEAPON_PROCS.argentAvenger.duration * ENERGY_PER_SECOND;
  const zealDuration = WEAPON_PROCS.zeal.duration * ENERGY_PER_SECOND;
  function trackAura(chances, duration, flag) {
    let until = 0;
    let ticks = 0;
    let applications = 0;
    return {
      at: (time) => time < until ? flag : 0,
      onHit(time, hand) {
        if (!chances[hand] || random() >= chances[hand]) return;
        ticks += Math.min(durationTicks, time + duration) - Math.min(durationTicks, Math.max(time, until));
        until = time + duration;
        applications++;
      },
      get uptime() { return ticks / durationTicks; },
      get applications() { return applications; },
    };
  }
  const felstriker = trackAura(felstrikerChances, FELSTRIKER_DURATION, FELSTRIKER);
  const argent = trackAura(argentChances, argentDuration, ARGENT_AVENGER);
  const zeal = trackAura(zealChances, zealDuration, ZEAL);
  return {
    at(time, light) {
      const cycleTime = time % TRINKET_COOLDOWN;
      const marked = blackhandCrit && cycleTime < BLACKHAND_DURATION && time - cycleTime < durationTicks;
      return Number(light) | (marked ? BLACKHAND_MARK : 0) | felstriker.at(time) | argent.at(time) | zeal.at(time);
    },
    onHit(time, hand, shank = false) {
      if (!shank) felstriker.onHit(time, hand);
      argent.onHit(time, hand);
      if (!shank) zeal.onHit(time, hand);
    },
    get felstrikerUptime() { return felstriker.uptime; },
    get felstrikerApplications() { return felstriker.applications; },
    get argentUptime() { return argent.uptime; },
    get argentApplications() { return argent.applications; },
    get zealUptime() { return zeal.uptime; },
    get zealApplications() { return zeal.applications; },
  };
}

function sampleEncounter(encounter, handOfJustice, swingAvoidance, defiasChance, crusaderChances, gearEffects) {
  const { ironfoeChance, periodicChances } = gearEffects;
  // AP and crit swaps can reuse schedules with the same avoidance and energy rules.
  const key = JSON.stringify([encounter, handOfJustice, swingAvoidance, defiasChance, crusaderChances, gearEffects]);
  if (encounterTimingCache.has(key)) return encounterTimingCache.get(key);
  const newCounts = () => Array(encounter.buffStates ?? 2).fill(0);
  const counts = { main: newCounts(), off: newCounts(), strike: newCounts(), shank: newCounts() };
  if (handOfJustice) counts.handOfJustice = newCounts();
  if (ironfoeChance) counts.ironfoe = newCounts();
  for (let points = 1; points <= 5; points++) counts[`finisher${points}`] = newCounts();
  const casts = { bladeFlurry: 0, adrenalineRush: 0, elunesLight: 0, slice: 0 };
  const uptime = { ...casts };
  const armorEnergize = { procs: 0, restored: 0 };
  let defiasUptime = 0;
  const crusaderUptime = crusaderChances?.map(() => 0);
  const periodicEntries = Object.entries(periodicChances);
  const periodic = Object.fromEntries(periodicEntries.map(([type]) => [type, { applications: 0, ticks: 0, uptime: 0 }]));
  const timedBuffs = encounter.orderedSwings && {
    ...(encounter.felstrikerChances.some(Boolean) && { felstrikerApplications: 0, felstrikerUptime: 0 }),
    ...(encounter.argentAp && { argentApplications: 0, argentUptime: 0 }),
    ...(encounter.zealChances.some(Boolean) && { zealApplications: 0, zealUptime: 0 }),
  };
  const buffStats = Object.keys(timedBuffs || {});
  for (let trial = 0; trial < ROTATION_SAMPLES; trial++) {
    const random = seededRandom(29 + trial * 0x9e3779b9);
    const hits = (handOfJustice || defiasChance) && [];
    const meleeEvents = ironfoeChance || periodicEntries.length ? [] : null;
    const buffState = timedBuffs && trackTimedGearBuffs(encounter, seededRandom(131 + trial * 0xa1b7d955));
    const crusaderHits = crusaderChances?.map((chance) => chance ? [] : null);
    const swingRandom = swingAvoidance && seededRandom(43 + trial * 0x85ebca6b);
    const armorProcRandom = encounter.armorEnergizePpm && seededRandom(57 + trial * 0x165667b1);
    const swing = swingAvoidance && ((hand, light, time) => {
      const buffs = buffState ? buffState.at(time, light) : Number(light);
      if (buffState) counts[hand === 0 ? "main" : "off"][buffs]++;
      const landed = swingRandom() >= (buffs & FELSTRIKER ? encounter.felstrikerAvoidance[hand] : swingAvoidance[hand]);
      if (buffState && landed) buffState.onHit(time, hand);
      if (hits && landed) hits.push({ time, buffs });
      if (landed) crusaderHits?.[hand]?.push({ time });
      if (landed || hand === 0) meleeEvents?.push({ time, buffs, landed, hand, mainSwing: hand === 0 });
      return landed;
    });
    const cast = (action, light, points, time) => {
      const buffs = buffState ? buffState.at(time, light) : Number(light);
      const shank = action.type === "shank";
      if (!encounter.legacy) {
        const name = action.type === "finisher" ? `finisher${points}` : action.type;
        counts[name][buffs]++;
      }
      const avoidance = buffs & FELSTRIKER && !shank
        ? encounter.felstrikerAvoidance[2] : action.outcomes[0][1];
      const landed = random() >= avoidance;
      if (hits && landed && (!shank || handOfJustice)) hits.push({ time, buffs, shank });
      if (landed) buffState?.onHit(time, shank ? 1 : 0, shank);
      if (landed && !shank) {
        crusaderHits?.[0]?.push({ time });
        meleeEvents?.push({ time, buffs, landed, hand: 0, mainSwing: false });
      }
      return landed;
    };
    if (encounter.legacy) {
      runRotation(encounter.rotation, encounter.end, random, cast);
      for (const [hand, speed] of encounter.speeds.entries()) {
        const interval = speed / (1 + (encounter.meleeHaste ?? 0));
        const attempts = swingAttempts(encounter.durationTicks / ENERGY_PER_SECOND, interval);
        for (let attempt = 1; attempt <= attempts; attempt++) {
          swing(hand, false, attempt * interval * ENERGY_PER_SECOND);
        }
      }
    } else {
      const result = runEncounter(encounter, random, cast, swing, armorProcRandom);
      armorEnergize.procs += result.armorEnergize.procs;
      armorEnergize.restored += result.armorEnergize.restored;
      for (const buff of Object.keys(casts)) {
        casts[buff] += result.casts[buff];
        uptime[buff] += result.uptime[buff];
      }
      for (let light = 0; !buffState && light <= 1; light++) {
        counts.main[light] += result.swings[0][light];
        counts.off[light] += result.swings[1][light];
      }
    }
    if (hits) {
      hits.sort((a, b) => a.time - b.time);
      if (handOfJustice) countHandOfJusticeProcs(hits, handOfJustice.chance, counts.handOfJustice);
      if (defiasChance) {
        const defiasHits = handOfJustice ? hits.filter(({ shank }) => !shank) : hits;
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
      const result = resolvePeriodicProc(meleeEvents, chances, procRandom, encounter.durationTicks, PERIODIC_PROCS[type]);
      for (const key of Object.keys(result)) periodic[type][key] += result[key];
    }
    if (buffState) {
      for (const key of buffStats) timedBuffs[key] += buffState[key];
    }
    if (crusaderHits) {
      for (const [hand, triggers] of crusaderHits.entries()) {
        if (!triggers) continue;
        triggers.sort((first, second) => first.time - second.time);
        crusaderUptime[hand] += expectedProcUptime(triggers, crusaderChances[hand], encounter.durationTicks, CRUSADER_DURATION);
      }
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
    crusaderUptime: crusaderUptime?.map((total) => total / ROTATION_SAMPLES),
    periodic, timedBuffs,
  };
  if (encounterTimingCache.size >= 12) encounterTimingCache.delete(encounterTimingCache.keys().next().value);
  encounterTimingCache.set(key, timing);
  return timing;
}

function sampleDamage(settings, estimate, seed) {
  const { attacks, rotation, encounter, fightEnd, effectiveArmour, armourReduction, expectedDps, sliceAndDice, timedBuffs,
    cooldownResults, handOfJustice, armorEnergize, defiasUptime, targetDefense, effectiveWeaponSkills,
    crusaderUptime, crusaderAp, ironfoeChance, periodicChances, numbingPain, deadlyByRank, deadlyChance } = estimate;
  const random = seededRandom(seed);
  const flameLash = attacks.find((attack) => attack.type === "flameLash");
  const deadlyAttack = attacks.find(({ type }) => type === "deadlyPoison");
  const deadlyTotals = deadlyAttack && { ticks: 0, stackTicks: 0, applications: 0, uptime: 0, damage: 0 };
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
    itemAttacks: new Map(attacks.filter(({ type }) => INSTANT_WEAPON_PROCS.has(type))
      .map((attack) => [attack.type, attack])),
    weaponRandom: seededRandom(seed ^ 0x4e4cf79b),
  };
  const [mainAttack, offAttack, strikeAttack] = attacks;
  const abilityAttacks = {
    strike: strikeAttack,
    finisher: attacks.find((attack) => attack.type === "finisher"),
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
  const adaptiveBurst = attacks.find((attack) => attack.type === "adaptiveBurst");
  const adaptiveRandom = adaptiveBurst && seededRandom(seed ^ 0x63ffd997);
  const swingRandom = (handOfJustice || armorEnergize || ironfoeSwing || periodicAttacks.length || numbingPain || timedBuffs || deadlyAttack)
    && seededRandom(seed ^ 0xc2b2ae35);
  const armorProcRandom = armorEnergize && seededRandom(seed ^ 0x4cf5ad43);
  const swingAttacks = [mainAttack, offAttack];
  const damageBySource = new Float64Array(attacks.length);
  const sourceDps = attacks.map(() => []);
  const trialDps = [];
  const hits = handOfJustice && [];
  const meleeEvents = ironfoeSwing || periodicAttacks.length ? [] : null;
  let buffState;
  const cast = (action, light, points, time) => {
    const buffs = buffState ? buffState.at(time, light) : Number(light);
    const landed = recordAttack(abilityAttacks[action.type], random, damageBySource, extraSwing, procs, buffs, points, time);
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
    if (deadlyAttack) procs.deadlyHits.length = 0;
    if (hits) hits.length = 0;
    if (meleeEvents) meleeEvents.length = 0;
    if (timedBuffs) buffState = trackTimedGearBuffs(encounter, gearBuffRandom);
    const timeline = encounter ? runEncounter(encounter, random, cast, swing, armorProcRandom) : undefined;
    if (!encounter || !swing) {
      for (const [index, attack] of swingAttacks.entries()) {
        const counts = timeline?.swings[index] ?? [attack.attempts, 0];
        const weapon = index === 0 ? settings.mainHand : settings.offHand;
        for (const [light, attempts] of counts.entries()) {
          for (let attempt = 0; attempt < attempts; attempt++) {
            const time = (attempt + 1) * weapon.speed * ENERGY_PER_SECOND / (1 + (settings.meleeHaste ?? 0));
            const landed = recordAttack(attack, random, damageBySource, extraSwing, procs, light, 0, time);
            if (hits && landed) hits.push({ time, buffs: light });
            if (landed || index === 0) meleeEvents?.push({ time, buffs: light, landed, hand: index, mainSwing: index === 0 });
          }
        }
      }
    }
    if (!encounter) runRotation(rotation, fightEnd, random, cast);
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
      const { ticks } = resolvePeriodicProc(meleeEvents, chances, random, settings.duration * ENERGY_PER_SECOND, effect);
      damageBySource[attack.index] += ticks * effect.damage;
    }
    if (deadlyAttack) {
      const result = resolveDeadlyPoison(procs.deadlyHits, settings.duration * ENERGY_PER_SECOND);
      for (const key of Object.keys(deadlyTotals)) deadlyTotals[key] += result[key];
      damageBySource[deadlyAttack.index] = result.damage;
    }
    if (adaptiveBurst) {
      for (let use = 0; use < adaptiveBurst.attempts; use++) {
        recordAttack(adaptiveBurst, adaptiveRandom, damageBySource);
      }
    }
    let totalDps = 0;
    for (const [index, damage] of damageBySource.entries()) {
      const dps = damage * attacks[index].damageMultiplier / settings.duration;
      sourceDps[index].push(dps);
      totalDps += dps;
    }
    trialDps.push(totalDps);
  }
  const totalStats = summarizeDps(trialDps);
  trialDps.sort((a, b) => a - b);
  if (deadlyAttack) {
    const { ticks, stackTicks, applications, uptime, damage } = deadlyTotals;
    Object.assign(deadlyAttack, {
      attempts: ticks / TRIALS,
      periodic: {
        applications: applications / TRIALS, uptime: uptime / TRIALS, averageStacks: ticks ? stackTicks / ticks : 0,
      },
      expectedDps: damage / (TRIALS * settings.duration),
      meanDamagePerLandedHit: ticks ? damage / ticks : 0,
    });
  }
  return {
    targetDefense,
    effectiveWeaponSkills,
    effectiveArmour,
    armourReduction,
    expectedDps: expectedDps + (deadlyAttack?.expectedDps ?? 0),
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
  if (estimate.deadlyByRank) estimate.expectedDps = sampleDamage(settings, estimate, 29).expectedDps;
  return estimate;
}

export function simulate(settings, seed = 29) {
  return sampleDamage(settings, prepareDamage(settings), seed);
}
