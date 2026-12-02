import {
  effectiveMeleeStats, estimateDamage, EVISCERATE_RANKS, HAMMER_FROSTBOLT, INSTANT_POISON_RANKS, isSwordOrAxe,
  ROGUE_TALENTS, SHANK_RANKS, simulate, SINISTER_STRIKE_RANKS, SLICE_AND_DICE_RANKS,
} from "./simulator.js?v=15";
import { withStatChanges } from "./gear.js?v=4";
import { mountGearPanel } from "./gear-panel.js?v=4";

const form = document.getElementById("sim-settings");
const fields = form.elements;
const results = document.getElementById("sim-results");
const breakdown = document.getElementById("sim-breakdown");
const totalStats = document.getElementById("sim-total-stats");
const comparisonForm = document.getElementById("sim-compare");
const comparisonResults = document.getElementById("sim-compare-results");
const comparisonError = document.getElementById("sim-compare-error");
const expandedAttacks = new Set();
const talentEntries = Object.entries(ROGUE_TALENTS);
const formatDamage = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });
const formatDps = new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const formatDpsChange = new Intl.NumberFormat(undefined, { signDisplay: "exceptZero", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const formatProbability = new Intl.NumberFormat(undefined, { style: "percent", maximumFractionDigits: 1 });
let comparisonBaseline;
let updateGearBaseline;

function syncRanks() {
  if (!fields.level.validity.valid) return;
  const level = fields.level.valueAsNumber;
  for (const field of [
    fields.strikeRank, fields.eviscerateRank, fields.sliceAndDiceRank, fields.shankRank,
    fields.mainHandPoisonRank, fields.offHandPoisonRank,
  ]) {
    const options = Array.from(field.options);
    for (const option of options) {
      option.disabled = Number(option.dataset.level ?? 0) > level;
    }
    if (!field.selectedOptions[0] || field.selectedOptions[0].disabled) {
      field.value = options.findLast((option) => !option.disabled).value;
    }
  }
  fields.evisceratePoints.disabled = !fields.eviscerateRank.value;
  fields.sliceAndDicePoints.disabled = !fields.sliceAndDiceRank.value;
  fields.improvedSliceAndDice.disabled = !fields.sliceAndDiceRank.value;
  fields.flashOfSteel.disabled = !fields.shankRank.value;
}

function validateDamageRanges() {
  for (const hand of ["mainHand", "offHand"]) {
    const min = fields.namedItem(`${hand}Min`);
    const max = fields.namedItem(`${hand}Max`);
    max.setCustomValidity(
      max.valueAsNumber < min.valueAsNumber ? "Maximum damage must be at least the minimum damage." : ""
    );
  }
}

function showOption(field, visible) {
  field.disabled = !visible;
  field.closest("label").hidden = !visible;
}

function syncHackAndSlash() {
  const active = Number(fields.hackAndSlashRank.value) > 0;
  const mainHasMace = fields.mainHandType.value === "mace";
  const offType = fields.offHandType.value;
  const offMaceOption = active && !mainHasMace && offType === "mace";
  showOption(fields.offHandExtraAttacks, active && isSwordOrAxe(offType));
  showOption(fields.offHandMaceArmour, offMaceOption);
  showOption(fields.maceArmourIgnored, active && (mainHasMace || (offMaceOption && fields.offHandMaceArmour.checked)));
}

function mountTalentRanks(savedTalents = {}) {
  for (const [key, { name, tree, maxRank, defaultRank }] of talentEntries) {
    const label = document.createElement("label");
    const select = document.createElement("select");
    select.name = key;
    for (let rank = 0; rank <= maxRank; rank++) {
      const selected = rank === (savedTalents[key] ?? defaultRank);
      select.add(new Option(`${rank}/${maxRank}`, rank, selected, selected));
    }
    label.append(name, select);
    document.getElementById(`sim-${tree}-talents`).append(label);
  }
}

function syncSheetTalents() {
  for (const [key, { sheetStat }] of talentEntries) {
    if (sheetStat) fields.namedItem(key).disabled = !fields.statsBeforeTalents.checked;
  }
}

function readWeapon(hand) {
  return {
    type: fields.namedItem(`${hand}Type`).value,
    minDamage: fields.namedItem(`${hand}Min`).valueAsNumber,
    maxDamage: fields.namedItem(`${hand}Max`).valueAsNumber,
    speed: fields.namedItem(`${hand}Speed`).valueAsNumber,
    skillBonus: fields.namedItem(`${hand}SkillBonus`).valueAsNumber,
    poisonRank: fields.namedItem(`${hand}PoisonRank`).value,
  };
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

function attackRows(attack) {
  const { index, name, min, max, attempts, expectedDps, meanDamagePerLandedHit, outcomes, type } = attack;
  const isProc = type === "poison" || type === "frostbolt";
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
    label: isProc ? "Mean damage per proc" : "Mean damage per landed hit",
    value: formatDps.format(meanDamagePerLandedHit),
  }));
  if (isProc) {
    const procChance = outcomes.reduce((sum, outcome) => sum + (outcome.multiplier > 0 ? outcome.probability : 0), 0);
    stats.append(metric({ label: "Expected procs per fight", value: formatDamage.format(attempts * procChance) }));
  }
  if (attack.averageComboPoints !== undefined) {
    stats.append(metric({ label: "Mean combo points per cast", value: formatDamage.format(attack.averageComboPoints) }));
  }

  const outcomeLabel = document.createElement("p");
  outcomeLabel.className = "sim-outcome-label";
  outcomeLabel.textContent = isProc ? "Proc chances per eligible hit" : "Attack chances per attempt";
  const chances = document.createElement("dl");
  chances.className = "sim-metrics";
  chances.append(...outcomes.map(({ name, probability }) =>
    metric({ label: name, value: formatProbability.format(probability) })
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

function formatSheetStats(settings) {
  const { attackPower } = settings;
  const { hit, crit } = effectiveMeleeStats(settings);
  return `${formatDamage.format(attackPower)} AP · ${formatProbability.format(hit / 100)} hit · ${formatProbability.format(crit / 100)} base crit`;
}

function setComparisonError(message) {
  comparisonError.textContent = message;
  comparisonError.hidden = !message;
  comparisonResults.hidden = Boolean(message);
}

function renderComparison() {
  if (!comparisonBaseline) return;
  if (!comparisonForm.checkValidity()) {
    setComparisonError("Enter valid numbers for the gear changes and Agility conversion.");
    return;
  }

  const { settings, result: baseline } = comparisonBaseline;
  const inputs = comparisonForm.elements;
  const candidate = withStatChanges(settings, {
    hit: inputs.hitChange.valueAsNumber,
    crit: inputs.critChange.valueAsNumber,
    attackPower: inputs.apChange.valueAsNumber,
    agility: inputs.agilityChange.valueAsNumber,
  }, inputs.agilityPerCrit.valueAsNumber);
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

function compareAgainst(settings, result) {
  comparisonBaseline = { settings, result };
  document.getElementById("sim-compare-baseline").textContent = `Baseline: ${formatSheetStats(settings)}`;
  const hitDps = estimateDamage({ ...settings, hit: Math.min(100, settings.hit + 1) }).expectedDps - result.expectedDps;
  const apDps = estimateDamage({ ...settings, attackPower: settings.attackPower + 1 }).expectedDps - result.expectedDps;
  const equivalent = apDps > 0 ? ` · about ${formatDamage.format(hitDps / apDps)} AP` : "";
  document.getElementById("sim-hit-value").textContent =
    `At baseline, +1 percentage point of hit is worth ${formatDpsChange.format(hitDps)} DPS${equivalent}.`;
  renderComparison();
}

function render() {
  const mainHand = readWeapon("mainHand");
  const maceArmourIgnored = fields.maceArmourIgnored.valueAsNumber;
  if (fields.mainHandItemProc.value === "frostbolt") {
    mainHand.frostbolt = {
      procPercent: fields.frostboltProcPercent.valueAsNumber,
      critPercent: fields.frostboltCritPercent.valueAsNumber,
    };
  }
  const settings = {
    level: fields.level.valueAsNumber,
    strikeRank: fields.strikeRank.value,
    eviscerateRank: fields.eviscerateRank.value,
    evisceratePoints: Number(fields.evisceratePoints.value),
    sliceAndDiceRank: fields.sliceAndDiceRank.value,
    sliceAndDicePoints: Number(fields.sliceAndDicePoints.value),
    shankRank: fields.shankRank.value,
    energyCap: fields.energyCap.valueAsNumber,
    cooldowns: {
      bladeFlurry: fields.bladeFlurry.checked,
      adrenalineRush: fields.adrenalineRush.checked,
      elunesLight: fields.elunesLight.checked,
    },
    cooldownTiming: fields.cooldownTiming.disabled ? "immediate" : fields.cooldownTiming.value,
    handOfJustice: fields.handOfJustice.checked,
    targetIsDwarf: !fields.targetIsDwarf.disabled && fields.targetIsDwarf.checked,
    talents: Object.fromEntries(talentEntries.map(([key]) => [key, Number(fields.namedItem(key).value)])),
    statsBeforeTalents: fields.statsBeforeTalents.checked,
    attackPower: fields.attackPower.valueAsNumber,
    crit: fields.crit.valueAsNumber,
    hit: fields.hit.valueAsNumber,
    expertise: fields.expertise.valueAsNumber,
    armour: fields.armour.valueAsNumber,
    position: fields.position.value,
    duration: fields.duration.valueAsNumber,
    mainHand,
    offHand: readWeapon("offHand"),
    offHandExtraAttacks: !fields.offHandExtraAttacks.disabled && fields.offHandExtraAttacks.checked,
    offHandMaceArmour: !fields.offHandMaceArmour.disabled && fields.offHandMaceArmour.checked,
    maceArmourIgnored: maceArmourIgnored >= 0 && maceArmourIgnored <= 100 ? maceArmourIgnored : undefined,
    offHandDamagePercent: fields.offHandDamagePercent.value === "" ? undefined : fields.offHandDamagePercent.valueAsNumber,
  };
  const result = simulate(settings);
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
  document.getElementById("sim-scenario").textContent =
    `Level ${settings.level} target · ${settings.duration}s · ${position} · ${reduction}% damage reduction from armour${effectiveArmour}${sliceAndDice}`;
  const cooldownSummary = document.getElementById("sim-cooldown-summary");
  cooldownSummary.hidden = !result.cooldownResults;
  cooldownSummary.textContent = result.cooldownResults?.map(({ name, casts, uptime }) =>
    `${name} · ${formatDamage.format(casts)} casts · ${formatProbability.format(uptime)} uptime`).join(" / ") ?? "";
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
  compareAgainst(settings, result);
  updateGearBaseline(settings);
  results.hidden = false;
}

function syncCooldownTiming() {
  fields.cooldownTiming.disabled = !fields.elunesLight.checked
    || (!fields.bladeFlurry.checked && !fields.adrenalineRush.checked);
}

function syncWeaponProc() {
  const enabled = fields.mainHandItemProc.value === "frostbolt";
  showOption(fields.frostboltProcPercent, enabled);
  showOption(fields.frostboltCritPercent, enabled);
}

function syncHandOfJustice() {
  const enabled = fields.handOfJustice.checked;
  showOption(fields.targetIsDwarf, enabled);
  document.getElementById("sim-hand-of-justice-help").hidden = !enabled;
}

function setDefaultOption(field, value) {
  const selected = String(value);
  for (const option of field.options) option.defaultSelected = option.value === selected;
  field.value = selected;
}

async function loadPreset() {
  const response = await fetch(new URL("./character.json?v=7", import.meta.url), { cache: "no-cache" });
  if (!response.ok) throw new Error(`Could not load Rogue preset (HTTP ${response.status})`);
  const character = await response.json();
  const encounter = character.encounter ?? {};
  const abilities = character.abilities ?? {};
  const defaults = {
    level: character.level,
    energyCap: character.energy_cap ?? 105,
    armour: encounter.target_armour ?? 0,
    duration: encounter.duration_seconds ?? 180,
    attackPower: character.attack_power,
    crit: character.melee_critical_strike_percent,
    hit: character.melee_hit_bonus_percent,
    expertise: character.expertise_avoidance_reduction_percentage_points,
    mainHandMin: character.main_hand.base_damage_min,
    mainHandMax: character.main_hand.base_damage_max,
    mainHandSpeed: character.main_hand.speed_seconds,
    mainHandSkillBonus: character.main_hand.weapon_skill_bonus ?? 0,
    offHandMin: character.off_hand.base_damage_min,
    offHandMax: character.off_hand.base_damage_max,
    offHandSpeed: character.off_hand.speed_seconds,
    offHandSkillBonus: character.off_hand.weapon_skill_bonus ?? 0,
    frostboltProcPercent: HAMMER_FROSTBOLT.procPercent,
    frostboltCritPercent: HAMMER_FROSTBOLT.critPercent,
  };
  for (const [name, value] of Object.entries(defaults)) {
    const field = form.elements.namedItem(name);
    field.defaultValue = value;
    field.value = value;
  }
  const weaponTypes = {
    one_handed_axe: "axe", dagger: "dagger", fist_weapon: "fist",
    one_handed_mace: "mace", one_handed_sword: "sword",
  };
  for (const [field, weapon] of [
    [fields.mainHandType, character.main_hand], [fields.offHandType, character.off_hand],
  ]) {
    setDefaultOption(field, weaponTypes[weapon.type] ?? "oneHand");
  }
  setDefaultOption(fields.position, encounter.position ?? "front");
  setDefaultOption(fields.evisceratePoints, abilities.eviscerate_points ?? 5);
  setDefaultOption(fields.sliceAndDicePoints, abilities.slice_and_dice_points ?? 1);
  mountTalentRanks(character.talents);
  syncHackAndSlash();
  syncSheetTalents();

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
    for (const { rank, level, minDamage, maxDamage } of INSTANT_POISON_RANKS) {
      const option = new Option(`${rank} · ${minDamage}–${maxDamage} (Lv ${level})`, rank);
      option.dataset.level = level;
      field.add(option);
    }
    setDefaultOption(field, weapon.poison_rank ?? "");
  }
  syncRanks();
  syncCooldownTiming();
  syncWeaponProc();
  syncHandOfJustice();
  document.getElementById("sim-preset-note").textContent =
    `Rogue preset · Level ${character.level}`;
  form.addEventListener("input", validateDamageRanges);
  fields.level.addEventListener("input", syncRanks);
  fields.eviscerateRank.addEventListener("change", syncRanks);
  fields.sliceAndDiceRank.addEventListener("change", syncRanks);
  fields.shankRank.addEventListener("change", syncRanks);
  fields.mainHandItemProc.addEventListener("change", syncWeaponProc);
  fields.handOfJustice.addEventListener("change", syncHandOfJustice);
  for (const field of [fields.bladeFlurry, fields.adrenalineRush, fields.elunesLight]) {
    field.addEventListener("change", syncCooldownTiming);
  }
  fields.statsBeforeTalents.addEventListener("change", syncSheetTalents);
  for (const field of [fields.mainHandType, fields.offHandType, fields.hackAndSlashRank, fields.offHandMaceArmour]) {
    field.addEventListener("change", syncHackAndSlash);
  }
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    syncRanks();
    validateDamageRanges();
    if (form.reportValidity()) render();
  });
  form.addEventListener("reset", () => {
    // The browser applies form defaults after the reset event.
    requestAnimationFrame(() => {
      syncRanks();
      syncCooldownTiming();
      syncWeaponProc();
      syncHandOfJustice();
      syncHackAndSlash();
      syncSheetTalents();
      validateDamageRanges();
      render();
    });
  });
  updateGearBaseline = mountGearPanel(character.gear ?? {});
  render();
  form.hidden = false;
}

loadPreset().catch((error) => {
  document.getElementById("sim-error").hidden = false;
  console.error(error);
});

comparisonForm.addEventListener("input", renderComparison);
comparisonForm.addEventListener("submit", (event) => {
  event.preventDefault();
  renderComparison();
});
