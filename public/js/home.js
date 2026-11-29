import { api, fill, itemCard, loadCategories, run } from './api.js';

const form = document.querySelector('#search');

async function loadItems() {
  const params = new URLSearchParams(new FormData(form));
  const items = await api(`/items?${params}`);
  fill('#items', items.map((item) => itemCard(item)), 'No items match your search.');
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  run(loadItems);
});
form.addEventListener('change', () => run(loadItems));

run(async () => {
  await loadCategories(form.elements.category);
  await loadItems();
});
