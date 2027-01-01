(() => {
'use strict';
const $ = selector => document.querySelector(selector);
const instances = new Set(['Hall of Thanes', 'Deadmines', 'Ruins of Lordaeron', 'Wailing Caverns', 'Shadowfang Keep', 'Blackfathom Deeps', 'The Stockades', 'Gnomeregan', 'Excavation Site: Wetlands', 'The City of Dalaran', 'Razorfen Kraul', 'Razorfen Downs', 'Scarlet Monastery Graveyard', 'Scarlet Monastery Library', 'Scarlet Monastery Armory', 'Scarlet Monastery Cathedral', 'The Drowned City', "Krol'dok Stronghold", 'Uldaman', 'Maraudon', "Zul'Farrak", 'Alcaz Prison', 'Sunken Temple', 'Blackrock Depths', 'Blackmaw Hold', 'Dire Maul East', 'Dire Maul West', 'Dire Maul North', 'Lower Blackrock Spire', 'Upper Blackrock Spire', "The Shaper's Terrace", "Stratholme Live", "Stratholme Undead", "Scholomance"]);
const raids = Object.freeze(["Onyxia's Lair", 'The Barrow Deeps', 'Hyjal Summit']);
const panel = $('#drops-panel');
const state = { zone: '', data: null, pending: null, openCards: new Set(), loot: 'boss' };
const groupSelect = $('#drop-groups');

async function load(zone) {
  if (!state.data) {
    if (!state.pending) {
      state.pending = (async () => {
        const response = await fetch('./data/drops.json', { cache: 'no-store' });
        if (!response.ok) throw new Error('Drops unavailable');
        const data = await response.json();
        if (!data?.instances || typeof data.instances !== 'object' || Array.isArray(data.instances)) {
          throw new Error('Invalid drop data');
        }
        state.data = data.instances;
      })().finally(() => { state.pending = null; });
    }
    await state.pending;
  }
  // Validate only the selected instance so unrelated records cannot block its loot.
  const items = state.data[zone]?.items;
  if (!Array.isArray(items) || !items.every(item => item &&
    ['id', 'name', 'slot', 'type', 'source'].every(key => typeof item[key] === 'string') &&
    /^\d+$/.test(item.id) && Number.isInteger(item.requiredLevel) && item.requiredLevel >= 0 &&
    Number.isInteger(item.quality) && typeof item.rogueUsable === 'boolean' &&
    Array.isArray(item.stats) && item.stats.every(stat => typeof stat === 'string'))) {
    throw new Error('Invalid drop data');
  }
  return state.data;
}

function cell(text, className, label) {
  const element = document.createElement('td');
  element.textContent = text || '—';
  element.className = className;
  if (label) element.dataset.label = label;
  return element;
}

function validPercent(percent) {
  return Number.isFinite(percent) && percent >= 0 && percent <= 100;
}

function hasWowheadRate(item) {
  const rate = item.wowheadDropRate;
  return validPercent(rate?.percent) &&
    typeof rate.source === 'string' && rate.source.trim() !== '';
}

function hasDropSamples(item) {
  const record = item.dropSamples;
  return typeof record?.url === 'string' && record.url.startsWith('https://') &&
    typeof record.source === 'string' && Array.isArray(record.samples) && record.samples.length > 0 &&
    record.samples.every(sample => validPercent(sample?.percent) && Number.isInteger(sample.drops) &&
      Number.isInteger(sample.kills) && sample.drops > 0 && sample.kills >= sample.drops);
}

function creatureNames(item) {
  const names = state.data[state.zone].creatures;
  return (item.mobIds || []).map(id => names?.[id]).filter(Boolean);
}

function rememberCards() {
  for (const card of $('#drops').querySelectorAll('.boss-card')) {
    if (card.open) state.openCards.add(card.dataset.key);
    else state.openCards.delete(card.dataset.key);
  }
}

function lootGroup(instance, item) {
  return instance.trashSources?.includes(item.source) ? 'trash' : 'boss';
}

function sourceLabel(source) {
  return source.replace(/^Trash · /, '');
}

function selectLoot(loot) {
  const instance = state.data[state.zone];
  const previous = state.loot === loot ? $('#drop-source').value : 'all';
  state.loot = loot;
  for (const button of groupSelect.children) {
    button.setAttribute('aria-pressed', String(button.dataset.loot === loot));
  }
  const sources = new Set(instance.items.filter(item => lootGroup(instance, item) === loot).map(item => item.source));
  $('#drop-source').replaceChildren(new Option('All sources', 'all'),
    ...Array.from(sources, source => new Option(sourceLabel(source), source)));
  $('#drop-source').value = sources.has(previous) ? previous : 'all';
  render();
}

function render() {
  const instance = state.data?.[state.zone];
  if (!instance || !$('#drops-error').hidden) return;
  rememberCards();
  const search = $('#drop-search').value.trim().toLocaleLowerCase();
  const source = $('#drop-source').value;
  const rogue = $('#drop-class').value === 'rogue';
  const counts = { boss: 0, trash: 0 };
  let total = 0;
  const groups = new Map();
  for (const item of instance.items) {
    const kind = lootGroup(instance, item);
    if (kind === state.loot) total++;
    if (rogue && !item.rogueUsable) continue;
    if (search && ![item.id, item.name, item.slot, item.type, item.requiredLevel, item.source,
      ...item.stats, ...creatureNames(item), ...(item.mobIds || [])].join(' ').toLocaleLowerCase().includes(search)) continue;
    if (kind === state.loot && source !== 'all' && item.source !== source) continue;
    counts[kind]++;
    if (kind !== state.loot) continue;
    if (!groups.has(item.source)) groups.set(item.source, []);
    groups.get(item.source).push(item);
  }
  for (const button of groupSelect.children) {
    button.querySelector('span').textContent = counts[button.dataset.loot];
  }
  const fragment = document.createDocumentFragment();
  for (const [boss, items] of groups) {
    const supplies = items.every(item => item.supply);
    const rateLabel = items.some(hasDropSamples) ? 'Drop chance' : items.some(hasWowheadRate) ? 'Wowhead rate' : '';
    const lootColumns = supplies
      ? [['item', 'Item'], ['type', 'Type'], ['stats', 'Sources']]
      : [['item', 'Item'], ['type', 'Slot / type'], ['level', 'Req. level'], ['stats', 'Base stats / effects']];
    if (rateLabel) lootColumns.push(['rate', rateLabel]);
    lootColumns.push(['evidence', 'Drop evidence']);
    const card = document.createElement('details');
    card.className = 'boss-card';
    card.dataset.source = boss;
    card.dataset.key = JSON.stringify([state.zone, boss]);
    card.open = state.openCards.has(card.dataset.key) || Boolean(search) || source !== 'all';
    const summary = document.createElement('summary');
    const heading = document.createElement('span');
    heading.className = 'boss-name';
    heading.textContent = sourceLabel(boss);
    const count = document.createElement('span');
    count.className = 'boss-item-count';
    count.textContent = `${items.length} ${items.length === 1 ? 'item' : 'items'}`;
    summary.append(heading, count);
    const wrapper = document.createElement('div');
    wrapper.className = 'boss-loot table-wrap';
    const table = document.createElement('table');
    table.className = 'drop-table';
    table.setAttribute('aria-label', `${boss} loot`);
    const columns = document.createElement('colgroup');
    const head = document.createElement('thead');
    const titles = document.createElement('tr');
    for (const [name, label] of lootColumns) {
      const column = document.createElement('col');
      column.className = `col-drop-${name}`;
      columns.append(column);
      const title = document.createElement('th');
      title.scope = 'col'; title.textContent = label; titles.append(title);
    }
    head.append(titles);
    const body = document.createElement('tbody');
    for (const item of items) body.append(itemRow(item, rateLabel, supplies));
    table.append(columns, head, body);
    wrapper.append(table);
    card.append(summary, wrapper);
    card.addEventListener('toggle', () => {
      if (!card.isConnected) return;
      if (card.open) state.openCards.add(card.dataset.key);
      else state.openCards.delete(card.dataset.key);
    });
    fragment.append(card);
  }
  $('#drops').replaceChildren(fragment);
  $('#drops-empty').hidden = groups.size > 0;
  $('#drop-result-count').textContent = `${counts[state.loot]} of ${total} items`;
  $('#drop-reference').href = instance.source;
  $('#drop-reference').textContent = `Guide: ${typeof instance.referenceName === 'string' && instance.referenceName.trim() ? instance.referenceName : 'ForeverDB'}`;
  $('#drop-reference').hidden = false;
}

function dropRateCell(item, label) {
  const element = cell('', 'drop-rate', label);
  const link = document.createElement('a');
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  let attribution;
  if (hasWowheadRate(item)) {
    const { percent, source } = item.wowheadDropRate;
    link.href = `https://www.wowhead.com/forever/item=${item.id}#dropped-by`;
    link.textContent = `${percent.toFixed(2)}%`;
    link.title = `Wowhead drop rate from ${source}`;
    if (source !== item.source) attribution = source;
  } else if (hasDropSamples(item)) {
    const { url, source, samples } = item.dropSamples;
    link.href = url;
    link.textContent = samples.map(sample => `${sample.percent}%`).join(' / ');
    link.title = samples.map(sample => `${sample.drops.toLocaleString('en-US')} in ${sample.kills.toLocaleString('en-US')} kills`).join(' · ');
    attribution = source;
  } else {
    element.title = 'No verified drop chance.';
    return element;
  }
  element.replaceChildren(link);
  if (attribution) {
    const source = document.createElement('span');
    source.className = 'drop-rate-source';
    source.textContent = attribution;
    element.append(source);
  }
  return element;
}

function itemRow(item, rateLabel, supplies) {
    const row = document.createElement('tr');
    row.className = 'drop-row';
    row.dataset.itemId = item.id;
    const name = cell('', 'drop-item');
    name.replaceChildren();
    const link = document.createElement('a');
    link.className = 'drop-name';
    link.dataset.quality = item.quality;
    link.href = item.url || `https://foreverdb.net/item/${item.id}`;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = item.name;
    link.title = `Item #${item.id} · Item level ${item.itemLevel}`;
    name.append(link);
    const stats = cell('', 'drop-stats', supplies ? 'Sources' : 'Base stats / effects');
    stats.replaceChildren();
    if (item.stats.length) {
      const list = document.createElement('ul');
      for (const text of item.stats) {
        const line = document.createElement('li');
        line.textContent = text;
        list.append(line);
      }
      stats.append(list);
    }
    const creatures = creatureNames(item);
    if (creatures.length > 3) {
      const sources = document.createElement('details');
      sources.open = Boolean($('#drop-search').value.trim());
      const summary = document.createElement('summary');
      summary.textContent = `${creatures.length} creatures`;
      sources.append(summary, creatures.join(', '));
      stats.append(sources);
    } else if (creatures.length) {
      const line = document.createElement('div');
      line.textContent = creatures.join(', ');
      stats.append(line);
    }
    if (!stats.hasChildNodes()) stats.textContent = '—';
    const evidenceLabels = { seen: 'Seen in Forever', classic: 'Classic ref.', wowhead: 'Wowhead ref.' };
    const evidenceKind = typeof item.dropEvidence === 'string' && Object.hasOwn(evidenceLabels, item.dropEvidence)
      ? item.dropEvidence : 'reference';
    const evidence = cell(evidenceLabels[evidenceKind] || 'Source ref.', `drop-evidence ${evidenceKind}`, 'Drop evidence');
    const statsReference = item.statsEvidence === 'wowhead' ? "Stats use Wowhead's Forever tooltip." : 'Stats use the Forever client.';
    evidence.title = item.dropEvidence === 'seen'
      ? 'This drop source was recorded by players in WoW: Forever.'
      : item.dropEvidence === 'wowhead'
        ? `Source listed in Wowhead's WoW Forever item database. ${statsReference}`
        : item.dropEvidence === 'classic'
          ? 'Sources use Classic loot tables. Availability may differ in Forever.'
          : 'Drop source reference; see the item sources in the research data.';
    if (item.dropEvidence === 'wowhead') {
      const reference = document.createElement('a');
      reference.href = `https://www.wowhead.com/forever/item=${item.id}`;
      reference.target = '_blank';
      reference.rel = 'noopener noreferrer';
      reference.textContent = evidenceLabels.wowhead;
      evidence.replaceChildren(reference);
    }
  const type = item.supply || supplies ? item.type : `${item.slot} · ${item.type}`;
  row.append(name, cell(type, 'drop-type', supplies ? 'Type' : 'Slot / type'));
    if (!supplies) row.append(cell(item.requiredLevel || '—', 'drop-level', 'Required level'));
    row.append(stats);
  if (rateLabel) row.append(dropRateCell(item, rateLabel));
    row.append(evidence);
    return row;
}

async function show(zone) {
  if (!hasZone(zone)) return;
  rememberCards();
  if (zone !== state.zone) $('#drop-source').value = 'all';
  state.zone = zone;
  panel.hidden = false;
  groupSelect.hidden = true;
  $('#drops-error').hidden = true;
  $('#drops-empty').hidden = true;
  $('#drops').replaceChildren();
  $('#drop-result-count').textContent = 'Loading drops…';
  $('#drop-reference').hidden = true;
  try {
    await load(zone);
    if (state.zone !== zone || panel.hidden) return;
    const instance = state.data[zone];
    const available = new Set(instance.items.map(item => lootGroup(instance, item)));
    groupSelect.hidden = available.size < 2;
    const route = new URLSearchParams(location.hash.slice(1));
    const trash = route.get('zone') === zone && route.get('loot') === 'trash';
    selectLoot(available.has('trash') && (trash || !available.has('boss')) ? 'trash' : 'boss');
  } catch {
    if (state.zone !== zone || panel.hidden) return;
    $('#drops-error span').textContent = `Could not load ${zone} drops. Retry or reload the page.`;
    $('#drops-error').hidden = false;
    $('#drop-result-count').textContent = 'Drops unavailable';
  }
}

groupSelect.addEventListener('click', event => {
  const loot = event.target.closest('button[data-loot]')?.dataset.loot;
  if (!loot || loot === state.loot) return;
  const route = { zone: state.zone, view: 'drops' };
  const params = new URLSearchParams(route);
  if (loot === 'trash') params.set('loot', loot);
  history.pushState(route, '', `#${params}`);
  selectLoot(loot);
});

$('#drop-search').addEventListener('input', render);
$('#drop-source').addEventListener('change', render);
$('#drop-class').addEventListener('change', render);
$('#drops-retry').addEventListener('click', () => {
  state.data = null;
  show(state.zone);
});
function hasZone(zone) {
  return instances.has(zone) || raids.includes(zone);
}

globalThis.DungeonDrops = Object.freeze({
  raids,
  hasZone,
  show,
  hide: () => { panel.hidden = true; },
});
})();
