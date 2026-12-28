(() => {
'use strict';
const colors = ['Orange', 'Yellow', 'Green', 'Grey'];
const skillColorOrder = ['orange', 'yellow', 'green', 'grey', 'red', 'unknown'];
const bindingLabels = new Map([
  ['boe', ['BoE', 'Binds when equipped']],
  ['bop', ['BoP', 'Binds when picked up']],
  ['unbound', ['Unbound', 'Unbound']],
]);
const normalizeSearch = text => text.toLowerCase().replaceAll('’', "'");
function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function cell(label) {
  const node = element('td');
  node.dataset.label = label;
  return node;
}

function reference(text, path) {
  const link = element('a', '', text);
  link.href = new URL(path, 'https://foreverdb.net/');
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

function detail(text) {
  return element('span', 'recipe-detail', text);
}

function colorAtSkill({ learn, orange, yellow, green, grey }, skill) {
  if (!Number.isFinite(learn)) return 'unknown';
  if (skill < learn) return 'red';
  if (Number.isFinite(grey) && skill >= grey) return 'grey';
  if (Number.isFinite(green) && skill >= green && skill < grey) return 'green';
  if (Number.isFinite(yellow) && skill >= yellow && skill < green) return 'yellow';
  if (Number.isFinite(orange) && skill >= orange && skill < yellow) return 'orange';
  return 'unknown';
}

function sourceList(sources, sourceLabels) {
  const list = element('ul');
  for (const source of sources) {
    const line = element('li');
    const label = sourceLabels[source.type];
    const text = source.name ? `${label} · ${source.name}` : label;
    line.append(source.path ? reference(text, source.path) : text);
    if (source.location) line.append(` · ${source.location}`);
    if (source.evidence === 'classic') line.append(' (Classic reference)');
    if (source.evidence === 'community') line.append(' (Community reference)');
    if (source.requirements) line.append(detail(source.requirements));
    list.append(line);
  }
  return list;
}

function appendSources(container, sources, sourceLabels) {
  if (!sources.length) return;
  container.append(sourceList(sources.slice(0, 2), sourceLabels));
  if (sources.length > 2) {
    const more = element('details');
    const remaining = sources.length - 2;
    more.append(element('summary', '', `${remaining} more ${remaining === 1 ? 'source' : 'sources'}`),
      sourceList(sources.slice(2), sourceLabels));
    container.append(more);
  }
}

function createRecipeGuide(profession, slug, progress) {
  const $ = part => document.getElementById(`${slug}-${part}`);
  const panel = $('panel');
  const search = $('search');
  const collectionFilter = $('collection');
  const skillFilter = $('skill');
  const colorFilter = $('skill-color');
  const skillError = $('skill-error');
  const rangeMin = $('range-min');
  const rangeMax = $('range-max');
  const rangeError = $('range-error');
  const sourceFilter = $('source');
  const rows = $('rows');
  const count = $('result-count');
  const empty = $('empty');
  const error = $('error');
  const saveError = $('save-error');
  const cooking = profession === 'Cooking';
  const showEffects = cooking || profession === 'Alchemy';
  const stationFilter = $('station');
  const sourceLabels = {
    automatic: `Learned with Apprentice ${profession}`,
    trainer: 'Trainer',
    vendor: 'Vendor',
    drop: 'Drop',
    quest: 'Quest',
    object: 'World object',
    fishing: 'Fishing',
    craft: 'Crafted',
    unknown: 'Source unverified',
  };
  let entries;
  let pending;
  let version = 0;
  let sortedAt = null;
  let knownRecipes = new Set();
  let progressReady = false;
  let ingredientFilter = '';
  let ingredientLinks = new Map();

  function recipeRow(recipe, linksByItem) {
    const row = element('tr');
    const id = String(recipe.spellId);
    row.dataset.recipeId = id;
    const name = cell('Recipe');
    const heading = element('div', 'recipe-heading');
    const known = element('label', 'recipe-known');
    const checkbox = element('input');
    checkbox.type = 'checkbox';
    checkbox.dataset.knownRecipe = id;
    known.append(checkbox, element('span', 'sr-only', `Known recipe: ${recipe.name}`));
    const description = element('div');
    const recipePath = cooking && !recipe.hiddenProduct ? `item=${recipe.itemId}` : `spell=${recipe.spellId}`;
    const recipeLink = reference(recipe.name, cooking ? `https://www.wowhead.com/forever/${recipePath}` : `spell/${recipe.spellId}`);
    recipeLink.className = 'recipe-link';
    description.append(recipeLink);
    if (recipe.yield > 1) description.append(` ×${recipe.yield}`);
    const binding = bindingLabels.get(recipe.binding);
    if (binding) {
      const link = reference(binding[0], `item/${recipe.itemId}`);
      link.className = 'recipe-detail';
      link.title = binding[1];
      link.setAttribute('aria-label', `Crafted item: ${recipe.name}, ${binding[1]}`);
      description.append(link);
    } else if (Object.hasOwn(recipe, 'binding')) {
      description.append(detail('Binding unverified'));
    } else if (!cooking) {
      const link = reference('Crafted item', `item/${recipe.itemId}`);
      link.className = 'recipe-detail';
      link.setAttribute('aria-label', `Crafted item: ${recipe.name}`);
      description.append(link);
    }
    if (recipe.requiredLevel) description.append(detail(`Character level ${recipe.requiredLevel}`));
    if (recipe.station && recipe.station !== 'Cooking Fire') description.append(detail(`Requires ${recipe.station}`));
    if (recipe.availability) {
      const availability = detail(recipe.availability);
      availability.classList.add('recipe-availability');
      description.append(availability);
    }
    heading.append(known, description);
    name.append(heading);

    const ingredients = cell('Ingredients per craft');
    const materials = element('ul');
    for (const ingredient of recipe.ingredients) {
      const line = element('li');
      const link = reference(ingredient.name, cooking
        ? `https://www.wowhead.com/forever/item=${ingredient.itemId}` : `item/${ingredient.itemId}`);
      if (cooking) {
        if (!linksByItem.has(ingredient.itemId)) linksByItem.set(ingredient.itemId, []);
        linksByItem.get(ingredient.itemId).push(link);
      }
      line.append(`${ingredient.quantity} × `, link);
      materials.append(line);
    }
    ingredients.append(materials);
    for (const tool of recipe.tools ?? []) ingredients.append(detail(`Tool required · ${tool}`));

    const skill = cell('Skill colors');
    const thresholds = element('dl', 'recipe-colors');
    for (const label of colors) {
      const color = label.toLowerCase();
      const pair = element('div', `recipe-${color}`);
      const skipsOrange = color === 'orange' && recipe.skill.learn !== null &&
        recipe.skill.yellow !== null && recipe.skill.learn >= recipe.skill.yellow;
      const value = element('dd', '', skipsOrange ? 'None' : recipe.skill[color] ?? '—');
      if (!skipsOrange && recipe.skill[color] === null) value.setAttribute('aria-label', 'Unknown');
      pair.append(element('dt', '', label), value);
      thresholds.append(pair);
    }
    skill.append(thresholds);
    const classicSkill = recipe.skill.orangeSource === 'classic';
    if (recipe.skill.learn !== null && recipe.skill.learn !== recipe.skill.orange) {
      skill.append(detail(`Learn at ${recipe.skill.learn}${classicSkill ? ' (Classic reference)' : ''}`));
    } else if (classicSkill) {
      skill.append(detail('Learning skill uses a Classic trainer reference'));
    } else if (showEffects && recipe.skill.learn === null) {
      skill.append(detail('Learning skill unverified'));
    }
    const currentColor = detail('');
    currentColor.hidden = true;
    skill.append(currentColor);

    const acquisition = cell('Learn from');
    for (const pattern of recipe.patterns) {
      const line = element('div', 'recipe-pattern');
      line.append(reference(pattern.name, cooking
        ? `https://www.wowhead.com/forever/item=${pattern.itemId}` : `item/${pattern.itemId}`));
      if (recipe.patterns.length > 1) {
        appendSources(line, recipe.sources.filter(source => source.patternId === pattern.itemId), sourceLabels);
      }
      acquisition.append(line);
    }
    appendSources(acquisition, recipe.patterns.length > 1 ? recipe.sources.filter(source => !source.patternId) : recipe.sources, sourceLabels);
    row.append(name, ingredients, skill);
    if (showEffects) {
      const effect = cell('Effect');
      effect.textContent = recipe.effect || '—';
      for (const text of recipe.effectDetails ?? []) effect.append(detail(text));
      row.append(effect);
    }
    row.append(acquisition);
    return { row, checkbox, currentColor };
  }

  async function load() {
    if (entries) return;
    if (!pending) pending = (async () => {
      const response = await fetch(`./data/professions/${slug}.json`, { cache: 'no-store' });
      if (!response.ok) throw new Error(`${profession} unavailable`);
      const data = await response.json();
      if (data?.profession !== profession || !Array.isArray(data.recipes) || !data.recipes.length) {
        throw new Error(`Invalid ${profession} data`);
      }
      const linksByItem = new Map();
      const recipes = data.recipes.map(recipe => ({
        recipe,
        ...recipeRow(recipe, linksByItem),
        terms: normalizeSearch([
          recipe.name, recipe.spellId, recipe.itemId, recipe.station, recipe.availability, recipe.effect,
          ...(recipe.effectDetails ?? []), ...(recipe.tools ?? []),
          ...(bindingLabels.get(recipe.binding) ?? (Object.hasOwn(recipe, 'binding') ? ['binding unverified'] : [])),
          ...recipe.ingredients.flatMap(item => [item.name, item.itemId]),
          ...recipe.patterns.flatMap(item => [item.name, item.itemId]),
          ...recipe.sources.flatMap(source => [sourceLabels[source.type], source.name, source.location, source.requirements]),
        ].filter(Boolean).join(' ')),
      }));
      rows.replaceChildren(...recipes.map(entry => entry.row));
      entries = recipes;
      ingredientLinks = linksByItem;
    })().finally(() => { pending = null; });
    await pending;
  }

  function render() {
    if (panel.hidden || !entries) return;
    const terms = normalizeSearch(search.value.trim()).split(/\s+/).filter(Boolean);
    const collection = progressReady ? collectionFilter.value : '';
    const currentSkill = skillFilter.valueAsNumber;
    const hasSkill = Number.isFinite(currentSkill);
    const colorMode = colorFilter.value;
    const skillMessage = !skillFilter.validity.valid || (colorMode && !hasSkill)
      ? `Enter a whole skill level from ${skillFilter.min} to ${skillFilter.max}.` : '';
    skillError.textContent = skillMessage;
    skillError.hidden = !skillMessage;
    const minLearn = rangeMin?.valueAsNumber;
    const maxGrey = rangeMax?.valueAsNumber;
    let rangeMessage = '';
    if ((rangeMin && !rangeMin.validity.valid) || (rangeMax && !rangeMax.validity.valid)) {
      rangeMessage = 'Enter whole skill values of 1 or higher.';
    } else if (minLearn > maxGrey) {
      rangeMessage = 'Maximum grey skill must be at least the minimum learn skill.';
    }
    if (rangeError) {
      rangeError.textContent = rangeMessage;
      rangeError.hidden = !rangeMessage;
    }
    const source = sourceFilter.value;
    const station = stationFilter?.value;
    const sortAt = colorMode === 'sort' && !skillMessage ? currentSkill : null;
    const reorder = sortAt !== sortedAt;
    const groups = reorder && sortAt !== null ? new Map(skillColorOrder.map(color => [color, []])) : null;
    let matches = 0;
    let knownCount = 0;
    for (const entry of entries) {
      const { recipe, row, checkbox, currentColor } = entry;
      const known = knownRecipes.has(checkbox.dataset.knownRecipe);
      const { learn, grey } = recipe.skill;
      const color = colorMode && !skillMessage ? colorAtSkill(recipe.skill, currentSkill) : null;
      const matchesSkill = colorMode ? colorMode === 'sort' || color === colorMode
        : !hasSkill || (learn !== null && learn <= currentSkill);
      const show = !skillMessage && !rangeMessage && matchesSkill &&
        (!ingredientFilter || recipe.ingredients.some(ingredient => String(ingredient.itemId) === ingredientFilter)) &&
        (!station || (station === 'camp' ? recipe.campCraft : recipe.station === station)) &&
        (!Number.isFinite(minLearn) || (learn !== null && learn >= minLearn)) &&
        (!Number.isFinite(maxGrey) || (grey !== null && grey <= maxGrey)) &&
        (!source || recipe.sources.some(location => location.type === source)) &&
        (!collection || known === (collection === 'known')) &&
        terms.every(term => entry.terms.includes(term));
      row.hidden = !show;
      checkbox.checked = known;
      checkbox.disabled = !progressReady;
      currentColor.hidden = !show || !color;
      if (show && color) {
        const label = color === 'unknown' ? 'Unknown colour' : color[0].toUpperCase() + color.slice(1);
        currentColor.className = `recipe-detail recipe-${color}`;
        currentColor.textContent = `${label} at ${currentSkill}`;
      }
      if (groups) groups.get(color).push(row);
      if (show) matches++;
      if (known) knownCount++;
    }
    if (reorder) {
      rows.replaceChildren(...(groups ? [...groups.values()].flat() : entries.map(entry => entry.row)));
      sortedAt = sortAt;
    }
    const totals = progressReady ? ` · ${knownCount} known · ${entries.length - knownCount} needed` : '';
    count.textContent = `${matches} of ${entries.length} recipes${totals}`;
    empty.hidden = matches > 0 || Boolean(rangeMessage || skillMessage);
  }

  function readProgress() {
    try {
      knownRecipes = progress.load();
      progressReady = true;
      saveError.hidden = true;
    } catch {
      knownRecipes = new Set();
      progressReady = false;
      saveError.textContent = 'Could not read saved recipes. Allow browser storage for this site and reload to try again.';
      saveError.hidden = false;
    }
    collectionFilter.disabled = !progressReady;
  }

  rows.addEventListener('change', event => {
    const checkbox = event.target.closest('input[data-known-recipe]');
    if (!checkbox || !progressReady) return;
    const id = checkbox.dataset.knownRecipe;
    const hadFocus = document.activeElement === checkbox;
    try {
      // Merge with progress saved by other tabs since this view was rendered.
      const next = progress.load();
      if (checkbox.checked) next.add(id); else next.delete(id);
      progress.save(next);
      knownRecipes = next;
      saveError.hidden = true;
    } catch {
      saveError.textContent = 'Could not save this recipe. Your previous status was restored.';
      saveError.hidden = false;
    }
    render();
    if (hadFocus && checkbox.closest('tr').hidden) {
      (rows.querySelector('tr:not([hidden]) input') ?? collectionFilter).focus();
    }
  });

  async function show() {
    const request = ++version;
    panel.hidden = false;
    error.hidden = true;
    empty.hidden = true;
    readProgress();
    if (!entries) count.textContent = `Loading ${profession}…`;
    const loading = load();
    if (cooking) {
      Promise.all([loading, globalThis.ProfessionGuide.prepareFishingLinks()]).then(() => {
        for (const [itemId, links] of ingredientLinks) {
          if (!globalThis.ProfessionGuide.hasFishingItem(String(itemId))) continue;
          for (const link of links) {
            link.href = `#${new URLSearchParams({ profession: 'Fishing', item: itemId })}`;
            link.removeAttribute('target');
            link.removeAttribute('rel');
            link.title = 'Show Fishing catch locations';
          }
        }
      }).catch(() => {});
    }
    try {
      await loading;
      if (request === version) {
        if (ingredientFilter) applyIngredientName();
        render();
      }
    } catch {
      if (request !== version) return;
      error.hidden = false;
      count.textContent = `${profession} unavailable`;
    }
  }

  function applyIngredientName() {
    search.value = ingredientLinks.get(Number(ingredientFilter))?.[0].textContent ?? ingredientFilter;
  }

  search.addEventListener('input', () => { ingredientFilter = ''; render(); });
  collectionFilter.addEventListener('change', render);
  skillFilter.addEventListener('input', render);
  colorFilter.addEventListener('change', render);
  rangeMin?.addEventListener('input', render);
  rangeMax?.addEventListener('input', render);
  sourceFilter.addEventListener('change', render);
  stationFilter?.addEventListener('change', render);
  $('retry').addEventListener('click', show);
  window.addEventListener('storage', event => {
    if (panel.hidden || (event.key !== progress.key && event.key !== null)) return;
    readProgress();
    render();
  });
  return Object.freeze({
    show,
    hide: () => { ++version; panel.hidden = true; },
    ...(cooking && {
      prepareLinks: load,
      hasRecipesFor: itemId => ingredientLinks.has(Number(itemId)),
      filterItem: itemId => {
        if (!itemId) {
          if (ingredientFilter) {
            ingredientFilter = '';
            search.value = '';
          }
          return;
        }
        ingredientFilter = itemId;
        for (const filter of [skillFilter, colorFilter, rangeMin, rangeMax, collectionFilter, sourceFilter, stationFilter]) {
          filter.value = '';
        }
        applyIngredientName();
      },
    }),
  });
}

globalThis.LeatherworkingGuide = createRecipeGuide('Leatherworking', 'leatherworking', globalThis.LeatherworkingProgress);
globalThis.FirstAidGuide = createRecipeGuide('First Aid', 'first-aid', globalThis.FirstAidProgress);
globalThis.CookingGuide = createRecipeGuide('Cooking', 'cooking', globalThis.CookingProgress);
globalThis.AlchemyGuide = createRecipeGuide('Alchemy', 'alchemy', globalThis.AlchemyProgress);
})();
