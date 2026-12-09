// Achievement badges, computed from the set of visited location ids.
// Pure function (no DOM) so it can be tested with plain Node.

const WAREHOUSE_TIERS = [
  [1, '🛒', 'First Visit'],
  [5, '🧾', 'Regular'],
  [10, '🎟️', 'Member'],
  [25, '📦', 'Bulk Buyer'],
  [50, '🏅', 'Executive'],
  [100, '🏆', 'Centurion'],
  [250, '👑', 'Warehouse Royalty'],
];
const GAS_TIERS = [
  [1, '⛽', "Fill 'er Up"],
  [10, '🛢️', 'Gas Saver'],
  [25, '🚗', 'Pump Pro'],
  [50, '🏎️', 'Fuel Legend'],
];
const STATE_TIERS = [
  [3, '🗺️', 'Tri-State'],
  [10, '🚐', 'Road Tripper'],
  [25, '✈️', 'Cross Country'],
  [40, '🌎', 'Coast to Coast'],
];

function computeBadges(visited, locations) {
  const warehouses = locations.filter(l => l.type !== 'gas');
  const gas = locations.filter(l => l.type === 'gas');
  const visitedWarehouses = warehouses.filter(l => visited.has(l.id));
  const visitedGas = gas.filter(l => visited.has(l.id));
  const statesVisited = new Set(visitedWarehouses.map(l => l.state));

  const badges = [];
  const tier = (list, have, group, noun) => {
    for (const [need, icon, name] of list) {
      badges.push({
        id: `${group}-${need}`, group, icon, name, need, have: Math.min(have, need),
        desc: need === 1 ? `Check in at your first ${noun}` : `Check in at ${need} ${noun}s`,
        earned: have >= need,
      });
    }
  };
  tier(WAREHOUSE_TIERS, visitedWarehouses.length, 'Warehouses', 'warehouse');
  tier(GAS_TIERS, visitedGas.length, 'Gas stations', 'gas station');
  for (const [need, icon, name] of STATE_TIERS) {
    badges.push({
      id: `states-${need}`, group: 'Travel', icon, name, need, have: Math.min(statesVisited.size, need),
      desc: `Visit warehouses in ${need} different states`, earned: statesVisited.size >= need,
    });
  }

  // Full Service: a warehouse and the gas station next to it, both visited.
  const fullService = visitedGas.filter(g =>
    visitedWarehouses.some(w => w.state === g.state && Math.abs(w.lat - g.lat) < 0.01 && Math.abs(w.lng - g.lng) < 0.01)).length;
  badges.push({
    id: 'full-service', group: 'Special', icon: '🔧', name: 'Full Service', need: 1, have: Math.min(fullService, 1),
    desc: 'Visit a warehouse and its gas station', earned: fullService >= 1,
  });
  if (warehouses.length) {
    badges.push({
      id: 'kirkland-certified', group: 'Special', icon: '💎', name: 'Kirkland Certified', need: warehouses.length,
      have: visitedWarehouses.length, desc: 'Visit every warehouse', earned: visitedWarehouses.length >= warehouses.length,
    });
  }
  if (gas.length) {
    badges.push({
      id: 'pump-master', group: 'Special', icon: '🛢️', name: 'Pump Master', need: gas.length,
      have: visitedGas.length, desc: 'Visit every gas station', earned: visitedGas.length >= gas.length,
    });
  }

  // One badge per state whose warehouses are all visited.
  const byState = {};
  warehouses.forEach(l => { (byState[l.state] ||= []).push(l); });
  let statesCompleted = 0;
  for (const state of Object.keys(byState).sort()) {
    const total = byState[state].length;
    const have = byState[state].filter(l => visited.has(l.id)).length;
    if (have === total) {
      statesCompleted += 1;
      badges.push({
        id: `state-${state}`, group: 'States completed', icon: '⭐', name: `${state} Complete`, need: total, have,
        desc: total === 1 ? `Visited the only warehouse in ${state}` : `Visited all ${total} warehouses in ${state}`, earned: true,
      });
    }
  }
  return { badges, statesCompleted, totalStates: Object.keys(byState).length };
}

if (typeof module !== 'undefined') module.exports = { computeBadges };
