import { api, el, button, fill, itemCard, requireLogin, run } from './api.js';
import { claimCard } from './claims.js';

async function load() {
  const [items, mine, received] = await Promise.all(
    [api('/items/mine'), api('/claims/mine'), api('/claims/received')]);

  fill('#myItems', items.map((item) => itemCard(item,
    el('a', { href: `/report.html?id=${item._id}`, textContent: 'Edit' }),
    button('Delete', async () => {
      if (!confirm(`Delete "${item.name}"?`)) return;
      await api(`/items/${item._id}`, { method: 'DELETE' });
      await load();
    }, 'danger'))), 'You have not reported any items.');
  fill('#myClaims', mine.map((c) => claimCard(c)), 'You have not made any claims.');
  fill('#received', received.map((c) => claimCard(c, { canReview: true, reload: load })),
    'No claims yet.');
}

if (requireLogin()) run(load);
