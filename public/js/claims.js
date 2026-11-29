// Claim card shared by the user and admin dashboards
import { api, el, button } from './api.js';

export function claimCard(claim, { canReview = false, canRevoke = false, reload } = {}) {
  const review = (status) => async () => {
    await api(`/claims/${claim._id}`, { method: 'PATCH', body: { status } });
    await reload();
  };
  const actions = [];
  if (canReview && claim.status === 'pending') {
    actions.push(button('Approve', review('approved')), button('Reject', review('rejected'), 'danger'));
  }
  if (canRevoke && claim.status === 'approved' && claim.item?.status === 'claimed') {
    actions.push(button('Revoke approval', review('rejected'), 'danger'));
  }
  return el('article', { className: 'card' },
    el('h3', { textContent: claim.item?.name || 'Deleted item' }),
    el('span', { className: 'tag', textContent: claim.status }),
    claim.claimant && el('p', { textContent: `${claim.claimant.name} (${claim.claimant.email})` }),
    el('p', { textContent: claim.message }),
    el('div', { className: 'actions' }, ...actions));
}
