(() => {
  'use strict';
  // Separate projects on the same GitHub Pages domain keep separate saves.
  const directory = location.pathname.slice(0, location.pathname.lastIndexOf('/') + 1);
  const characterKey = `wow-forever:character:v1:${directory}`;
  const characters = new Set(['1', '2', '3']);
  let character = '1';
  try {
    const saved = localStorage.getItem(characterKey);
    if (characters.has(saved)) character = saved;
  } catch {
    // Keep the default selection when storage is unavailable.
  }

  globalThis.CharacterSelection = Object.freeze({
    get active() { return character; },
    select(value) {
      if (!characters.has(value)) throw new RangeError('Unknown character');
      if (value === character) return;
      localStorage.setItem(characterKey, value);
      character = value;
    },
  });

  function progressStore(legacyKey) {
    // Character 1 keeps the existing key so prior saves are available in place.
    const key = () => character === '1' ? legacyKey : `${legacyKey}:character-${character}`;
    return Object.freeze({
      get key() { return key(); },
      load() {
        const raw = localStorage.getItem(key());
        if (raw === null) return new Set();
        const saved = JSON.parse(raw);
        if (!Array.isArray(saved) || !saved.every(id => typeof id === 'string' && /^\d+$/.test(id))) {
          throw new Error('Invalid saved progress.');
        }
        return new Set(saved);
      },
      save(ids) {
        localStorage.setItem(key(), JSON.stringify([...ids].sort()));
      },
    });
  }

  globalThis.QuestProgress = progressStore(`wow-forever:completed:v1:${directory}`);
  globalThis.LeatherworkingProgress = progressStore(`wow-forever:known-leatherworking:v1:${directory}`);
  globalThis.FirstAidProgress = progressStore(`wow-forever:known-first-aid:v1:${directory}`);
  globalThis.CookingProgress = progressStore(`wow-forever:known-cooking:v1:${directory}`);
})();
