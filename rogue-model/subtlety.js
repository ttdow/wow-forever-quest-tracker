// Level 60 Deep Subtlety. Times are in tenths of a second, like runEncounter.
export function subtletyActions(talents, avoid, immune, finisherDiscount = 0) {
  const action = (type, cost, builder = false) => ({
    type, energyCost: cost, avoid,
    landed: { cost, points: builder ? undefined : 0 },
    avoided: { cost: Math.ceil(cost / 5) },
    ...(!builder && { comboPointReturn: { cost, points: 1 }, returnChance: talents.ruthlessness / 5 }),
  });
  return {
    talents, immune,
    ghost: action("ghost", 40, true),
    garrote: action("garrote", 50 - 10 * talents.dirtyDeeds, true),
    rupture: action("rupture", 25),
    mark: action("mark", 25 - finisherDiscount),
  };
}

export function chooseSubtlety(state, encounter) {
  const { time, energy, points, sub } = state;
  const { end, rotation, builders, finishers, energyCap } = encounter;
  const { talents, immune, ghost, garrote, mark, rupture } = rotation.sub;
  const remaining = Math.min(end, encounter.switchTicks ? time + encounter.switchTicks - time % encounter.switchTicks : end) - time;
  const pay = action => energy >= action.energyCost ? action : undefined;
  function spend(action) {
    if (!action || !sub.discount) return action && pay(action);
    if (energy < action.energyCost - 10) return;
    return { ...action, energyCost: action.energyCost - 10,
      landed: { ...action.landed, cost: action.landed.cost - 10 },
      comboPointReturn: { cost: action.landed.cost - 10, points: 1 },
      avoided: { cost: Math.ceil((action.energyCost - 10) / 5) } };
  }
  if (sub.freeUntil > time && !immune && remaining >= 30) return pay(garrote);
  if (!immune && talents.ghostlyStrike && time >= sub.ghostReady && time + 10 >= sub.garroteUntil
      && remaining >= 40 && points <= 3) return pay(ghost);
  if (points >= 4 && time >= sub.markReady && remaining >= 60) return spend(mark);
  if (rotation.shank && time >= state.shankReady && points <= 3
      && energy - rotation.shank.landed.cost <= energyCap) return pay(rotation.shank);
  if (points >= 4 && !immune && time >= sub.ruptureUntil && remaining >= 60) return spend(rupture);
  if (points && finishers && (remaining < 20 || (points === 5 && (remaining < 60 ||
      (sub.markReady - time >= 60 && (immune || sub.ruptureUntil - time >= 40)))))) {
    return spend(finishers[points]);
  }
  if (points === 5 && remaining >= 60 && sub.markReady - time < 30) return;
  return pay(builders[points]);
}

export function afterSubtlety(state, action, landed, points, talents, random) {
  const { time, sub } = state;
  const add = n => { state.points = Math.min(5, state.points + n); };
  if (action.type === "ghost") sub.ghostReady = time + 200;
  if (["mark", "rupture", "finisher"].includes(action.type)) sub.discount = false;
  if (!landed) return;
  switch (action.type) {
    case "ghost": add(1); sub.freeUntil = time + 70; break;
    case "garrote":
      sub.freeUntil = 0;
      sub.garroteUntil = time + 180 + 60 * talents.bloodSplatter;
      add(random() < talents.initiative / 3 ? 2 : 1);
      break;
    case "shank":
      if (random() < talents.bootKnife / 5) { add(2); sub.discount = true; }
      break;
    case "mark": sub.markReady = time + 100; break;
    case "rupture": sub.ruptureUntil = time + 60 + points * 20 + 40 * talents.bloodSplatter; break;
  }
}

// Snapshot AP on bleed application. Hemorrhage is checked at each tick.
// Rank IV Death Mark is paid only once the full six seconds have elapsed.
export function resolveSubtlety(events, duration, talents, deal, random) {
  const marks = events.filter(e => e.type === "mark" && e.time + 60 <= (e.targetEnd ?? duration));
  const hems = events.filter(e => e.type === "strike");
  for (const event of events) {
    const { time, type, ap, points } = event;
    if (type !== "garrote" && type !== "rupture") continue;
    const garrote = type === "garrote";
    const interval = garrote ? 30 : 20;
    const ticks = (garrote ? 6 : 3 + points) + 2 * talents.bloodSplatter;
    const base = garrote ? (109 + ap * 0.03) * (1 + talents.opportunity * 0.02)
      : (41 + 6 * points + ap * 0.01 * points) * (1 + talents.serratedBlades * 0.10);
    const expiry = Math.min(time + interval * ticks, event.targetEnd ?? duration);
    for (let t = time + interval; t <= expiry; t += interval) {
      const bonus = hems.some(h => h.targetEnd === event.targetEnd && h.time <= t && t < h.time + 150);
      const normal = base * (bonus ? 1.4 : 1);
      const crit = Math.min(1, (event.crit ?? 0) / 100);
      const value = normal * (crit && random() < crit ? 2 : 1);
      deal(type, value, normal, crit);
      for (const mark of marks) if (event.targetEnd === mark.targetEnd && t > mark.time && t <= mark.time + 60) mark.stored += 2 * value;
    }
  }
  for (const { points, ap, crit, stored } of marks) {
    const cap = (156 + points * (245 + ap * 0.04)) * (1 + crit / 100) * 1.5;
    deal("mark", Math.min(cap, stored * 0.12 * points));
  }
}
