(() => {
  'use strict';
  // Separate projects on the same GitHub Pages domain keep separate saves.
  const directory = location.pathname.slice(0, location.pathname.lastIndexOf('/') + 1);
  const characterKey = `wow-forever:character:v1:${directory}`;
  const characters = Object.freeze({ '1': 'Rogue', '2': 'Warrior', '3': 'Shaman', '4': 'Rogue' });
  let character = '1';
  try {
    const saved = localStorage.getItem(characterKey);
    if (Object.hasOwn(characters, saved)) character = saved;
  } catch {
    // Keep the default selection when storage is unavailable.
  }

  globalThis.CharacterSelection = Object.freeze({
    get active() { return character; },
    get className() { return characters[character]; },
    select(value) {
      if (typeof value !== 'string' || !Object.hasOwn(characters, value)) throw new RangeError('Unknown character');
      if (value === character) return;
      localStorage.setItem(characterKey, value);
      character = value;
    },
  });

  const allianceRaces = Object.freeze(['Human', 'Dwarf', 'Night Elf', 'Gnome', 'Skyborne']);
  const shamanRaces = Object.freeze(['Dwarf']);
  const allowedRaces = () => characters[character] === 'Shaman' ? shamanRaces : allianceRaces;
  const characterRaceKey = () => `wow-forever:race:v1:${directory}:character-${character}`;
  const validRace = race => race === '' || allowedRaces().includes(race);

  globalThis.CharacterRace = Object.freeze({
    names: allianceRaces,
    get options() { return allowedRaces(); },
    get key() { return characterRaceKey(); },
    load() {
      try {
        const saved = localStorage.getItem(characterRaceKey());
        if (validRace(saved)) return saved;
      } catch {
        // Use the profile's default when storage is unavailable.
      }
      return character === '4' ? 'Gnome' : '';
    },
    save(race) {
      if (!validRace(race)) throw new RangeError('Unknown race for this character');
      localStorage.setItem(characterRaceKey(), race);
    },
  });

  const defaultQuestProfessions = Object.freeze(['Skinning', 'Cooking', 'Fishing', 'First Aid']);
  const questProfessionNames = Object.freeze([...defaultQuestProfessions, 'Alchemy', 'Herbalism']);
  const leatherworkingSpecializations = Object.freeze(['Tribal', 'Elemental', 'Dragonscale']);
  const questProfessionKey = () => `wow-forever:quest-professions:v1:${directory}:character-${character}`;

  function validateQuestProfessions(settings) {
    if (!settings || !['None', 'Unspecialized', ...leatherworkingSpecializations].includes(settings.leatherworking) ||
      !Array.isArray(settings.enabled) || !settings.enabled.every(name => questProfessionNames.includes(name))) {
      throw new Error('Invalid quest professions.');
    }
    return settings;
  }

  globalThis.QuestProfessions = Object.freeze({
    names: questProfessionNames,
    specializations: leatherworkingSpecializations,
    get key() { return questProfessionKey(); },
    load() {
      try {
        const raw = localStorage.getItem(questProfessionKey());
        if (raw !== null) return validateQuestProfessions(JSON.parse(raw));
      } catch {
        // Use defaults when this profile has no readable settings.
      }
      return { leatherworking: character === '1' ? 'Tribal' : 'None', enabled: [...defaultQuestProfessions] };
    },
    save(settings) {
      localStorage.setItem(questProfessionKey(), JSON.stringify(validateQuestProfessions(settings)));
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
  globalThis.LibraryBookProgress = progressStore(`wow-forever:library-books:v1:${directory}`);
  globalThis.LeatherworkingProgress = progressStore(`wow-forever:known-leatherworking:v1:${directory}`);
  globalThis.FirstAidProgress = progressStore(`wow-forever:known-first-aid:v1:${directory}`);
  globalThis.CookingProgress = progressStore(`wow-forever:known-cooking:v1:${directory}`);
  globalThis.AlchemyProgress = progressStore(`wow-forever:known-alchemy:v1:${directory}`);
})();
