import { api, el, formatDate, getUser, run, showMessage } from './api.js';

const id = encodeURIComponent(new URLSearchParams(location.search).get('id') || '');
const detail = document.querySelector('#detail');
const claimForm = document.querySelector('#claim');

async function load() {
  const item = await api(`/items/${id}`);
  const user = getUser();
  detail.replaceChildren(...[
    item.image && el('img', { src: item.image, alt: item.name }),
    el('span', { className: `tag ${item.type}`, textContent: `${item.type} · ${item.status}` }),
    el('h1', { textContent: item.name }),
    el('p', { textContent: item.description }),
    el('p', { textContent: `Category: ${item.category}` }),
    el('p', { textContent: `Location: ${item.location}` }),
    el('p', { textContent: `Date: ${formatDate(item.date)}` }),
    el('p', { textContent: `Reported by: ${item.owner?.name || 'Unknown'}` }),
    !user && el('a', { href: '/auth.html', textContent: 'Log in to submit a claim' })
  ].filter(Boolean));
  claimForm.hidden = !user || item.status !== 'open' || item.owner?._id === user.id;
}

claimForm.addEventListener('submit', (event) => {
  event.preventDefault();
  run(async () => {
    const message = new FormData(claimForm).get('message');
    await api('/claims', { method: 'POST', body: { itemId: id, message } });
    claimForm.reset();
    claimForm.hidden = true;
    showMessage('Claim sent. Track it in your dashboard.');
  });
});

run(load);
