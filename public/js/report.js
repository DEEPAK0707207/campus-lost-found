import { api, loadCategories, requireLogin, run, showMessage } from './api.js';

requireLogin();
const form = document.querySelector('#report');
const editId = new URLSearchParams(location.search).get('id');
const now = new Date();
form.elements.date.max = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

const readAsDataUrl = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = () => reject(new Error('Could not read the image'));
  reader.readAsDataURL(file);
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  run(async () => {
    const body = Object.fromEntries(new FormData(form));
    const file = document.querySelector('#image').files[0];
    if (file) {
      if (file.size > 1_000_000) return showMessage('Image must be under 1 MB', true);
      body.image = await readAsDataUrl(file);
    }
    const item = await api(editId ? `/items/${editId}` : '/items',
      { method: editId ? 'PUT' : 'POST', body });
    location.href = `/item.html?id=${item._id}`;
  });
});

run(async () => {
  await loadCategories(form.elements.category);
  if (!editId) return;
  document.querySelector('#heading').textContent = 'Edit listing';
  const item = await api(`/items/${encodeURIComponent(editId)}`);
  for (const key of ['type', 'name', 'category', 'description', 'location']) {
    form.elements[key].value = item[key];
  }
  form.elements.date.value = item.date.slice(0, 10);
});
