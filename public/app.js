// ── State ─────────────────────────────────────────────────────────────────────
let visited = new Set();
const markers = {};
const LOC_BY_ID = new Map(LOCATIONS.map(l => [l.id, l]));

const isGas = loc => loc.type === 'gas';
const locName = loc => loc.name || loc.city;
const typeLabel = loc => (isGas(loc) ? 'Gas Station' : 'Warehouse');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ── Map ───────────────────────────────────────────────────────────────────────
const map = L.map('map', {
  center: [38.5, -96],
  zoom: 4,
  zoomControl: true,
  attributionControl: false,
});
// Bottom-left so the location list (right side on desktop) never covers it.
L.control.attribution({ position: 'bottomleft' }).addTo(map);

L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
  attribution: 'Tiles &copy; Esri &mdash; Esri, HERE, Garmin, OpenStreetMap contributors',
  maxNativeZoom: 16,
  maxZoom: 18,
}).addTo(map);

// ── Type icons ────────────────────────────────────────────────────────────────
// Fuel pump for gas stations, warehouse building otherwise. Used in the list and on the map.
const PUMP_PATHS = '<path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16"/><path d="M3 21h12"/><path d="M7 7h4"/><path d="M14 9h2.5a1.5 1.5 0 0 1 1.5 1.5V16a1.5 1.5 0 0 0 3 0V8l-3-3"/>';
const WAREHOUSE_PATHS = '<path d="M3 21V9l9-5 9 5v12"/><path d="M3 21h18"/><path d="M8 21v-7h8v7"/><path d="M8 17.5h8"/>';
const typePaths = loc => (isGas(loc) ? PUMP_PATHS : WAREHOUSE_PATHS);
const svgAttrs = (size, extra = '') => `viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}`;

// List icon (coloured via CSS).
const typeIcon = loc =>
  `<svg class="loc-icon ${isGas(loc) ? 'loc-icon-gas' : 'loc-icon-warehouse'}" ${svgAttrs(16, 'stroke="currentColor" stroke-width="2"')}><title>${typeLabel(loc)}</title>${typePaths(loc)}</svg>`;

// Map marker glyph: a white halo underneath keeps the icon legible on any map tile.
const markerGlyph = loc =>
  `<svg ${svgAttrs(24)}><g class="marker-halo" stroke="#fff" stroke-width="5.5">${typePaths(loc)}</g><g class="marker-glyph" stroke="currentColor" stroke-width="2.6">${typePaths(loc)}</g></svg>`;

// ── Helpers ───────────────────────────────────────────────────────────────────
function makeIcon(loc) {
  const state = visited.has(loc.id) ? 'visited' : 'unvisited';
  return L.divIcon({
    className: '',
    html: `<div class="marker-dot ${isGas(loc) ? 'marker-gas' : 'marker-warehouse'} ${state}">${markerGlyph(loc)}</div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -14],
  });
}

function makePopupContent(loc) {
  const isV = visited.has(loc.id);
  return `
    <div class="popup-content">
      <div class="popup-city">${esc(locName(loc))}</div>
      <div class="popup-state">${typeLabel(loc)} &middot; ${esc(loc.state)}</div>
      ${loc.address ? `<div class="popup-address">${esc(loc.address)}</div>` : ''}
      <button class="popup-btn ${isV ? 'mark-unvisited' : 'mark-visited'}"
              onclick="toggleVisited(${loc.id})">
        ${isV ? '✓ Mark as Not Visited' : 'Mark as Visited'}
      </button>
      <button class="popup-suggest" onclick="openSuggest(${loc.id})">Suggest an edit</button>
    </div>`;
}

function updateProgress() {
  const warehouses = LOCATIONS.filter(l => !isGas(l)).length;
  const gasStations = LOCATIONS.length - warehouses;
  let warehouseVisits = 0;
  let gasVisits = 0;
  for (const id of visited) {
    const loc = LOC_BY_ID.get(id);
    if (!loc) continue;
    if (isGas(loc)) gasVisits += 1; else warehouseVisits += 1;
  }

  document.getElementById('visited-count').textContent = warehouseVisits;
  document.getElementById('total-count').textContent = warehouses;
  document.getElementById('progress-fill').style.width = warehouses ? `${(warehouseVisits / warehouses) * 100}%` : '0%';

  document.getElementById('gas-visited').textContent = gasVisits;
  document.getElementById('gas-total').textContent = gasStations;
  document.getElementById('gas-count').classList.toggle('hidden', gasStations === 0);
}

// ── Toggle (exposed to popup inline handlers) ─────────────────────────────────
window.toggleVisited = async function (id) {
  const wasVisited = visited.has(id);
  // Optimistic update
  if (wasVisited) {
    visited.delete(id);
  } else {
    visited.add(id);
  }
  updateProgress();
  announceNewBadges();

  const loc = LOCATIONS.find(l => l.id === id);
  const marker = markers[id];
  if (marker) {
    marker.setIcon(makeIcon(loc));
    if (marker.isPopupOpen()) {
      marker.setPopupContent(makePopupContent(loc));
    }
  }
  updateSidebarItem(id);

  // Persist to API
  const method = wasVisited ? 'DELETE' : 'POST';
  const res = await fetch(`/api/checkins/${id}`, { method });
  if (!res.ok) {
    // Revert on failure
    if (wasVisited) { visited.add(id); } else { visited.delete(id); }
    updateProgress();
    if (marker) {
      marker.setIcon(makeIcon(loc));
      if (marker.isPopupOpen()) marker.setPopupContent(makePopupContent(loc));
    }
    updateSidebarItem(id);
  }
};

// ── Build map markers ─────────────────────────────────────────────────────────
LOCATIONS.forEach(loc => {
  const marker = L.marker([loc.lat, loc.lng], {
    icon: makeIcon(loc),
    zIndexOffset: isGas(loc) ? 0 : 100,
  }).addTo(map);

  marker.bindPopup(() => makePopupContent(loc), { maxWidth: 200 });
  markers[loc.id] = marker;
});

updateProgress();

// ── Sidebar ───────────────────────────────────────────────────────────────────
const sidebar = document.getElementById('sidebar');
const stateGroupsEl = document.getElementById('state-groups');

const byState = {};
LOCATIONS.forEach(loc => {
  if (!byState[loc.state]) byState[loc.state] = [];
  byState[loc.state].push(loc);
});

function buildSidebar() {
  stateGroupsEl.innerHTML = '';
  Object.keys(byState).sort().forEach(state => {
    const locs = byState[state];
    const visitedCount = locs.filter(l => visited.has(l.id)).length;

    const group = document.createElement('div');
    group.className = 'state-group';
    group.dataset.state = state;

    const label = document.createElement('div');
    label.className = 'state-label';
    label.innerHTML = `
      <span>${state}</span>
      <span class="state-progress-text" id="state-prog-${state}">${visitedCount}/${locs.length}</span>`;
    label.addEventListener('click', () => {
      group.querySelector('.state-locations').classList.toggle('open');
    });

    const locList = document.createElement('div');
    locList.className = 'state-locations';

    locs.forEach(loc => {
      const item = document.createElement('div');
      item.className = `location-item ${visited.has(loc.id) ? 'visited' : ''}`;
      item.id = `sidebar-item-${loc.id}`;
      item.innerHTML = `
        <div class="location-check">${visited.has(loc.id) ? '✓' : ''}</div>
        ${typeIcon(loc)}<span>${esc(locName(loc))}</span>`;
      // Tapping a row only takes you there; checking in happens from the popup.
      item.addEventListener('click', () => {
        if (window.matchMedia('(max-width: 600px)').matches) sidebar.classList.add('hidden');
        map.setView([loc.lat, loc.lng], Math.max(map.getZoom(), 15));
        markers[loc.id]?.openPopup();
      });
      locList.appendChild(item);
    });

    group.appendChild(label);
    group.appendChild(locList);
    stateGroupsEl.appendChild(group);
  });
}

function refreshMarkers() {
  LOCATIONS.forEach(loc => {
    markers[loc.id]?.setIcon(makeIcon(loc));
  });
}

function updateSidebarItem(id) {
  const loc = LOCATIONS.find(l => l.id === id);
  if (!loc) return;
  const isV = visited.has(id);

  const item = document.getElementById(`sidebar-item-${id}`);
  if (item) {
    item.className = `location-item ${isV ? 'visited' : ''}`;
    item.querySelector('.location-check').textContent = isV ? '✓' : '';
  }

  const locs = byState[loc.state];
  const visitedCount = locs.filter(l => visited.has(l.id)).length;
  const progEl = document.getElementById(`state-prog-${loc.state}`);
  if (progEl) progEl.textContent = `${visitedCount}/${locs.length}`;
}

// ── Sidebar toggle ────────────────────────────────────────────────────────────
const listToggle = document.getElementById('list-toggle');
listToggle.addEventListener('click', () => {
  sidebar.classList.toggle('hidden');
});
listToggle.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    sidebar.classList.toggle('hidden');
  }
});

document.getElementById('sidebar-close').addEventListener('click', () => {
  sidebar.classList.add('hidden');
});

// ── Geolocation ───────────────────────────────────────────────────────────────
let youMarker = null;
let youAccuracy = null;

function distanceKm(lat1, lng1, lat2, lng2) {
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLng = (lng2 - lng1) * rad;
  const h = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLng / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

function showYou(lat, lng, accuracy) {
  if (youMarker) {
    youMarker.setLatLng([lat, lng]);
    youAccuracy.setLatLng([lat, lng]).setRadius(accuracy);
    return;
  }
  youAccuracy = L.circle([lat, lng], {
    radius: accuracy,
    color: '#1a73e8',
    weight: 1,
    fillColor: '#1a73e8',
    fillOpacity: 0.1,
    interactive: false,
  }).addTo(map);
  youMarker = L.marker([lat, lng], {
    icon: L.divIcon({ className: '', html: '<div class="you-dot"></div>', iconSize: [18, 18], iconAnchor: [9, 9] }),
    zIndexOffset: 1000,
    interactive: false,
    keyboard: false,
  }).addTo(map);
}

function locateUser({ manual = false } = {}) {
  if (!('geolocation' in navigator)) return;

  navigator.geolocation.getCurrentPosition(pos => {
    const { latitude: lat, longitude: lng, accuracy } = pos.coords;
    showYou(lat, lng, accuracy);

    if (manual) {
      map.setView([lat, lng], Math.max(map.getZoom(), 14));
      return;
    }

    const nearest = LOCATIONS
      .map(loc => ({ loc, km: distanceKm(lat, lng, loc.lat, loc.lng) }))
      .sort((a, b) => a.km - b.km)
      .slice(0, 3);

    // Far from every store (e.g. outside the US): show the dot but keep the national view.
    if (nearest[0].km > 300) return;
    const bounds = L.latLngBounds([[lat, lng], ...nearest.map(n => [n.loc.lat, n.loc.lng])]);
    map.fitBounds(bounds, { padding: [60, 60], maxZoom: 13 });
  }, err => {
    if (manual) {
      alert(err.code === 1
        ? 'Location access is blocked. Allow it for this site in your browser settings to see where you are.'
        : 'Could not determine your location.');
    }
  }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
}

const LocateControl = L.Control.extend({
  options: { position: 'topleft' },
  onAdd() {
    const box = L.DomUtil.create('div', 'leaflet-bar leaflet-control locate-control');
    const btn = L.DomUtil.create('a', 'locate-btn', box);
    btn.href = '#';
    btn.title = 'Show my location';
    btn.setAttribute('role', 'button');
    btn.setAttribute('aria-label', 'Show my location');
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>';
    L.DomEvent.disableClickPropagation(box);
    L.DomEvent.on(btn, 'click', e => {
      L.DomEvent.preventDefault(e);
      locateUser({ manual: true });
    });
    return box;
  },
});
new LocateControl().addTo(map);

// ── User menu & check-in history ──────────────────────────────────────────────
const userMenu = document.getElementById('user-menu');
const userMenuBtn = document.getElementById('user-menu-btn');
const historyOverlay = document.getElementById('history-overlay');
const historyList = document.getElementById('history-list');
const historySummary = document.getElementById('history-summary');
const dateFmt = new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'long', day: 'numeric' });

function setMenuOpen(open) {
  userMenu.classList.toggle('hidden', !open);
  userMenuBtn.setAttribute('aria-expanded', String(open));
}

function closeHistory() {
  historyOverlay.classList.add('hidden');
}

async function openHistory() {
  setMenuOpen(false);
  historyOverlay.classList.remove('hidden');
  historySummary.textContent = '';
  historyList.textContent = 'Loading…';

  const res = await fetch('/api/history');
  if (!res.ok) {
    historyList.textContent = 'Could not load your history.';
    return;
  }

  const byId = LOC_BY_ID;
  const rows = (await res.json()).filter(r => byId.has(r.location_id));

  historyList.textContent = '';
  historySummary.textContent = rows.length === 1 ? '1 location visited' : `${rows.length} locations visited`;

  if (!rows.length) {
    const empty = document.createElement('p');
    empty.className = 'history-empty';
    empty.textContent = 'No check-ins yet. Tap a pin on the map and choose "Mark as Visited".';
    historyList.appendChild(empty);
    return;
  }

  let lastDay = '';
  for (const row of rows) {
    const loc = byId.get(row.location_id);
    const day = row.created_at ? dateFmt.format(new Date(row.created_at * 1000)) : 'Date unknown';

    if (day !== lastDay) {
      const heading = document.createElement('div');
      heading.className = 'history-day';
      heading.textContent = day;
      historyList.appendChild(heading);
      lastDay = day;
    }

    const item = document.createElement('button');
    item.className = 'history-item';
    const city = document.createElement('span');
    city.textContent = locName(loc);
    const state = document.createElement('span');
    state.className = 'history-state';
    state.textContent = loc.state;
    item.append(city, state);
    item.addEventListener('click', () => {
      closeHistory();
      map.setView([loc.lat, loc.lng], Math.max(map.getZoom(), 10));
      markers[loc.id]?.openPopup();
    });
    historyList.appendChild(item);
  }
}

userMenuBtn.addEventListener('click', e => {
  e.stopPropagation();
  setMenuOpen(userMenu.classList.contains('hidden'));
});
document.addEventListener('click', e => {
  if (!userMenu.contains(e.target)) setMenuOpen(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    setMenuOpen(false);
    closeHistory();
    closeSuggest();
    closeBadges();
    closeLeaderboard();
    closeName();
    closeAbout();
    closeDelete();
  }
});
document.getElementById('menu-history').addEventListener('click', openHistory);
document.getElementById('history-close').addEventListener('click', closeHistory);
historyOverlay.addEventListener('click', e => {
  if (e.target === historyOverlay) closeHistory();
});

// ── Badges ────────────────────────────────────────────────────────────────────
const badgesOverlay = document.getElementById('badges-overlay');
const badgesList = document.getElementById('badges-list');
const badgeToast = document.getElementById('badge-toast');
let knownBadges = null; // ids earned so far; null until check-ins have loaded
let toastTimer;

function earnedBadgeIds() {
  return new Set(computeBadges(visited, LOCATIONS).badges.filter(b => b.earned).map(b => b.id));
}

function updateBadgeCount() {
  const { badges } = computeBadges(visited, LOCATIONS);
  const n = badges.filter(b => b.earned).length;
  document.getElementById('menu-badges-count').textContent = n ? String(n) : '';
}

function announceNewBadges() {
  if (knownBadges === null) return;
  const { badges } = computeBadges(visited, LOCATIONS);
  const fresh = badges.filter(b => b.earned && !knownBadges.has(b.id));
  knownBadges = new Set(badges.filter(b => b.earned).map(b => b.id));
  updateBadgeCount();
  if (!fresh.length) return;
  badgeToast.textContent = '';
  const title = document.createElement('strong');
  title.textContent = fresh.length === 1 ? 'Achievement earned!' : `${fresh.length} achievements earned!`;
  badgeToast.append(title, ' ', fresh.map(b => `${b.icon} ${b.name}`).join('  '));
  badgeToast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => badgeToast.classList.add('hidden'), 4500);
}

function openBadges() {
  setMenuOpen(false);
  const { badges, statesCompleted, totalStates } = computeBadges(visited, LOCATIONS);
  const earned = badges.filter(b => b.earned);
  document.getElementById('badges-summary').textContent =
    `${earned.length} of ${badges.length} earned \u00b7 ${statesCompleted} of ${totalStates} states completed`;

  badgesList.textContent = '';
  const groups = [...new Set(badges.map(b => b.group))];
  for (const group of groups) {
    const heading = document.createElement('div');
    heading.className = 'history-day';
    heading.textContent = group;
    const grid = document.createElement('div');
    grid.className = 'badge-grid';
    for (const b of badges.filter(x => x.group === group)) {
      const tile = document.createElement('div');
      tile.className = `badge ${b.earned ? 'earned' : 'locked'}`;
      const icon = document.createElement('div');
      icon.className = 'badge-icon';
      icon.textContent = b.icon;
      const name = document.createElement('div');
      name.className = 'badge-name';
      name.textContent = b.name;
      const desc = document.createElement('div');
      desc.className = 'badge-desc';
      desc.textContent = b.earned ? b.desc : `${b.have}/${b.need} \u00b7 ${b.desc}`;
      const bar = document.createElement('div');
      bar.className = 'badge-bar';
      const fill = document.createElement('div');
      fill.className = 'badge-bar-fill';
      fill.style.width = `${b.need ? Math.round((b.have / b.need) * 100) : 100}%`;
      bar.appendChild(fill);
      tile.append(icon, name, desc, bar);
      grid.appendChild(tile);
    }
    badgesList.append(heading, grid);
  }
  badgesOverlay.classList.remove('hidden');
}

function closeBadges() {
  badgesOverlay.classList.add('hidden');
}
document.getElementById('menu-badges').addEventListener('click', openBadges);
document.getElementById('badges-close').addEventListener('click', closeBadges);
badgesOverlay.addEventListener('click', e => {
  if (e.target === badgesOverlay) closeBadges();
});

// ── Suggest an edit ───────────────────────────────────────────────────────────
const suggestOverlay = document.getElementById('suggest-overlay');
const suggestForm = document.getElementById('suggest-form');
const suggestStatus = document.getElementById('suggest-status');
let suggestLocId = null;

window.openSuggest = function (id) {
  const loc = LOC_BY_ID.get(id);
  if (!loc) return;
  suggestLocId = id;
  suggestForm.reset();
  suggestStatus.textContent = '';
  suggestStatus.className = 'suggest-status';
  document.getElementById('suggest-submit').disabled = false;
  document.getElementById('suggest-location').textContent = locName(loc) + (loc.address ? ` \u2014 ${loc.address}` : '');
  map.closePopup();
  suggestOverlay.classList.remove('hidden');
  document.getElementById('suggest-message').focus();
};

function closeSuggest() {
  suggestOverlay.classList.add('hidden');
}

suggestForm.addEventListener('submit', async e => {
  e.preventDefault();
  const loc = LOC_BY_ID.get(suggestLocId);
  const submit = document.getElementById('suggest-submit');
  submit.disabled = true;
  suggestStatus.className = 'suggest-status';
  suggestStatus.textContent = 'Sending\u2026';
  try {
    const res = await fetch('/api/suggestions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        location_id: suggestLocId,
        location_name: loc ? locName(loc) : '',
        kind: document.getElementById('suggest-kind').value,
        message: document.getElementById('suggest-message').value,
      }),
    });
    if (res.ok) {
      suggestStatus.className = 'suggest-status ok';
      suggestStatus.textContent = 'Thanks! Your suggestion was sent.';
      setTimeout(closeSuggest, 1200);
      return;
    }
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Something went wrong');
  } catch (err) {
    suggestStatus.className = 'suggest-status err';
    suggestStatus.textContent = err.message;
    submit.disabled = false;
  }
});
document.getElementById('suggest-close').addEventListener('click', closeSuggest);
suggestOverlay.addEventListener('click', e => {
  if (e.target === suggestOverlay) closeSuggest();
});

// ── About & privacy ───────────────────────────────────────────────────────────
const aboutOverlay = document.getElementById('about-overlay');
function openAbout() {
  setMenuOpen(false);
  aboutOverlay.classList.remove('hidden');
  aboutOverlay.querySelector('.about-body').scrollTop = 0;
}
function closeAbout() {
  aboutOverlay.classList.add('hidden');
}
document.querySelectorAll('[data-open-about]').forEach(el => el.addEventListener('click', openAbout));
document.getElementById('about-close').addEventListener('click', closeAbout);
aboutOverlay.addEventListener('click', e => {
  if (e.target === aboutOverlay) closeAbout();
});

// ── Delete my data ────────────────────────────────────────────────────────────
const deleteOverlay = document.getElementById('delete-overlay');
const deleteStatus = document.getElementById('delete-status');
const deleteConfirm = document.getElementById('delete-confirm');

function openDelete() {
  setMenuOpen(false);
  deleteStatus.textContent = '';
  deleteStatus.className = 'suggest-status';
  deleteConfirm.disabled = false;
  deleteOverlay.classList.remove('hidden');
  document.getElementById('delete-cancel').focus();
}
function closeDelete() {
  deleteOverlay.classList.add('hidden');
}

deleteConfirm.addEventListener('click', async () => {
  deleteConfirm.disabled = true;
  deleteStatus.className = 'suggest-status';
  deleteStatus.textContent = 'Deleting\u2026';
  try {
    const res = await fetch('/api/account', { method: 'DELETE' });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || 'Something went wrong');
    }
    // Signed out and wiped: back to the sign-in screen.
    window.location.replace('/');
  } catch (err) {
    deleteStatus.className = 'suggest-status err';
    deleteStatus.textContent = err.message;
    deleteConfirm.disabled = false;
  }
});
document.getElementById('menu-delete').addEventListener('click', openDelete);
document.getElementById('delete-cancel').addEventListener('click', closeDelete);
document.getElementById('delete-close').addEventListener('click', closeDelete);
deleteOverlay.addEventListener('click', e => {
  if (e.target === deleteOverlay) closeDelete();
});

// ── Name & leaderboard ────────────────────────────────────────────────────────
let myName = null;

const nameOverlay = document.getElementById('name-overlay');
const nameForm = document.getElementById('name-form');
const nameInput = document.getElementById('name-input');
const nameStatus = document.getElementById('name-status');
const leaderboardOverlay = document.getElementById('leaderboard-overlay');
const leaderboardList = document.getElementById('leaderboard-list');
const leaderboardSummary = document.getElementById('leaderboard-summary');
const leaderboardJoin = document.getElementById('leaderboard-join');

function showMyName(name) {
  myName = name || null;
  const nameEl = document.getElementById('user-menu-name');
  nameEl.textContent = myName || '';
  nameEl.classList.toggle('hidden', !myName);
  document.getElementById('menu-name').textContent = myName ? 'Change name' : 'Set your name';
}

let returnToLeaderboard = false;

function openName() {
  setMenuOpen(false);
  returnToLeaderboard = !leaderboardOverlay.classList.contains('hidden');
  closeLeaderboard();
  nameForm.reset();
  nameInput.value = myName || '';
  nameStatus.textContent = '';
  nameStatus.className = 'suggest-status';
  document.getElementById('name-submit').disabled = false;
  nameOverlay.classList.remove('hidden');
  nameInput.focus();
  nameInput.select();
}

function closeName() {
  nameOverlay.classList.add('hidden');
  returnToLeaderboard = false;
}

nameForm.addEventListener('submit', async e => {
  e.preventDefault();
  const submit = document.getElementById('name-submit');
  submit.disabled = true;
  nameStatus.className = 'suggest-status';
  nameStatus.textContent = 'Saving\u2026';
  try {
    const res = await fetch('/api/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: nameInput.value }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Something went wrong');
    showMyName(data.name);
    nameStatus.className = 'suggest-status ok';
    nameStatus.textContent = 'Saved!';
    const backToBoard = returnToLeaderboard;
    setTimeout(() => {
      closeName();
      if (backToBoard) openLeaderboard();
    }, 600);
  } catch (err) {
    nameStatus.className = 'suggest-status err';
    nameStatus.textContent = err.message;
    submit.disabled = false;
  }
});
document.getElementById('name-close').addEventListener('click', closeName);
nameOverlay.addEventListener('click', e => {
  if (e.target === nameOverlay) closeName();
});
document.getElementById('menu-name').addEventListener('click', openName);

function closeLeaderboard() {
  leaderboardOverlay.classList.add('hidden');
}

async function openLeaderboard() {
  setMenuOpen(false);
  leaderboardOverlay.classList.remove('hidden');
  leaderboardSummary.textContent = '';
  leaderboardList.textContent = 'Loading\u2026';
  leaderboardJoin.classList.add('hidden');

  let data;
  try {
    const res = await fetch('/api/leaderboard');
    if (!res.ok) throw new Error();
    data = await res.json();
  } catch {
    leaderboardList.textContent = 'Could not load the leaderboard.';
    return;
  }

  leaderboardList.textContent = '';
  leaderboardSummary.textContent = data.memberCount === 1 ? '1 member on the board' : `${data.memberCount} members on the board`;

  if (!data.entries.length) {
    const empty = document.createElement('p');
    empty.className = 'history-empty';
    empty.textContent = 'No one is on the board yet. Pick a name and check in somewhere to be first!';
    leaderboardList.appendChild(empty);
  }

  for (const row of data.entries) {
    const item = document.createElement('div');
    item.className = 'leaderboard-row' + (row.me ? ' me' : '') + (row.rank <= 3 ? ` top${row.rank}` : '');
    const rank = document.createElement('span');
    rank.className = 'leaderboard-rank';
    rank.textContent = row.rank;
    const name = document.createElement('span');
    name.className = 'leaderboard-name';
    name.textContent = row.name + (row.me ? ' (you)' : '');
    const total = document.createElement('span');
    total.className = 'leaderboard-total';
    total.textContent = row.total;
    item.append(rank, name, total);
    leaderboardList.appendChild(item);
  }

  // Prompt people who aren't on the board yet.
  const joinBtn = document.getElementById('leaderboard-join-btn');
  if (!data.me) {
    joinBtn.textContent = 'Choose a name to join';
    leaderboardJoin.classList.remove('hidden');
  } else if (data.me.rank === null) {
    joinBtn.textContent = 'Change name';
    leaderboardJoin.classList.add('hidden');
    const note = document.createElement('p');
    note.className = 'history-empty';
    note.textContent = 'Check in somewhere to appear on the board.';
    leaderboardList.appendChild(note);
  }
}

document.getElementById('leaderboard-btn').addEventListener('click', openLeaderboard);
document.getElementById('menu-leaderboard').addEventListener('click', openLeaderboard);
document.getElementById('leaderboard-close').addEventListener('click', closeLeaderboard);
document.getElementById('leaderboard-join-btn').addEventListener('click', openName);
leaderboardOverlay.addEventListener('click', e => {
  if (e.target === leaderboardOverlay) closeLeaderboard();
});

// ── Bootstrap: check auth then load checkins ──────────────────────────────────
async function init() {
  const meRes = await fetch('/api/me');
  if (!meRes.ok) {
    document.getElementById('login-overlay').classList.remove('hidden');
    return;
  }

  const user = await meRes.json();
  showMyName(user.name);
  if (user.email) {
    const emailEl = document.getElementById('user-menu-email');
    emailEl.textContent = user.email;
    emailEl.classList.remove('hidden');
  }

  const checkinRes = await fetch('/api/checkins');
  if (checkinRes.ok) {
    const ids = await checkinRes.json();
    visited = new Set(ids);
  }

  updateProgress();
  refreshMarkers();
  buildSidebar();
  knownBadges = earnedBadgeIds();
  updateBadgeCount();
  locateUser();
}

init();
