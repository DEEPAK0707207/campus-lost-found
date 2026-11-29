import { api, el, button, fill, itemCard, requireLogin, run, showMessage } from './api.js';
import { claimCard } from './claims.js';

const LABELS = {
  users: 'Users', items: 'Items', lost: 'Lost', found: 'Found', open: 'Open',
  claimed: 'Claimed', returned: 'Returned', claims: 'Claims', pendingClaims: 'Pending claims'
};

function statusSelect(item) {
  const select = el('select', { ariaLabel: `Status of ${item.name}` },
    ...['open', 'claimed', 'returned'].map((s) => el('option', { value: s, textContent: s })));
  select.value = item.status;
  select.addEventListener('change', () => run(async () => {
    try {
      await api(`/items/${item._id}`, { method: 'PUT', body: { status: select.value } });
      showMessage('Status updated');
    } finally {
      await load();
    }
  }));
  return select;
}

async function load() {
  const [stats, claims, items] = await Promise.all(
    [api('/admin/stats'), api('/admin/claims'), api('/items')]);

  document.querySelector('#stats').replaceChildren(...Object.entries(LABELS).map(([key, label]) =>
    el('div', {}, el('dt', { textContent: label }), el('dd', { textContent: stats[key] }))));
  fill('#claims', claims.map((c) => claimCard(c, { canReview: true, canRevoke: true, reload: load })),
    'No claims yet.');
  fill('#items', items.map((item) => itemCard(item,
    statusSelect(item),
    el('a', { href: `/report.html?id=${item._id}`, textContent: 'Edit' }),
    button('Delete', async () => {
      if (!confirm(`Delete "${item.name}"?`)) return;
      await api(`/items/${item._id}`, { method: 'DELETE' });
      await load();
    }, 'danger'))), 'No listings.');
}

const user = requireLogin();
if (user?.role === 'admin') run(load);
else if (user) showMessage('Admin access only', true);
