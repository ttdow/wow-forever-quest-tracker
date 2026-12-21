(() => {
'use strict';
const $ = selector => document.querySelector(selector);
const grid = $('#bis-slots');
const status = $('#bis-status');
const search = $('#bis-search');
const slotFilter = $('#bis-slot');
const raidFilter = $('#bis-raid');
const sort = $('#bis-sort');
const limit = 5;
const pairTitle = 'Weapon pairs';
const armourTitle = 'Armour sets';
let data;
let raidMode;
const listName = () => raidMode ? 'BiS' : 'Pre-BiS';
let loading = false;
let attachTooltip;
let tooltipId = 0;

function element(tag, className, text) {
  const el = document.createElement(tag);
  el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function itemName(id, reference = false) {
  const { name, weapon = [], stats = [], effect } = data.items[id];
  const group = document.createDocumentFragment();
  const trigger = reference ? element('button', 'bis-equipped', name) : element('a', 'bis-name', name);
  if (reference) trigger.type = 'button';
  else {
    trigger.href = 'https://foreverdb.net/item/' + id;
    trigger.target = '_blank';
    trigger.rel = 'noopener noreferrer';
  }
  group.append(trigger);
  if (!attachTooltip) {
    trigger.title = [...weapon, ...stats, effect].filter(Boolean).join('\n');
    return group;
  }
  // Keep the item link a direct link even on screens without hover.
  let info;
  if (!reference) {
    info = element('button', 'bis-info', 'ⓘ');
    info.type = 'button';
    info.setAttribute('aria-label', 'Stats for ' + name);
    group.append(info);
  }
  const tip = attachTooltip(trigger, 'bis-tip-' + ++tooltipId, reference, info);
  tip.classList.add('bis-tooltip');
  tip.append(element('strong', '', name));
  for (const text of weapon) tip.append(element('span', 'bis-weapon', text));
  for (const text of stats) tip.append(element('span', 'bis-stat', text));
  if (effect) tip.append(element('span', 'bis-effect', effect));
  group.append(tip);
  return group;
}

function itemLine(id) {
  const item = data.items[id];
  const line = element('div', 'bis-item');
  const source = element(item.zone ? 'a' : 'span', 'bis-source', item.source);
  if (item.zone) source.href = '#' + new URLSearchParams({ zone: item.zone, view: 'drops' });
  line.append(itemName(id), source);
  return line;
}

// A pair is ordered main hand, then off hand. Keep full precision until display.
function poisonResults(scores, baseline = 0) {
  if (!scores) return [];
  return Object.entries(scores).map(([pair, dps]) => ({ pair, value: dps - baseline }))
    .sort((a, b) => b.value - a.value);
}

function pairLabel(pair) {
  return data.poisons[pair[0]] + ' / ' + data.poisons[pair[1]];
}

function formatScore(value, gain) {
  if (!gain) return value.toFixed(1);
  if (Math.abs(value) < 0.05) return '0.0';
  return (value > 0 ? '+' : '') + value.toFixed(1);
}

function scoreCell(results, gain) {
  const cell = element('span', 'bis-value');
  if (!results.length) {
    cell.textContent = '—';
    cell.title = 'Already equipped in the other hand of the ' + (gain ? 'reference' : listName()) + ' set';
    return cell;
  }
  const { pair, value } = results[0];
  if (gain) cell.classList.add(value >= 0.05 ? 'bis-up' : 'bis-other');
  cell.append(formatScore(value, gain));
  const label = pair[0] + 'P/' + pair[1] + 'P';
  const trigger = element(attachTooltip ? 'button' : 'span', 'bis-poisons', label);
  const heading = gain ? 'Gain vs. optimized reference (DPS)' : listName() + ' set DPS';
  const lines = results.map(r => pairLabel(r.pair) + ' · ' + formatScore(r.value, gain));
  cell.append(trigger);
  if (attachTooltip) {
    trigger.type = 'button';
    trigger.setAttribute('aria-label', heading + ', main hand ' + data.poisons[pair[0]] + ', off hand ' + data.poisons[pair[1]]);
    const tip = attachTooltip(trigger, 'bis-tip-' + ++tooltipId, true);
    tip.classList.add('bis-tooltip');
    tip.append(element('strong', '', heading), element('span', 'bis-weapon', 'Main hand / Off hand'));
    lines.forEach((line, i) => tip.append(element('span', i === 0 ? 'bis-stat' : '', line)));
    cell.append(tip);
  } else {
    trigger.title = [heading, 'Main hand / Off hand', ...lines].join('\n');
  }
  return cell;
}

function optionRow(option, rank) {
  const row = element('li', 'bis-row');
  if (rank) row.value = rank;
  const names = element('div', 'bis-items');
  if (option.label) {
    const details = element('details', 'bis-armour');
    details.append(element('summary', '', option.label));
    const pieces = option.items.map(id => {
      const line = itemLine(id);
      const slot = data.slots.find(s => s.reference.length === 1 && s.options.some(o => o.items[0] === id));
      if (slot) line.prepend(element('span', 'bis-source', slot.name));
      return line;
    });
    details.append(...pieces);
    const swaps = option.items.filter(id => !option.reference.includes(id));
    // The summary already shows the tier count. Highlight the pieces that
    // distinguish otherwise similar Grimstitch outfits.
    const tier = option.label.includes('Grimstitch');
    const preview = tier ? option.items.filter(id => !data.items[id].name.startsWith('Grimstitch ')) : swaps;
    names.append(details, element('span', 'bis-source', preview.length
      ? preview.map(id => data.items[id].name).join(' + ') : 'Reference outfit'));
  } else {
    names.append(...option.items.map(itemLine));
  }
  if (option.bonus !== undefined) {
    names.append(element('span', 'bis-up bis-source',
      'Set bonus included · +50 AP once (+' + option.bonus.toFixed(1) + ' DPS in reference gear)'));
  }
  row.append(element('span', 'bis-rank', rank ?? ''), names,
    scoreCell(option.bis, false), scoreCell(option.gain, true));
  return row;
}

function slotCard(slot, matches) {
  const card = element('section', 'bis-card');
  const header = element('div', 'bis-row bis-header');
  header.append(element('h3', '', slot.name), element('span', '', listName() + ' DPS'), element('span', '', 'Gain'));
  const reference = element('div', 'bis-reference', 'Reference · ');
  if (slot.name === armourTitle) {
    reference.textContent = raidMode ? 'Expand an outfit to see all eight pieces and their sources'
      : 'Changes from reference gear · Expand for all eight pieces';
  } else {
    slot.reference.forEach((id, index) => {
      if (index) reference.append(' + ');
      reference.append(itemName(id, true));
    });
  }
  const pairs = slot.name === pairTitle;
  if (pairs) {
    reference.append(element('div', '', 'Selected combinations · Main hand first'));
  } else if (data.dalRend[slot.name]) {
    const other = data.slots.find(s => s !== slot && data.dalRend[s.name]);
    const held = element('div', '', 'Other hand · ');
    held.append(itemName(other.target[0], true), ' (' + listName() + ') / ', itemName(other.reference[0], true), ' (Gain)');
    reference.append(held);
  }
  const list = element(pairs ? 'ul' : 'ol', 'bis-list');
  const makeRow = ({ option, rank }) => optionRow(option, pairs ? undefined : rank);
  list.append(...matches.slice(0, limit).map(makeRow));
  card.append(header, reference, list);
  if (matches.length > limit) {
    const more = element('button', 'bis-more', 'Show all ' + matches.length);
    more.type = 'button';
    more.setAttribute('aria-expanded', 'false');
    more.addEventListener('click', () => {
      const expand = more.getAttribute('aria-expanded') === 'false';
      if (expand) list.append(...matches.slice(limit).map(makeRow));
      else while (list.childElementCount > limit) list.lastElementChild.remove();
      more.textContent = expand ? 'Show fewer' : 'Show all ' + matches.length;
      more.setAttribute('aria-expanded', String(expand));
      if (!expand) card.scrollIntoView({ block: 'nearest' });
    });
    card.append(more);
  }
  return card;
}

const normalize = text => text.toLowerCase().replace(/[’']/g, '');

function render() {
  if (!data) return;
  const query = normalize(search.value.trim());
  const metric = sort.value;
  const sourceFilter = raidMode && normalize(raidFilter.value);
  const cards = [];
  for (const slot of data.slots) {
    const showPairs = slot.name === pairTitle && data.dalRend[slotFilter.value];
    if (slotFilter.value && slot.name !== slotFilter.value && !showPairs) continue;
    const ranked = slot.options.filter(option => option[metric].length)
      .sort((a, b) => b[metric][0].value - a[metric][0].value);
    const matches = ranked.map((option, index) => ({ option, rank: index + 1 }))
      .filter(({ option }) => !sourceFilter || option.items.some(id =>
        normalize(data.items[id].source).startsWith(sourceFilter)))
      .filter(({ option }) => !query || option.items.some(id => {
        const { name, source } = data.items[id];
        return normalize([slot.name, option.label, id, name, source].join(' ')).includes(query);
      }));
    if (matches.length) cards.push(slotCard(slot, matches));
  }
  grid.replaceChildren(...cards);
  status.hidden = cards.length > 0;
  status.textContent = 'No gear matches your filters.';
}

let generation = 0;
async function show(raid = false) {
  if (raid === raidMode && (data || loading)) return;
  const request = ++generation;
  raidMode = raid;
  raidFilter.hidden = !raid;
  closeTooltip();
  data = null;
  grid.replaceChildren();
  $('#bis-builds').replaceChildren();
  $('#bis-comparison').hidden = true;
  $('#bis-heading').textContent = 'Rogue · ' + listName();
  $('#bis-metric').textContent = listName() + ' DPS';
  $('#bis-pool').textContent = raid
    ? 'Pre-raid gear plus The Barrow Deeps, Hyjal Summit and Onyxia’s Lair'
    : 'Pre-raid gear only';
  $('#bis-raid-notes').hidden = !raid;
  $('#bis-counts').textContent = '';
  $('#bis-encounter').textContent = '';
  loading = true;
  $('#bis-error').hidden = true;
  status.hidden = false;
  status.textContent = 'Loading gear rankings…';
  try {
    const [{ BUILDS }, tooltips] = await Promise.all([
      import('./rogue-model/builds.js?v=1'),
      import('./rogue-model/stat-tooltip.js?v=3').catch(() => null),
    ]);
    if ('showPopover' in HTMLElement.prototype) attachTooltip = tooltips?.attachTooltip;
    const profiles = await Promise.all(Object.keys(BUILDS).map(async key => {
      const suffix = key === 'combat' ? '' : '-' + key;
      const response = await fetch('./data/rogue-' + (raid ? 'raid-' : '') + 'bis' + suffix + '.json?v=17');
      if (!response.ok) throw new Error('Gear rankings unavailable');
      return [key, await response.json()];
    }));
    if (request !== generation) return;
    const base = profiles.find(([key]) => key === 'combat')[1];
    const { level, defense, armour, seconds } = base.boss;
    $('#bis-counts').textContent = Object.keys(base.items).length + ' items · ' +
      base.slots.reduce((n, s) => n + s.options.length, 0) + ' slot options.';
    const previousSlot = slotFilter.value;
    $('#bis-encounter').textContent = 'Level ' + level + ' raid boss · ' + defense + ' Defense · ' +
      armour.toLocaleString('en-US') + ' armour · ' + seconds + ' seconds';
    slotFilter.replaceChildren(new Option('All slots', ''), new Option(armourTitle, armourTitle),
      ...base.slots.map(s => new Option(s.name, s.name)),
      new Option(pairTitle, pairTitle));
    slotFilter.value = previousSlot;
    const controls = $('#bis-builds');
    controls.replaceChildren();
    const builds = new Map();
    for (const [key, snapshot] of profiles) {
      const profile = { ...base, ...snapshot, slots: [...snapshot.slots] };
      const referenceIds = profile.slots.flatMap(s => s.reference);
      const weapons = profile.slots.filter(s => base.dalRend[s.name]);
      profile.slots.splice(profile.slots.indexOf(weapons[0]), 0, {
        name: pairTitle, target: [], reference: weapons.flatMap(s => s.reference), options: snapshot.weaponPairs,
      });
      profile.slots.unshift({
        name: armourTitle, target: [], reference: referenceIds, options: snapshot.armourSets,
      });
      const reference = poisonResults(profile.referenceDps)[0];
      for (const slot of profile.slots) {
        slot.options = slot.options.map(({ items, label, bisDps, referenceDps, withoutBonusDps }) => ({
          label, reference: slot.reference,
          bonus: withoutBonusDps && poisonResults(referenceDps)[0].value - poisonResults(withoutBonusDps)[0].value,
          items, bis: poisonResults(bisDps), gain: poisonResults(referenceDps, reference.value),
        }));
      }
      const button = element('button', '');
      button.type = 'button';
      button.append(element('strong', '', BUILDS[key].name),
        element('span', '', reference.value.toFixed(1) + ' DPS with reference gear'));
      button.addEventListener('click', () => select(key));
      builds.set(key, { profile, button });
      controls.append(button);
    }
    function select(key) {
      closeTooltip();
      data = builds.get(key).profile;
      for (const [id, entry] of builds) entry.button.setAttribute('aria-pressed', String(id === key));
      const build = BUILDS[key];
      const rotation = $('#bis-rotation');
      rotation.textContent = build.description;
      if (build.source) {
        const link = element('a', '', 'Well of Sorrow talents');
        link.href = build.source;
        rotation.append(' ', link);
      }
      const label = scores => {
        const best = poisonResults(scores)[0];
        return best.value.toFixed(1) + ' DPS · ' + pairLabel(best.pair);
      };
      $('#bis-weapons').textContent = data.slots.filter(s => data.dalRend[s.name])
        .map(s => data.items[s.target[0]].name).join(' + ');
      $('#bis-target-dps').textContent = label(data.targetDps);
      $('#bis-reference-dps').textContent = label(data.referenceDps);
      const collect = $('#bis-collect');
      const combat = new Set(base.slots.flatMap(s => s.target));
      const different = data.slots.flatMap(s => s.target).filter(id => !combat.has(id));
      collect.hidden = key === 'combat';
      collect.replaceChildren(element('b', '', different.length ? 'New picks vs Combat · ' : 'Same equipment as Combat ' + listName() + '.'));
      for (const id of different) {
        const pick = element('span', 'bis-pick');
        pick.append(itemName(id));
        collect.append(pick);
      }
      try { localStorage.setItem('rogue-bis-build', key); } catch {}
      render();
    }
    let saved;
    try { saved = localStorage.getItem('rogue-bis-build'); } catch {}
    select(builds.has(saved) ? saved : 'combat');
    $('#bis-comparison').hidden = false;
  } catch {
    if (request !== generation) return;
    $('#bis-builds').replaceChildren();
    $('#bis-comparison').hidden = true;
    data = null;
    status.hidden = true;
    $('#bis-error').hidden = false;
  } finally {
    if (request === generation) loading = false;
  }
}

function closeTooltip() {
  if (attachTooltip) document.querySelector('.bis-tooltip:popover-open')?.hidePopover();
}
window.addEventListener('scroll', closeTooltip, { passive: true });
window.addEventListener('resize', closeTooltip);
window.addEventListener('hashchange', closeTooltip);
search.addEventListener('input', render);
slotFilter.addEventListener('change', render);
raidFilter.addEventListener('change', render);
sort.addEventListener('change', render);
$('#bis-retry').addEventListener('click', () => show(raidMode));
globalThis.RogueBiS = { show };
})();
