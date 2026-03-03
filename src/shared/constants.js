// Platform constants
export const PLATFORMS = {
  REDDIT: 'reddit',
  TWITTER: 'twitter'
};

// Lead status constants
export const STATUS = {
  NEW: 'new',
  DONE: 'done',
  NOT_DONE: 'not_done'
};

// Market options
export const MARKETS = [
  'B2B',
  'B2C',
  'E-commerce',
  'SaaS',
  'FinTech',
  'HealthTech',
  'EdTech',
  'Custom'
];

// Country options
export const COUNTRIES = ['India'];

// Google Sheets configuration
// TO USE YOUR OWN SHEET:
// 1. Create a Google Sheet with columns: Post URLs, Post Contents, Post Titles, Post Dates, Post Comments, Status
// 2. Make it publicly viewable (Share > Anyone with the link can view)
// 3. Copy the sheet ID from URL: https://docs.google.com/spreadsheets/d/YOUR_SHEET_ID/edit
// 4. Replace SHEET_ID below with your sheet ID
export const GOOGLE_SHEETS = {
  SHEET_ID: '16b0EJn8cc9eomRg4si-C1G4tkmp8AYNpWedtVcjb7wY', // Replace with your sheet ID
  CSV_EXPORT_URL: 'https://docs.google.com/spreadsheets/d/16b0EJn8cc9eomRg4si-C1G4tkmp8AYNpWedtVcjb7wY/export?format=csv', // Replace with your sheet ID
  REFRESH_INTERVAL: 60 * 1000, // 1 minute for development, increase for production
};

// Scan frequency options
export const SCAN_FREQUENCY = {
  REALTIME: 'realtime',
  HOURLY: 'hourly',
  DAILY: 'daily'
};

// Date range options
export const DATE_RANGES = {
  LAST_24H: '24h',
  LAST_WEEK: '7d',
  LAST_MONTH: '30d'
};

// Backend API configuration
export const API_BASE_URL = 'https://your-backend-api.com/api';

// Cache configuration
export const CACHE_TTL = 15 * 60 * 1000; // 15 minutes in milliseconds

// Pagination
export const LEADS_PER_PAGE = 20;

// Storage keys
export const STORAGE_KEYS = {
  CONFIG: 'leadgen_config',
  LEADS: 'leadgen_leads',
  STATS: 'leadgen_stats',
  LAST_SYNC: 'leadgen_last_sync'
};

// Alarm names
export const ALARMS = {
  LEAD_CHECK: 'leadCheckAlarm',
  SYNC: 'syncAlarm'
};

// Message types
export const MESSAGE_TYPES = {
  UPDATE_CONFIG: 'updateConfig',
  FETCH_LEADS: 'fetchLeads',
  UPDATE_LEAD_STATUS: 'updateLeadStatus',
  FETCH_STATS: 'fetchStats',
  CONFIG_UPDATED: 'configUpdated',
  LEADS_DATA: 'leadsData',
  LEAD_STATUS_UPDATED: 'leadStatusUpdated',
  STATS_DATA: 'statsData',
  ERROR: 'error'
};

// Color scheme
export const COLORS = {
  PRIMARY: '#4A90E2',
  SUCCESS: '#7ED321',
  WARNING: '#F5A623',
  DANGER: '#D0021B',
  BACKGROUND: '#F8F9FA',
  TEXT: '#333333'
};
