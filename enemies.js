(() => {
'use strict';

const $ = selector => document.querySelector(selector);
const list = $('#enemies');
const search = $('#enemy-search');
const group = $('#enemy-group');
const expand = $('#enemy-expand');
const groups = { boss: 'Bosses', rare: 'Rares', trash: 'Trash mobs', add: 'Encounter adds', outside: 'Entrance tunnels' };
const guides = {
  Deadmines: {
    file: 'deadmines', source: 'deadmines#enemies',
    reference: 'Combat stats and abilities use Forever and Classic references. Kill times are from ForeverDB.',
  },
  "Onyxia's Lair": {
    file: 'onyxias-lair', source: 'onyxias-lair#enemies',
    reference: 'Encounter health, armor, and kill time come from sampled 40-player clears.',
  },
  'The Barrow Deeps': {
    file: 'barrow-deeps', source: 'barrow-deeps#enemies',
    reference: 'Bosses only. ≈ indicates estimated HP.',
  },
  'Hyjal Summit': {
    file: 'hyjal-summit', source: 'hyjal-summit#enemies',
    reference: 'Health, armor, and kill times are from sampled 20-player clears.',
  },
  'Wailing Caverns': { file: 'wailing-caverns', source: 'wailing-caverns-map#enemies', classic: true, outside: 'Cavern of Mists' },
  'Stratholme Undead': {
    file: 'stratholme-undead', source: 'stratholme#enemies',
    reference: 'Combat stats and move lists use Classic references. Kill times come from ForeverDB.',
  },
  'Scholomance': { file: 'scholomance', source: 'scholomance#enemies', classic: true },
  'Hall of Thanes': { file: 'hall-of-thanes', source: 'hall-of-thanes#enemies' },
  'Ruins of Lordaeron': { file: 'ruins-of-lordaeron', source: 'lordaeron-shadowfang#ruins-of-lordaeron-enemies' },
};
const number = new Intl.NumberFormat('en-US');
const sections = [];
let activeZone;
let request;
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

function health(enemy) {
  return (enemy.estimatedHealth ? '≈' : '') + range(enemy.health);
}

function enemyStats(enemy, paired, showLink = true) {
  const stats = element('div', 'enemy-stats');
  if (paired) stats.append(link('npc', enemy.id, `${enemy.name} · #${enemy.id}`));
  const fields = [
    ['HP', paired && enemy.health && health(enemy)],
    ['Mana', enemy.mana && (enemy.mana[1] ? range(enemy.mana) : '—')],
    ['Armor', enemy.armor != null && number.format(enemy.armor)],
    ['Swing', enemy.swing && `${enemy.swing.toFixed(1)}s`],
    ['Typical kill', enemy.killSeconds && `${enemy.killSeconds}s (${enemy.kills} kills)`],
    ['Resistance', enemy.resistance],
    ['Immune', enemy.immune],
  ];
  for (const [label, value] of fields) {
    if (!value) continue;
    const stat = element('span', '', label + ' ');
    stat.append(element('strong', '', value));
    stats.append(stat);
  }
  if (!paired && showLink) stats.append(link('npc', enemy.id, `NPC #${enemy.id}`));
  return stats;
}

function enemyCard(enemy, spells) {
  const card = element('details', 'boss-card enemy-card');
  card.dataset.npc = enemy.id;
  const summary = element('summary');
  const name = enemy.partner ? `${enemy.name} & ${enemy.partner.name}` : enemy.name;
  summary.append(
    element('span', 'boss-name', name),
    element('span', 'enemy-type', `${enemy.rank} · ${enemy.type}`)
  );
  if (enemy.level) summary.append(element('span', 'enemy-level', `Lv. ${enemy.level}`));
  if (enemy.health && !enemy.partner) summary.append(element('span', 'enemy-hp', `${health(enemy)} ${enemy.sharedHealth ? 'shared HP' : 'HP'}`));
  if (enemy.reaction) summary.append(element('span', 'enemy-hp', enemy.reaction));
  const body = element('div', 'enemy-body');
  body.append(enemyStats(enemy, Boolean(enemy.partner), !enemy.members?.length));
  if (enemy.partner) body.append(enemyStats(enemy.partner, true));
  for (const member of enemy.members ?? []) body.append(enemyStats(member, true));
  if (enemy.note) body.append(element('p', 'enemy-note', enemy.note));
  if (enemy.skinning?.length) {
    const skinning = element('p', 'enemy-note');
    skinning.append(element('strong', '', 'Skinning · '), enemy.skinning.join(', '));
    body.append(skinning);
  }
  const moves = element('ul', 'enemy-moves');
  for (const id of enemy.moves) {
    const spell = spells[id];
    const row = element('li');
    row.append(typeof id === 'number' ? link('spell', id, spell.name) : element('strong', '', spell.name),
      element('span', 'enemy-cast', [spell.caster, spell.school, spell.cast].filter(Boolean).join(' · ')),
      element('span', '', spell.effect));
    moves.append(row);
  }
  if (!enemy.moves.length && enemy.swing) moves.append(element('li', 'enemy-melee', 'Melee attacks · No special casts recorded.'));
  if (moves.childElementCount) body.append(moves);
  card.append(summary, body);
  return card;
}

function build({ enemies, spells }, outsideTitle) {
  const fragment = document.createDocumentFragment();
  const built = [];
  for (const [key, title] of Object.entries({ ...groups, outside: outsideTitle ?? groups.outside })) {
    const section = element('section', 'enemy-section');
    const heading = element('h2');
    const entries = [];
    section.append(heading);
    for (const enemy of enemies.filter(unit => unit.group === key)) {
      const card = enemyCard(enemy, spells);
      const text = [enemy.name, enemy.type, enemy.rank, enemy.level, enemy.id,
        enemy.partner?.name, enemy.partner?.id,
        ...(enemy.members ?? []).flatMap(member => [member.name, member.id]),
        title, enemy.note, enemy.reaction, enemy.resistance, enemy.immune,
        ...(enemy.skinning?.length ? ['skinning', ...enemy.skinning] : []), ...enemy.moves.flatMap(id =>
          [id, ...Object.values(spells[id])])].join(' ').toLowerCase();
      entries.push({ card, text });
      section.append(card);
    }
    if (entries.length) {
      fragment.append(section);
      built.push({ section, heading, key, title, entries });
    }
  }
  if (!built.length) throw new Error('Empty enemy list');
  group.replaceChildren(new Option('All enemies', 'all'), ...built.map(({ title, key }) => new Option(title, key)));
  group.hidden = built.length === 1;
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
  const unit = sections.length === 1 && sections[0].key === 'boss' ? 'encounters' : 'enemies';
  $('#enemy-count').textContent = `${visible.length} of ${total} ${unit}`;
  $('#enemies-empty').hidden = visible.length > 0;
  updateExpand();
}

async function show(zone) {
  if (zone === activeZone && (sections.length || request)) return;
  request?.abort();
  request = new AbortController();
  const { signal } = request;
  activeZone = zone;
  const guide = guides[zone];
  sections.length = 0;
  visible = [];
  list.replaceChildren();
  search.value = '';
  group.value = 'all';
  updateExpand();
  $('#enemies-panel').setAttribute('aria-label', zone + ' enemies');
  $('#enemy-reference').textContent = guide.reference ?? (guide.classic
    ? 'Combat stats and move lists use Classic references.'
    : 'Forever encounters. Only documented stats are shown.');
  $('#enemy-sources').href = 'https://github.com/ttdow/wow-forever-quest-tracker/tree/main/research/' + guide.source;
  $('#enemies-empty').hidden = true;
  $('#enemies-error').hidden = true;
  $('#enemy-count').textContent = 'Loading enemies…';
  try {
    const response = await fetch(`./data/enemies/${guide.file}.json`, { cache: 'no-store', signal });
    if (!response.ok) throw new Error('Enemies unavailable');
    const data = await response.json();
    if (signal.aborted) return;
    if (data.zone !== zone) throw new Error('Wrong zone');
    build(data, guide.outside);
    filter();
  } catch {
    if (signal.aborted) return;
    $('#enemy-count').textContent = '';
    $('#enemies-error').hidden = false;
  } finally {
    if (!signal.aborted) request = null;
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
$('#enemies-retry').addEventListener('click', () => show(activeZone));
globalThis.EnemyGuide = Object.freeze({ show, hasZone: zone => Object.hasOwn(guides, zone) });
})();
