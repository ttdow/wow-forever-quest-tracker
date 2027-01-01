(() => {
'use strict';

const $ = part => document.getElementById(`library-${part}`);
const rows = $('rows');
const search = $('search');
const status = $('status');
const progress = LibraryBookProgress;
const normalize = text => text.toLowerCase().replaceAll('’', "'").replace(/[–—]/g, '-');
let books;
let loading = false;
let collected = new Set();
let progressReady = false;

function buildRows(entries) {
  const content = document.createDocumentFragment();
  const books = entries.map(({ id, name, locations }) => {
    const row = document.createElement('tr');
    const title = row.insertCell();
    const label = document.createElement('label');
    label.className = 'library-book';
    const check = document.createElement('input');
    check.type = 'checkbox';
    check.dataset.bookId = id;
    check.setAttribute('aria-label', `Collected ${name}`);
    label.append(check, name);
    title.append(label);

    const places = row.insertCell();
    for (const { zone, area, coordinates, note } of locations) {
      const place = document.createElement('div');
      place.className = 'library-location';
      const zoneName = document.createElement('strong');
      zoneName.textContent = zone;
      const directions = document.createElement('span');
      directions.className = 'library-location-note';
      directions.textContent = note;
      place.append(zoneName, ` · ${area} (${coordinates})`, directions);
      places.append(place);
    }
    content.append(row);
    const text = [name, id, ...locations.flatMap(location => Object.values(location))].join(' ');
    return { id, row, check, text: normalize(text) };
  });
  rows.replaceChildren(content);
  return books;
}

function render() {
  if (!books) return;
  const query = normalize(search.value.trim());
  let count = 0;
  let visible = 0;
  for (const { id, row, check, text } of books) {
    const checked = collected.has(id);
    if (checked) count++;
    check.checked = checked;
    check.disabled = !progressReady;
    row.hidden = !text.includes(query) || (status.value === 'missing' && checked) ||
      (status.value === 'collected' && !checked);
    if (!row.hidden) visible++;
  }
  $('progress').textContent = progressReady ? `${count} / ${books.length} collected` : 'Progress unavailable';
  $('result-count').textContent = `${visible} of ${books.length} books shown`;
  $('empty').hidden = visible > 0;
}

function showSaveError(message = '') {
  const error = $('save-error');
  error.textContent = message;
  error.hidden = !message;
}

function refreshProgress() {
  try {
    collected = progress.load();
    progressReady = true;
    showSaveError();
  } catch {
    collected = new Set();
    progressReady = false;
    showSaveError('Could not read saved books for this character. Check browser storage or select another character.');
  }
  render();
}

async function show() {
  if (books) {
    refreshProgress();
    return;
  }
  if (loading) return;
  loading = true;
  $('progress').textContent = 'Loading books…';
  $('load-error').hidden = true;
  try {
    const response = await fetch('./data/library-books.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('Library books unavailable');
    const entries = await response.json();
    const hasText = value => typeof value === 'string' && value.trim() !== '';
    if (!Array.isArray(entries) || !entries.length || !entries.every(book => book &&
      typeof book.id === 'string' && /^\d+$/.test(book.id) && hasText(book.name) &&
      Array.isArray(book.locations) && book.locations.length && book.locations.every(location =>
        location && ['zone', 'area', 'coordinates', 'note'].every(key => hasText(location[key])))) ||
      new Set(entries.map(book => book.id)).size !== entries.length) throw new Error('Invalid library book data');
    books = buildRows(entries);
    $('table-wrap').hidden = false;
    refreshProgress();
  } catch {
    $('progress').textContent = '';
    $('load-error').hidden = false;
  } finally {
    loading = false;
  }
}

rows.addEventListener('change', event => {
  const check = event.target.closest('input[data-book-id]');
  if (!check || !progressReady) return;
  const id = check.dataset.bookId;
  try {
    const next = progress.load();
    if (check.checked) next.add(id);
    else next.delete(id);
    progress.save(next);
    collected = next;
    showSaveError();
  } catch {
    showSaveError('Could not save this change. Check that browser storage is available.');
  }
  render();
  if (check.closest('tr').hidden) status.focus({ preventScroll: true });
});

search.addEventListener('input', render);
status.addEventListener('change', render);
$('retry').addEventListener('click', show);
window.addEventListener('storage', event => {
  if (!$('panel').hidden && (event.key === progress.key || event.key === null)) refreshProgress();
});
globalThis.LibraryBooks = Object.freeze({ show });
})();
