import { estimateDamage, FLAME_LASH, HAMMER_FROSTBOLT, MAELSTROM, NUMBING_PAIN, WEAPON_PROCS } from "./simulator.js?v=54";
import {
  ARMOR_ENERGIZE_REFERENCE_PPM, fitsGearSlot, gearComparison, gearSetSummary,
  GEAR_ITEMS, GEAR_SLOTS, GEAR_STATS,
} from "./gear.js?v=48";
import { attachTooltip, statTooltip } from "./stat-tooltip.js?v=2";
import { slotEnchant } from "./enchants.js?v=4";

const STORAGE_KEY = "forever-rogue-gear-v1";
const formatDps = new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const formatChange = new Intl.NumberFormat(undefined, { signDisplay: "exceptZero", maximumFractionDigits: 2 });
const formatPercent = new Intl.NumberFormat(undefined, { style: "percent", maximumFractionDigits: 2 });
const gearItemCollator = new Intl.Collator("en", { sensitivity: "base", numeric: true });
const upperBodySlots = new Set(["head", "neck", "shoulders", "back", "chest", "wrists"]);
const WOW_ICON_BASE = "https://render-us.worldofwarcraft.com/icons/56/";
const WOWHEAD_ICON_BASE = "https://wow.zamimg.com/images/wow/icons/large/";

function itemLabel(item) {
  return item.variant ? `${item.name} · ${item.variant}` : item.name;
}

function itemDetails(item) {
  if (!item) return [];
  const details = Object.entries(GEAR_STATS).filter(([key]) => item[key]).map(([key, label]) => {
    const percent = label.endsWith(" (%)");
    return `+${item[key]}${percent ? "%" : ""} ${percent ? label.slice(0, -4) : label}`;
  });
  if (item.weapon) {
    const { type, minDamage, maxDamage, speed } = item.weapon;
    const weaponType = type === "fist" ? "Fist weapon" : type && type !== "oneHand"
      ? type[0].toUpperCase() + type.slice(1) : "One-handed";
    details.push(`${weaponType} · ${minDamage}–${maxDamage} damage · ${speed}s`);
  }
  if (item.weapon?.skillBonus) details.push(`+${item.weapon.skillBonus} weapon skill`);
  if (item.fireResistance) details.push(`+${item.fireResistance} Fire Resistance`);
  if (item.weaponDamage) details.push(`+${item.weaponDamage} melee weapon damage`);
  if (item.weapon?.frostbolt) details.push("Frostbolt");
  if (item.weapon?.ironfoe) details.push("Two extra attacks · 6% per eligible main-hand hit · 12% vs. Orcs");
  if (item.weapon?.numbingPain) details.push("Numbing Pain · 10 Nature damage per second for 10s · 11% longer enemy swing interval");
  if (item.weapon?.itemProc) details.push(WEAPON_PROCS[item.weapon.itemProc].description);
  if (item.humanoidAp) details.push(`+${item.humanoidAp} AP vs. Humanoids`);
  if (item.elementalAp) details.push(`+${item.elementalAp} AP vs. Elementals`);
  if (item.dragonkinAp) details.push(`+${item.dragonkinAp} AP vs. Dragonkin`);
  if (item.undeadAp) details.push(`+${item.undeadAp} AP vs. Undead`);
  if (item.forestAp) details.push(`+${item.forestAp} additional AP in Forest or Grassland`);
  if (item.handOfJustice) details.push("Extra main-hand attack · 1% on landed melee hits · 3% vs. Dwarves · 2s cooldown");
  if (item.maelstrom) details.push("Lightning Strike · 200–300 Nature damage · double against Aquatic enemies");
  if (item.heartOfWyrmthalak) details.push("Flame Lash · 112–168 Fire damage · triple against Orcs");
  if (item.blackhandsBreadth) details.push("Use · +5 pp crit against the target for 20s · double against Orcs and Ogres");
  if (item.adaptiveCombatAssistant) details.push("Use · absorb 450 damage for 15s · 90–110 Nature damage when depleted early");
  if (item.set === "shadowcraft") details.push("Shadowcraft Armor (3 pieces grant +30 AP, 5 grant Armor Energize)");
  if (item.set === "darkmantleQuest" || item.set === "darkmantleAlternate") {
    details.push("Darkmantle Armor (4 matching pieces grant Armor Energize, 6 grant +40 AP)");
  }
  if (item.set === "devilsaur") details.push("Devilsaur Armor (2 pieces grant +2% hit)");
  if (item.set === "dalRend") details.push("Dal’Rend’s Arms (2 pieces grant +50 AP)");
  if (item.set === "grimstitch") details.push("Grimstitch Armor (2 pieces grant +1% hit, 4 grant +24 AP and +36 AP vs. Humanoids, 5 reduce Eviscerate and Death Mark Energy cost by 5)");
  if (item.set === "eskhandar") details.push("Spirit of Eskhandar (2 pieces grant +30 AP vs. Humanoids, 3 grant +1% crit in the model)");
  if (item.set === "defias") details.push("Defias Enforcer’s Garb (4 pieces grant +1 Swords)");
  if (item.unmodeled) details.push(`Outside DPS estimate · ${item.unmodeled}`);
  return details;
}

function renderItemTooltip(tooltip, item, enchant) {
  tooltip.replaceChildren();
  if (!item) return;
  const heading = document.createElement("strong");
  heading.textContent = itemLabel(item);
  tooltip.append(heading);
  const details = itemDetails(item);
  if (!details.length) details.push("No modeled damage stats");
  for (const detail of details) {
    const row = document.createElement("span");
    row.textContent = detail;
    tooltip.append(row);
  }
  if (enchant) {
    const note = document.createElement("small");
    note.textContent = `Enchant · ${enchant.name} · ${enchant.stats}`;
    tooltip.append(note);
  }
}

export function mountGearPanel(preset, { readScenario, onEquippedChange }) {
  const form = document.getElementById("gear-comparison");
  const equipSwaps = document.getElementById("gear-equip-swaps");
  const slotTemplate = document.getElementById("gear-slot-template");
  const slotDialog = document.getElementById("gear-slot-dialog");
  const slotFields = document.getElementById("gear-slot-fields");
  const swapStatus = document.getElementById("gear-swap-count");
  const status = document.getElementById("gear-message");
  const results = document.getElementById("gear-results");
  const dialog = document.getElementById("gear-editor");
  const editor = document.getElementById("gear-item-form");
  const fields = editor.elements;
  const name = fields.namedItem("name");
  const storageNotice = document.getElementById("gear-storage");
  let activeEdit;
  let activeSlotButton;
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    saved = null;
  }
  const customItems = new Map();
  for (const item of Array.isArray(saved?.items) ? saved.items : []) {
    if (!item?.id || typeof item.name !== "string" || GEAR_ITEMS.some(({ id }) => id === item.id)) continue;
    if (Object.keys(GEAR_STATS).some((key) => !Number.isFinite(item[key] ?? 0))) continue;
    customItems.set(item.id, item);
  }
  const choices = Object.fromEntries(GEAR_SLOTS.map(({ id, slot }) => {
    const previous = saved?.choices?.[id];
    const previousDefault = saved?.preset?.[id] ?? "";
    const equipped = previous?.equipped === previousDefault ? undefined : previous?.equipped;
    const fallback = slot === "weapon" && !equipped ? preset[id] : equipped;
    return [id, { equipped: fallback ?? preset[id] ?? "", proposed: previous?.proposed ?? "" }];
  }));
  const columns = [];
  const slotCards = [];
  const assignedItem = (id) => id === "empty" ? null : customItems.get(id) ?? GEAR_ITEMS.find((item) => item.id === id);
  // Keep a saved pair together if migrating one slot would duplicate a unique item.
  for (const [first, second] of [["mainHand", "offHand"], ["ring1", "ring2"], ["trinket1", "trinket2"]]) {
    const id = choices[first].equipped;
    if (id !== choices[second].equipped || !assignedItem(id)?.unique) continue;
    for (const slot of [first, second]) {
      choices[slot].equipped = saved?.choices?.[slot]?.equipped ?? "";
    }
  }
  const assumptionDefaults = {
    armorEnergizePpm: ARMOR_ENERGIZE_REFERENCE_PPM,
    defiasProcPercent: "",
    frostboltProcPercent: HAMMER_FROSTBOLT.procPercent,
    frostboltCritPercent: HAMMER_FROSTBOLT.critPercent,
    maelstromPpm: MAELSTROM.ppm,
    maelstromCritPercent: MAELSTROM.critPercent,
    flameLashPpm: FLAME_LASH.ppm,
    flameLashCritPercent: FLAME_LASH.critPercent,
    numbingPainPpm: NUMBING_PAIN.ppm,
    ...Object.fromEntries(Object.entries(WEAPON_PROCS).map(([key, { rate }]) => [key, rate])),
    fireboltCritPercent: 0,
    brainDamageCritPercent: 0,
    sunrazorFireboltCritPercent: 0,
    adaptiveBreakDelay: 0,
  };
  const previousDefaults = {
    armorEnergizePpm: saved?.armorEnergizeDefault ?? 1,
    flameLashPpm: saved?.flameLashDefaults?.ppm ?? 0.4,
    flameLashCritPercent: saved?.flameLashDefaults?.critPercent ?? 0,
  };
  for (const [key, value] of Object.entries(assumptionDefaults)) {
    const field = form.elements.namedItem(key);
    const stored = saved?.assumptions?.[key];
    const usedPreviousDefault = Number(stored) === previousDefaults[key];
    field.value = usedPreviousDefault ? value : stored ?? value;
    if (!field.validity.valid) field.value = value;
  }

  for (const [key, text] of Object.entries(GEAR_STATS)) {
    const label = document.createElement("label");
    label.textContent = text;
    const input = document.createElement("input");
    input.type = "number";
    input.name = key;
    input.min = "0";
    input.step = text.endsWith(" (%)") ? "0.01" : "1";
    input.placeholder = "0";
    label.append(input);
    document.getElementById("gear-item-stats").append(label);
  }

  function saveChoices() {
    try {
      const assumptions = Object.fromEntries(Object.keys(assumptionDefaults).flatMap((key) => {
        const field = form.elements.namedItem(key);
        return field.validity.valid ? [[key, field.value]] : [];
      }));
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        armorEnergizeDefault: ARMOR_ENERGIZE_REFERENCE_PPM,
        preset, choices, items: [...customItems.values()], assumptions,
        flameLashDefaults: { ppm: FLAME_LASH.ppm, critPercent: FLAME_LASH.critPercent },
      }));
    } catch {
      storageNotice.textContent = "This browser blocked gear storage. Your changes are available until you reload.";
    }
  }

  function clearResults() {
    status.hidden = results.hidden = true;
  }

  function equippedChanged() {
    clearResults();
    refreshEquipmentStats();
    onEquippedChange();
  }

  function refreshChoices() {
    const items = [...GEAR_ITEMS, ...customItems.values()]
      .sort((first, second) => gearItemCollator.compare(itemLabel(first), itemLabel(second)));
    for (const { slot, side, select, edit, note } of columns) {
      const equipped = side === "equipped";
      const eligible = items.filter((item) => fitsGearSlot(item, slot));
      const blank = equipped ? (slot.slot === "weapon" ? "Choose a weapon" : "Unspecified") : "Keep equipped";
      select.replaceChildren(new Option(blank, ""));
      if (slot.slot !== "weapon") select.add(new Option("Empty slot", "empty"));
      for (const item of eligible) select.add(new Option(itemLabel(item), item.id));
      select.add(new Option("Add custom item…", "add"));
      const row = choices[slot.id];
      const value = !equipped && row.proposed === row.equipped ? "" : row[side];
      select.value = Array.from(select.options).some((option) => option.value === value && value !== "add") ? value : "";
      choices[slot.id][side] = select.value;
      const item = eligible.find(({ id }) => id === select.value);
      note.textContent = itemDetails(item).join(" · ");
      edit.hidden = !customItems.has(select.value);
    }
    let swapCount = 0;
    for (const { slot, button, icon, image, equippedName, proposedName } of slotCards) {
      const row = choices[slot.id];
      const current = assignedItem(row.equipped);
      const proposed = assignedItem(row.proposed);
      const iconBase = /^\d+$/.test(current?.icon) ? WOWHEAD_ICON_BASE : WOW_ICON_BASE;
      const source = current?.icon ? `${iconBase}${encodeURIComponent(current.icon)}.jpg` : null;
      if (source !== image.getAttribute("src")) {
        icon.removeAttribute("data-loaded");
        if (source) image.src = source;
        else image.removeAttribute("src");
      }
      equippedName.textContent = current ? itemLabel(current) : (row.equipped === "empty" ? "Empty slot" : "Unspecified");
      proposedName.textContent = row.proposed ? `→ ${proposed ? itemLabel(proposed) : "Empty slot"}` : "";
      proposedName.hidden = !row.proposed;
      button.toggleAttribute("data-swap", Boolean(row.proposed));
      button.toggleAttribute("data-empty", !current);
      if (row.proposed) swapCount++;
    }
    swapStatus.textContent = `${swapCount} ${swapCount === 1 ? "swap" : "swaps"} staged`;
    swapStatus.hidden = swapCount === 0;
    equipSwaps.disabled = swapCount === 0;
  }

  function openEditor(column, item) {
    activeEdit = { column, item };
    const { slot } = column;
    editor.reset();
    name.setCustomValidity("");
    fields.maxDamage.setCustomValidity("");
    name.value = item?.name ?? "";
    for (const key of Object.keys(GEAR_STATS)) fields.namedItem(key).value = item?.[key] ?? "";
    const weaponFields = document.getElementById("gear-item-weapon");
    weaponFields.hidden = weaponFields.disabled = slot.slot !== "weapon";
    if (item?.weapon) {
      for (const [key, value] of Object.entries(item.weapon)) fields.namedItem(key).value = value;
    }
    document.getElementById("gear-editor-title").textContent = `${item ? "Edit" : "Add"} ${slot.name.toLowerCase()} item`;
    dialog.showModal();
    name.focus();
  }

  for (const slot of GEAR_SLOTS) {
    const card = document.createElement("div");
    card.className = "sim-gear-card";
    const button = slotTemplate.content.firstElementChild.cloneNode(true);
    const tooltip = attachTooltip(button, `gear-item-${slot.id}-tooltip`);
    card.append(button, tooltip);
    button.dataset.slot = slot.id;
    button.querySelector(".sim-gear-slot-label").textContent = slot.name;
    const icon = button.querySelector(".sim-gear-slot-icon");
    const image = icon.querySelector("img");
    image.addEventListener("load", () => icon.setAttribute("data-loaded", ""));
    image.addEventListener("error", () => icon.removeAttribute("data-loaded"));
    const controls = [];
    slotCards.push({
      slot, button, icon, image, tooltip,
      equippedName: button.querySelector(".sim-gear-slot-name"),
      proposedName: button.querySelector(".sim-gear-slot-swap"),
    });
    for (const side of ["equipped", "proposed"]) {
      const select = document.createElement("select");
      select.setAttribute("aria-label", `${slot.name} ${side === "equipped" ? "equipped item" : "replacement item"}`);
      const label = document.createElement("label");
      label.textContent = side === "equipped" ? "Equipped" : "Compare with";
      label.append(select);
      const note = document.createElement("span");
      note.className = "sim-muted sim-gear-item-note";
      const edit = document.createElement("button");
      edit.type = "button";
      edit.className = "sim-gear-edit";
      edit.textContent = "Edit item";
      edit.setAttribute("aria-label", `Edit ${select.getAttribute("aria-label")}`);
      const column = { slot, side, select, note, edit };
      columns.push(column);
      select.addEventListener("change", () => {
        if (select.value === "add") {
          select.value = choices[slot.id][side];
          openEditor(column);
          return;
        }
        choices[slot.id][side] = select.value;
        refreshChoices();
        saveChoices();
        if (side === "equipped") equippedChanged();
        else clearResults();
      });
      edit.addEventListener("click", () => openEditor(column, customItems.get(select.value)));
      const control = document.createElement("div");
      control.append(label, note, edit);
      controls.push(control);
    }
    const group = slot.slot === "weapon" || slot.id === "ranged" ? "weapons"
      : (upperBodySlots.has(slot.id) ? "left" : "right");
    document.getElementById(`gear-slots-${group}`).append(card);
    button.addEventListener("click", () => {
      activeSlotButton = button;
      document.getElementById("gear-slot-title").textContent = slot.name;
      slotFields.replaceChildren(...controls);
      slotDialog.showModal();
    });
  }
  document.getElementById("gear-slot-done").addEventListener("click", () => slotDialog.close());
  slotDialog.addEventListener("close", () => activeSlotButton?.focus());

  editor.addEventListener("input", () => {
    name.setCustomValidity(name.value.trim() ? "" : "Enter an item name.");
    fields.maxDamage.setCustomValidity(fields.maxDamage.valueAsNumber < fields.minDamage.valueAsNumber
      ? "Maximum damage must be at least the minimum damage." : "");
  });
  editor.addEventListener("submit", (event) => {
    event.preventDefault();
    const { column, item } = activeEdit;
    const { slot, side } = column;
    const entry = { id: item?.id ?? crypto.randomUUID(), slot: slot.slot, name: name.value.trim() };
    for (const key of Object.keys(GEAR_STATS)) entry[key] = fields.namedItem(key).valueAsNumber || 0;
    if (slot.slot === "weapon") {
      entry.weapon = {
        type: fields.type.value,
        minDamage: fields.minDamage.valueAsNumber,
        maxDamage: fields.maxDamage.valueAsNumber,
        speed: fields.speed.valueAsNumber,
        skillBonus: fields.skillBonus.valueAsNumber,
      };
    }
    customItems.set(entry.id, entry);
    choices[slot.id][side] = entry.id;
    refreshChoices();
    saveChoices();
    equippedChanged();
    dialog.close();
  });
  document.getElementById("gear-editor-cancel").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => activeEdit?.column.select.focus());

  function clearSwaps() {
    for (const { id } of GEAR_SLOTS) choices[id].proposed = "";
    refreshChoices();
    saveChoices();
    clearResults();
  }

  document.getElementById("gear-clear-swaps").addEventListener("click", clearSwaps);

  function readEquipped() {
    const equipped = Object.fromEntries(GEAR_SLOTS.map(({ id }) => [id, assignedItem(choices[id].equipped)]));
    if (!equipped.mainHand?.weapon || !equipped.offHand?.weapon) {
      throw new RangeError("Choose a main-hand and an off-hand weapon in Gear.");
    }
    return equipped;
  }

  function readComparison({ settings, target, area }, includeReplacements = false) {
    if (!form.checkValidity()) throw new RangeError("Enter valid values under Gear assumptions.");
    const equipped = readEquipped();
    let proposed = equipped;
    if (includeReplacements) {
      proposed = Object.fromEntries(GEAR_SLOTS.map(({ id }) => [
        id, choices[id].proposed ? assignedItem(choices[id].proposed) : equipped[id],
      ]));
    }
    const weaponProcRates = Object.fromEntries(Object.keys(WEAPON_PROCS).map((key) => [key, form.elements[key].valueAsNumber]));
    const buildSettings = { ...settings, weaponProcRates,
      fireboltCritPercent: form.elements.fireboltCritPercent.valueAsNumber,
      brainDamageCritPercent: form.elements.brainDamageCritPercent.valueAsNumber,
      sunrazorFireboltCritPercent: form.elements.sunrazorFireboltCritPercent.valueAsNumber,
      adaptiveBreakDelay: form.elements.adaptiveBreakDelay.valueAsNumber };
    const comparison = gearComparison(buildSettings, equipped, proposed, {
      target,
      forest: area === "forest",
      swamp: area === "swamp",
      armorEnergizePpm: form.elements.armorEnergizePpm.valueAsNumber,
      defiasProcPercent: form.elements.defiasProcPercent.valueAsNumber || 0,
      frostbolt: {
        procPercent: form.elements.frostboltProcPercent.valueAsNumber,
        critPercent: form.elements.frostboltCritPercent.valueAsNumber,
      },
      maelstrom: {
        ppm: form.elements.maelstromPpm.valueAsNumber,
        critPercent: form.elements.maelstromCritPercent.valueAsNumber,
      },
      flameLash: {
        ppm: form.elements.flameLashPpm.valueAsNumber,
        critPercent: form.elements.flameLashCritPercent.valueAsNumber,
      },
      numbingPainPpm: form.elements.numbingPainPpm.valueAsNumber,
    });
    for (const build of [comparison.baseline, comparison.candidate]) {
      if (build.attackPower < 0 || build.attackPower > 10000
          || !Number.isFinite(build.attackPower)
          || ["hit", "crit", "expertise"].some((key) => !Number.isFinite(build[key]) || build[key] < 0 || build[key] > 100)) {
        throw new RangeError("Check the stat values on your equipped and replacement items.");
      }
    }
    return { ...comparison, equipped };
  }

  function refreshEquipmentStats() {
    const enchants = document.getElementById("enchant-settings").elements;
    for (const { slot, tooltip } of slotCards) {
      const item = assignedItem(choices[slot.id].equipped);
      renderItemTooltip(tooltip, item, slotEnchant(slot.id, enchants.namedItem(slot.id)?.value));
    }
    const error = document.getElementById("gear-equipped-error");
    const conditionalAp = document.getElementById("gear-conditional-ap");
    const setsPanel = document.getElementById("gear-equipped-sets");
    const list = document.getElementById("gear-sets-list");
    const totalFields = {
      attackPower: document.getElementById("gear-equipped-ap"),
      hit: document.getElementById("gear-equipped-hit"),
      crit: document.getElementById("gear-equipped-crit"),
      expertise: document.getElementById("gear-equipped-expertise"),
    };
    try {
      const { sheetStats, sheetStatBreakdown, apBonuses, equipped } = readComparison(readScenario());
      for (const [key, field] of Object.entries(totalFields)) {
        field.replaceChildren(...statTooltip(`${field.id}-tooltip`, key, sheetStats[key], sheetStatBreakdown[key]));
      }
      conditionalAp.textContent = apBonuses.map(({ label, amount }) => `${formatChange.format(amount)} AP ${label}`).join(" · ");
      conditionalAp.hidden = !apBonuses.length;
      const sets = gearSetSummary(equipped);
      list.replaceChildren(...sets.map(({ name, pieces, active }) => {
        const row = document.createElement("li");
        const count = document.createElement("span");
        count.className = "sim-equipment-set-count";
        count.textContent = `${pieces} ${pieces === 1 ? "piece" : "pieces"}`;
        row.append(name, count);
        const effects = active.flatMap((bonus) => [
          bonus.attackPower && `+${bonus.attackPower} AP`,
          bonus.hit && `+${bonus.hit}% hit`,
          bonus.swordSkill && `+${bonus.swordSkill} Sword skill`,
          bonus.armorEnergize && `Armor Energize · 20 Energy · ${form.elements.armorEnergizePpm.value} PPM per weapon`,
          bonus.defiasJuggernaut && "Defias Juggernaut",
        ].filter(Boolean));
        if (effects.length) {
          const effect = document.createElement("span");
          effect.className = "sim-equipment-set-effect";
          effect.textContent = effects.join(" · ");
          row.append(effect);
        }
        return row;
      }));
      setsPanel.hidden = sets.length === 0;
      error.hidden = true;
    } catch (failure) {
      for (const field of Object.values(totalFields)) field.textContent = "—";
      conditionalAp.hidden = true;
      setsPanel.hidden = true;
      error.textContent = failure.message;
      error.hidden = false;
    }
  }

  function showGearMessage(message, error = true) {
    status.textContent = message;
    status.classList.toggle("sim-compare-error", error);
    status.classList.toggle("sim-muted", !error);
    status.hidden = false;
  }

  equipSwaps.addEventListener("click", () => {
    try {
      readComparison(readScenario(), true);
      for (const { id } of GEAR_SLOTS) {
        const row = choices[id];
        if (row.proposed) row.equipped = row.proposed;
      }
      clearSwaps();
      equippedChanged();
      showGearMessage("Replacements equipped.", false);
    } catch (error) {
      showGearMessage(error.message);
    }
  });

  form.addEventListener("change", (event) => {
    if (Object.hasOwn(assumptionDefaults, event.target.name)) {
      saveChoices();
      equippedChanged();
    } else {
      clearResults();
    }
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearResults();
    try {
      const comparison = readComparison(readScenario(), true);
      const before = estimateDamage(comparison.baseline);
      const after = estimateDamage(comparison.candidate);
      document.getElementById("gear-dps").textContent =
        `${formatDps.format(before.expectedDps)} → ${formatDps.format(after.expectedDps)} expected DPS (${formatChange.format(after.expectedDps - before.expectedDps)} DPS)`;
      const stats = [["attackPower", "AP for this fight"], ["hit", "hit"], ["crit", "crit"], ["expertise", "expertise"]];
      const changes = stats.flatMap(([key, label]) => {
        const change = comparison.candidate[key] - comparison.baseline[key];
        return Math.abs(change) < 0.005 ? [] : [`${formatChange.format(change)}${key === "attackPower" ? "" : " pp"} ${label}`];
      });
      document.getElementById("gear-stats").textContent = changes.join(" · ");
      const procNotes = [];
      if (before.armorEnergize || after.armorEnergize) {
        const restored = (result) => Math.round(result.armorEnergize?.restored ?? 0);
        procNotes.push(`Armor Energize ${restored(before)} → ${restored(after)} Energy per fight`);
      }
      if (before.defiasUptime !== undefined || after.defiasUptime !== undefined) {
        const uptime = (result) => formatPercent.format(result.defiasUptime ?? 0);
        procNotes.push(`Defias Juggernaut ${uptime(before)} → ${uptime(after)} estimated uptime`);
      }
      if (before.numbingPain || after.numbingPain) {
        const uptime = (result) => formatPercent.format(result.numbingPain?.uptime ?? 0);
        procNotes.push(`Numbing Pain uptime ${uptime(before)} → ${uptime(after)}`);
      }
      for (const [label, uptime] of [
        ["Felstriker", (result) => result.timedBuffs?.felstrikerUptime],
        ["Argent Avenger", (result) => result.timedBuffs?.argentUptime],
        ["Zeal", (result) => result.timedBuffs?.zealUptime],
        ["Blackhand’s Breadth", (result) => result.timedBuffs?.blackhandUptime],
      ]) {
        const start = uptime(before);
        const end = uptime(after);
        if (start === undefined && end === undefined) continue;
        procNotes.push(`${label} uptime ${formatPercent.format(start ?? 0)} → ${formatPercent.format(end ?? 0)}`);
      }
      const setProcs = document.getElementById("gear-set-procs");
      setProcs.textContent = procNotes.join(" · ");
      setProcs.hidden = !procNotes.length;
      const effects = document.getElementById("gear-effects");
      effects.textContent = comparison.unmodeled.length
        ? `Effects outside the DPS estimate · ${comparison.unmodeled.join(" · ")}` : "";
      effects.hidden = !comparison.unmodeled.length;
      results.hidden = false;
    } catch (error) {
      showGearMessage(error.message);
    }
  });

  refreshChoices();
  function restorePreset() {
    for (const { id } of GEAR_SLOTS) choices[id].equipped = preset[id] ?? "";
    clearSwaps();
  }
  return { readComparison, clearResults, refreshEquipmentStats, equippedChanged, restorePreset };
}
