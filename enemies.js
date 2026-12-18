(() => {
'use strict';

const $ = selector => document.querySelector(selector);
const list = $('#enemies');
const search = $('#enemy-search');
const group = $('#enemy-group');
const expand = $('#enemy-expand');
const groups = { boss: 'Bosses', trash: 'Trash mobs', add: 'Encounter adds' };
const number = new Intl.NumberFormat('en-US');
const sections = [];
let loading = false;
let visible = [];

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function link(type, id, name) {
  const a = element('a', '', name);
  a.href = `https://www.wowhead.com/forever/${type}=${id}`;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.title = `Wowhead Forever · #${id}`;
  return a;
}

function range([low, high]) {
  return low === high ? number.format(low) : `${number.format(low)}–${number.format(high)}`;
}

function enemyCard(enemy, spells) {
  const card = element('details', 'boss-card enemy-card');
  card.dataset.npc = enemy.id;
  const summary = element('summary');
  summary.append(
    element('span', 'boss-name', enemy.name),
    element('span', 'enemy-type', `${enemy.rank} · ${enemy.type}`),
    element('span', 'enemy-level', `Lv. ${enemy.level}`),
    element('span', 'enemy-hp', `${range(enemy.health)} HP`)
  );
  const body = element('div', 'enemy-body');
  const stats = element('div', 'enemy-stats');
  const fields = [
    ['Mana', enemy.mana[1] ? range(enemy.mana) : '—'],
    ['Armor', number.format(enemy.armor)],
    ['Swing', `${enemy.swing.toFixed(1)}s`],
    ['Resistance', enemy.resistance],
    ['Immune', enemy.immune],
  ];
  for (const [label, value] of fields) {
    if (!value) continue;
    const stat = element('span', '', label + ' ');
    stat.append(element('strong', '', value));
    stats.append(stat);
  }
  stats.append(link('npc', enemy.id, `NPC #${enemy.id}`));
  body.append(stats);
  if (enemy.note) body.append(element('p', 'enemy-note', enemy.note));
  const moves = element('ul', 'enemy-moves');
  for (const id of enemy.moves) {
    const spell = spells[id];
    const row = element('li');
    row.append(link('spell', id, spell.name),
      element('span', 'enemy-cast', `${spell.school} · ${spell.cast}`),
      element('span', '', spell.effect));
    moves.append(row);
  }
  if (!enemy.moves.length) moves.append(element('li', 'enemy-melee', 'Melee attacks · No special casts recorded.'));
  body.append(moves);
  card.append(summary, body);
  return card;
}

function build({ enemies, spells }) {
  const fragment = document.createDocumentFragment();
  const built = [];
  for (const [key, title] of Object.entries(groups)) {
    const section = element('section', 'enemy-section');
    const heading = element('h2');
    const entries = [];
    section.append(heading);
    for (const enemy of enemies.filter(unit => unit.group === key)) {
      const card = enemyCard(enemy, spells);
      const text = [enemy.name, enemy.type, enemy.rank, enemy.level, enemy.id,
        enemy.note, enemy.resistance, enemy.immune, ...enemy.moves.flatMap(id =>
          [id, ...Object.values(spells[id])])].join(' ').toLowerCase();
      entries.push({ card, text });
      section.append(card);
    }
    fragment.append(section);
    if (entries.length) built.push({ section, heading, key, title, entries });
  }
  if (!built.length) throw new Error('Empty enemy list');
  list.replaceChildren(fragment);
  sections.push(...built);
}

function updateExpand() {
  expand.disabled = !visible.length;
  expand.textContent = visible.length && visible.every(card => card.open) ? 'Collapse all' : 'Expand all';
}

function filter() {
  if (!sections.length) return;
  const query = search.value.trim().toLowerCase();
  visible = [];
  let total = 0;
  for (const { section, heading, key, title, entries } of sections) {
    total += entries.length;
    let count = 0;
    for (const entry of entries) {
      const { card, text } = entry;
      card.hidden = (group.value !== 'all' && group.value !== key) || !text.includes(query);
      // Show the matching move, then restore the user's choices when search clears.
      if (query && !card.hidden) {
        entry.beforeSearch ??= card.open;
        card.open = true;
      } else if (entry.beforeSearch !== undefined) {
        card.open = entry.beforeSearch;
        delete entry.beforeSearch;
      }
      if (!card.hidden) {
        visible.push(card);
        count++;
      }
    }
    section.hidden = !count;
    heading.textContent = `${title} · ${count}`;
  }
  $('#enemy-count').textContent = `${visible.length} of ${total} enemies`;
  $('#enemies-empty').hidden = visible.length > 0;
  updateExpand();
}

async function show() {
  if (sections.length || loading) return;
  loading = true;
  $('#enemies-error').hidden = true;
  $('#enemy-count').textContent = 'Loading enemies…';
  try {
    const response = await fetch('./data/enemies/scholomance.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('Enemies unavailable');
    build(await response.json());
    filter();
  } catch {
    $('#enemy-count').textContent = '';
    $('#enemies-error').hidden = false;
  } finally {
    loading = false;
  }
}

search.addEventListener('input', filter);
group.addEventListener('change', filter);
expand.addEventListener('click', () => {
  const open = visible.some(card => !card.open);
  for (const card of visible) card.open = open;
  updateExpand();
});
list.addEventListener('toggle', updateExpand, true);
$('#enemies-retry').addEventListener('click', show);
globalThis.EnemyGuide = Object.freeze({ show });
})();
