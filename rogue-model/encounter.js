import { chooseSubtlety, afterSubtlety } from "./subtlety.js?v=3";
// At 10 Energy per second, each tick restores one Energy before Adrenaline Rush.
export const TICKS_PER_SECOND = 10;
const GCD = TICKS_PER_SECOND;
const REFRESH_WINDOW = GCD;
const FINISHER_WINDOW = 3 * GCD;
const ARMOR_ENERGY_PER_PROC = 20;
const COLD_BLOOD_COOLDOWN = 180 * TICKS_PER_SECOND;

// The replacement arrives immediately when the previous target dies.
export function targetEnd(time, duration, interval) {
  return interval ? Math.min(duration, (Math.floor((time + 1e-8) / interval) + 1) * interval) : duration;
}

export const DAMAGE_COOLDOWNS = {
  bladeFlurry: { name: "Blade Flurry", cooldown: 120 * TICKS_PER_SECOND, duration: 15 * TICKS_PER_SECOND, cost: 25, haste: 0.20 },
  adrenalineRush: { name: "Adrenaline Rush", cooldown: 300 * TICKS_PER_SECOND, duration: 15 * TICKS_PER_SECOND, cost: 0 },
  elunesLight: { name: "Elune's Light", cooldown: 180 * TICKS_PER_SECOND, duration: 15 * TICKS_PER_SECOND, crit: 10 },
};

function forecastEnergy(energy, from, to, rushUntil, cap) {
  return Math.min(cap, energy + to - from + Math.max(0, Math.min(to, rushUntil) - from));
}

function canEviscerate(state, encounter, finisherCost) {
  if (state.sliceUntil >= encounter.durationTicks) return true;
  let energy = state.energy - finisherCost;
  let castAt = state.time;
  // Budget for the builders even if Ruthlessness fails after Eviscerate.
  for (let step = 0; step <= encounter.slicePoints; step++) {
    const cost = step < encounter.slicePoints ? encounter.builders[0].energyCost : encounter.rotation.slice.energyCost;
    let next = castAt + GCD;
    while (next < state.sliceUntil && forecastEnergy(energy, castAt, next, state.rushUntil, encounter.energyCap) < cost) {
      next++;
    }
    if (next >= state.sliceUntil) return false;
    energy = forecastEnergy(energy, castAt, next, state.rushUntil, encounter.energyCap) - cost;
    castAt = next;
  }
  return true;
}

function chooseAction(state, encounter) {
  if (state.sub) return chooseSubtlety(state, encounter);
  const { rotation, selected, energyCap, end, finisherPoints } = encounter;
  const { time, energy, points, sliceUntil, shankReady, next } = state;
  const remaining = sliceUntil - time;
  const slice = sliceUntil < encounter.durationTicks ? rotation.slice?.finishers[points] : undefined;
  const builder = encounter.builders[points];
  const finisher = points > 0 ? encounter.finishers?.[points] : undefined;
  if (finisher && time + GCD > end && energy >= finisher.energyCost) return finisher;
  if (rotation.slice && time === 0) return builder;
  if (slice && remaining <= REFRESH_WINDOW && energy >= slice.energyCost) return slice;

  const reserveGcd = rotation.slice && sliceUntil < encounter.durationTicks && remaining > 0
    && remaining <= GCD * (1 + Math.max(0, encounter.slicePoints - points));
  const shank = rotation.shank;
  const needsEnergyToRefresh = slice && remaining <= REFRESH_WINDOW
    && forecastEnergy(energy, time, time + GCD, state.rushUntil, energyCap) < slice.energyCost;
  if (shank && time >= shankReady && energy >= shank.energyCost
      && energy - shank.landed.cost <= energyCap
      && (!reserveGcd || needsEnergyToRefresh)) return shank;
  if (slice && remaining <= REFRESH_WINDOW) return undefined;
  // Leave room for a full global cooldown of doubled regeneration.
  if (!reserveGcd && selected.adrenalineRush && time >= next.adrenalineRush && energy <= energyCap - 2 * GCD && time < end) {
    return DAMAGE_COOLDOWNS.adrenalineRush;
  }
  if (!reserveGcd && selected.bladeFlurry && time >= next.bladeFlurry
      && energy >= DAMAGE_COOLDOWNS.bladeFlurry.cost && time < end) {
    return DAMAGE_COOLDOWNS.bladeFlurry;
  }
  if (finisher && energy >= finisher.energyCost
      && (points >= finisherPoints || (rotation.slice && remaining > 0 && remaining <= FINISHER_WINDOW))
      && (!rotation.slice || canEviscerate(state, encounter, finisher.energyCost))) return finisher;
  // A refresh threshold is a minimum. Keep striking while Slice and Dice is active,
  // even at five points when there is no damaging finisher to spend them on.
  if (slice && remaining <= FINISHER_WINDOW) return undefined;
  if (finisher && points >= finisherPoints && (!rotation.slice || slice)) return undefined;
  return energy >= builder.energyCost ? builder : undefined;
}

function shouldUseElune(state, encounter) {
  const { selected, timing, end } = encounter;
  const { time, lightUntil, flurryUntil, rushUntil, next } = state;
  if (!selected.elunesLight || time < next.elunesLight || time < lightUntil || time >= end) return false;
  if (timing !== "align") return true;

  const { cooldown, duration } = DAMAGE_COOLDOWNS.elunesLight;
  const ready = next.elunesLight;
  // Keep enough time for the same number of uses with positive buff time.
  const lastStart = end - 1 - Math.floor((end - 1 - ready) / cooldown) * cooldown;
  const deadline = Math.min(ready + duration, lastStart);
  if (time >= deadline) return true;
  const flurryActive = time < flurryUntil;
  const rushActive = time < rushUntil;
  if (flurryActive && rushActive) return true;
  // Keep an active partner if the second cooldown cannot join its window.
  if (flurryActive) return !selected.adrenalineRush || next.adrenalineRush > deadline || next.adrenalineRush >= flurryUntil;
  if (rushActive) return !selected.bladeFlurry || next.bladeFlurry > deadline || next.bladeFlurry >= rushUntil;
  const partnerReady = Math.min(selected.bladeFlurry ? next.bladeFlurry : Infinity,
    selected.adrenalineRush ? next.adrenalineRush : Infinity);
  return partnerReady > deadline;
}

export function runEncounter(encounter, random, attack, swing, armorProcRandom = random, windfury) {
  const { rotation, durationTicks, end, energyCap, speeds, armorEnergizePpm, meleeHaste = 0, orderedSwings } = encounter;
  const state = {
    time: 0, energy: energyCap, points: 0, gcdUntil: 0, shankReady: 0,
    flurryUntil: 0, rushUntil: 0, lightUntil: 0, sliceUntil: 0,
    next: { bladeFlurry: 0, adrenalineRush: 0, elunesLight: 0 },
  };
  if (rotation.sub) {
    state.points = rotation.sub.talents.premeditation * 2;
    state.sub = { freeUntil: 0, markReady: 0, ghostReady: 0, garroteUntil: 0, ruptureUntil: 0 };
  }
  const casts = { bladeFlurry: 0, adrenalineRush: 0, elunesLight: 0, slice: 0, coldBlood: 0 };
  let coldReady = 0;
  let coldArmed = false;
  const { interruptions, switchTicks } = encounter;
  const uptime = { bladeFlurry: 0, adrenalineRush: 0, elunesLight: 0, slice: 0 };
  const lightWindows = [];
  const lightStarts = [];
  let progress = 0;
  let lightStart = 0;
  const swingPeriods = speeds.map((speed) => speed * TICKS_PER_SECOND / (1 + meleeHaste));
  const nextSwing = [1, 1];
  const armorProcChance = armorEnergizePpm && speeds.map((speed) => Math.min(1, armorEnergizePpm * speed / 60));
  const armorEnergize = { procs: 0, restored: 0 };
  function energize(hand) {
    // Each landed swing rolls independently, even when both hands land together.
    if (!armorProcChance || armorProcRandom() >= armorProcChance[hand]) return;
    const restored = Math.min(ARMOR_ENERGY_PER_PROC, energyCap - state.energy);
    state.energy += restored;
    armorEnergize.procs++;
    armorEnergize.restored += restored;
  }
  const pendingSwings = orderedSwings ? [] : undefined;
  function resolveSwing(hand, light, time) {
    if (!swing(hand, light, time)) return;
    energize(hand);
    if (hand === 0 && windfury?.(light, time)) energize(0);
  }

  for (let time = 0; time <= end; time++) {
    state.time = time;
    if (time > 0) state.energy = forecastEnergy(state.energy, time - 1, time, state.rushUntil, energyCap);
    if (time > 0 && time === state.lightUntil) lightWindows.push([lightStart, progress]);
    if (switchTicks && time > 0 && time < durationTicks && time % switchTicks === 0) {
      state.points = 0;
      if (state.sub) state.sub.garroteUntil = state.sub.ruptureUntil = 0;
    }
    const paused = interruptions && time >= interruptions.every && time % interruptions.every < interruptions.length;
    const action = !paused && time >= state.gcdUntil ? chooseAction(state, encounter) : undefined;
    if (action === DAMAGE_COOLDOWNS.adrenalineRush) {
      casts.adrenalineRush++;
      state.next.adrenalineRush = time + action.cooldown;
      state.rushUntil = time + action.duration;
    }
    if (action === DAMAGE_COOLDOWNS.bladeFlurry) {
      casts.bladeFlurry++;
      state.next.bladeFlurry = time + action.cooldown;
      state.flurryUntil = time + action.duration;
      state.energy -= action.cost;
    }
    if (!paused && shouldUseElune(state, encounter)) {
      const elune = DAMAGE_COOLDOWNS.elunesLight;
      casts.elunesLight++;
      lightStarts.push(time);
      state.next.elunesLight = time + elune.cooldown;
      state.lightUntil = time + elune.duration;
      lightStart = progress;
    }
    if (action) state.gcdUntil = time + GCD;
    if (action?.type) {
      const before = state.points;
      // Activate off the GCD. Logged dodges and misses leave the aura on the player.
      const eligible = action.type === "finisher" || action.type === "strike";
      if (encounter.selected.coldBlood && !coldArmed && time >= coldReady
          && (action.type === "finisher" || (!encounter.finishers && action.type === "strike"))) {
        casts.coldBlood++;
        coldReady = time + COLD_BLOOD_COOLDOWN;
        coldArmed = true;
      }
      const cold = coldArmed && eligible;
      const landed = action.type === "slice" || attack(action, time < state.lightUntil, state.points, time, cold);
      if (landed && cold) coldArmed = false;
      let outcome = landed ? action.landed : action.avoided;
      if (landed && action.comboPointReturn && random() < action.returnChance) outcome = action.comboPointReturn;
      state.energy -= outcome.cost;
      state.points = outcome.points ?? state.points;
      if (state.sub) afterSubtlety(state, action, landed, before, rotation.sub.talents, random);
      if (landed && !["slice", "mark", "rupture", "garrote"].includes(action.type) && windfury?.(time < state.lightUntil, time)) energize(0);
      if (action.type === "shank") state.shankReady = time + action.cooldown;
      if (action.type === "slice") {
        casts.slice++;
        state.sliceUntil = time + action.duration;
      }
    }
    const step = Math.max(0, Math.min(1, durationTicks - time));
    const sliceStep = Math.min(step, Math.max(0, state.sliceUntil - time));
    const flurry = time < state.flurryUntil;
    uptime.slice += sliceStep;
    if (flurry) uptime.bladeFlurry += step;
    if (time < state.rushUntil) uptime.adrenalineRush += step;
    if (time < state.lightUntil) uptime.elunesLight += step;
    // Freeze swing progress without banking a burst of attacks when contact resumes.
    if (paused) continue;
    const sliceHaste = rotation.slice?.haste ?? 0;
    const flurryHaste = flurry ? 1 + DAMAGE_COOLDOWNS.bladeFlurry.haste : 1;
    const nextProgress = progress + (step + sliceStep * sliceHaste) * flurryHaste;
    if (swing) {
      const buffedRate = (1 + sliceHaste) * flurryHaste;
      const sliceProgress = sliceStep * buffedRate;
      for (const [hand, period] of swingPeriods.entries()) {
        while (nextSwing[hand] <= Math.floor(nextProgress / period + 1e-9)) {
          const distance = nextSwing[hand] * period - progress;
          const delay = distance <= sliceProgress
            ? distance / buffedRate
            : sliceStep + (distance - sliceProgress) / flurryHaste;
          if (pendingSwings) pendingSwings.push({ hand, delay });
          else resolveSwing(hand, time < state.lightUntil, time + delay);
          nextSwing[hand]++;
        }
      }
      if (pendingSwings?.length) {
        pendingSwings.sort((first, second) => first.delay - second.delay);
        for (const { hand, delay } of pendingSwings) resolveSwing(hand, time < state.lightUntil, time + delay);
        pendingSwings.length = 0;
      }
    }
    progress = nextProgress;
  }
  armorEnergize.wasted = ARMOR_ENERGY_PER_PROC * armorEnergize.procs - armorEnergize.restored;
  if (durationTicks < state.lightUntil) lightWindows.push([lightStart, progress]);
  const swings = swingPeriods.map((period) => {
    const count = (ticks) => Math.floor(ticks / period + 1e-9);
    const buffed = lightWindows.reduce((sum, [start, stop]) => sum + count(stop) - count(start), 0);
    return [count(progress) - buffed, buffed];
  });
  return { swings, casts, uptime, armorEnergize, lightStarts };
}
