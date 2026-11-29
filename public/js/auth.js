import { api, saveSession, run } from './api.js';

for (const id of ['login', 'register']) {
  document.querySelector(`#${id}`).addEventListener('submit', (event) => {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.target));
    run(async () => {
      saveSession(await api(`/auth/${id}`, { method: 'POST', body }));
      location.href = '/dashboard.html';
    });
  });
}
