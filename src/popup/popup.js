import { getCachedLeads, getCachedStats } from '../shared/storage.js';
import { STATUS } from '../shared/constants.js';
import { formatNumber } from '../shared/utils.js';

// Current page state
let currentPage = 'keywords';

// Initialize popup
document.addEventListener('DOMContentLoaded', () => {
  initializeTabs();
  loadQuickStats();
  loadPage('keywords');
});

/**
 * Initialize tab navigation
 */
function initializeTabs() {
  const tabButtons = document.querySelectorAll('.tab-btn');

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const page = btn.dataset.page;
      switchTab(page);
    });
  });
}

/**
 * Switch to a different tab
 */
function switchTab(page) {
  // Update active tab button
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.remove('active');
  });

  const activeBtn = document.querySelector(`[data-page="${page}"]`);
  if (activeBtn) {
    activeBtn.classList.add('active');
  }

  // Load the page
  loadPage(page);
}

/**
 * Load page content into iframe
 */
function loadPage(page) {
  currentPage = page;
  const iframe = document.getElementById('pageFrame');
  const pageUrl = `../pages/${page}.html`;
  iframe.src = pageUrl;
}

/**
 * Load quick stats summary
 */
async function loadQuickStats() {
  try {
    // Try to get cached stats first
    let stats = await getCachedStats();

    // If no cached stats, try to get leads and calculate
    if (!stats) {
      const leads = await getCachedLeads();
      stats = calculateStatsFromLeads(leads);
    }

    updateQuickStatsDisplay(stats);
    updateDashboardBadge(stats);
  } catch (error) {
    console.error('Error loading quick stats:', error);
  }
}

/**
 * Calculate stats from leads array
 */
function calculateStatsFromLeads(leads) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const newToday = leads.filter(lead => {
    const leadDate = new Date(lead.createdAt);
    return leadDate >= today;
  }).length;

  const pending = leads.filter(lead => lead.status === STATUS.NEW).length;

  return {
    totalLeads: leads.length,
    newToday: newToday,
    leadsDone: leads.filter(l => l.status === STATUS.DONE).length,
    pending: pending
  };
}

/**
 * Update quick stats display
 */
function updateQuickStatsDisplay(stats) {
  document.getElementById('totalLeadsCount').textContent = formatNumber(stats.totalLeads || 0);
  document.getElementById('newTodayCount').textContent = formatNumber(stats.newToday || 0);
  document.getElementById('pendingCount').textContent = formatNumber(stats.pending || 0);
}

/**
 * Update dashboard badge with new leads count
 */
function updateDashboardBadge(stats) {
  const badge = document.getElementById('dashboardBadge');
  const newCount = stats.pending || 0;

  if (newCount > 0) {
    badge.textContent = newCount > 99 ? '99+' : newCount.toString();
  } else {
    badge.textContent = '';
  }
}

/**
 * Listen for storage changes to update stats in real-time
 */
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'local') {
    loadQuickStats();
  }
});

// Refresh stats every 30 seconds
setInterval(loadQuickStats, 30000);
