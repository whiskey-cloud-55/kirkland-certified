// ── State ─────────────────────────────────────────────────────────────────────
let visited = new Set();
const markers = {};

// ── Map ───────────────────────────────────────────────────────────────────────
const map = L.map('map', {
  center: [38.5, -96],
  zoom: 4,
  zoomControl: true,
});

L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
  attribution: 'Tiles &copy; Esri &mdash; Esri, HERE, Garmin, OpenStreetMap contributors',
  maxNativeZoom: 16,
  maxZoom: 18,
}).addTo(map);

// ── Helpers ───────────────────────────────────────────────────────────────────
function makeIcon(isVisited) {
  return L.divIcon({
    className: '',
    html: `<div class="marker-dot ${isVisited ? 'visited' : 'unvisited'}"></div>`,
    iconSize: [12, 12],
    iconAnchor: [6, 6],
    popupAnchor: [0, -10],
  });
}

function makePopupContent(loc) {
  const isV = visited.has(loc.id);
  return `
    <div class="popup-content">
      <div class="popup-city">${loc.city}</div>
      <div class="popup-state">${loc.state}</div>
      <button class="popup-btn ${isV ? 'mark-unvisited' : 'mark-visited'}"
              onclick="toggleVisited(${loc.id})">
        ${isV ? '✓ Mark as Not Visited' : 'Mark as Visited'}
      </button>
    </div>`;
}

function updateProgress() {
  const total = LOCATIONS.length;
  const count = visited.size;
  document.getElementById('visited-count').textContent = count;
  document.getElementById('total-count').textContent = total;
  document.getElementById('progress-fill').style.width = `${(count / total) * 100}%`;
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

  const loc = LOCATIONS.find(l => l.id === id);
  const marker = markers[id];
  if (marker) {
    marker.setIcon(makeIcon(visited.has(id)));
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
      marker.setIcon(makeIcon(visited.has(id)));
      if (marker.isPopupOpen()) marker.setPopupContent(makePopupContent(loc));
    }
    updateSidebarItem(id);
  }
};

// ── Build map markers ─────────────────────────────────────────────────────────
LOCATIONS.forEach(loc => {
  const marker = L.marker([loc.lat, loc.lng], {
    icon: makeIcon(visited.has(loc.id)),
  }).addTo(map);

  marker.bindPopup(makePopupContent(loc), { maxWidth: 200 });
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
        <span>${loc.city}</span>`;
      item.addEventListener('click', () => {
        window.toggleVisited(loc.id);
        map.setView([loc.lat, loc.lng], Math.max(map.getZoom(), 10));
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
    markers[loc.id]?.setIcon(makeIcon(visited.has(loc.id)));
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
document.getElementById('list-toggle').addEventListener('click', () => {
  sidebar.classList.toggle('hidden');
});

document.getElementById('sidebar-close').addEventListener('click', () => {
  sidebar.classList.add('hidden');
});

// ── Bootstrap: check auth then load checkins ──────────────────────────────────
async function init() {
  const meRes = await fetch('/api/me');
  if (!meRes.ok) {
    document.getElementById('login-overlay').classList.remove('hidden');
    return;
  }

  const checkinRes = await fetch('/api/checkins');
  if (checkinRes.ok) {
    const ids = await checkinRes.json();
    visited = new Set(ids);
  }

  updateProgress();
  refreshMarkers();
  buildSidebar();
}

init();
