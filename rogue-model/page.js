import {
  attackTable, DEADLY_POISON_RANKS, DEFAULT_POISON_BASE_CRIT, estimateDamage, EVISCERATE_RANKS, INSTANT_POISON_RANKS, maximumEnergy,
  NUMBING_PAIN, SHANK_RANKS, simulate, SINISTER_STRIKE_RANKS, SLICE_AND_DICE_RANKS,
} from "./simulator.js?v=51";
import { withStatChanges } from "./gear.js?v=44";
import { mountGearPanel } from "./gear-panel.js?v=61";
import { mountTalentPanel } from "./talent-panel.js?v=28";
import { ENCHANT_SLOTS, slotEnchant } from "./enchants.js?v=4";
import { statTooltip } from "./stat-tooltip.js?v=2";

const form = document.getElementById("sim-settings");
const fields = form.elements;
const skillInputs = Object.fromEntries(["axe", "dagger", "fist", "mace", "sword", "oneHand"]
  .map((type) => [type, fields.namedItem(`${type}Skill`)]));
const results = document.getElementById("sim-results");
const breakdown = document.getElementById("sim-breakdown");
const totalStats = document.getElementById("sim-total-stats");
const runError = document.getElementById("sim-run-error");
const comparisonForm = document.getElementById("sim-compare");
const comparisonResults = document.getElementById("sim-compare-results");
const comparisonError = document.getElementById("sim-compare-error");
const enchantForm = document.getElementById("enchant-settings");
const expandedAttacks = new Set();
const formatDamage = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });
const formatDps = new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const formatDpsChange = new Intl.NumberFormat(undefined, { signDisplay: "exceptZero", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const formatProbability = new Intl.NumberFormat(undefined, { style: "percent", maximumFractionDigits: 1 });
const formatOutcomeProbability = new Intl.NumberFormat(undefined, { style: "percent", maximumFractionDigits: 2 });
let comparisonBaseline;
let gearPanel;
let talentPanel;
let simulationNeedsRun = true;

function rememberFormSettings(settingsForm) {
  const key = `forever-rogue-${settingsForm.id}-v1`;
  const controls = Array.from(settingsForm.elements).filter((field) =>
    field.name && ["number", "checkbox", "select-one"].includes(field.type));
  const read = (field) => field.type === "checkbox" ? field.checked : field.value;
  function apply(field, value) {
    if (field.type === "checkbox") field.checked = value;
    else field.value = value;
  }
  function valid(field) {
    if (!field.validity.valid) return false;
    if (field.type !== "number" || field.value === "") return true;
    return Number.isFinite(field.valueAsNumber) && (field.step !== "1" || Number.isSafeInteger(field.valueAsNumber));
  }

  settingsForm.reset();
  const defaults = new Map(controls.map((field) => [field, read(field)]));
  let edits = {};
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(key));
  } catch {
    saved = null;
  }
  for (const [field, original] of defaults) {
    const value = saved?.[field.name];
    if (typeof value !== typeof original) continue;
    if (field.type === "select-one" && !Array.from(field.options).some((option) => option.value === value)) continue;
    apply(field, value);
    if (!valid(field)) apply(field, original);
    else if (read(field) !== original) edits[field.name] = read(field);
  }

  function save() {
    try {
      if (Object.keys(edits).length) localStorage.setItem(key, JSON.stringify(edits));
      else localStorage.removeItem(key);
    } catch {
      document.getElementById("sim-storage-status").hidden = false;
    }
  }

  settingsForm.addEventListener("input", () => {
    for (const [field, original] of defaults) {
      if (!valid(field)) continue;
      const value = read(field);
      if (value === original) delete edits[field.name];
      else edits[field.name] = value;
    }
    save();
  });
  settingsForm.addEventListener("reset", () => {
    edits = {};
    save();
  });
}

function syncRanks() {
  if (!fields.level.validity.valid) return;
  const level = fields.level.valueAsNumber;
  for (const field of [fields.targetDefense, ...Object.values(skillInputs)]) field.placeholder = String(level * 5);
  for (const field of [
    fields.strikeRank, fields.eviscerateRank, fields.sliceAndDiceRank, fields.shankRank,
    fields.mainHandPoisonRank, fields.offHandPoisonRank,
  ]) {
    const options = Array.from(field.options);
    for (const option of options) {
      option.disabled = Number(option.dataset.level ?? 0) > level;
    }
    const selected = field.selectedOptions[0];
    if (!selected || selected.disabled) {
      const group = selected?.closest("optgroup");
      field.value = options.findLast((option) => !option.disabled && (!group || option.parentElement === group))
        ?.value ?? "";
    }
  }
  fields.evisceratePoints.disabled = !fields.eviscerateRank.value;
  fields.sliceAndDicePoints.disabled = !fields.sliceAndDiceRank.value;
}

function metric({ label, value }) {
  const pair = document.createElement("div");
  const term = document.createElement("dt");
  const description = document.createElement("dd");
  term.textContent = label;
  description.textContent = value;
  pair.append(term, description);
  return pair;
}

function dpsMetrics({ meanDps, dpsStandardDeviation }) {
  return [
    { label: "Mean simulated DPS", value: formatDps.format(meanDps) },
    { label: "DPS standard deviation", value: formatDps.format(dpsStandardDeviation) },
  ].map(metric);
}

function glancingDamageLabel({ damageRange, multiplier, probability }) {
  if (!probability) return "—";
  const [low, high] = damageRange.map((value) => formatOutcomeProbability.format(value));
  return `${low}–${high} (${formatOutcomeProbability.format(multiplier)} avg)`;
}

function attackRows(attack) {
  const { index, name, min, max, attempts, expectedDps, meanDamagePerLandedHit, outcomes, type } = attack;
  const countsProcs = attack.countKind === "proc" || type === "adaptiveBurst";
  const countsTicks = attack.countKind === "tick";
  const isProc = type === "poison" || type === "frostbolt" || countsProcs;
  const expansionKey = isProc ? name : type ?? index;
  const row = document.createElement("tr");
  const heading = document.createElement("th");
  heading.scope = "row";
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "sim-attack-toggle";
  toggle.textContent = name;
  heading.append(toggle);
  row.append(heading);
  row.insertCell().textContent = `${formatDamage.format(min)}–${formatDamage.format(max)}`;
  row.insertCell().textContent = formatDamage.format(attempts);
  row.insertCell().textContent = formatDps.format(expectedDps);

  const detail = document.createElement("tr");
  detail.className = "sim-attack-detail";
  detail.id = `sim-attack-detail-${index}`;
  const cell = detail.insertCell();
  cell.colSpan = row.cells.length;

  const stats = document.createElement("dl");
  stats.className = "sim-metrics";
  stats.append(...dpsMetrics(attack), metric({
    label: countsTicks ? "Mean damage per tick" : isProc ? "Mean damage per proc" : "Mean damage per landed hit",
    value: formatDps.format(meanDamagePerLandedHit),
  }));
  if (isProc) {
    const procChance = outcomes.reduce((sum, outcome) => sum + (outcome.multiplier > 0 ? outcome.probability : 0), 0);
    stats.append(metric({ label: "Expected procs per fight", value: formatDamage.format(attempts * procChance) }));
    if (type === "poison" && procChance > 0) {
      const critical = outcomes.find(({ name }) => name === "Critical poison proc")?.probability ?? 0;
      stats.append(metric({ label: "Crit per proc", value: formatOutcomeProbability.format(critical / procChance) }));
    }
  }
  if (attack.periodic) {
    stats.append(metric({ label: "Expected applications", value: formatDamage.format(attack.periodic.applications) }),
      metric({ label: "Uptime", value: formatOutcomeProbability.format(attack.periodic.uptime) }));
    if (attack.periodic.averageStacks !== undefined) {
      stats.append(metric({ label: "Mean stacks per tick", value: formatDps.format(attack.periodic.averageStacks) }));
    }
  }
  if (attack.averageComboPoints !== undefined) {
    stats.append(metric({ label: "Mean combo points per cast", value: formatDamage.format(attack.averageComboPoints) }));
  }
  const glance = outcomes.find(({ name }) => name === "Glancing blow");
  if (glance?.probability) {
    stats.append(metric({ label: "Glancing damage (% of normal)", value: glancingDamageLabel(glance) }));
  }

  const outcomeLabel = document.createElement("p");
  outcomeLabel.className = "sim-outcome-label";
  outcomeLabel.textContent = countsTicks ? "Damage per tick" : countsProcs ? "Damage outcomes per proc"
    : isProc ? "Proc chances per eligible hit" : "Attack chances per attempt";
  const chances = document.createElement("dl");
  chances.className = "sim-metrics";
  const visibleOutcomes = countsProcs ? outcomes.filter(({ multiplier }) => multiplier > 0) : outcomes;
  chances.append(...visibleOutcomes.map(({ name, probability }) =>
    metric({ label: name, value: formatOutcomeProbability.format(probability) })
  ));
  cell.append(stats, outcomeLabel, chances);

  toggle.setAttribute("aria-controls", detail.id);
  function showDetail(expanded) {
    detail.hidden = !expanded;
    toggle.setAttribute("aria-expanded", String(expanded));
  }
  showDetail(expandedAttacks.has(expansionKey));
  toggle.addEventListener("click", () => {
    if (detail.hidden) {
      expandedAttacks.add(expansionKey);
      showDetail(true);
    } else {
      expandedAttacks.delete(expansionKey);
      showDetail(false);
    }
  });
  return [row, detail];
}

function formatSheetStats({ attackPower, hit, crit, expertise }) {
  return `${formatDamage.format(attackPower)} AP · ${formatOutcomeProbability.format(hit / 100)} hit · ${formatOutcomeProbability.format(crit / 100)} base crit · ${formatOutcomeProbability.format(expertise / 100)} expertise`;
}

function setComparisonError(message) {
  comparisonError.textContent = message;
  comparisonError.hidden = !message;
  comparisonResults.hidden = Boolean(message);
}

function renderComparison() {
  if (!comparisonBaseline) return;
  if (!comparisonForm.checkValidity()) {
    setComparisonError("Enter valid numbers for the gear changes.");
    return;
  }

  const { settings, result: baseline, agilityPerCrit } = comparisonBaseline;
  const inputs = comparisonForm.elements;
  const candidate = withStatChanges(settings, {
    hit: inputs.hitChange.valueAsNumber,
    crit: inputs.critChange.valueAsNumber,
    attackPower: inputs.apChange.valueAsNumber,
    agility: inputs.agilityChange.valueAsNumber,
  }, agilityPerCrit);
  if (candidate.hit < 0 || candidate.hit > 100 || candidate.crit < 0 || candidate.crit > 100
      || candidate.attackPower < 0 || candidate.attackPower > 10000) {
    setComparisonError("After the swap, hit and crit must be between 0% and 100% and AP between 0 and 10,000.");
    return;
  }

  const result = estimateDamage(candidate);
  const difference = result.expectedDps - baseline.expectedDps;
  document.getElementById("sim-compare-summary").textContent =
    `${formatDps.format(result.expectedDps)} DPS with swap (${formatDpsChange.format(difference)} DPS)`;
  document.getElementById("sim-compare-stats").textContent = `With swap: ${formatSheetStats(candidate)}`;

  const missRate = (source) => formatProbability.format(source.outcomes.find(({ name }) => name === "Miss").probability);
  document.getElementById("sim-compare-misses").replaceChildren(
    ...[[0, "Main-hand swing miss"], [1, "Off-hand swing miss"], [2, "Sinister Strike miss"]].map(([index, label]) => metric({
      label,
      value: `${missRate(baseline.attacks[index])} → ${missRate(result.attacks[index])}`,
    }))
  );
  const rows = result.attacks.map((attack, index) => {
    const before = baseline.attacks[index].expectedDps;
    const row = document.createElement("tr");
    const heading = document.createElement("th");
    heading.scope = "row";
    heading.textContent = attack.name;
    row.append(heading);
    row.insertCell().textContent = formatDps.format(before);
    row.insertCell().textContent = formatDps.format(attack.expectedDps);
    row.insertCell().textContent = formatDpsChange.format(attack.expectedDps - before);
    return row;
  });
  document.getElementById("sim-compare-breakdown").replaceChildren(...rows);
  setComparisonError("");
}

function compareAgainst(settings, result, agilityPerCrit) {
  comparisonBaseline = { settings, result, agilityPerCrit };
  document.getElementById("sim-compare-baseline").textContent = `Baseline: ${formatSheetStats(settings)}`;
  const hitDps = estimateDamage({ ...settings, hit: Math.min(100, settings.hit + 1) }).expectedDps - result.expectedDps;
  const apDps = dpsPerAttackPower(settings, result.expectedDps);
  const equivalent = apDps > 0 ? ` · about ${formatDamage.format(hitDps / apDps)} AP` : "";
  document.getElementById("sim-hit-value").textContent =
    `At baseline, +1 percentage point of hit is worth ${formatDpsChange.format(hitDps)} DPS${equivalent}.`;
  renderComparison();
}

function dpsPerAttackPower(settings, baselineDps) {
  return estimateDamage({ ...settings, attackPower: settings.attackPower + 1 }).expectedDps - baselineDps;
}

function readScenario({ focusInvalid = false } = {}) {
  syncRanks();
  syncTalentSettings();
  syncEncounterSettings();
  const invalid = Array.from(fields).find((field) => field.willValidate && !field.validity.valid);
  if (invalid) {
    if (focusInvalid) {
      const details = invalid.closest("details");
      if (details) details.open = true;
      invalid.reportValidity();
    }
    const label = invalid.labels?.[0]?.firstChild?.textContent.trim() || invalid.name;
    throw new RangeError(`${label} needs attention in Simulator. ${invalid.validationMessage}`);
  }
  const settings = {
    enchants: readEnchants(),
    level: fields.level.valueAsNumber,
    targetDefense: fields.targetDefense.value === "" ? undefined : fields.targetDefense.valueAsNumber,
    weaponSkills: Object.fromEntries(Object.entries(skillInputs)
      .map(([type, field]) => [type, field.value === "" ? undefined : field.valueAsNumber])),
    strikeRank: fields.strikeRank.value,
    eviscerateRank: fields.eviscerateRank.value,
    evisceratePoints: Number(fields.evisceratePoints.value),
    sliceAndDiceRank: fields.sliceAndDiceRank.value,
    sliceAndDicePoints: Number(fields.sliceAndDicePoints.value),
    shankRank: fields.shankRank.value,
    cooldowns: {
      bladeFlurry: !fields.bladeFlurry.disabled && fields.bladeFlurry.checked,
      adrenalineRush: !fields.adrenalineRush.disabled && fields.adrenalineRush.checked,
      coldBlood: !fields.coldBlood.disabled && fields.coldBlood.checked,
      elunesLight: fields.elunesLight.checked,
    },
    cooldownTiming: fields.cooldownTiming.disabled ? "immediate" : fields.cooldownTiming.value,
    ...talentPanel.getSettings(),
    armour: fields.armour.valueAsNumber,
    position: fields.position.value,
    duration: fields.duration.valueAsNumber,
    windfuryTotem: fields.windfuryTotem.checked,
    targetBleedImmune: fields.targetBleedImmune.checked,
    poisonBaseCrit: fields.poisonBaseCrit.valueAsNumber,
    instantResisted: fields.instantResisted.valueAsNumber,
    deadlyResisted: fields.deadlyResisted.valueAsNumber,
    ...(fields.interruptMelee.checked && { meleeInterruptions: {
      every: fields.interruptEvery.valueAsNumber, length: fields.interruptLength.valueAsNumber,
    } }),
    ...(fields.switchTargets.checked && { targetSwitchSeconds: fields.switchEvery.valueAsNumber }),
    mainHand: { poisonRank: fields.mainHandPoisonRank.value },
    offHand: { poisonRank: fields.offHandPoisonRank.value },
    offHandMaceArmour: fields.offHandMaceArmour.checked,
    maceArmourIgnored: fields.maceArmourIgnored.value === "" ? undefined : fields.maceArmourIgnored.valueAsNumber,
  };
  return { settings, target: fields.target.value, area: fields.area.value };
}

function render({ baseline: settings, statBreakdown, equipped, unmodeled, agilityPerCrit }) {
  const result = simulate(settings);
  const items = [equipped.mainHand, equipped.offHand, equipped.trinket1, equipped.trinket2];
  document.getElementById("sim-equipped").textContent = items.filter(Boolean).map(({ name }) => name).join(" · ");
  const equippedStats = document.getElementById("sim-equipped-stats");
  equippedStats.replaceChildren();
  for (const [key, suffix] of Object.entries({ attackPower: " AP", hit: " hit", crit: " base crit", expertise: " expertise" })) {
    if (key !== "attackPower") equippedStats.append(" · ");
    equippedStats.append(...statTooltip(`sim-equipped-${key}-tooltip`, key, settings[key], statBreakdown[key], suffix));
  }
  document.getElementById("sim-summary").textContent = `${formatDps.format(result.expectedDps)} expected DPS`;
  document.getElementById("sim-range").textContent =
    `${formatDps.format(result.lowDps)}–${formatDps.format(result.highDps)} DPS across the middle 90% of ${result.trials.toLocaleString()} simulated fights`;
  const position = settings.position === "front" ? "in front" : "from behind";
  const reduction = formatDamage.format(100 * result.armourReduction);
  const effectiveArmour = result.effectiveArmour < settings.armour
    ? ` · ${formatDamage.format(result.effectiveArmour)} effective armour`
    : "";
  const sliceAndDice = result.sliceAndDice
    ? ` · Slice and Dice ${formatProbability.format(result.sliceAndDice.uptime)} uptime, ${formatDamage.format(result.sliceAndDice.casts)} average casts`
    : "";
  const targetType = fields.target.value === "other" ? "" : ` · ${fields.target.selectedOptions[0].textContent}`;
  const area = fields.area.value === "other" ? "" : ` · ${fields.area.selectedOptions[0].textContent}`;
  const [mainSkill, offSkill] = result.effectiveWeaponSkills;
  const encounterOptions = [
    settings.meleeInterruptions && `Out of melee for ${settings.meleeInterruptions.length}s every ${settings.meleeInterruptions.every}s`,
    settings.targetSwitchSeconds && `Fresh target every ${settings.targetSwitchSeconds}s`,
    settings.instantResisted > 0 && `Instant Poison ${settings.instantResisted}% resisted`,
    settings.deadlyResisted > 0 && `Deadly Poison ${settings.deadlyResisted}% resisted`,
  ].filter(Boolean).map(option => ` · ${option}`).join("");
  document.getElementById("sim-scenario").textContent =
    `Target Defense ${result.targetDefense}${targetType}${area} · Main hand ${mainSkill} skill · Off hand ${offSkill} skill · ${result.energyCap} maximum Energy · ${settings.duration}s · ${position} · ${reduction}% damage reduction from armour${effectiveArmour}${sliceAndDice}${encounterOptions}`;
  const gearEffects = [];
  if (settings.meleeHaste) gearEffects.push(`Enchant haste · ${formatProbability.format(settings.meleeHaste)}`);
  if (result.crusaderUptime) {
    const [main, off] = result.crusaderUptime;
    const { mainCrusaderApplications, offCrusaderApplications } = result.timedBuffs;
    const hands = [];
    if (settings.mainHand.crusader) hands.push(`Main hand ${formatDamage.format(mainCrusaderApplications)} procs, ${formatProbability.format(main)} uptime`);
    if (settings.offHand.crusader) hands.push(`Off hand ${formatDamage.format(offCrusaderApplications)} procs, ${formatProbability.format(off)} uptime`);
    gearEffects.push(`Crusader · ${hands.join(" · ")} · +${formatDamage.format(result.crusaderAp)} average AP`);
  }
  if (result.armorEnergize) gearEffects.push(`Armor Energize · ${formatDamage.format(result.armorEnergize.procs)} procs · ${formatDamage.format(result.armorEnergize.restored)} Energy restored · ${formatDamage.format(result.armorEnergize.wasted)} lost to cap`);
  if (result.defiasUptime !== undefined) gearEffects.push(`Defias Juggernaut · ${formatProbability.format(result.defiasUptime)} estimated uptime`);
  if (result.numbingPain) {
    const { applications, uptime } = result.numbingPain;
    gearEffects.push(`Numbing Pain · ${formatDamage.format(applications)} applications · ${formatProbability.format(uptime)} uptime · ${formatProbability.format(NUMBING_PAIN.attackSlow)} longer enemy swing interval when active`);
  }
  if (result.timedBuffs?.felstrikerUptime !== undefined) {
    const { felstrikerApplications, felstrikerUptime } = result.timedBuffs;
    gearEffects.push(`Felstriker · ${formatDamage.format(felstrikerApplications)} applications · ${formatProbability.format(felstrikerUptime)} uptime`);
  }
  if (result.timedBuffs?.argentAp) {
    const { argentAp, argentApplications, argentUptime } = result.timedBuffs;
    gearEffects.push(`Argent Avenger · +${formatDamage.format(argentAp)} AP while active · ${formatDamage.format(argentApplications)} applications · ${formatProbability.format(argentUptime)} uptime`);
  }
  if (result.timedBuffs?.zealUptime !== undefined) {
    const { zealApplications, zealUptime } = result.timedBuffs;
    gearEffects.push(`Zeal · ${formatDamage.format(zealApplications)} applications · ${formatProbability.format(zealUptime)} uptime`);
  }
  if (result.timedBuffs?.blackhandCrit) {
    const { blackhandCrit, blackhandUptime } = result.timedBuffs;
    gearEffects.push(`Blackhand’s Breadth · +${formatDamage.format(blackhandCrit * 100)} pp crit · ${formatProbability.format(blackhandUptime)} uptime`);
  }
  if (unmodeled.length) gearEffects.push(`Effects outside the DPS estimate · ${unmodeled.join(" · ")}`);
  const effectNote = document.getElementById("sim-gear-effects");
  effectNote.textContent = gearEffects.join(" / ");
  effectNote.hidden = !gearEffects.length;
  const cooldownSummary = document.getElementById("sim-cooldown-summary");
  cooldownSummary.hidden = !result.cooldownResults;
  cooldownSummary.textContent = result.cooldownResults?.map(({ name, casts, uptime }) =>
    `${name} · ${formatDamage.format(casts)} casts${uptime === undefined ? "" : ` · ${formatProbability.format(uptime)} uptime`}`).join(" / ") ?? "";
  const cooldownComparison = document.getElementById("sim-cooldown-comparison");
  cooldownComparison.hidden = fields.cooldownTiming.disabled;
  if (!cooldownComparison.hidden) {
    const cooldownTiming = settings.cooldownTiming === "align" ? "immediate" : "align";
    const alternative = estimateDamage({ ...settings, cooldownTiming });
    const label = cooldownTiming === "align" ? "Align Elune’s Light" : "Use cooldowns immediately";
    const difference = alternative.expectedDps - result.expectedDps;
    cooldownComparison.textContent = `${label} · ${formatDps.format(alternative.expectedDps)} DPS (${formatDpsChange.format(difference)})`;
  }
  totalStats.replaceChildren(...dpsMetrics(result));
  breakdown.replaceChildren(...result.attacks.flatMap(attackRows));
  compareAgainst(settings, result, agilityPerCrit);
  results.hidden = false;
}

function runSimulation({ focusInvalid = false } = {}) {
  try {
    render(gearPanel.readComparison(readScenario({ focusInvalid })));
    simulationNeedsRun = false;
    runError.hidden = true;
  } catch (error) {
    invalidateSimulation();
    runError.textContent = error.message;
    runError.hidden = false;
  }
}

function syncTalentSettings() {
  const { talents } = talentPanel.getSettings();
  const sub = Boolean(talents.deathMark && talents.hemorrhage && fields.level.valueAsNumber === 60);
  const rotation = document.getElementById("sim-rotation");
  rotation.hidden = !talents.hemorrhage && !talents.venom;
  rotation.textContent = sub
    ? "Deep Subtlety · Hemorrhage, Ghostly Strike and Garrote. Spend 4+ points on Death Mark or Rupture, then Eviscerate excess points. Bleed damage is estimated."
    : talents.hemorrhage ? "Hemorrhage replaces Sinister Strike."
    : "Venom · Shank boosts poison applications and damage for 6 seconds.";
  fields.strikeRank.closest("label").hidden = Boolean(talents.hemorrhage);
  for (const field of [fields.sliceAndDiceRank, fields.sliceAndDicePoints, fields.evisceratePoints]) {
    field.closest("label").hidden = sub;
  }
  document.getElementById("sim-energy-cap").value = maximumEnergy(talents);
  for (const key of ["bladeFlurry", "adrenalineRush", "coldBlood"]) {
    fields.namedItem(key).disabled = talents[key] === 0;
  }
  fields.cooldownTiming.disabled = !fields.elunesLight.checked
    || !["bladeFlurry", "adrenalineRush"].some((key) => {
      const field = fields.namedItem(key);
      return !field.disabled && field.checked;
    });
}

function syncEncounterSettings() {
  const interrupt = fields.interruptMelee.checked;
  const switches = fields.switchTargets.checked;
  document.getElementById("sim-interruption-fields").hidden = !interrupt;
  document.getElementById("sim-switch-fields").hidden = !switches;
  fields.interruptEvery.disabled = fields.interruptLength.disabled = !interrupt;
  fields.switchEvery.disabled = !switches;
  fields.interruptLength.setCustomValidity(interrupt
      && fields.interruptLength.valueAsNumber >= fields.interruptEvery.valueAsNumber
    ? "Melee downtime must be shorter than the interruption interval." : "");
}

function invalidateSimulation() {
  simulationNeedsRun = true;
  comparisonBaseline = undefined;
  results.hidden = true;
  runError.hidden = true;
}

function readEnchants() {
  return Object.fromEntries(ENCHANT_SLOTS.map(({ id }) => [id, enchantForm.elements.namedItem(id).value]));
}

function renderEnchantComparison() {
  const summary = document.getElementById("enchant-summary");
  if (document.getElementById("gear").hidden) return;
  summary.hidden = false;
  try {
    const scenario = readScenario();
    const base = gearPanel.readComparison({ ...scenario, settings: { ...scenario.settings, enchants: {} } }).baseline;
    const before = estimateDamage(base).expectedDps;
    const after = estimateDamage(gearPanel.readComparison(scenario).baseline).expectedDps;
    summary.textContent = `${formatDps.format(before)} → ${formatDps.format(after)} expected DPS (${formatDpsChange.format(after - before)} with enchants)`;
  } catch (error) {
    summary.textContent = error.message;
  }
}

let enchantPreviewTimer;
function scheduleEnchantComparison() {
  clearTimeout(enchantPreviewTimer);
  document.getElementById("enchant-summary").hidden = true;
  if (Object.values(readEnchants()).some(Boolean)) {
    enchantPreviewTimer = setTimeout(renderEnchantComparison, 150);
  }
}

function mountGearEnchants(defaults = {}) {
  const template = document.getElementById("enchant-template");
  const rows = ENCHANT_SLOTS.map(({ id, name, options }) => {
    const row = template.content.firstElementChild.cloneNode(true);
    const select = row.querySelector("select");
    select.name = id;
    select.setAttribute("aria-label", `${name} enchant`);
    for (const enchant of options) {
      const label = enchant.stats.endsWith(` ${enchant.name}`) ? enchant.stats : `${enchant.name} · ${enchant.stats}`;
      select.add(new Option(label, enchant.key));
    }
    if (slotEnchant(id, defaults[id])) setDefaultOption(select, defaults[id]);
    const button = enchantForm.querySelector(`[data-slot="${id}"]`);
    button.after(row);
    return { id, options, select, link: row.querySelector("a") };
  });
  rememberFormSettings(enchantForm);

  function renderChoices() {
    for (const { id, select, link } of rows) {
      const enchant = slotEnchant(id, select.value);
      const description = enchant ? `${enchant.name} · ${enchant.stats}` : "No enchant";
      select.title = description;
      link.hidden = !enchant;
      if (!enchant) continue;
      link.title = `${description} · ${enchant.source}`;
      link.setAttribute("aria-label", `${enchant.name} from ${enchant.source} on Wowhead`);
      link.href = `https://www.wowhead.com/forever/${enchant.item ? `item=${enchant.item}` : `spell=${enchant.spell}`}`;
    }
  }

  function changed() {
    renderChoices();
    gearPanel.equippedChanged();
  }

  document.getElementById("enchant-endgame").addEventListener("click", () => {
    for (const { options, select } of rows) select.value = options.find((enchant) => !enchant.utility)?.key ?? "";
    enchantForm.dispatchEvent(new Event("input"));
  });
  document.getElementById("enchant-clear").addEventListener("click", () => {
    for (const { select } of rows) select.value = "";
    enchantForm.dispatchEvent(new Event("input"));
  });
  enchantForm.addEventListener("input", changed);
  enchantForm.addEventListener("submit", (event) => event.preventDefault());
  renderChoices();
}

function renderStatConversions() {
  const summary = document.getElementById("mechanics-stat-baseline");
  try {
    const { baseline, agilityPerCrit } = gearPanel.readComparison(readScenario());
    const apDps = dpsPerAttackPower(baseline, estimateDamage(baseline).expectedDps);
    const apConversion = apDps > 0 ? `about ${formatDamage.format(1 / apDps)} AP per +1 expected DPS` : "0 expected DPS per AP";
    summary.textContent = `Current build · ${apConversion} · about ${formatDamage.format(agilityPerCrit)} Agility per +1 percentage point of crit`;
    summary.hidden = false;
  } catch {
    summary.hidden = true;
  }
}

function mountMechanicsExample() {
  const example = document.getElementById("mechanics-example");
  rememberFormSettings(example);
  const { hit, crit, expertise, position, level, targetDefense, mainSkill, offSkill } = example.elements;
  const table = document.getElementById("mechanics-table");
  const error = document.getElementById("mechanics-error");
  const outcomeRows = document.getElementById("mechanics-outcomes");
  const rateRows = document.getElementById("mechanics-rates");

  function row(label, ...values) {
    const tr = document.createElement("tr");
    const heading = document.createElement("th");
    heading.scope = "row";
    heading.textContent = label;
    tr.append(heading);
    for (const value of values) {
      tr.insertCell().textContent = typeof value === "number" ? formatOutcomeProbability.format(value) : value;
    }
    return tr;
  }

  function update() {
    const cappedSkill = level.valueAsNumber * 5;
    for (const field of [targetDefense, mainSkill, offSkill]) field.placeholder = level.validity.valid ? String(cappedSkill) : "";
    const valid = example.checkValidity();
    table.hidden = !valid;
    error.hidden = valid;
    if (!valid) return;
    const stats = {
      hit: hit.valueAsNumber, crit: crit.valueAsNumber, expertise: expertise.valueAsNumber, position: position.value,
      level: level.valueAsNumber,
      targetDefense: targetDefense.value === "" ? cappedSkill : targetDefense.valueAsNumber,
    };
    const main = { weaponSkill: mainSkill.value === "" ? cappedSkill : mainSkill.valueAsNumber };
    const off = { weaponSkill: offSkill.value === "" ? cappedSkill : offSkill.valueAsNumber };
    const tables = [attackTable(stats, true, main), attackTable(stats, true, off), attackTable(stats, false, main)];
    outcomeRows.replaceChildren(...tables[0].map(({ name }, index) => row(name, ...tables.map((outcomes) => outcomes[index].probability))));

    const summaries = tables.map((outcomes) => {
      const landed = outcomes.reduce((total, { multiplier, probability }) => total + (multiplier > 0 ? probability : 0), 0);
      const critical = outcomes.find(({ name }) => name === "Critical hit").probability;
      const normal = outcomes.find(({ name }) => name === "Normal hit").probability;
      return { landed, critOnHit: landed > 0 ? critical / landed : "—", cap: critical + normal };
    });
    rateRows.replaceChildren(
      row("Glancing damage (% of normal)", ...tables.map((outcomes) =>
        glancingDamageLabel(outcomes.find(({ name }) => name === "Glancing blow")))),
      row("Landed per attempt", ...summaries.map(({ landed }) => landed)),
      row("Crit among landed hits", ...summaries.map(({ critOnHit }) => critOnHit)),
      row("Crit cap per attempt", ...summaries.map(({ cap }) => cap)),
    );
  }

  example.addEventListener("input", update);
  example.addEventListener("submit", (event) => event.preventDefault());
  example.addEventListener("reset", () => requestAnimationFrame(update));
  update();
}

function mountTabs() {
  const tabList = document.getElementById("sim-tabs");
  const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));
  const assumptions = document.getElementById("sim-assumptions");
  function select(index, updateUrl = true) {
    tabs.forEach((tab, slot) => {
      const active = slot === index;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[slot].hidden = !active;
    });
    const panel = panels[index].id;
    assumptions.hidden = panel !== "simulator";
    if (updateUrl) {
      const url = new URL(location.href);
      url.hash = panel === "simulator" ? "" : panel;
      history.replaceState(null, "", url);
    }
    if (panel === "gear") {
      gearPanel.refreshEquipmentStats();
      scheduleEnchantComparison();
    }
    if (panel === "talents" && fields.level.validity.valid) talentPanel.setLevel(fields.level.valueAsNumber);
    if (panel === "mechanics") renderStatConversions();
    if (panel === "simulator" && simulationNeedsRun) runSimulation();
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => select(index));
    tab.addEventListener("keydown", (event) => {
      const next = {
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      select(next);
      tabs[next].focus();
    });
  });
  const selectFromHash = () => {
    const legacyEnchants = location.hash === "#enchants";
    const hash = legacyEnchants ? "#gear" : location.hash;
    select(Math.max(0, panels.findIndex((panel) => `#${panel.id}` === hash)), legacyEnchants);
  };
  window.addEventListener("hashchange", selectFromHash);
  selectFromHash();
  tabList.hidden = false;
}

function setDefaultOption(field, value) {
  const selected = String(value);
  for (const option of field.options) option.defaultSelected = option.value === selected;
  field.value = selected;
}

async function loadPreset() {
  const response = await fetch(new URL("./character.json?v=17", import.meta.url), { cache: "no-cache" });
  if (!response.ok) throw new Error(`Could not load Rogue preset (HTTP ${response.status})`);
  const character = await response.json();
  const encounter = character.encounter ?? {};
  const abilities = character.abilities ?? {};
  const defaults = {
    level: character.level,
    armour: encounter.target_armour ?? 0,
    duration: encounter.duration_seconds ?? 180,
  };
  for (const [name, value] of Object.entries(defaults)) {
    const field = form.elements.namedItem(name);
    field.defaultValue = value;
    field.value = value;
  }
  setDefaultOption(fields.position, encounter.position ?? "front");
  setDefaultOption(fields.evisceratePoints, abilities.eviscerate_points ?? 5);
  setDefaultOption(fields.sliceAndDicePoints, abilities.slice_and_dice_points ?? 1);

  const defaultRank = abilities.sinister_strike
    ?? SINISTER_STRIKE_RANKS.findLast(({ level }) => level <= character.level).rank;
  for (const { rank, level, bonusDamage } of SINISTER_STRIKE_RANKS) {
    const option = new Option(`${rank} · +${bonusDamage} (Lv ${level})`, rank);
    option.dataset.level = level;
    fields.strikeRank.add(option);
  }
  setDefaultOption(fields.strikeRank, defaultRank);
  for (const [field, ranks, presetRank] of [
    [fields.eviscerateRank, EVISCERATE_RANKS, abilities.eviscerate],
    [fields.sliceAndDiceRank, SLICE_AND_DICE_RANKS, abilities.slice_and_dice],
    [fields.shankRank, SHANK_RANKS, abilities.shank],
  ]) {
    for (const { rank, level } of ranks) {
      const option = new Option(`${rank} (Lv ${level})`, rank);
      option.dataset.level = level;
      field.add(option);
    }
    setDefaultOption(field, presetRank ?? "");
  }
  for (const [field, weapon] of [
    [fields.mainHandPoisonRank, character.main_hand], [fields.offHandPoisonRank, character.off_hand],
  ]) {
    for (const [label, ranks] of [["Instant Poison", INSTANT_POISON_RANKS], ["Deadly Poison", DEADLY_POISON_RANKS]]) {
      const group = document.createElement("optgroup");
      group.label = label;
      for (const { rank, value, level } of ranks) {
        const option = new Option(`${label} ${rank} (Lv ${level})`, value ?? rank);
        option.dataset.level = level;
        group.append(option);
      }
      field.add(group);
    }
    setDefaultOption(field, weapon.poison_rank ?? "");
  }
  fields.poisonBaseCrit.defaultValue = String(DEFAULT_POISON_BASE_CRIT);
  rememberFormSettings(form);
  rememberFormSettings(comparisonForm);
  talentPanel = mountTalentPanel(character.talents ?? {}, () => {
    syncTalentSettings();
    invalidateSimulation();
    gearPanel?.clearResults();
  });
  talentPanel.setLevel(fields.level.valueAsNumber);
  syncRanks();
  syncTalentSettings();
  syncEncounterSettings();
  form.addEventListener("input", () => {
    syncEncounterSettings();
    invalidateSimulation();
    gearPanel.clearResults();
  });
  fields.level.addEventListener("input", () => {
    syncRanks();
    if (fields.level.validity.valid) talentPanel.setLevel(fields.level.valueAsNumber);
    syncTalentSettings();
  });
  fields.eviscerateRank.addEventListener("change", syncRanks);
  fields.sliceAndDiceRank.addEventListener("change", syncRanks);
  fields.shankRank.addEventListener("change", syncRanks);
  for (const field of [fields.bladeFlurry, fields.adrenalineRush, fields.elunesLight]) {
    field.addEventListener("change", syncTalentSettings);
  }
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    runSimulation({ focusInvalid: true });
  });
  form.addEventListener("reset", () => {
    // The browser applies form defaults after the reset event.
    requestAnimationFrame(() => {
      syncRanks();
      syncEncounterSettings();
      talentPanel.setLevel(fields.level.valueAsNumber);
      gearPanel.clearResults();
      runSimulation();
    });
  });
  gearPanel = mountGearPanel(character.gear ?? {}, {
    readScenario,
    onEquippedChange() {
      invalidateSimulation();
      scheduleEnchantComparison();
    },
  });
  mountGearEnchants(character.enchants);
  document.getElementById("gear-reset-preset").addEventListener("click", () => {
    if (!confirm("Restore the default equipment and enchants and clear staged swaps?")) return;
    gearPanel.restorePreset();
    enchantForm.reset();
    enchantForm.dispatchEvent(new Event("input"));
  });
  form.hidden = false;
  mountMechanicsExample();
  mountTabs();
}

loadPreset().catch((error) => {
  document.getElementById("sim-error").hidden = false;
  console.error(error);
});

comparisonForm.addEventListener("input", renderComparison);
comparisonForm.addEventListener("reset", () => requestAnimationFrame(renderComparison));
comparisonForm.addEventListener("submit", (event) => {
  event.preventDefault();
  renderComparison();
});
