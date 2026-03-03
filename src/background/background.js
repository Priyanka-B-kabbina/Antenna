/**
 * Background Service Worker - Agent Communication Hub
 * Manages communication between UI, backend API, and agent workflow
 */

import { saveConfig as saveConfigToStorage, cacheLeads, cacheStats, updateLeadStatusInCache } from '../shared/storage.js';
import { saveConfig as saveConfigToAPI, fetchLeads, updateLeadStatus, fetchStats } from '../shared/api.js';
import { MESSAGE_TYPES, ALARMS, STORAGE_KEYS } from '../shared/constants.js';
import { updateBadge, showNotification } from '../shared/utils.js';
import { mockLeads, mockStats } from '../shared/mockData.js';

// Constants
const LEAD_CHECK_INTERVAL = 60; // minutes
const SYNC_INTERVAL = 5; // minutes

/**
 * Extension installed/updated
 */
chrome.runtime.onInstalled.addListener(async () => {
  console.log('Antenna installed');

  // Initialize mock data for testing
  await initializeMockData();

  // Setup alarms for periodic checks
  setupAlarms();

  // Set default badge
  updateBadge(0);
});

/**
 * Open side panel when extension icon is clicked
 */
chrome.action.onClicked.addListener((tab) => {
  chrome.sidePanel.open({ windowId: tab.windowId });
});

/**
 * Initialize mock data for testing
 */
async function initializeMockData() {
  try {
    // Cache mock leads
    await cacheLeads(mockLeads);

    // Cache mock stats
    await cacheStats(mockStats);

    console.log('Mock data initialized for testing');
  } catch (error) {
    console.error('Error initializing mock data:', error);
  }
}

/**
 * Setup periodic alarms
 */
function setupAlarms() {
  // Lead check alarm (every hour)
  chrome.alarms.create(ALARMS.LEAD_CHECK, {
    periodInMinutes: LEAD_CHECK_INTERVAL
  });

  // Sync alarm (every 5 minutes)
  chrome.alarms.create(ALARMS.SYNC, {
    periodInMinutes: SYNC_INTERVAL
  });
}

/**
 * Handle alarm triggers
 */
chrome.alarms.onAlarm.addListener(async (alarm) => {
  console.log('Alarm triggered:', alarm.name);

  switch (alarm.name) {
    case ALARMS.LEAD_CHECK:
      await checkForNewLeads();
      break;

    case ALARMS.SYNC:
      await syncWithBackend();
      break;
  }
});

/**
 * Check for new leads from backend
 */
async function checkForNewLeads() {
  try {
    console.log('Checking for new leads...');

    // Fetch leads from backend API
    const response = await fetchLeads({ status: 'new' });

    if (response.success && response.data) {
      const newLeads = response.data;

      // Get existing leads from cache
      const cachedData = await chrome.storage.local.get([STORAGE_KEYS.LEADS]);
      const existingLeads = cachedData[STORAGE_KEYS.LEADS] || [];

      // Find truly new leads (not in cache)
      const newLeadIds = new Set(existingLeads.map(l => l.id));
      const trulyNewLeads = newLeads.filter(l => !newLeadIds.has(l.id));

      if (trulyNewLeads.length > 0) {
        // Merge and cache
        const allLeads = [...trulyNewLeads, ...existingLeads];
        await cacheLeads(allLeads);

        // Update badge
        const newCount = allLeads.filter(l => l.status === 'new').length;
        updateBadge(newCount);

        // Show notification
        showNotification(
          'New Leads Found!',
          `Found ${trulyNewLeads.length} new potential customer${trulyNewLeads.length > 1 ? 's' : ''}`
        );

        console.log(`Found ${trulyNewLeads.length} new leads`);
      }
    }
  } catch (error) {
    console.error('Error checking for new leads:', error);
    // Note: Backend might not be available yet, this is expected
  }
}

/**
 * Sync local changes with backend
 */
async function syncWithBackend() {
  try {
    console.log('Syncing with backend...');

    // In a real implementation, this would:
    // 1. Send any pending status updates to backend
    // 2. Fetch latest stats
    // 3. Reconcile any conflicts

    // For now, just log
    console.log('Sync completed');
  } catch (error) {
    console.error('Error syncing with backend:', error);
  }
}

/**
 * Listen for messages from popup and content scripts
 */
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('Message received:', request.action);

  // Handle different message types
  switch (request.action) {
    case MESSAGE_TYPES.UPDATE_CONFIG:
      handleUpdateConfig(request.data)
        .then(result => sendResponse(result))
        .catch(error => sendResponse({ success: false, error: error.message }));
      break;

    case MESSAGE_TYPES.FETCH_LEADS:
      handleFetchLeads(request.filters)
        .then(result => sendResponse(result))
        .catch(error => sendResponse({ success: false, error: error.message }));
      break;

    case MESSAGE_TYPES.UPDATE_LEAD_STATUS:
      handleUpdateLeadStatus(request.leadId, request.status)
        .then(result => sendResponse(result))
        .catch(error => sendResponse({ success: false, error: error.message }));
      break;

    case MESSAGE_TYPES.FETCH_STATS:
      handleFetchStats(request.dateRange)
        .then(result => sendResponse(result))
        .catch(error => sendResponse({ success: false, error: error.message }));
      break;

    default:
      console.warn('Unknown message action:', request.action);
      sendResponse({ success: false, error: 'Unknown action' });
  }

  // Keep message channel open for async response
  return true;
});

/**
 * Handle update configuration request
 */
async function handleUpdateConfig(config) {
  try {
    console.log('Updating configuration:', config);

    // Save to local storage
    await saveConfigToStorage(config);

    // Send to backend API
    const response = await saveConfigToAPI(config);

    if (response.success) {
      console.log('Configuration saved to backend');

      // Trigger immediate lead check with new config
      await checkForNewLeads();

      return { success: true, message: 'Configuration saved' };
    } else {
      // Backend failed, but local storage succeeded
      console.warn('Backend save failed, config saved locally only');
      return { success: true, message: 'Configuration saved locally, backend sync pending' };
    }
  } catch (error) {
    console.error('Error updating config:', error);
    throw error;
  }
}

/**
 * Handle fetch leads request
 */
async function handleFetchLeads(filters) {
  try {
    console.log('Fetching leads with filters:', filters);

    // Try to fetch from backend first
    const response = await fetchLeads(filters);

    if (response.success && response.data) {
      // Cache the leads
      await cacheLeads(response.data);

      return { success: true, data: response.data };
    } else {
      // Backend failed, return cached data
      const cachedData = await chrome.storage.local.get([STORAGE_KEYS.LEADS]);
      const leads = cachedData[STORAGE_KEYS.LEADS] || [];

      console.log('Backend unavailable, returning cached leads');
      return { success: true, data: leads, cached: true };
    }
  } catch (error) {
    console.error('Error fetching leads:', error);

    // Return cached data as fallback
    const cachedData = await chrome.storage.local.get([STORAGE_KEYS.LEADS]);
    const leads = cachedData[STORAGE_KEYS.LEADS] || [];

    return { success: true, data: leads, cached: true };
  }
}

/**
 * Handle update lead status request
 */
async function handleUpdateLeadStatus(leadId, status) {
  try {
    console.log('Updating lead status:', leadId, status);

    // Update in local cache first
    await updateLeadStatusInCache(leadId, status);

    // Send to backend API
    const response = await updateLeadStatus(leadId, status);

    if (response.success) {
      console.log('Lead status updated in backend');
    } else {
      console.warn('Backend update failed, will retry in next sync');
    }

    // Update badge count
    const cachedData = await chrome.storage.local.get([STORAGE_KEYS.LEADS]);
    const leads = cachedData[STORAGE_KEYS.LEADS] || [];
    const newCount = leads.filter(l => l.status === 'new').length;
    updateBadge(newCount);

    return { success: true, message: 'Lead status updated' };
  } catch (error) {
    console.error('Error updating lead status:', error);
    throw error;
  }
}

/**
 * Handle fetch stats request
 */
async function handleFetchStats(dateRange) {
  try {
    console.log('Fetching stats for date range:', dateRange);

    // Try to fetch from backend first
    const response = await fetchStats(dateRange);

    if (response.success && response.data) {
      // Cache the stats
      await cacheStats(response.data);

      return { success: true, data: response.data };
    } else {
      // Backend failed, return cached stats
      const cachedData = await chrome.storage.local.get([STORAGE_KEYS.STATS]);
      const stats = cachedData[STORAGE_KEYS.STATS];

      console.log('Backend unavailable, returning cached stats');
      return { success: true, data: stats ? stats.data : null, cached: true };
    }
  } catch (error) {
    console.error('Error fetching stats:', error);

    // Return cached data as fallback
    const cachedData = await chrome.storage.local.get([STORAGE_KEYS.STATS]);
    const stats = cachedData[STORAGE_KEYS.STATS];

    return { success: true, data: stats ? stats.data : null, cached: true };
  }
}

console.log('Background service worker initialized');
