import { getCachedStats, getCachedLeads } from '../shared/storage.js';
import { formatNumber, calculatePercentage } from '../shared/utils.js';
import { STATUS, PLATFORMS } from '../shared/constants.js';
import { mockStats } from '../shared/mockData.js';

// State
let currentDateRange = '7d';

// Initialize page
document.addEventListener('DOMContentLoaded', () => {
  setupEventListeners();
  loadAnalytics();
});

/**
 * Setup event listeners
 */
function setupEventListeners() {
  // Date range filter
  document.getElementById('dateRangeFilter').addEventListener('change', (e) => {
    currentDateRange = e.target.value;
    loadAnalytics();
  });

  // Listen for storage changes
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === 'local') {
      loadAnalytics();
    }
  });
}

/**
 * Load analytics data
 */
async function loadAnalytics() {
  showLoading(true);

  try {
    // Try to get cached stats
    let stats = await getCachedStats();

    // If no cached stats, calculate from leads
    if (!stats) {
      const leads = await getCachedLeads();
      if (leads && leads.length > 0) {
        stats = calculateStatsFromLeads(leads);
      } else {
        // Use mock data for testing
        stats = mockStats;
        console.log('Using mock stats for testing');
      }
    }

    displayAnalytics(stats);
    hideEmptyState();
  } catch (error) {
    console.error('Error loading analytics:', error);
    showEmptyState();
  } finally {
    showLoading(false);
  }
}

/**
 * Calculate stats from leads array
 */
function calculateStatsFromLeads(leads) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // Filter leads by date range
  const filteredLeads = filterLeadsByDateRange(leads, currentDateRange);

  // Calculate stats
  const totalLeads = filteredLeads.length;
  const newToday = leads.filter(lead => {
    const leadDate = new Date(lead.createdAt);
    return leadDate >= today;
  }).length;

  const leadsDone = filteredLeads.filter(l => l.status === STATUS.DONE).length;
  const engagementRate = calculatePercentage(leadsDone, totalLeads);

  // Leads by platform
  const leadsByPlatform = {
    reddit: filteredLeads.filter(l => l.platform === PLATFORMS.REDDIT).length,
    twitter: filteredLeads.filter(l => l.platform === PLATFORMS.TWITTER).length
  };

  // Status distribution
  const statusDistribution = {
    new: filteredLeads.filter(l => l.status === STATUS.NEW).length,
    done: leadsDone,
    not_done: filteredLeads.filter(l => l.status === STATUS.NOT_DONE).length
  };

  // Top keywords
  const keywordCounts = {};
  filteredLeads.forEach(lead => {
    lead.matchedKeywords.forEach(keyword => {
      keywordCounts[keyword] = (keywordCounts[keyword] || 0) + 1;
    });
  });

  const topKeywords = Object.entries(keywordCounts)
    .map(([keyword, count]) => ({ keyword, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return {
    totalLeads,
    newToday,
    leadsDone,
    engagementRate,
    leadsByPlatform,
    statusDistribution,
    topKeywords
  };
}

/**
 * Filter leads by date range
 */
function filterLeadsByDateRange(leads, dateRange) {
  const now = new Date();
  let cutoffDate;

  switch (dateRange) {
    case '7d':
      cutoffDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      break;
    case '30d':
      cutoffDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      break;
    case '90d':
      cutoffDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      break;
    default:
      cutoffDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  }

  return leads.filter(lead => {
    const leadDate = new Date(lead.createdAt);
    return leadDate >= cutoffDate;
  });
}

/**
 * Display analytics data
 */
function displayAnalytics(stats) {
  // Summary cards
  document.getElementById('totalLeadsValue').textContent = formatNumber(stats.totalLeads || 0);
  document.getElementById('newTodayValue').textContent = formatNumber(stats.newToday || 0);
  document.getElementById('leadsDoneValue').textContent = formatNumber(stats.leadsDone || 0);
  document.getElementById('engagementRateValue').textContent = `${stats.engagementRate || 0}%`;

  // Platform breakdown
  displayPlatformBreakdown(stats.leadsByPlatform);

  // Status distribution
  displayStatusDistribution(stats.statusDistribution);

  // Top keywords
  displayTopKeywords(stats.topKeywords);
}

/**
 * Display platform breakdown
 */
function displayPlatformBreakdown(platformData) {
  const total = platformData.reddit + platformData.twitter;

  const redditPercent = total > 0 ? (platformData.reddit / total) * 100 : 0;
  const twitterPercent = total > 0 ? (platformData.twitter / total) * 100 : 0;

  document.getElementById('redditCount').textContent = formatNumber(platformData.reddit);
  document.getElementById('twitterCount').textContent = formatNumber(platformData.twitter);

  document.getElementById('redditBar').style.width = `${redditPercent}%`;
  document.getElementById('twitterBar').style.width = `${twitterPercent}%`;
}

/**
 * Display status distribution
 */
function displayStatusDistribution(statusData) {
  document.getElementById('statusNewCount').textContent = formatNumber(statusData.new);
  document.getElementById('statusDoneCount').textContent = formatNumber(statusData.done);
  document.getElementById('statusNotDoneCount').textContent = formatNumber(statusData.not_done);
}

/**
 * Display top keywords
 */
function displayTopKeywords(keywords) {
  const container = document.getElementById('keywordsList');
  container.innerHTML = '';

  if (!keywords || keywords.length === 0) {
    container.innerHTML = '<p style="text-align: center; color: #999; font-size: 13px; padding: 12px;">No keywords data yet</p>';
    return;
  }

  keywords.forEach(item => {
    const row = document.createElement('div');
    row.className = 'keyword-row';
    row.innerHTML = `
      <span class="keyword-name">${item.keyword}</span>
      <span class="keyword-count">${formatNumber(item.count)}</span>
    `;
    container.appendChild(row);
  });
}

/**
 * Show/hide loading indicator
 */
function showLoading(show) {
  document.getElementById('loadingIndicator').style.display = show ? 'block' : 'none';
}

/**
 * Show empty state
 */
function showEmptyState() {
  document.getElementById('emptyState').style.display = 'block';
}

/**
 * Hide empty state
 */
function hideEmptyState() {
  document.getElementById('emptyState').style.display = 'none';
}
