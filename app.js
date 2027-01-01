(async () => {
'use strict';
const $ = selector => document.querySelector(selector);
const state = { quests: [], forwardLinks: new Map(), completed: new Set(), expanded: new Set(), zone: 'Teldrassil', view: 'quests', section: 'quests', profession: 'Fishing', storageReady: false, loaded: false };
const rows = $('#quests');
const characterSelect = $('#character-select');
const raceSelect = $('#race-select');
characterSelect.value = CharacterSelection.active;
const classLists = ['Rogue', 'Warrior', 'Shaman'];
const seasonalLists = ['Feast of Winter Veil'];
const pvpLists = ['Alterac Valley', 'Darkspear Islands'];
const tierList = name => `${name} Tier 0.5`;
const tierLists = classLists.map(tierList);
const activeClass = () => CharacterSelection.className;
const questProfessionPanel = $('#quest-professions');
const leatherworkingSelect = $('#quest-leatherworking');
const questProfessionToggles = [...questProfessionPanel.querySelectorAll('input[type="checkbox"]')];
let questProfessions;

function readCharacterRace() {
  raceSelect.replaceChildren(new Option('Any race', ''), ...CharacterRace.options.map(race => new Option(race, race)));
  raceSelect.value = CharacterRace.load();
}

function readQuestProfessions() {
  questProfessions = QuestProfessions.load();
  leatherworkingSelect.value = questProfessions.leatherworking;
  for (const input of questProfessionToggles) input.checked = questProfessions.enabled.includes(input.value);
  $('#quest-profession-character').textContent = characterSelect.selectedOptions[0].label;
}

readCharacterRace();
readQuestProfessions();
const tierTab = $('#tier-tab');
const libraryTab = $('#library-tab');
const bisTab = $('#bis-tab');
const raidBisTab = $('#raid-bis-tab');
const isBiSRoute = () => ['#rogue-bis', '#rogue-raid-bis'].includes(location.hash);
const libraryRoute = '#library-books';
let questCatalog = [];
const sortControl = $('#sort');
const chainOrder = sortControl.querySelector('[value="chain"]');
let zoneSort = sortControl.value;
const zones = ['Teldrassil', 'Elwynn Forest', 'Dun Morogh', 'Westfall', 'Loch Modan', 'Wetlands', 'Duskwood', 'Darkshore', 'The Barrens', 'Ashenvale', 'Stonetalon Mountains', 'Desolace', 'Badlands', "Shen'dralas", 'Feralas', 'Stranglethorn Vale', 'Felwood', 'Azshara', 'Riverglades', "Un'Goro Crater", 'Winterspring', 'Mount Hyjal', 'Silithus', 'Searing Gorge', 'Burning Steppes', 'Western Plaguelands', 'Eastern Plaguelands', 'Hall of Thanes', 'Deadmines', 'Ruins of Lordaeron', 'Wailing Caverns', 'Shadowfang Keep', 'Blackfathom Deeps', 'The Stockades', 'Gnomeregan', 'Excavation Site: Wetlands', 'The City of Dalaran', 'Razorfen Kraul', 'Razorfen Downs', 'Scarlet Monastery Graveyard', 'Scarlet Monastery Library', 'Scarlet Monastery Armory', 'Scarlet Monastery Cathedral', 'The Drowned City', "Krol'dok Stronghold", 'Uldaman', 'Maraudon', "Zul'Farrak", 'Alcaz Prison', 'Sunken Temple', 'Blackrock Depths', 'Blackmaw Hold', 'Dire Maul East', 'Dire Maul West', 'Dire Maul North', 'Lower Blackrock Spire', 'Upper Blackrock Spire', "The Shaper's Terrace", "Stratholme Live", "Stratholme Undead", "Scholomance"];
const raids = globalThis.DungeonDrops?.raids ?? [];
const questLists = [...zones, ...raids, ...pvpLists, ...seasonalLists];
// Suggested leveling bands; keep the underlying names stable for routes and saves.
const suggestedLevels = {
  'Teldrassil': [1, 10],
  'Elwynn Forest': [1, 10],
  'Dun Morogh': [1, 12],
  'Loch Modan': [10, 18],
  'Wetlands': [20, 30],
  'Searing Gorge': [43, 56],
  'Burning Steppes': [50, 59],
  'Western Plaguelands': [46, 57],
  'Eastern Plaguelands': [54, 59],
  'Westfall': [9, 18],
  'Duskwood': [19, 30],
  'Darkshore': [10, 20],
  'The Barrens': [10, 25],
  'Ashenvale': [18, 30],
  'Stonetalon Mountains': [15, 27],
  'Desolace': [30, 40],
  'Badlands': [35, 45],
  "Shen'dralas": [40, 45],
  'Feralas': [40, 50],
  'Stranglethorn Vale': [30, 45],
  'Felwood': [48, 55],
  'Azshara': [45, 55],
  'Riverglades': [38, 44],
  "Un'Goro Crater": [48, 55],
  'Winterspring': [55, 60],
  'Mount Hyjal': [55, 60],
  'Silithus': [55, 60],
  'Alterac Valley': [51, 60],
  'Darkspear Islands': [30, 60],
  'Hall of Thanes': [13, 18],
  'Deadmines': [17, 26],
  'Ruins of Lordaeron': [15, 20],
  'Shadowfang Keep': [20, 30],
  'Wailing Caverns': [17, 24],
  'Blackfathom Deeps': [24, 32],
  'The Stockades': [24, 32],
  'Gnomeregan': [29, 38],
  'Excavation Site: Wetlands': [26, 31],
  'The City of Dalaran': [28, 33],
  'Razorfen Kraul': [29, 38],
  'Razorfen Downs': [37, 46],
  'Scarlet Monastery Graveyard': [30, 38],
  'Scarlet Monastery Library': [33, 41],
  'Scarlet Monastery Armory': [36, 44],
  'Scarlet Monastery Cathedral': [38, 46],
  'The Drowned City': [35, 40],
  "Krol'dok Stronghold": [40, 45],
  'Uldaman': [41, 51],
  'Maraudon': [46, 55],
  "Zul'Farrak": [44, 54],
  'Alcaz Prison': [48, 53],
  'Sunken Temple': [50, 60],
  'Blackrock Depths': [52, 60],
  'Blackmaw Hold': [55, 60],
  'Dire Maul East': [54, 60],
  'Dire Maul West': [56, 60],
  'Dire Maul North': [56, 60],
  'Lower Blackrock Spire': [55, 60],
  'Upper Blackrock Spire': [59, 60],
  "The Shaper's Terrace": [58, 60],
  'Stratholme Live': [58, 60],
  'Stratholme Undead': [58, 60],
  'Scholomance': [58, 60],
  "Onyxia's Lair": [60, 60],
  'The Barrow Deeps': [60, 60],
  'Hyjal Summit': [60, 60],
};
const navigation = { open: null, zone: state.zone };
let saveTimer;

function zoneLabel(zone) {
  const range = suggestedLevels[zone];
  if (range && range[0] === range[1]) return `${zone} (${range[0]})`;
  return range ? `${zone} (${range[0]}–${range[1]})` : zone;
}

function questListGroup(zone) {
  if (classLists.includes(zone)) return 'classes';
  if (seasonalLists.includes(zone)) return 'seasonal';
  if (pvpLists.includes(zone)) return 'pvp';
  if (raids.includes(zone)) return 'raids';
  return hasDrops(zone) ? 'dungeons' : 'zones';
}

function isOutdoorZone(zone) {
  return zones.includes(zone) && !hasDrops(zone);
}

function profileList(zone) {
  if (classLists.includes(zone)) return activeClass();
  if (tierLists.includes(zone)) return tierList(activeClass());
  return zone;
}

function loadProfileQuests() {
  const name = activeClass();
  const race = raceSelect.value;
  state.quests = questCatalog.filter(quest => profileList(quest.zone) === quest.zone &&
    (!quest.classes || quest.classes.includes(name)) && (!race || !quest.races || quest.races.includes(race)) &&
    matchesQuestProfessions(quest.requiresProfession));
  state.forwardLinks = buildForwardLinks(state.quests);
}

function matchesQuestProfessions(requirement) {
  if (!requirement) return true;
  if (requirement.name !== 'Leatherworking') return questProfessions.enabled.includes(requirement.name);
  const specialization = questProfessions.leatherworking;
  if (specialization === 'None') return false;
  if (requirement.specialization) return specialization === requirement.specialization;
  if (requirement.teachesSpecialization) {
    return specialization === 'Unspecialized' || specialization === requirement.teachesSpecialization;
  }
  return true;
}

function validQuestProfession(requirement) {
  if (requirement === undefined) return true;
  if (!requirement || (requirement.minSkill !== undefined &&
    (!Number.isInteger(requirement.minSkill) || requirement.minSkill < 1))) return false;
  const { name, specialization, teachesSpecialization } = requirement;
  if (name !== 'Leatherworking') {
    return QuestProfessions.names.includes(name) && specialization === undefined && teachesSpecialization === undefined;
  }
  if (specialization !== undefined && teachesSpecialization !== undefined) return false;
  return [specialization, teachesSpecialization].every(value => value === undefined || QuestProfessions.specializations.includes(value));
}

function completionCounts(quests) {
  const tracked = new Set();
  const completed = new Set();
  for (const quest of quests) {
    if (quest.repeatable === true) continue;
    const step = quest.alternativeTo ?? quest.id;
    tracked.add(step);
    if (state.completed.has(quest.id)) completed.add(step);
  }
  return { total: tracked.size, completed: completed.size };
}

function renderZoneNavigation() {
  const selection = state.section === 'bis' ? (state.raidBiS ? 'Rogue · BiS' : 'Rogue · Pre-BiS') :
    state.section === 'library' ? 'Library Books' : state.section === 'professions' ? state.profession : state.zone;
  if (navigation.zone !== selection) { navigation.zone = selection; navigation.open = null; }
  $('#selected-zone').textContent = state.section === 'professions' ? selection : zoneLabel(selection);
  const activeTier = tierList(activeClass());
  tierTab.textContent = activeTier;
  tierTab.dataset.zone = activeTier;
  tierTab.disabled = !state.loaded;
  tierTab.setAttribute('aria-pressed', String(state.section === 'quests' && state.zone === activeTier));
  libraryTab.setAttribute('aria-pressed', String(state.section === 'library'));
  bisTab.setAttribute('aria-pressed', String(state.section === 'bis' && !state.raidBiS));
  raidBisTab.setAttribute('aria-pressed', String(state.section === 'bis' && state.raidBiS));
  const professionToggle = $('[data-zone-group="professions"]');
  professionToggle.setAttribute('aria-expanded', String(navigation.open === 'professions'));
  $('#professions-list').hidden = navigation.open !== 'professions';
  for (const button of document.querySelectorAll('[data-profession]')) button.setAttribute('aria-pressed', String(state.section === 'professions' && state.profession === button.dataset.profession));
  for (const group of ['zones', 'dungeons', 'raids', 'pvp', 'classes', 'seasonal']) {
    const toggle = $(`[data-zone-group="${group}"]`);
    const list = $(`#${group}-list`);
    toggle.disabled = !state.loaded;
    toggle.setAttribute('aria-expanded', String(navigation.open === group));
    list.hidden = navigation.open !== group;
    if (!list.childElementCount || (group === 'classes' && list.firstElementChild.dataset.zone !== activeClass())) {
      list.replaceChildren();
      const entries = [activeClass(), ...questLists].filter(zone => questListGroup(zone) === group);
      const unranked = [Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER];
      entries.sort((a, b) => {
        const [minA, maxA] = suggestedLevels[a] ?? unranked;
        const [minB, maxB] = suggestedLevels[b] ?? unranked;
        return minA - minB || maxA - maxB;
      });
      for (const zone of entries) {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.zone = zone;
        const name = document.createElement('span');
        name.textContent = zoneLabel(zone);
        const range = suggestedLevels[zone];
        if (range) button.title = range[0] === range[1] ? `Level ${range[0]}` : `Suggested levels ${range[0]}–${range[1]}`;
        const count = document.createElement('span');
        count.className = 'zone-count';
        button.append(name, count);
        list.append(button);
      }
    }
    for (const button of list.children) {
      const quests = state.quests.filter(quest => quest.zone === button.dataset.zone);
      const progress = completionCounts(quests);
      button.setAttribute('aria-pressed', String(state.section === 'quests' && button.dataset.zone === state.zone));
      const count = button.querySelector('.zone-count');
      count.textContent = `${progress.completed}/${progress.total}`;
      count.setAttribute('aria-label', `${count.textContent} quests completed`);
    }
  }
}

function selectZone(zone, updateHistory = true) {
  zone = profileList(zone);
  if (!(questLists.includes(zone) || classLists.includes(zone) || tierLists.includes(zone))) return;
  navigation.open = null;
  if (!updateHistory || zone !== state.zone || state.section !== 'quests') {
    state.section = 'quests';
    state.zone = zone;
    if (!updateHistory || !supportsView(state.zone, state.view)) state.view = 'quests';
    if (hasDrops(state.zone) && !state.quests.some(quest => quest.zone === state.zone)) state.view = 'drops';
    const routeState = { zone: state.zone, view: state.view };
    if (updateHistory) history.pushState(routeState, '', viewURL(state.zone, state.view));
    else history.replaceState(routeState, '', location.href);
    render();
  } else renderZoneNavigation();
  if (updateHistory) {
    const toggle = tierLists.includes(zone) ? tierTab : $(`[data-zone-group="${questListGroup(zone)}"]`);
    toggle.focus({ preventScroll: true });
  }
}

function selectLibrary() {
  state.section = 'library';
  navigation.open = null;
  if (location.hash !== libraryRoute) history.pushState({ section: 'library' }, '', libraryRoute);
  render();
}

function selectBiS(raid = location.hash === '#rogue-raid-bis') {
  state.raidBiS = raid;
  state.section = 'bis';
  navigation.open = null;
  const hash = raid ? '#rogue-raid-bis' : '#rogue-bis';
  if (location.hash !== hash) history.pushState({ section: 'bis' }, '', hash);
  render();
}

function selectProfession(profession, updateHistory = true, itemId = null) {
  if (!globalThis.ProfessionGuide?.hasProfession(profession)) return false;
  state.section = 'professions';
  state.profession = profession;
  navigation.open = null;
  const params = new URLSearchParams({ profession });
  const item = typeof itemId === 'string' && /^\d+$/.test(itemId) ? itemId : null;
  if (item) params.set('item', item);
  globalThis.ProfessionGuide.filterItem(profession, item);
  const route = `#${params}`;
  if (updateHistory && location.hash !== route) history.pushState({ section: 'professions', profession, itemId: item }, '', route);
  else history.replaceState({ section: 'professions', profession, itemId: item }, '', location.href);
  render();
  return true;
}

function cell(text, className, label) {
  const element = document.createElement('td');
  element.textContent = text || '—';
  if (text) element.title = text;
  if (className) element.className = className;
  if (label) element.dataset.label = label;
  return element;
}

function questElementID(quest) {
  return `quest-${encodeURIComponent(quest.zone)}-${quest.id}`;
}

function questHash(quest) {
  const key = classLists.includes(quest.zone) ? 'class' : 'zone';
  return `#${new URLSearchParams({ [key]: quest.zone, id: quest.id })}`;
}

function hasDrops(zone) {
  return globalThis.DungeonDrops?.hasZone(zone) || false;
}

function hasMap(zone) {
  return globalThis.ZoneMap?.hasZone(zone) || false;
}

function supportsView(zone, view) {
  if (view === 'enemies') return Boolean(globalThis.EnemyGuide?.hasZone(zone));
  if (view === 'whipper-roots') return zone === 'Felwood' && hasMap(zone);
  return view === 'quests' || (view === 'drops' && hasDrops(zone)) || (view === 'map' && hasMap(zone));
}

function viewURL(zone, view) {
  if (classLists.includes(zone)) return `#${new URLSearchParams({ class: zone })}`;
  if (tierLists.includes(zone) || seasonalLists.includes(zone) || pvpLists.includes(zone) || (raids.includes(zone) && view === 'quests')) return `#${new URLSearchParams({ zone })}`;
  return view === 'quests' ? location.pathname + location.search : `#${new URLSearchParams({ zone, view })}`;
}

function restoreHistoryView() {
  state.section = history.state?.section === 'professions' && globalThis.ProfessionGuide?.hasProfession(history.state?.profession) ? 'professions' : 'quests';
  if (state.section === 'professions') {
    state.profession = history.state.profession;
    globalThis.ProfessionGuide.filterItem(state.profession, history.state.itemId);
  }
  const zone = profileList(history.state?.zone);
  if (hasDrops(zone) || hasMap(zone) || state.quests.some(quest => quest.zone === zone)) state.zone = zone;
  state.view = supportsView(state.zone, history.state?.view) ? history.state.view : 'quests';
}

function revealQuest(id, zone, updateHistory = true) {
  const quest = state.quests.find(item => item.id === id && item.zone === zone);
  if (!quest) return false;
  state.section = 'quests';
  state.zone = quest.zone;
  state.view = 'quests';
  state.expanded.add(`${quest.zone}:${quest.id}`);
  $('#search').value = '';
  $('#status').value = 'all';
  if (updateHistory && location.hash !== questHash(quest)) {
    history.pushState({ zone: quest.zone, view: 'quests' }, '', questHash(quest));
  } else {
    history.replaceState({ zone: quest.zone, view: 'quests' }, '', location.href);
  }
  render();
  const row = document.getElementById(questElementID(quest));
  row?.scrollIntoView({ block: 'center' });
  row?.querySelector('.quest-toggle')?.focus({ preventScroll: true });
  return true;
}

function revealHashRoute() {
  if (location.hash === libraryRoute) {
    selectLibrary();
    return true;
  }
  if (isBiSRoute()) {
    selectBiS();
    return true;
  }
  const params = new URLSearchParams(location.hash.slice(1));
  if (selectProfession(params.get('profession'), false, params.get('item'))) return true;
  const className = params.get('class');
  const zone = params.get('zone');
  const id = params.get('id');
  const classRoute = classLists.includes(className) ? className : tierLists.includes(zone) ? zone : null;
  if (state.loaded && classRoute) {
    const list = profileList(classRoute);
    if (list !== classRoute) {
      const target = state.quests.find(quest => quest.id === id && quest.zone === list);
      history.replaceState(history.state, '', target ? questHash(target) : viewURL(list, 'quests'));
    }
    if (!revealQuest(id, list, false)) selectZone(list, false);
    return true;
  }
  const view = params.get('view');
  if (view !== 'quests' && supportsView(zone, view)) {
    state.section = 'quests';
    state.zone = zone;
    state.view = view;
    history.replaceState({ zone: state.zone, view: state.view }, '', location.href);
    render();
    return true;
  }
  if (revealQuest(id, zone, false)) return true;
  if (id && hasDrops(zone)) {
    const activeTier = tierList(activeClass());
    const moved = state.quests.find(quest => quest.id === id && quest.zone === activeTier);
    if (moved) {
      history.replaceState(history.state, '', questHash(moved));
      return revealQuest(id, activeTier, false);
    }
  }
  if (state.loaded && questLists.includes(zone)) {
    if (id) history.replaceState(history.state, '', `#${new URLSearchParams({ zone })}`);
    selectZone(zone, false);
    return true;
  }
  return false;
}

function buildForwardLinks(quests) {
  const links = new Map();
  for (const quest of quests) {
    for (const [backward, forward] of [['prerequisites', 'unlocks'], ['previousQuests', 'later']]) {
      for (const reference of quest[backward] || []) {
        if (!links.has(reference.id)) links.set(reference.id, { unlocks: [], later: [] });
        const following = links.get(reference.id)[forward];
        if (!following.some(item => item.id === quest.id)) {
          following.push({ id: quest.id, name: quest.name, relation: reference.relation, evidence: reference.evidence });
        }
      }
    }
  }
  return links;
}

function referenceRow(quest) {
  const following = state.forwardLinks.get(quest.id);
  const groups = [
    ['Prerequisites', quest.prerequisites || []],
    ['Earlier in chain', quest.previousQuests || []],
    ['Unlocks', following?.unlocks || []],
    ['Later in chain', following?.later?.filter(reference => !following.unlocks?.some(next => next.id === reference.id)) || []],
  ].filter(([, references]) => references.length);
  if (!groups.length) return null;
  const row = document.createElement('tr');
  row.className = 'quest-references';
  row.classList.toggle('completed', quest.repeatable !== true && state.completed.has(quest.id));
  row.id = `${questElementID(quest)}-references`;
  row.hidden = !state.expanded.has(`${quest.zone}:${quest.id}`);
  const content = document.createElement('td');
  content.colSpan = 8;
  for (const [heading, references] of groups) {
    const section = document.createElement('section');
    section.className = 'quest-reference-group';
    section.setAttribute('aria-label', heading);
    const title = document.createElement('h2');
    title.textContent = heading;
    const list = document.createElement('ul');
    for (const reference of references) {
      const matches = state.quests.filter(item => item.id === reference.id);
      const target = matches.find(item => item.zone === (reference.zone || quest.zone))
        || (isOutdoorZone(quest.zone) && matches.find(item => isOutdoorZone(item.zone)))
        || matches[0];
      const item = document.createElement('li');
      const status = document.createElement('span');
      const repeatable = target?.repeatable === true;
      const completed = !repeatable && state.completed.has(reference.id);
      status.className = 'reference-status';
      status.textContent = repeatable ? '↻' : completed ? '✓' : '○';
      status.setAttribute('role', 'img');
      status.setAttribute('aria-label', repeatable ? 'Repeatable' : completed ? 'Completed' : 'Not marked complete');
      const link = document.createElement('a');
      if (target) {
        link.href = questHash(target);
        link.textContent = `${target.name}${target.zone !== quest.zone ? ` · ${target.zone}` : ''} (#${target.id})`;
        link.addEventListener('click', event => {
          if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          revealQuest(target.id, target.zone);
        });
      } else {
        link.href = `https://foreverdb.net/quest/${reference.id}`;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = `${reference.name} (#${reference.id}) ↗`;
        link.title = 'View quest guide on ForeverDB';
      }
      if (reference.relation === 'Offered after') {
        link.append(' · observed order');
        link.title = 'Sequence observed by players; a mandatory prerequisite is not confirmed.';
      } else if (reference.evidence === 'community') {
        link.append(' · player report');
        link.title = 'Prerequisite from a player report; its source is recorded in the research notes.';
      }
      item.append(status, link);
      list.append(item);
    }
    section.append(title, list);
    content.append(section);
  }
  row.append(content);
  return row;
}

function render() {
  renderZoneNavigation();
  $('#enemies-panel').hidden = state.section !== 'quests' || state.view !== 'enemies' || !supportsView(state.zone, 'enemies');
  $('#bis-panel').hidden = state.section !== 'bis';
  $('#library-panel').hidden = state.section !== 'library';
  if (state.section !== 'professions') globalThis.ProfessionGuide?.hide();
  if (state.section !== 'quests') {
    $('#quest-panel').hidden = true;
    $('#views').hidden = true;
    $('.progress-block').hidden = true;
    globalThis.DungeonDrops?.hide();
    globalThis.ZoneMap?.hide();
    if (state.section === 'library') LibraryBooks.show();
    else if (state.section === 'bis') RogueBiS.show(state.raidBiS);
    else globalThis.ProfessionGuide.show(state.profession);
    return;
  }
  const zoneQuests = state.quests.filter(quest => quest.zone === state.zone);
  const progress = completionCounts(zoneQuests);
  $('#progress-text').textContent = `${progress.completed} / ${progress.total} completed`;
  $('#progress').max = progress.total || 1;
  $('#progress').value = progress.completed;

  const instance = hasDrops(state.zone);
  const map = hasMap(state.zone);
  if (!supportsView(state.zone, state.view)) state.view = 'quests';
  $('#views').hidden = !instance && !map;
  document.querySelectorAll('[data-view]').forEach(button => {
    button.hidden = !supportsView(state.zone, button.dataset.view);
    button.setAttribute('aria-pressed', String(button.dataset.view === state.view));
  });
  $('#quest-panel').hidden = state.view !== 'quests';
  $('.progress-block').hidden = state.view !== 'quests';
  const showMap = state.view === 'map' || state.view === 'whipper-roots';
  if (!showMap) globalThis.ZoneMap?.hide();
  if (state.view !== 'drops') globalThis.DungeonDrops?.hide();
  if (state.view === 'enemies') {
    globalThis.EnemyGuide.show(state.zone);
    return;
  }
  if (state.view === 'drops') {
    globalThis.DungeonDrops.show(state.zone);
    return;
  }
  if (showMap) {
    globalThis.ZoneMap.show(state.zone, {
      quests: state.quests, completed: state.completed, onQuest: revealQuest,
      onlyLayer: state.view === 'whipper-roots' ? 'whipper-root' : null,
    });
    return;
  }

  const search = $('#search').value.trim().toLocaleLowerCase();
  const status = $('#status').value;
  const isTierChain = tierLists.includes(state.zone);
  const showsChainOrder = !chainOrder.hidden;
  if (isTierChain !== showsChainOrder) {
    if (isTierChain) zoneSort = sortControl.value;
    chainOrder.hidden = !isTierChain;
    sortControl.value = isTierChain ? 'chain' : zoneSort;
  }
  const visible = zoneQuests.filter(quest => {
    const repeatable = quest.repeatable === true;
    const completed = state.completed.has(quest.id);
    return (status === 'all' || (!repeatable && completed === (status === 'completed'))) &&
      (!search || [quest.name, quest.stage, quest.id, quest.level, quest.giver, quest.area, quest.coordinates, quest.objective, repeatable ? 'repeatable' : ''].join(' ').toLocaleLowerCase().includes(search));
  });
  const sort = sortControl.value;
  if (sort !== 'chain') visible.sort((a, b) => sort === 'level' ? a.level - b.level : sort === 'level-desc' ? b.level - a.level : a[sort].localeCompare(b[sort]));
  const fragment = document.createDocumentFragment();
  for (const quest of visible) {
    const repeatable = quest.repeatable === true;
    const completed = !repeatable && state.completed.has(quest.id);
    const row = document.createElement('tr');
    const rowKey = `${quest.zone}:${quest.id}`;
    row.className = 'quest-row';
    row.id = questElementID(quest);
    const references = referenceRow(quest);
    row.classList.toggle('expanded', state.expanded.has(rowKey));
    row.classList.toggle('completed', completed);
    const checkCell = document.createElement('td');
    checkCell.className = 'check';
    if (repeatable) {
      const icon = document.createElement('span');
      icon.className = 'repeatable-icon';
      icon.textContent = '↻';
      icon.title = 'Repeatable quest';
      icon.setAttribute('role', 'img');
      icon.setAttribute('aria-label', 'Repeatable quest');
      checkCell.append(icon);
    } else {
      const check = document.createElement('input');
      check.type = 'checkbox';
      check.checked = completed;
      check.disabled = !state.storageReady;
      check.dataset.id = quest.id;
      check.setAttribute('aria-label', `Completed: ${quest.name}${quest.stage ? `, ${quest.stage}` : ''} (ID ${quest.id})`);
      check.addEventListener('change', () => toggleQuest(quest.id, check.checked));
      checkCell.append(check);
    }
    const name = cell('', 'quest');
    name.replaceChildren();
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'quest-toggle';
    toggle.dataset.id = quest.id;
    toggle.setAttribute('aria-expanded', String(state.expanded.has(rowKey)));
    if (references) toggle.setAttribute('aria-controls', references.id);
    toggle.addEventListener('click', () => {
      if (state.expanded.has(rowKey)) state.expanded.delete(rowKey);
      else state.expanded.add(rowKey);
      row.classList.toggle('expanded', state.expanded.has(rowKey));
      toggle.setAttribute('aria-expanded', String(state.expanded.has(rowKey)));
      if (references) references.hidden = !state.expanded.has(rowKey);
    });
    const label = document.createElement('span');
    label.className = 'quest-label';
    toggle.title = quest.name;
    const title = document.createElement('span');
    title.className = 'quest-name';
    title.textContent = quest.name;
    label.append(title);
    if (quest.stage) {
      const stage = document.createElement('span');
      stage.className = 'stage'; stage.textContent = quest.stage; label.append(stage);
    }
    if (quest.requiresProfession) {
      const { name, minSkill, specialization } = quest.requiresProfession;
      const requirement = document.createElement('span');
      requirement.className = 'stage';
      requirement.textContent = `Requires ${specialization ? specialization + ' ' : ''}${name}${minSkill ? ' ' + minSkill : ''}`;
      label.append(requirement);
    }
    toggle.append(label);
    name.append(toggle);
    const level = cell('', 'level-cell');
    level.replaceChildren();
    const badge = document.createElement('span');
    badge.className = 'level'; badge.textContent = quest.level;
    badge.setAttribute('aria-label', `Level ${quest.level}`); level.append(badge);
    row.append(checkCell, name, level, cell(quest.giver, 'giver', 'Quest giver / start'), cell(quest.area, 'area', 'Area'), cell(quest.coordinates, 'coordinates', 'Coordinates'), cell(quest.objective, 'objective', 'Objective'), cell(quest.id, 'quest-id', 'ID'));
    fragment.append(row);
    if (references) fragment.append(references);
  }
  const focusedID = document.activeElement?.dataset.id;
  const focusedType = document.activeElement?.tagName === 'BUTTON' ? 'button' : 'input';
  rows.replaceChildren(fragment);
  if (focusedID) rows.querySelector(`${focusedType}[data-id="${focusedID}"]`)?.focus({ preventScroll: true });
  $('#empty').hidden = visible.length > 0 || !state.loaded;
  $('#empty').textContent = instance && !zoneQuests.length
    ? 'No quests recorded for this character in this instance.'
    : 'No quests match your filters.';
  const repeatables = visible.filter(quest => quest.repeatable === true).length;
  const visibleTotal = completionCounts(visible).total;
  const alternatives = visible.length - repeatables - visibleTotal;
  const countLabel = isTierChain ? 'steps' : 'quests';
  $('#result-count').textContent = `${visibleTotal} of ${progress.total} ${countLabel}${repeatables ? ` · ${repeatables} repeatable` : ''}${alternatives ? ` · ${alternatives} alternate versions` : ''}`;
}

function readQuestProgress() {
  clearTimeout(saveTimer);
  try {
    state.completed = QuestProgress.load();
    state.storageReady = true;
    $('#save-state').textContent = 'Saved in this browser';
    $('#error').hidden = true;
  } catch {
    state.completed = new Set();
    state.storageReady = false;
    $('#save-state').textContent = 'Progress unavailable';
    $('#error').textContent = 'Could not read saved quests for this character. Check browser storage or select another character.';
    $('#error').hidden = false;
  }
}

function toggleQuest(id, completed) {
  clearTimeout(saveTimer);
  $('#error').hidden = true;
  try {
    // Read again so another open tab's progress is preserved.
    const next = QuestProgress.load();
    if (completed) next.add(id); else next.delete(id);
    QuestProgress.save(next);
    state.completed = next;
    $('#save-state').textContent = 'Saved';
    saveTimer = setTimeout(() => { $('#save-state').textContent = 'Saved in this browser'; }, 2000);
  } catch {
    $('#error').textContent = 'Could not save this change. Your previous status was restored. Allow browser storage for this site and try again.';
    $('#error').hidden = false;
    $('#save-state').textContent = 'Change not saved';
  }
  render();
  rows.querySelector(`input[data-id="${id}"]`)?.focus({ preventScroll: true });
}

characterSelect.addEventListener('change', () => {
  try {
    CharacterSelection.select(characterSelect.value);
    $('#character-error').hidden = true;
  } catch {
    characterSelect.value = CharacterSelection.active;
    $('#character-error').hidden = false;
    return;
  }
  readCharacterRace();
  $('#race-error').hidden = true;
  readQuestProfessions();
  $('#quest-profession-error').hidden = true;
  if (state.loaded) {
    loadProfileQuests();
    readQuestProgress();
    const zone = profileList(state.zone);
    if (state.section === 'quests' && zone !== state.zone) {
      history.replaceState(history.state, '', viewURL(zone, 'quests'));
      selectZone(zone, false);
      return;
    }
    state.zone = zone;
  }
  if (state.loaded || state.section !== 'quests') render();
});

raceSelect.addEventListener('change', () => {
  const error = $('#race-error');
  try {
    CharacterRace.save(raceSelect.value);
    error.hidden = true;
  } catch {
    raceSelect.value = CharacterRace.load();
    error.hidden = false;
    return;
  }
  if (state.loaded) {
    loadProfileQuests();
    render();
  }
});

questProfessionPanel.addEventListener('change', () => {
  const error = $('#quest-profession-error');
  try {
    const settings = {
      leatherworking: leatherworkingSelect.value,
      enabled: questProfessionToggles.filter(input => input.checked).map(input => input.value),
    };
    QuestProfessions.save(settings);
    questProfessions = settings;
    error.hidden = true;
  } catch {
    readQuestProfessions();
    error.hidden = false;
    return;
  }
  if (state.loaded) {
    loadProfileQuests();
    render();
  }
});

libraryTab.addEventListener('click', selectLibrary);
bisTab.addEventListener('click', () => selectBiS(false));
raidBisTab.addEventListener('click', () => selectBiS(true));
$('#zone-navigation').addEventListener('click', event => {
  const toggle = event.target.closest('[data-zone-group]');
  if (toggle && (state.loaded || toggle.dataset.zoneGroup === 'professions')) {
    navigation.open = navigation.open === toggle.dataset.zoneGroup ? null : toggle.dataset.zoneGroup;
    renderZoneNavigation();
  }
  const button = event.target.closest('button[data-zone]');
  if (button) selectZone(button.dataset.zone);
  const profession = event.target.closest('button[data-profession]');
  if (profession && selectProfession(profession.dataset.profession)) $('[data-zone-group="professions"]').focus({ preventScroll: true });
});
$('#zone-navigation').addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !navigation.open) return;
  event.preventDefault();
  const group = navigation.open;
  navigation.open = null;
  renderZoneNavigation();
  $(`[data-zone-group="${group}"]`).focus({ preventScroll: true });
});
$('#views').addEventListener('click', event => {
  const button = event.target.closest('button[data-view]');
  if (!button || state.section !== 'quests' || !supportsView(state.zone, button.dataset.view)) return;
  state.view = button.dataset.view;
  history.pushState({ zone: state.zone, view: state.view }, '', viewURL(state.zone, state.view));
  render();
});
$('#search').addEventListener('input', render);
$('#status').addEventListener('change', render);
$('#sort').addEventListener('change', render);

renderZoneNavigation();
// Reference panels load independently of the quest list and its saves.
if (location.hash === libraryRoute) selectLibrary();
else if (isBiSRoute()) selectBiS();
else selectProfession(new URLSearchParams(location.hash.slice(1)).get('profession'), false, new URLSearchParams(location.hash.slice(1)).get('item'));

try {
  const response = await fetch('./data/quests.json', { cache: 'no-store' });
  if (!response.ok) throw new Error('Quest data unavailable');
  const quests = await response.json();
  const stringFields = ['id', 'zone', 'name', 'stage', 'giver', 'coordinates', 'area', 'objective'];
  if (!Array.isArray(quests) || !quests.every(quest => quest &&
    stringFields.every(key => typeof quest[key] === 'string') &&
    /^\d+$/.test(quest.id) && Number.isInteger(quest.level) && quest.level >= 0 &&
    (quest.classes === undefined || (Array.isArray(quest.classes) && quest.classes.every(name => classLists.includes(name)))) &&
    (quest.races === undefined || (Array.isArray(quest.races) && quest.races.length > 0 &&
      quest.races.every(race => CharacterRace.names.includes(race)))) &&
    validQuestProfession(quest.requiresProfession) &&
    ['prerequisites', 'previousQuests'].every(key => quest[key] === undefined ||
      (Array.isArray(quest[key]) && quest[key].every(reference => reference &&
        typeof reference.id === 'string' && /^\d+$/.test(reference.id) &&
        reference.id !== quest.id && typeof reference.name === 'string'))))) {
    throw new Error('Invalid quest data');
  }
  // Keep the original quest ID for progress shared with a raid.
  questCatalog = quests.flatMap(quest => {
    const raid = quest.attunementFor ?? quest.relatedRaid;
    return raids.includes(raid) ? [quest, { ...quest, zone: raid }] : [quest];
  });
  loadProfileQuests();
  state.loaded = true;
  readQuestProgress();
  if (!revealHashRoute()) {
    restoreHistoryView();
    history.replaceState({ zone: state.zone, view: state.view }, '', location.href);
    render();
  }
} catch {
  $('#progress-text').textContent = 'Quests unavailable';
  $('#save-state').textContent = '';
  $('#error').textContent = location.protocol === 'file:'
    ? 'Open the GitHub Pages website to load quests.'
    : 'Could not load quests. Reload the page and check data/quests.json.';
  $('#error').hidden = false;
}

window.addEventListener('storage', event => {
  const raceChanged = event.key === CharacterRace.key || event.key === null;
  const professionsChanged = event.key === QuestProfessions.key || event.key === null;
  if (raceChanged) readCharacterRace();
  if (professionsChanged) readQuestProfessions();
  if (!state.loaded) return;
  if (raceChanged || professionsChanged) loadProfileQuests();
  const progressChanged = event.key === QuestProgress.key || event.key === null;
  if (progressChanged) readQuestProgress();
  if (raceChanged || professionsChanged || progressChanged) render();
});

window.addEventListener('hashchange', () => {
  if (state.loaded || location.hash === libraryRoute || isBiSRoute() || globalThis.ProfessionGuide?.hasProfession(new URLSearchParams(location.hash.slice(1)).get('profession'))) revealHashRoute();
});
window.addEventListener('popstate', () => {
  if (revealHashRoute() || !state.loaded) return;
  restoreHistoryView();
  render();
});
})();
