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

function optionRow(option, rank) {
  const row = element('li', 'bis-row');
  row.value = rank;
  const names = element('div', 'bis-items');
  names.append(...option.items.map(itemLine));
  const gain = option.gain;
  const delta = gain === null ? '—' : Math.abs(gain) < 0.05 ? '0.0' : (gain > 0 ? '+' : '') + gain.toFixed(1);
  const total = element('span', 'bis-value', option.bis?.toFixed(1) ?? '—');
  const change = element('span', 'bis-value ' + (delta.startsWith('+') ? 'bis-up' : 'bis-other'), delta);
  // Unique-equipped weapons may already occupy the other hand in one comparison.
  if (option.bis === null) total.title = 'Already in the BiS off hand';
  if (gain === null) change.title = 'Already equipped in the other hand of the reference set';
  row.append(element('span', 'bis-rank', rank), names,
    total, change);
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
    const ranked = slot.options.filter(option => option[metric] !== null).sort((a, b) => b[metric] - a[metric]);
    const matches = ranked.map((option, index) => ({ option, rank: index + 1 }))
      .filter(({ option }) => !query || option.items.some(id => {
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
      fetch('./data/rogue-bis.json?v=10'),
      import('./rogue-model/stat-tooltip.js?v=3').catch(() => null),
    ]);
    if ('showPopover' in HTMLElement.prototype) attachTooltip = tooltips?.attachTooltip;
    if (!response.ok) throw new Error('Gear rankings unavailable');
    data = await response.json();
    const { level, defense, armour, seconds } = data.boss;
    const { mainHand, offHand } = data.poisons;
    $('#bis-encounter').textContent = `Level ${level} raid boss · ${defense} Defense · ${armour.toLocaleString('en-US')} armour · ${seconds} seconds · MH ${mainHand} · OH ${offHand}`;
    $('#bis-target-dps').textContent = data.targetDps.toFixed(1);
    $('#bis-reference-dps').textContent = data.referenceDps.toFixed(1);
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
