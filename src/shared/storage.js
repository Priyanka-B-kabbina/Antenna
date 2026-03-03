import { STORAGE_KEYS, CACHE_TTL } from './constants.js';

/**
 * Cache leads to chrome.storage.local
 */
export async function cacheLeads(leads) {
  try {
    await chrome.storage.local.set({
      [STORAGE_KEYS.LEADS]: leads,
      [STORAGE_KEYS.LAST_SYNC]: Date.now()
    });
    return true;
  } catch (error) {
    console.error('Error caching leads:', error);
    return false;
  }
}

/**
 * Get cached leads from chrome.storage.local
 */
export async function getCachedLeads(filters = {}) {
  try {
    const result = await chrome.storage.local.get([STORAGE_KEYS.LEADS]);
    let leads = result[STORAGE_KEYS.LEADS] || [];

    // Apply filters if provided
    if (filters.platform && filters.platform !== 'all') {
      leads = leads.filter(lead => lead.platform === filters.platform);
    }

    if (filters.status && filters.status !== 'all') {
      leads = leads.filter(lead => lead.status === filters.status);
    }

    return leads;
  } catch (error) {
    console.error('Error getting cached leads:', error);
    return [];
  }
}

/**
 * Cache stats with timestamp
 */
export async function cacheStats(stats) {
  try {
    const cacheData = {
      data: stats,
      timestamp: Date.now()
    };
    await chrome.storage.local.set({
      [STORAGE_KEYS.STATS]: cacheData
    });
    return true;
  } catch (error) {
    console.error('Error caching stats:', error);
    return false;
  }
}

/**
 * Get cached stats (check TTL, return if valid)
 */
export async function getCachedStats() {
  try {
    const result = await chrome.storage.local.get([STORAGE_KEYS.STATS]);
    const cacheData = result[STORAGE_KEYS.STATS];

    if (!cacheData) return null;

    const now = Date.now();
    const age = now - cacheData.timestamp;

    // Return null if cache is expired
    if (age > CACHE_TTL) return null;

    return cacheData.data;
  } catch (error) {
    console.error('Error getting cached stats:', error);
    return null;
  }
}

/**
 * Save configuration to chrome.storage.local
 */
export async function saveConfig(config) {
  try {
    await chrome.storage.local.set({
      [STORAGE_KEYS.CONFIG]: config
    });
    return true;
  } catch (error) {
    console.error('Error saving config:', error);
    return false;
  }
}

/**
 * Get configuration from chrome.storage.local
 */
export async function getConfig() {
  try {
    const result = await chrome.storage.local.get([STORAGE_KEYS.CONFIG]);
    return result[STORAGE_KEYS.CONFIG] || null;
  } catch (error) {
    console.error('Error getting config:', error);
    return null;
  }
}

/**
 * Update a single lead's status
 */
export async function updateLeadStatusInCache(leadId, status) {
  try {
    const result = await chrome.storage.local.get([STORAGE_KEYS.LEADS]);
    let leads = result[STORAGE_KEYS.LEADS] || [];

    leads = leads.map(lead =>
      lead.id === leadId ? { ...lead, status } : lead
    );

    await chrome.storage.local.set({
      [STORAGE_KEYS.LEADS]: leads
    });

    return true;
  } catch (error) {
    console.error('Error updating lead status in cache:', error);
    return false;
  }
}

/**
 * Clear all cached data
 */
export async function clearCache() {
  try {
    await chrome.storage.local.remove([
      STORAGE_KEYS.LEADS,
      STORAGE_KEYS.STATS,
      STORAGE_KEYS.LAST_SYNC
    ]);
    return true;
  } catch (error) {
    console.error('Error clearing cache:', error);
    return false;
  }
}

/**
 * Get last sync timestamp
 */
export async function getLastSync() {
  try {
    const result = await chrome.storage.local.get([STORAGE_KEYS.LAST_SYNC]);
    return result[STORAGE_KEYS.LAST_SYNC] || null;
  } catch (error) {
    console.error('Error getting last sync:', error);
    return null;
  }
}
