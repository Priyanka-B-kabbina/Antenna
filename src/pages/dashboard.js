import { getCachedLeads, updateLeadStatusInCache, cacheLeads } from '../shared/storage.js';
import { filterLeads, sortLeadsByDate, formatTimestamp, truncateText } from '../shared/utils.js';
import { MESSAGE_TYPES, LEADS_PER_PAGE, PLATFORMS, STATUS, GOOGLE_SHEETS } from '../shared/constants.js';
import { mockLeads } from '../shared/mockData.js';
import { fetchLeadsFromGoogleSheets } from '../shared/api.js';

// State
let allLeads = [];
let filteredLeads = [];
let displayedLeads = [];
let currentPage = 0;

// Initialize page
document.addEventListener('DOMContentLoaded', () => {
  setupEventListeners();
  loadLeads();

  // Refresh leads periodically
  setInterval(() => {
    loadLeads();
  }, GOOGLE_SHEETS.REFRESH_INTERVAL);
});

/**
 * Setup event listeners
 */
function setupEventListeners() {
  // Filter listeners
  document.getElementById('platformFilter').addEventListener('change', applyFilters);
  document.getElementById('statusFilter').addEventListener('change', applyFilters);
  document.getElementById('searchInput').addEventListener('input', debounce(applyFilters, 300));

  // Load more button
  document.getElementById('loadMoreBtn').addEventListener('click', loadMore);

  // Go to keywords button
  document.getElementById('goToKeywordsBtn').addEventListener('click', () => {
    // Send message to parent to switch tab
    window.parent.postMessage({ action: 'switchTab', page: 'keywords' }, '*');
  });

  // Listen for storage changes
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === 'local' && changes.leadgen_leads) {
      loadLeads();
    }
  });
}

/**
 * Load leads from Google Sheets
 */
async function loadLeads() {
  showLoading(true);

  try {
    // Fetch from Google Sheets
    const result = await fetchLeadsFromGoogleSheets();

    if (result.success) {
      allLeads = sortLeadsByDate(result.data);
      await cacheLeads(allLeads);
      applyFilters();
      showStatus(`Loaded ${allLeads.length} leads from Google Sheets`, 'success');
    } else {
      // Fall back to cached data
      const cached = await getCachedLeads();
      if (cached && cached.length > 0) {
        allLeads = sortLeadsByDate(cached);
        applyFilters();
        showStatus('Using cached data (Google Sheets unavailable)', 'warning');
      } else {
        showStatus('Failed to load leads: ' + result.error, 'error');
        showEmptyState();
      }
    }
  } catch (error) {
    console.error('Error loading leads:', error);

    // Try to load cached data
    const cached = await getCachedLeads();
    if (cached && cached.length > 0) {
      allLeads = sortLeadsByDate(cached);
      applyFilters();
      showStatus('Using cached data (offline)', 'warning');
    } else {
      showStatus('Error loading leads', 'error');
      showEmptyState();
    }
  } finally {
    showLoading(false);
  }
}

/**
 * Apply filters to leads
 */
function applyFilters() {
  const filters = {
    platform: document.getElementById('platformFilter').value,
    status: document.getElementById('statusFilter').value,
    search: document.getElementById('searchInput').value.trim()
  };

  filteredLeads = filterLeads(allLeads, filters);
  currentPage = 0;
  displayedLeads = [];

  if (filteredLeads.length === 0) {
    showEmptyState();
  } else {
    hideEmptyState();
    loadMore();
  }
}

/**
 * Load more leads (pagination)
 */
function loadMore() {
  const start = currentPage * LEADS_PER_PAGE;
  const end = start + LEADS_PER_PAGE;
  const nextLeads = filteredLeads.slice(start, end);

  displayedLeads = [...displayedLeads, ...nextLeads];
  renderLeads(displayedLeads);

  currentPage++;

  // Show/hide load more button
  const hasMore = end < filteredLeads.length;
  document.getElementById('loadMoreContainer').style.display = hasMore ? 'block' : 'none';
}

/**
 * Render leads to DOM
 */
function renderLeads(leads) {
  const container = document.getElementById('leadsList');
  container.innerHTML = '';

  leads.forEach(lead => {
    const card = createLeadCard(lead);
    container.appendChild(card);
  });
}

/**
 * Create a lead card element
 */
function createLeadCard(lead) {
  const card = document.createElement('div');
  card.className = 'lead-card';
  card.dataset.leadId = lead.id;

  // Platform badge
  const platformIcon = lead.platform === PLATFORMS.REDDIT ? '🔴' : '🐦';
  const platformClass = lead.platform === PLATFORMS.REDDIT ? 'reddit' : 'twitter';

  // Status badge
  let statusBadge = '';
  if (lead.status !== STATUS.NEW) {
    const statusText = lead.status === STATUS.DONE ? 'Done' : 'Not Relevant';
    const statusClass = lead.status === STATUS.DONE ? 'done' : 'not_done';
    statusBadge = `<span class="status-badge ${statusClass}">${statusText}</span>`;
  }

  // Keywords
  const keywordBadges = lead.matchedKeywords
    .map(k => `<span class="keyword-badge">${k}</span>`)
    .join('');

  // Action buttons based on status
  let actionButtons = '';
  if (lead.status === STATUS.NEW) {
    actionButtons = `
      <button class="action-btn open" data-action="open">
        🔗 Open Post
      </button>
      <button class="action-btn done" data-action="done">
        ✓ Mark as Done
      </button>
      <button class="action-btn not-relevant" data-action="not_done">
        ✗ Not Relevant
      </button>
    `;
  } else {
    actionButtons = `
      <button class="action-btn open" data-action="open">
        🔗 Open Post
      </button>
      <button class="action-btn not-relevant" data-action="reset">
        ↺ Reset to New
      </button>
    `;
  }

  card.innerHTML = `
    <div class="lead-header">
      <span class="platform-badge ${platformClass}">
        <span class="platform-icon">${platformIcon}</span>
        ${lead.platform}
      </span>
      <span class="timestamp">${formatTimestamp(lead.timestamp)}</span>
    </div>

    ${statusBadge}

    <a href="${lead.authorProfileUrl}" target="_blank" class="lead-author">
      @${lead.authorUsername}
    </a>

    <div class="lead-content">
      ${truncateText(lead.postContent, 200)}
    </div>

    <div class="lead-keywords">
      ${keywordBadges}
    </div>

    <div class="lead-actions">
      ${actionButtons}
    </div>
  `;

  // Add event listeners to action buttons
  card.querySelectorAll('.action-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const action = e.currentTarget.dataset.action;
      handleAction(lead, action);
    });
  });

  return card;
}

/**
 * Handle action button clicks
 */
async function handleAction(lead, action) {
  switch (action) {
    case 'open':
      chrome.tabs.create({ url: lead.postUrl });
      break;

    case 'done':
      await updateLeadStatus(lead.id, STATUS.DONE);
      break;

    case 'not_done':
      await updateLeadStatus(lead.id, STATUS.NOT_DONE);
      break;

    case 'reset':
      await updateLeadStatus(lead.id, STATUS.NEW);
      break;
  }
}

/**
 * Update lead status
 */
async function updateLeadStatus(leadId, status) {
  try {
    // Update in local cache
    await updateLeadStatusInCache(leadId, status);

    // Update in local state
    allLeads = allLeads.map(lead =>
      lead.id === leadId ? { ...lead, status } : lead
    );

    // Send message to background worker to sync with backend
    chrome.runtime.sendMessage({
      action: MESSAGE_TYPES.UPDATE_LEAD_STATUS,
      leadId: leadId,
      status: status
    });

    // Re-apply filters and re-render
    applyFilters();
  } catch (error) {
    console.error('Error updating lead status:', error);
  }
}

/**
 * Show/hide loading indicator
 */
function showLoading(show) {
  document.getElementById('loadingIndicator').style.display = show ? 'block' : 'none';
  document.getElementById('leadsList').style.display = show ? 'none' : 'block';
}

/**
 * Show empty state
 */
function showEmptyState() {
  document.getElementById('emptyState').style.display = 'block';
  document.getElementById('leadsList').style.display = 'none';
  document.getElementById('loadMoreContainer').style.display = 'none';
}

/**
 * Hide empty state
 */
function hideEmptyState() {
  document.getElementById('emptyState').style.display = 'none';
  document.getElementById('leadsList').style.display = 'block';
}

/**
 * Debounce function
 */
function debounce(func, delay) {
  let timeoutId;
  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(this, args), delay);
  };
}
