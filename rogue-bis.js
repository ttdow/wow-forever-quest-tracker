(() => {
'use strict';
const $ = selector => document.querySelector(selector);
const grid = $('#bis-slots');
const status = $('#bis-status');
const search = $('#bis-search');
const slotFilter = $('#bis-slot');
const sort = $('#bis-sort');
const limit = 5;
let data;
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
    cell.title = 'Already equipped in the other hand of the ' + (gain ? 'reference' : 'BiS') + ' set';
    return cell;
  }
  const { pair, value } = results[0];
  if (gain) cell.classList.add(value >= 0.05 ? 'bis-up' : 'bis-other');
  cell.append(formatScore(value, gain));
  const label = pair[0] + 'P/' + pair[1] + 'P';
  const trigger = element(attachTooltip ? 'button' : 'span', 'bis-poisons', label);
  const heading = gain ? 'Gain vs. optimized reference (DPS)' : 'BiS set DPS';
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
  row.value = rank;
  const names = element('div', 'bis-items');
  names.append(...option.items.map(itemLine));
  if (option.pairedWith) {
    const pair = element('div', 'bis-item');
    pair.append('With ', itemName(option.pairedWith), element('span', 'bis-up bis-source', 'Pair includes +50 AP'));
    names.append(pair);
  }
  row.append(element('span', 'bis-rank', rank), names,
    scoreCell(option.bis, false), scoreCell(option.gain, true));
  return row;
}

function slotCard(slot, matches) {
  const card = element('section', 'bis-card');
  const header = element('div', 'bis-row bis-header');
  header.append(element('h3', '', slot.name), element('span', '', 'BiS DPS'), element('span', '', 'Gain'));
  const reference = element('div', 'bis-reference', 'Reference · ');
  slot.reference.forEach((id, index) => {
    if (index) reference.append(' + ');
    reference.append(itemName(id, true));
  });
  const list = element('ol', 'bis-list');
  const makeRow = ({ option, rank }) => optionRow(option, rank);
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
  const cards = [];
  for (const slot of data.slots) {
    if (slotFilter.value && slot.name !== slotFilter.value) continue;
    const ranked = slot.options.filter(option => option[metric].length)
      .sort((a, b) => b[metric][0].value - a[metric][0].value);
    const matches = ranked.map((option, index) => ({ option, rank: index + 1 }))
      .filter(({ option }) => !query || option.items.concat(option.pairedWith || []).some(id => {
        const { name, source } = data.items[id];
        return normalize([slot.name, id, name, source].join(' ')).includes(query);
      }));
    if (matches.length) cards.push(slotCard(slot, matches));
  }
  grid.replaceChildren(...cards);
  status.hidden = cards.length > 0;
  status.textContent = 'No gear matches your filters.';
}

async function show() {
  if (data || loading) return;
  loading = true;
  $('#bis-error').hidden = true;
  status.hidden = false;
  status.textContent = 'Loading gear rankings…';
  try {
    const [response, tooltips] = await Promise.all([
      fetch('./data/rogue-bis.json?v=13'),
      import('./rogue-model/stat-tooltip.js?v=3').catch(() => null),
    ]);
    if ('showPopover' in HTMLElement.prototype) attachTooltip = tooltips?.attachTooltip;
    if (!response.ok) throw new Error('Gear rankings unavailable');
    data = await response.json();
    const { level, defense, armour, seconds } = data.boss;
    const target = poisonResults(data.targetDps)[0];
    const reference = poisonResults(data.referenceDps)[0];
    for (const slot of data.slots) {
      slot.options = slot.options.map(({ items, bisDps, referenceDps }) => ({
        pairedWith: items[0] === data.dalRend[slot.name]
          ? Object.values(data.dalRend).find(id => id !== items[0]) : undefined,
        items, bis: poisonResults(bisDps), gain: poisonResults(referenceDps, reference.value),
      }));
    }
    $('#bis-encounter').textContent = `Level ${level} raid boss · ${defense} Defense · ${armour.toLocaleString('en-US')} armour · ${seconds} seconds`;
    $('#bis-target-dps').textContent = target.value.toFixed(1) + ' DPS · ' + pairLabel(target.pair);
    $('#bis-reference-dps').textContent = reference.value.toFixed(1) + ' DPS · ' + pairLabel(reference.pair);
    $('#bis-comparison').hidden = false;
    slotFilter.replaceChildren(new Option('All slots', ''), ...data.slots.map(slot => new Option(slot.name, slot.name)));
    render();
  } catch {
    data = null;
    status.hidden = true;
    $('#bis-error').hidden = false;
  } finally {
    loading = false;
  }
}

function closeTooltip() {
  if (attachTooltip) grid.querySelector('.bis-tooltip:popover-open')?.hidePopover();
}
window.addEventListener('scroll', closeTooltip, { passive: true });
window.addEventListener('resize', closeTooltip);
window.addEventListener('hashchange', closeTooltip);
search.addEventListener('input', render);
slotFilter.addEventListener('change', render);
sort.addEventListener('change', render);
$('#bis-retry').addEventListener('click', show);
globalThis.RogueBiS = { show };
})();
