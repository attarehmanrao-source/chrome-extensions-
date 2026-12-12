/* Tool 42 — Website Blocker (declarativeNetRequest, block action only).
 * The `block` action works with the `declarativeNetRequest` permission alone —
 * no host permissions needed. Chrome shows its own "blocked by an extension"
 * page (ERR_BLOCKED_BY_CLIENT) for a blocked site. Redirect rules would need
 * host permissions and fail silently without them, so this tool never uses
 * redirect rules. */
import { storeGet, storeSet } from '../storage.js';
import { toast, esc } from '../ui.js';

/** The rule-id range this tool owns inside the dynamic ruleset. */
export const BLOCK_RULE_BASE = 10000;

/**
 * Pure: normalise user input to a bare registrable domain, or '' when the
 * input is not a usable domain (IP addresses are rejected — blocking by IP
 * is out of scope for a domain block list).
 */
export function normalizeDomain(input) {
  if (typeof input !== 'string') return '';
  let s = input.trim().toLowerCase();
  s = s.replace(/^[a-z][a-z0-9+.-]*:\/\//, ''); // strip scheme
  s = s.split('/')[0].split('?')[0].split('#')[0]; // strip path/query/hash
  s = s.split(':')[0]; // strip port
  s = s.replace(/^\.+|\.+$/g, ''); // strip leading/trailing dots
  s = s.replace(/^www\./, ''); // www. adds nothing — the rule covers subdomains
  if (!s) return '';
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(s)) return ''; // IPv4
  if (s.includes(':')) return ''; // IPv6 / leftovers
  if (s.length > 253) return '';
  const labels = s.split('.');
  if (labels.length < 2) return '';
  for (const label of labels) {
    if (!label || label.length > 63) return '';
    if (!/^[a-z0-9-]+$/.test(label)) return '';
    if (label.startsWith('-') || label.endsWith('-')) return '';
  }
  return s;
}

/** Pure: clean a raw list — normalise, drop invalid entries, dedupe, sort. */
export function cleanBlockList(list) {
  const out = [];
  for (const item of Array.isArray(list) ? list : []) {
    const d = normalizeDomain(item);
    if (d && !out.includes(d)) out.push(d);
  }
  return out.sort();
}

/** Pure: add one domain to a list (returns the new list, unchanged on bad input). */
export function addBlockedDomain(list, input) {
  const d = normalizeDomain(input);
  if (!d) return { list: cleanBlockList(list), added: null };
  const next = cleanBlockList(list);
  if (next.includes(d)) return { list: next, added: null };
  next.push(d);
  return { list: next.sort(), added: d };
}

/** Pure: remove one domain from a list. */
export function removeBlockedDomain(list, domain) {
  return cleanBlockList(list).filter(d => d !== domain);
}

/**
 * Pure: build the dynamic declarativeNetRequest rules for a domain list.
 * `||domain^` matches the domain and all its subdomains on http/https.
 * main_frame + sub_frame covers both the site itself and its embedded frames.
 */
export function buildBlockRules(domains) {
  return cleanBlockList(domains).map((domain, i) => ({
    id: BLOCK_RULE_BASE + i + 1,
    priority: 1,
    action: { type: 'block' },
    condition: {
      urlFilter: `||${domain}^`,
      resourceTypes: ['main_frame', 'sub_frame'],
    },
  }));
}

/** The rule ids currently owned by this tool, given the stored list size. */
export function ownedRuleIds(count) {
  const ids = [];
  for (let i = 0; i < count; i++) ids.push(BLOCK_RULE_BASE + i + 1);
  return ids;
}

/** True only inside the installed extension with DNR available. */
export function hasBlockerAccess() {
  return typeof chrome !== 'undefined' && !!chrome.declarativeNetRequest
    && typeof chrome.declarativeNetRequest.updateDynamicRules === 'function';
}

/** Apply the current list as dynamic rules (no-op with a clear error outside the extension). */
export async function applyBlockRules(domains, enabled) {
  if (!hasBlockerAccess()) throw new Error('Website Blocker needs the installed extension.');
  const existing = await chrome.declarativeNetRequest.getDynamicRules();
  const owned = existing.filter(r => r.id > BLOCK_RULE_BASE && r.id < BLOCK_RULE_BASE + 5000).map(r => r.id);
  const addRules = enabled ? buildBlockRules(domains) : [];
  await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: owned, addRules });
  return addRules.length;
}

export const blockerMeta = {
  id: 'website-blocker', name: 'Website Blocker', category: 'tabs',
  icon: 'shield', desc: 'Block distracting sites — Chrome refuses to load them while the block list is on.',
};

const SITES_KEY = 'blocked-sites';
const ENABLED_KEY = 'blocker-enabled';

export async function mountBlocker(el) {
  el.innerHTML = `
    ${hasBlockerAccess() ? '' : '<div class="result-box">Blocking works only inside the installed extension. Your list is still saved and will apply once the extension is installed.</div>'}
    <p class="muted">Add a site and it is blocked in this browser — Chrome shows its own “blocked by an extension” page instead of loading it. Subdomains are blocked too (blocking <b>example.com</b> also blocks <b>www.example.com</b> and <b>mail.example.com</b>). The list never leaves this browser.</p>
    <div class="check-row" style="margin-bottom:12px">
      <input type="checkbox" id="wb-enabled">
      <label for="wb-enabled">Blocking is on</label>
    </div>
    <div class="row">
      <div><label for="wb-input">Site to block</label>
        <input id="wb-input" type="text" placeholder="facebook.com" autocomplete="off"></div>
    </div>
    <div class="btn-row">
      <button class="btn primary" id="wb-add">Block This Site</button>
    </div>
    <p class="muted" id="wb-status"></p>
    <div id="wb-list"></div>`;
  const input = el.querySelector('#wb-input');
  const enabledEl = el.querySelector('#wb-enabled');
  const statusEl = el.querySelector('#wb-status');
  const listEl = el.querySelector('#wb-list');
  let sites = cleanBlockList(await storeGet(SITES_KEY, []));
  let enabled = await storeGet(ENABLED_KEY, true);
  enabledEl.checked = enabled;

  async function apply() {
    try {
      const n = await applyBlockRules(sites, enabled);
      statusEl.textContent = enabled
        ? (n ? `${n} site${n === 1 ? '' : 's'} blocked.` : 'Block list is empty — add a site above.')
        : 'Blocking is off — no sites are blocked right now.';
    } catch (e) {
      statusEl.textContent = 'Could not apply the block list: ' + e.message;
    }
  }

  function render() {
    if (!sites.length) {
      listEl.innerHTML = '<p class="muted">No sites blocked yet.</p>';
      return;
    }
    listEl.innerHTML = `<ul class="item-list">${sites.map(d => `
      <li><span>${esc(d)}</span>
        <button class="btn small" data-unblock="${esc(d)}">Unblock</button></li>`).join('')}</ul>`;
    listEl.querySelectorAll('[data-unblock]').forEach(b => b.addEventListener('click', async () => {
      sites = removeBlockedDomain(sites, b.dataset.unblock);
      await storeSet(SITES_KEY, sites);
      render();
      await apply();
      toast(`Unblocked ${b.dataset.unblock}`);
    }));
  }

  el.querySelector('#wb-add').addEventListener('click', async () => {
    const { list, added } = addBlockedDomain(sites, input.value);
    sites = list;
    if (!added) {
      statusEl.textContent = normalizeDomain(input.value)
        ? 'That site is already on the block list.'
        : 'Enter a domain like facebook.com — IP addresses and single words are not accepted.';
      return;
    }
    input.value = '';
    await storeSet(SITES_KEY, sites);
    render();
    await apply();
    toast(`Blocked ${added}`);
  });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') el.querySelector('#wb-add').click(); });
  enabledEl.addEventListener('change', async () => {
    enabled = enabledEl.checked;
    await storeSet(ENABLED_KEY, enabled);
    await apply();
  });
  render();
  await apply();
}
