import { API_BASE_URL, GOOGLE_SHEETS } from './constants.js';
import {
  parseCSV,
  detectPlatform,
  extractUsername,
  buildProfileUrl,
  generateIdFromString,
  findMatchedKeywords,
  truncateText
} from './utils.js';
import { getConfig as getConfigFromStorage } from './storage.js';

/**
 * Base fetch wrapper with error handling
 */
async function apiFetch(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  try {
    const response = await fetch(url, { ...defaultOptions, ...options });

    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return { success: true, data };
  } catch (error) {
    console.error('API fetch error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Save configuration to backend
 * POST /api/config
 */
export async function saveConfig(config) {
  return await apiFetch('/config', {
    method: 'POST',
    body: JSON.stringify(config),
  });
}

/**
 * Get configuration from backend
 * GET /api/config
 */
export async function getConfig() {
  return await apiFetch('/config', {
    method: 'GET',
  });
}

/**
 * Fetch leads with optional filters
 * GET /api/leads?platform=reddit&status=new
 */
export async function fetchLeads(filters = {}) {
  const params = new URLSearchParams();

  if (filters.platform && filters.platform !== 'all') {
    params.append('platform', filters.platform);
  }

  if (filters.status && filters.status !== 'all') {
    params.append('status', filters.status);
  }

  if (filters.limit) {
    params.append('limit', filters.limit);
  }

  if (filters.offset) {
    params.append('offset', filters.offset);
  }

  const queryString = params.toString();
  const endpoint = `/leads${queryString ? '?' + queryString : ''}`;

  return await apiFetch(endpoint, {
    method: 'GET',
  });
}

/**
 * Update lead status
 * PATCH /api/leads/:id
 */
export async function updateLeadStatus(leadId, status) {
  return await apiFetch(`/leads/${leadId}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

/**
 * Fetch analytics stats
 * GET /api/stats?range=7d
 */
export async function fetchStats(dateRange = '7d') {
  return await apiFetch(`/stats?range=${dateRange}`, {
    method: 'GET',
  });
}

/**
 * Check backend health
 * GET /api/health
 */
export async function checkHealth() {
  return await apiFetch('/health', {
    method: 'GET',
  });
}

// ============ Google Sheets Integration ============

/**
 * Fetch leads from Google Sheets
 */
export async function fetchLeadsFromGoogleSheets() {
  try {
    const response = await fetch(GOOGLE_SHEETS.CSV_EXPORT_URL);

    if (!response.ok) {
      throw new Error(`Failed to fetch Google Sheets: ${response.status}`);
    }

    const csvText = await response.text();
    const rows = parseCSV(csvText);

    if (rows.length === 0) {
      return { success: true, data: [] };
    }

    // Get keywords from config for matching
    const config = await getConfigFromStorage();
    const keywords = config?.keywords || [];

    // Transform sheet rows to lead objects
    const leads = rows.map((row, index) => {
      const url = row['Post URLs'] || '';
      const content = row['Post Contents'] || '';
      const title = row['Post Titles'] || '';
      const platform = detectPlatform(url);
      const username = extractUsername(url, platform);
      const profileUrl = buildProfileUrl(platform, username);
      const matchedKeywords = findMatchedKeywords(content, keywords);

      return {
        id: generateIdFromString(url) || `lead_${index}`,
        platform: platform,
        postUrl: url,
        authorUsername: username,
        authorProfileUrl: profileUrl,
        postContent: content,
        postExcerpt: truncateText(title || content, 100),
        timestamp: row['Post Dates'] || new Date().toISOString(),
        matchedKeywords: matchedKeywords,
        status: row['Status'] || 'new',
        comments: row['Post Comments'] || '',
        createdAt: row['Post Dates'] || new Date().toISOString()
      };
    });

    return { success: true, data: leads };

  } catch (error) {
    console.error('Error fetching from Google Sheets:', error);
    return { success: false, error: error.message, data: [] };
  }
}

/**
 * Update lead status in Google Sheets
 * NOTE: For MVP, this stores status locally only
 * Future: Implement Google Apps Script webhook or OAuth flow
 */
export async function updateLeadStatusInSheet(leadId, status) {
  // TODO: Implement Google Apps Script webhook to write status
  // For now, status updates are local only
  console.log(`Status update for ${leadId} to ${status} - stored locally`);
  return { success: true, message: 'Status updated locally' };
}
