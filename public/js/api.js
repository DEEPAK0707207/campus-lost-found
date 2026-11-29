// Shared helpers used by every page
export const getUser = () => JSON.parse(localStorage.getItem('user') || 'null');

export function saveSession({ token, user }) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}

export function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

export async function api(path, { method = 'GET', body } = {}) {
  const headers = {};
  const token = localStorage.getItem('token');
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers['Content-Type'] = 'application/json';
  const res = await fetch(`/api${path}`, { method, headers, body: body && JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token) {
    logout();
    location.href = '/auth.html';
  }
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

// Build elements with textContent (not innerHTML) to prevent script injection
export function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(Boolean));
  return node;
}

export function showMessage(text, isError = false) {
  const box = document.querySelector('#message');
  box.textContent = text;
  box.className = isError ? 'error' : 'success';
  box.scrollIntoView({ block: 'nearest' });
}

// Run an async action and show any error on the page
export async function run(action) {
  try { await action(); } catch (err) { showMessage(err.message, true); }
}

export const button = (label, onClick, className = '') =>
  el('button', { type: 'button', textContent: label, className, onclick: () => run(onClick) });

export const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { dateStyle: 'medium' });

export function itemCard(item, ...actions) {
  return el('article', { className: 'card' },
    item.image && el('img', { src: item.image, alt: item.name }),
    el('span', { className: `tag ${item.type}`, textContent: `${item.type} · ${item.status}` }),
    el('h3', {}, el('a', { href: `/item.html?id=${item._id}`, textContent: item.name })),
    el('p', { textContent: `${item.category} · ${item.location} · ${formatDate(item.date)}` }),
    actions.length > 0 && el('div', { className: 'actions' }, ...actions));
}

export function fill(selector, nodes, emptyText) {
  document.querySelector(selector)
    .replaceChildren(...(nodes.length ? nodes : [el('p', { textContent: emptyText })]));
}

export async function loadCategories(select) {
  const categories = await api('/items/categories');
  select.append(...categories.map((c) => el('option', { value: c, textContent: c })));
}

export function requireLogin() {
  if (!getUser()) location.replace('/auth.html');
  return getUser();
}

function renderNav() {
  const user = getUser();
  const link = (href, textContent) => el('a', { href, textContent });
  document.querySelector('#nav').replaceChildren(...[
    link('/', 'Home'),
    user && link('/report.html', 'Report item'),
    user && link('/dashboard.html', 'Dashboard'),
    user?.role === 'admin' && link('/admin.html', 'Admin'),
    user ? button(`Log out (${user.name})`, () => { logout(); location.href = '/'; })
         : link('/auth.html', 'Login / Register')
  ].filter(Boolean));
}
renderNav();
