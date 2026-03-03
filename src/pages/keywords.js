import { saveConfig, getConfig } from '../shared/storage.js';
import { validateKeywordConfig } from '../shared/utils.js';
import { MESSAGE_TYPES } from '../shared/constants.js';

// State
let keywords = [];

// Initialize page
document.addEventListener('DOMContentLoaded', () => {
  initializeForm();
  loadSavedConfig();
  setupEventListeners();
});

/**
 * Initialize form with default values
 */
function initializeForm() {
  // Set default values
  document.getElementById('scanFrequency').value = 'hourly';
  document.getElementById('maxPosts').value = '50';
  document.getElementById('dateRange').value = '24h';
}

/**
 * Load saved configuration from storage
 */
async function loadSavedConfig() {
  try {
    const config = await getConfig();

    if (config) {
      // Load keywords
      keywords = config.keywords || [];
      renderKeywords();

      // Load market
      if (config.market) {
        document.getElementById('marketSelect').value = config.market;
      }

      // Load platforms
      if (config.platforms) {
        document.getElementById('redditToggle').checked = config.platforms.includes('reddit');
        document.getElementById('twitterToggle').checked = config.platforms.includes('twitter');
      }

      // Load country
      if (config.country) {
        document.getElementById('countrySelect').value = config.country;
      }

      // Load advanced options
      if (config.scanFrequency) {
        document.getElementById('scanFrequency').value = config.scanFrequency;
      }
      if (config.maxPosts) {
        document.getElementById('maxPosts').value = config.maxPosts;
      }
      if (config.dateRange) {
        document.getElementById('dateRange').value = config.dateRange;
      }
    }
  } catch (error) {
    console.error('Error loading config:', error);
  }
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
  // Add keyword button
  document.getElementById('addKeywordBtn').addEventListener('click', addKeyword);

  // Enter key on keyword input
  document.getElementById('keywordInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addKeyword();
    }
  });

  // Advanced options toggle
  document.getElementById('advancedToggle').addEventListener('click', toggleAdvancedOptions);

  // Form submit
  document.getElementById('configForm').addEventListener('submit', handleSubmit);
}

/**
 * Add keyword to list
 */
function addKeyword() {
  const input = document.getElementById('keywordInput');
  const keyword = input.value.trim();

  if (!keyword) {
    showStatus('Please enter a keyword', 'error');
    return;
  }

  if (keywords.includes(keyword)) {
    showStatus('Keyword already added', 'error');
    return;
  }

  keywords.push(keyword);
  renderKeywords();
  input.value = '';
  input.focus();
}

/**
 * Remove keyword from list
 */
function removeKeyword(keyword) {
  keywords = keywords.filter(k => k !== keyword);
  renderKeywords();
}

/**
 * Render keywords list
 */
function renderKeywords() {
  const container = document.getElementById('keywordsList');
  container.innerHTML = '';

  keywords.forEach(keyword => {
    const tag = document.createElement('div');
    tag.className = 'keyword-tag';
    tag.innerHTML = `
      <span>${keyword}</span>
      <button type="button" class="remove-btn" data-keyword="${keyword}">×</button>
    `;

    tag.querySelector('.remove-btn').addEventListener('click', (e) => {
      removeKeyword(e.target.dataset.keyword);
    });

    container.appendChild(tag);
  });
}

/**
 * Toggle advanced options section
 */
function toggleAdvancedOptions() {
  const toggle = document.getElementById('advancedToggle');
  const content = document.getElementById('advancedOptions');

  toggle.classList.toggle('active');
  content.classList.toggle('open');
}

/**
 * Handle form submission
 */
async function handleSubmit(e) {
  e.preventDefault();

  // Build configuration object
  const config = {
    keywords: keywords,
    market: document.getElementById('marketSelect').value,
    country: document.getElementById('countrySelect').value,
    platforms: [],
    scanFrequency: document.getElementById('scanFrequency').value,
    maxPosts: parseInt(document.getElementById('maxPosts').value),
    dateRange: document.getElementById('dateRange').value
  };

  // Get selected platforms
  if (document.getElementById('redditToggle').checked) {
    config.platforms.push('reddit');
  }
  if (document.getElementById('twitterToggle').checked) {
    config.platforms.push('twitter');
  }

  // Validate configuration
  if (!validateKeywordConfig(config)) {
    showStatus('Please complete all required fields: at least 1 keyword, 1 platform, select a market, and select a country', 'error');
    return;
  }

  try {
    // Save to local storage
    await saveConfig(config);

    // Send message to background worker
    chrome.runtime.sendMessage({
      action: MESSAGE_TYPES.UPDATE_CONFIG,
      data: config
    }, (response) => {
      if (chrome.runtime.lastError) {
        console.error('Error sending message:', chrome.runtime.lastError);
        showStatus('Configuration saved locally. Backend sync will retry.', 'success');
      } else if (response && response.success) {
        showStatus('Configuration saved successfully!', 'success');
      } else {
        showStatus('Configuration saved locally. Backend sync pending.', 'success');
      }
    });

  } catch (error) {
    console.error('Error saving config:', error);
    showStatus('Error saving configuration. Please try again.', 'error');
  }
}

/**
 * Show status message
 */
function showStatus(message, type) {
  const statusEl = document.getElementById('statusMessage');
  statusEl.textContent = message;
  statusEl.className = `status-message ${type}`;

  // Auto-hide after 5 seconds
  setTimeout(() => {
    statusEl.className = 'status-message';
  }, 5000);
}
