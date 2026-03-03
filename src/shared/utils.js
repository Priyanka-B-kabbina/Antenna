/**
 * Format ISO timestamp to relative time (e.g., "2h ago")
 */
export function formatTimestamp(isoString) {
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now - date;
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString();
}

/**
 * Truncate text to specified length with ellipsis
 */
export function truncateText(text, maxLength) {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
}

/**
 * Debounce function to limit execution frequency
 */
export function debounce(func, delay) {
  let timeoutId;
  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(this, args), delay);
  };
}

/**
 * Show Chrome notification
 */
export function showNotification(title, message, iconUrl = null) {
  const options = {
    type: 'basic',
    iconUrl: iconUrl || chrome.runtime.getURL('src/assets/icons/icon48.png'),
    title: title,
    message: message,
    priority: 2
  };

  chrome.notifications.create('', options);
}

/**
 * Validate keyword configuration
 */
export function validateKeywordConfig(config) {
  if (!config) return false;
  if (!config.keywords || config.keywords.length === 0) return false;
  if (!config.platforms || config.platforms.length === 0) return false;
  if (!config.market) return false;
  if (!config.country) return false;
  return true;
}

/**
 * Generate unique ID from timestamp (legacy - use generateIdFromString for Google Sheets)
 */
export function generateId() {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Generate unique ID from string (for Google Sheets lead IDs)
 */
export function generateIdFromString(str) {
  if (!str) return generateId(); // Fallback to legacy method

  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(36);
}

/**
 * Open URL in new tab
 */
export function openInNewTab(url) {
  chrome.tabs.create({ url: url });
}

/**
 * Update extension badge
 */
export function updateBadge(count) {
  const text = count > 0 ? count.toString() : '';
  chrome.action.setBadgeText({ text: text });
  chrome.action.setBadgeBackgroundColor({ color: '#4A90E2' });
}

/**
 * Format number with commas
 */
export function formatNumber(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * Calculate percentage
 */
export function calculatePercentage(part, total) {
  if (total === 0) return 0;
  return Math.round((part / total) * 100 * 10) / 10;
}

/**
 * Filter leads by criteria
 */
export function filterLeads(leads, filters) {
  let filtered = [...leads];

  if (filters.platform && filters.platform !== 'all') {
    filtered = filtered.filter(lead => lead.platform === filters.platform);
  }

  if (filters.status && filters.status !== 'all') {
    filtered = filtered.filter(lead => lead.status === filters.status);
  }

  if (filters.search) {
    const searchLower = filters.search.toLowerCase();
    filtered = filtered.filter(lead =>
      lead.postContent.toLowerCase().includes(searchLower) ||
      lead.authorUsername.toLowerCase().includes(searchLower) ||
      lead.matchedKeywords.some(k => k.toLowerCase().includes(searchLower))
    );
  }

  return filtered;
}

/**
 * Sort leads by timestamp (newest first)
 */
export function sortLeadsByDate(leads, ascending = false) {
  return [...leads].sort((a, b) => {
    const dateA = new Date(a.timestamp);
    const dateB = new Date(b.timestamp);
    return ascending ? dateA - dateB : dateB - dateA;
  });
}

// ============ Google Sheets Integration Functions ============

/**
 * Detect platform from URL
 */
export function detectPlatform(url) {
  if (!url) return 'unknown';
  if (url.includes('reddit.com') || url.includes('redd.it')) {
    return 'reddit';
  }
  if (url.includes('twitter.com') || url.includes('x.com')) {
    return 'twitter';
  }
  return 'unknown';
}

/**
 * Extract username from post URL
 */
export function extractUsername(url, platform) {
  if (!url) return 'Unknown';

  try {
    if (platform === 'reddit') {
      // Match /u/username or /user/username
      const match = url.match(/\/(u|user)\/([^/]+)/);
      return match ? match[2] : 'Unknown';
    }

    if (platform === 'twitter') {
      // Match twitter.com/username/status/... or x.com/username
      const match = url.match(/\/([\w]+)\/status|^https?:\/\/(?:twitter|x)\.com\/([\w]+)/);
      return match ? (match[1] || match[2]) : 'Unknown';
    }

    return 'Unknown';
  } catch (e) {
    console.error('Error extracting username:', e);
    return 'Unknown';
  }
}

/**
 * Generate profile URL from platform and username
 */
export function buildProfileUrl(platform, username) {
  if (username === 'Unknown') return '';

  if (platform === 'reddit') {
    return `https://reddit.com/u/${username}`;
  }
  if (platform === 'twitter') {
    return `https://twitter.com/${username}`;
  }
  return '';
}

/**
 * Parse CSV data to array of objects
 */
export function parseCSV(csvText) {
  const lines = csvText.trim().split('\n');
  if (lines.length === 0) return [];

  const headers = lines[0].split(',').map(h => h.trim().replace(/^"(.*)"$/, '$1'));
  const rows = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim().replace(/^"(.*)"$/, '$1'));
    if (values.length === headers.length) {
      const row = {};
      headers.forEach((header, index) => {
        row[header] = values[index];
      });
      rows.push(row);
    }
  }

  return rows;
}

/**
 * Find matched keywords in content
 */
export function findMatchedKeywords(content, keywords) {
  if (!content || !keywords) return [];

  const matched = [];
  const contentLower = content.toLowerCase();

  keywords.forEach(keyword => {
    if (contentLower.includes(keyword.toLowerCase())) {
      matched.push(keyword);
    }
  });

  return matched;
}
