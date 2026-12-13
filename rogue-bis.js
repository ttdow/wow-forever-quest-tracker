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

function element(tag, className, text) {
  const el = document.createElement(tag);
  el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function itemLine(id) {
  const item = data.items[id];
  const line = element('div', 'bis-item');
  const link = element('a', 'bis-name', item.name);
  link.href = 'https://foreverdb.net/item/' + id;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  const source = element(item.zone ? 'a' : 'span', 'bis-source', item.source);
  if (item.zone) source.href = '#' + new URLSearchParams({ zone: item.zone, view: 'drops' });
  line.append(link, source);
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
  if (gain === null) change.title = 'Already in the reference off hand';
  row.append(element('span', 'bis-rank', rank), names,
    total, change);
  return row;
}

function slotCard(slot, matches) {
  const card = element('section', 'bis-card');
  const header = element('div', 'bis-row bis-header');
  header.append(element('h3', '', slot.name), element('span', '', 'BiS DPS'), element('span', '', 'Gain'));
  const reference = slot.reference.map(id => data.items[id].name).join(' + ');
  const list = element('ol', 'bis-list');
  const rows = matches.map(({ option, rank }) => optionRow(option, rank));
  list.append(...rows.slice(0, limit));
  card.append(header, element('div', 'bis-reference', 'Dec 12 · ' + reference), list);
  if (rows.length > limit) {
    const more = element('button', 'bis-more', 'Show all ' + rows.length);
    more.type = 'button';
    more.setAttribute('aria-expanded', 'false');
    more.addEventListener('click', () => {
      const expand = more.getAttribute('aria-expanded') === 'false';
      list.replaceChildren(...(expand ? rows : rows.slice(0, limit)));
      more.textContent = expand ? 'Show fewer' : 'Show all ' + rows.length;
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
    const response = await fetch('./data/rogue-bis.json?v=3');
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

search.addEventListener('input', render);
slotFilter.addEventListener('change', render);
sort.addEventListener('change', render);
$('#bis-retry').addEventListener('click', show);
globalThis.RogueBiS = { show };
})();
