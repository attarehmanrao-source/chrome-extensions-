/* NEXORA popup: quick launcher into the dashboard. */
import { AVAILABLE } from './registry.js';
import { icon } from './icons.js';

const listEl = document.getElementById('quick-list');
const searchEl = document.getElementById('popup-search');

function openDashboard(hash = '') {
  const url = chrome.runtime.getURL('dashboard.html') + hash;
  if (chrome.tabs && chrome.tabs.create) chrome.tabs.create({ url });
  else window.open(url, '_blank');
}

document.getElementById('open-dashboard').addEventListener('click', () => openDashboard());
searchEl.addEventListener('keydown', e => {
  if (e.key === 'Enter' && searchEl.value.trim()) {
    openDashboard('#/search/' + encodeURIComponent(searchEl.value.trim()));
  }
});

const quick = AVAILABLE.slice(0, 6);
listEl.innerHTML = quick.map(t => `
  <button class="quick-item" data-tool="${t.id}">
    <span class="ico">${icon(t.icon, 17)}</span>
    <span>${t.name}<small>${t.desc}</small></span>
  </button>`).join('');
listEl.querySelectorAll('[data-tool]').forEach(b => b.addEventListener('click', () => {
  openDashboard('#/tool/' + b.dataset.tool);
}));
