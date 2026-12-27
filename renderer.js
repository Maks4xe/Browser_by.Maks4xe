const state = {
  tabs: [{ id: 1, title: 'New tab', url: 'browser-by-maks4xe://home', pinned: false }],
  activeTab: 1,
  view: 'home',
  settings: null,
  vpn: { state: 'disconnected' },
  bookmarks: [],
  history: [],
  downloads: []
};

const $ = (selector) => document.querySelector(selector);
const content = $('#content');

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));
}

function renderTabs() {
  $('#tabs').innerHTML = state.tabs.map((tab) => `
    <div class="tab ${tab.id === state.activeTab ? 'active' : ''} ${tab.pinned ? 'pinned' : ''}" data-tab="${tab.id}">
      <span class="tab-favicon"></span><span class="tab-title">${tab.pinned ? '✦' : escapeHtml(tab.title)}</span>
      ${tab.pinned ? '' : `<button class="tab-close" data-close="${tab.id}" aria-label="Close tab">×</button>`}
    </div>`).join('');
  document.querySelectorAll('.tab').forEach((element) => element.addEventListener('click', (event) => {
    if (event.target.closest('[data-close]')) return;
    state.activeTab = Number(element.dataset.tab);
    const tab = state.tabs.find((item) => item.id === state.activeTab);
    $('#address').value = tab.url;
    renderTabs();
    if (tab.url === 'browser-by-maks4xe://home') showHome();
  }));
  document.querySelectorAll('[data-close]').forEach((button) => button.addEventListener('click', (event) => {
    event.stopPropagation();
    const id = Number(button.dataset.close);
    state.tabs = state.tabs.filter((tab) => tab.id !== id);
    if (!state.tabs.length) state.tabs.push({ id: Date.now(), title: 'New tab', url: 'browser-by-maks4xe://home' });
    if (!state.tabs.some((tab) => tab.id === state.activeTab)) state.activeTab = state.tabs[state.tabs.length - 1].id;
    renderTabs(); showHome();
  }));
}

function showHome() {
  state.view = 'home';
  document.querySelectorAll('.rail-button').forEach((button) => button.classList.toggle('active', button.dataset.view === 'home'));
  content.innerHTML = `
    <div class="home-view">
      <div class="home-header"><div><div class="eyebrow">BROWSER_BY.MAKS4XE / NEW TAB</div><h1 class="home-title">A quieter way<br>to explore.</h1></div><p class="home-intro">Your web, arranged around the things you return to. Private by default, adaptable when you need it.</p></div>
      <div class="focus-line">Your focus for today</div>
      <div class="quick-grid">
        <button class="quick-card featured" data-url="https://github.com"><span class="card-label">CONTINUE WHERE YOU LEFT OFF</span><span class="card-arrow">↗</span><div class="card-name">Build something<br>worth sharing.</div><div class="card-meta">github.com · opened yesterday</div></button>
        <button class="quick-card" data-url="https://www.wikipedia.org"><span class="card-label">EXPLORE</span><div class="card-name">Wikipedia</div><div class="card-meta">The free encyclopedia</div></button>
        <button class="quick-card" data-url="https://news.ycombinator.com"><span class="card-label">READ</span><div class="card-name">Hacker News</div><div class="card-meta">What’s happening in tech</div></button>
      </div>
      <div class="section-heading"><h2>Saved for a slower moment</h2><button id="viewBookmarks">View all</button></div>
      <div class="reading-list"><article class="reading-item"><div class="reading-source">THE VERGE</div><div class="reading-title">The small tools shaping a more thoughtful internet</div><div class="reading-time">8 min read</div></article><article class="reading-item"><div class="reading-source">A LIST APART</div><div class="reading-title">Designing interfaces that get out of the way</div><div class="reading-time">6 min read</div></article><article class="reading-item"><div class="reading-source">SMASHING MAGAZINE</div><div class="reading-title">A practical guide to browser privacy</div><div class="reading-time">12 min read</div></article></div>
    </div>`;
  document.querySelectorAll('[data-url]').forEach((card) => card.addEventListener('click', () => navigate(card.dataset.url)));
  $('#viewBookmarks').addEventListener('click', () => showView('bookmarks'));
}

function showView(view) {
  state.view = view;
  document.querySelectorAll('.rail-button').forEach((button) => button.classList.toggle('active', button.dataset.view === view));
  const labels = { bookmarks: ['Bookmarks', 'Sites you chose to keep close.'], history: ['History', 'A local record of where you have been.'], downloads: ['Downloads', 'Files saved from the web.'] };
  const [title, description] = labels[view] || labels.bookmarks;
  const items = view === 'bookmarks' ? state.bookmarks : view === 'history' ? state.history : state.downloads;
  if (view === 'history') state.history = items;
  if (view === 'downloads') state.downloads = items;
  const list = items.length ? `<div class="library-list">${items.map((item) => `<button class="library-item" data-url="${escapeHtml(item.url || '')}"><strong>${escapeHtml(item.title || item.name || 'Untitled')}</strong><span>${escapeHtml(item.url || item.path || 'Local file')}</span></button>`).join('')}</div>` : `<div class="empty-view"><p>${view === 'bookmarks' ? 'Bookmark pages with the star in the toolbar.' : view === 'history' ? 'Pages you visit will be kept here on this device.' : 'Files downloaded from the web will appear here.'}</p></div>`;
  content.innerHTML = `<div class="settings-view"><div class="settings-head"><div class="eyebrow">BROWSER_BY.MAKS4XE / LIBRARY</div><h1>${title}</h1><p>${description}</p></div>${list}<button class="library-home" id="emptyAction">Go home</button></div>`;
  $('#emptyAction').addEventListener('click', showHome);
  document.querySelectorAll('.library-item[data-url]').forEach((item) => item.addEventListener('click', () => navigate(item.dataset.url)));
}

function settingRow(label, help, control) { return `<div class="setting-row"><div class="setting-copy"><strong>${label}</strong><span>${help}</span></div>${control}</div>`; }
function toggle(key, checked) { return `<label class="switch"><input type="checkbox" data-setting="${key}" ${checked ? 'checked' : ''}><span></span></label>`; }

function showSettings() {
  state.view = 'settings';
  document.querySelectorAll('.rail-button').forEach((button) => button.classList.toggle('active', button.dataset.view === 'settings'));
  const s = state.settings || {};
  content.innerHTML = `<div class="settings-view"><div class="settings-head"><div class="eyebrow">BROWSER_BY.MAKS4XE / PREFERENCES</div><h1>Make it yours.</h1><p>The choices here stay on this device. Nothing is sent anywhere without your say.</p></div><div class="settings-layout"><nav class="settings-nav"><button class="active">Appearance</button><button>Privacy</button><button>Tabs</button><button>Search</button><button>VPN</button><button>Advanced</button></nav><div class="settings-panel"><section class="setting-group"><h3>Appearance</h3>${settingRow('Theme', 'Choose how Browser_by.Maks4xe looks.', `<select class="select-input" data-setting="theme"><option value="dark" ${s.theme === 'dark' ? 'selected' : ''}>Dark</option><option value="light" ${s.theme === 'light' ? 'selected' : ''}>Light</option><option value="system" ${s.theme === 'system' ? 'selected' : ''}>System</option></select>`)}${settingRow('Accent colour', 'A little colour, in the right places.', `<input class="color-input" type="color" data-setting="accent" value="${s.accent || '#8cf0c8'}">`)}${settingRow('Interface scale', 'Adjust the size of browser controls.', `<select class="select-input" data-setting="fontScale"><option value="90" ${s.fontScale == 90 ? 'selected' : ''}>Compact</option><option value="100" ${s.fontScale == 100 ? 'selected' : ''}>Comfortable</option><option value="110" ${s.fontScale == 110 ? 'selected' : ''}>Large</option></select>`)}</section><section class="setting-group"><h3>Privacy</h3>${settingRow('Block known trackers', 'Stop common tracking scripts before they load.', toggle('blockTrackers', s.blockTrackers))}${settingRow('Block pop-up windows', 'Keep unexpected windows from interrupting you.', toggle('blockPopups', s.blockPopups))}${settingRow('Send “Do Not Track”', 'Ask websites not to track your visit.', toggle('sendDoNotTrack', s.sendDoNotTrack))}</section><section class="setting-group"><h3>Tabs</h3>${settingRow('Restore previous session', 'Open your tabs when Browser_by.Maks4xe starts.', toggle('restoreSession', s.restoreSession))}${settingRow('Vertical tab layout', 'Move tabs to the side of the window.', toggle('verticalTabs', s.verticalTabs))}</section><section class="setting-group"><h3>VPN connection</h3>${settingRow('Provider', 'The provider module used for real connections.', `<select class="select-input" data-setting="vpnProvider"><option value="wireguard" ${s.vpnProvider === 'wireguard' ? 'selected' : ''}>WireGuard configuration</option><option value="custom" ${s.vpnProvider === 'custom' ? 'selected' : ''}>Custom provider module</option></select>`)}${settingRow('Auto-connect', 'Connect when Browser_by.Maks4xe starts (credentials stay local).', toggle('vpnAutoConnect', s.vpnAutoConnect))}${settingRow('Kill switch', 'Block traffic if the VPN tunnel drops.', toggle('killSwitch', s.killSwitch))}</section><div class="save-note" id="saveNote">Saved locally</div></div></div></div>`;
  document.querySelectorAll('[data-setting]').forEach((input) => input.addEventListener('change', saveSettings));
}

async function saveSettings() {
  const next = { ...state.settings };
  document.querySelectorAll('[data-setting]').forEach((input) => { next[input.dataset.setting] = input.type === 'checkbox' ? input.checked : input.value; });
  state.settings = await window.browserByMaks4xe.setSettings(next);
  applySettings();
  $('#saveNote').classList.add('visible');
  setTimeout(() => $('#saveNote')?.classList.remove('visible'), 1300);
}

function applySettings() {
  if (!state.settings) return;
  document.documentElement.style.setProperty('--accent', state.settings.accent);
  document.documentElement.style.setProperty('--font-scale', Number(state.settings.fontScale || 100) / 100);
  $('#statusText').textContent = state.settings.blockTrackers ? 'Ready for a quieter web.' : 'Tracker protection is off.';
}

function navigate(url) {
  if (!/^https?:\/\//i.test(url)) url = `https://www.google.com/search?q=${encodeURIComponent(url)}`;
  const tab = state.tabs.find((item) => item.id === state.activeTab);
  tab.url = url; tab.title = url.replace(/^https?:\/\//, '').split('/')[0];
  $('#address').value = url; renderTabs();
  window.browserByMaks4xe.addHistory({ title: tab.title, url });
  content.innerHTML = `<div class="browser-page"><webview id="webview" src="${escapeHtml(url)}" allowpopups="false"></webview></div>`;
  const webview = $('#webview');
  webview.addEventListener('did-start-loading', () => { $('#statusText').textContent = 'Loading securely…'; });
  webview.addEventListener('did-stop-loading', () => { $('#statusText').textContent = 'Ready.'; });
  webview.addEventListener('did-navigate', (event) => { tab.url = event.url; $('#address').value = event.url; });
  webview.addEventListener('page-title-updated', (event) => { tab.title = event.title || tab.title; renderTabs(); });
  webview.addEventListener('did-fail-load', () => { $('#statusText').textContent = 'This page could not be loaded.'; });
}

$('#newTab').addEventListener('click', () => { const id = Date.now(); state.tabs.push({ id, title: 'New tab', url: 'browser-by-maks4xe://home' }); state.activeTab = id; $('#address').value = 'browser-by-maks4xe://home'; renderTabs(); showHome(); });
$('#addressForm').addEventListener('submit', (event) => { event.preventDefault(); navigate($('#address').value.trim()); });
$('#clearAddress').addEventListener('click', () => { $('#address').value = ''; $('#address').focus(); });
$('#bookmark').addEventListener('click', async () => {
  const tab = state.tabs.find((item) => item.id === state.activeTab);
  if (!/^https?:\/\//i.test(tab.url)) return;
  const existing = state.bookmarks.findIndex((item) => item.url === tab.url);
  if (existing >= 0) state.bookmarks.splice(existing, 1);
  else state.bookmarks.unshift({ title: tab.title, url: tab.url, savedAt: Date.now() });
  state.bookmarks = await window.browserByMaks4xe.setBookmarks(state.bookmarks);
  $('#statusText').textContent = existing >= 0 ? 'Bookmark removed.' : 'Bookmark saved locally.';
});
$('#reload').addEventListener('click', () => { if (state.view === 'home') showHome(); });
$('#back').addEventListener('click', showHome);
$('#vpnButton').addEventListener('click', async () => {
  const nextState = state.vpn.state === 'connected' ? 'disconnected' : 'connected';
  state.vpn = await window.browserByMaks4xe.setVpnState(nextState);
  $('#vpnState').textContent = state.vpn.state === 'connected' ? 'on' : 'off';
  $('.vpn-dot').style.background = state.vpn.state === 'connected' ? 'var(--accent)' : '#718096';
  $('#statusText').textContent = state.vpn.state === 'connected' ? 'VPN tunnel state set to connected.' : 'VPN tunnel disconnected.';
});
document.querySelectorAll('.rail-button').forEach((button) => button.addEventListener('click', () => button.dataset.view === 'settings' ? showSettings() : button.dataset.view === 'home' ? showHome() : showView(button.dataset.view)));

(async function init() {
  state.settings = await window.browserByMaks4xe.getSettings();
  state.bookmarks = await window.browserByMaks4xe.getBookmarks();
  state.history = await window.browserByMaks4xe.getHistory();
  state.downloads = await window.browserByMaks4xe.getDownloads();
  state.vpn = await window.browserByMaks4xe.getVpnStatus();
  $('#vpnState').textContent = state.vpn.state === 'connected' ? 'on' : 'off';
  $('.vpn-dot').style.background = state.vpn.state === 'connected' ? 'var(--accent)' : '#718096';
  applySettings(); renderTabs(); showHome();
})();
