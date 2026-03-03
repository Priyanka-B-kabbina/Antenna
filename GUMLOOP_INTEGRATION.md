# Gumloop Agent Integration Guide

This guide explains how to integrate your Gumloop agents with the Antenna Chrome extension.

## Architecture Overview

```
Chrome Extension UI ↔ Background Worker ↔ Backend API ↔ Gumloop Agents
```

The extension communicates with your Gumloop agents through a backend API. The background worker (`src/background/background.js`) handles all communication between the UI and your backend.

## Integration Points

### 1. Configuration Flow

**User Action**: Saves keywords, market, and platform settings

**Extension → Backend**:
```javascript
POST /api/config
{
  keywords: ["order problem", "ghosted"],
  market: "E-commerce",
  country: "India",
  platforms: ["reddit", "twitter"],
  scanFrequency: "hourly",
  maxPosts: 50,
  dateRange: "24h"
}
```

**What Your Gumloop Agent Should Do**:
- Receive configuration from backend API
- Start monitoring Reddit/Twitter for the specified keywords
- Filter posts based on market, country, and date range
- Only surface leads from users in the specified country (India)
- Limit results to maxPosts per scan

### 2. Lead Discovery Flow

**Gumloop Agent → Backend**:

When your agent finds relevant posts, send them to your backend:

```javascript
POST /api/leads
{
  leads: [
    {
      id: "unique_id",
      platform: "reddit", // or "twitter"
      postUrl: "https://reddit.com/r/...",
      authorUsername: "user123",
      authorProfileUrl: "https://reddit.com/u/user123",
      postContent: "Full post text...",
      postExcerpt: "First 100 chars...",
      timestamp: "2025-01-17T10:30:00Z",
      matchedKeywords: ["order problem"],
      status: "new"
    }
  ]
}
```

**Extension Polling**:
- Background worker checks for new leads every hour (configurable)
- Fetches leads via `GET /api/leads?status=new`
- Caches locally and displays in dashboard

### 3. Status Update Flow

**User Action**: Marks lead as "Done" or "Not Relevant"

**Extension → Backend**:
```javascript
PATCH /api/leads/:id
{
  status: "done" // or "not_done"
}
```

**What Your Gumloop Agent Should Do**:
- Update lead status in your database
- Track engagement metrics for analytics

### 4. Analytics Flow

**Extension Request**:
```javascript
GET /api/stats?range=7d
```

**Backend Response** (calculated from leads data):
```javascript
{
  totalLeads: 247,
  newToday: 15,
  leadsDone: 132,
  engagementRate: 53.4,
  leadsByPlatform: {
    reddit: 156,
    twitter: 91
  },
  statusDistribution: {
    new: 67,
    done: 132,
    not_done: 48
  },
  topKeywords: [
    { keyword: "order problem", count: 89 }
  ]
}
```

## Backend API Endpoints Required

### 1. Configuration Endpoints

```
POST   /api/config          # Save user configuration
GET    /api/config          # Get user configuration
```

### 2. Leads Endpoints

```
GET    /api/leads           # Fetch leads (supports filters: platform, status, limit, offset)
POST   /api/leads           # Create new leads (used by Gumloop agent)
PATCH  /api/leads/:id       # Update lead status
```

### 3. Stats Endpoint

```
GET    /api/stats           # Get analytics (supports query param: range=7d/30d/90d)
```

### 4. Health Check

```
GET    /api/health          # Check backend availability
```

## Gumloop Agent Workflow Design

### Agent 1: Reddit Scanner

**Trigger**: Cron job every hour (based on scanFrequency config)

**Steps**:
1. Fetch config from backend API
2. For each keyword:
   - Search Reddit posts in relevant subreddits
   - Filter by date range
   - Check if post content matches pain point patterns
3. Extract post data:
   - Post URL, author, content, timestamp
   - Matched keywords
4. Send discovered leads to backend API (`POST /api/leads`)

**Reddit API Integration**:
- Use Reddit API or PRAW (Python Reddit API Wrapper)
- Search endpoints: `/r/{subreddit}/search` or `/search`
- Filter by time: `t=day` or `t=week`

### Agent 2: Twitter Scanner

**Trigger**: Cron job every hour

**Steps**:
1. Fetch config from backend API
2. For each keyword:
   - Search Twitter for tweets containing keyword
   - Filter by date range
   - Exclude retweets if needed
3. Extract tweet data:
   - Tweet URL, author handle, content, timestamp
   - Matched keywords
4. Send discovered leads to backend API (`POST /api/leads`)

**Twitter API Integration**:
- Use Twitter API v2
- Search endpoint: `GET /2/tweets/search/recent`
- Requires Twitter Developer account and API keys

### Agent 3: Analytics Calculator (Optional)

**Trigger**: When `/api/stats` is called

**Steps**:
1. Query leads database
2. Filter by date range parameter
3. Calculate:
   - Total leads count
   - Leads by platform
   - Leads by status
   - Engagement rate (done / total)
   - Top keywords by count
4. Return stats JSON

## Gumloop Configuration Example

If you're building this in Gumloop, here's a suggested structure:

### Flow 1: Reddit Lead Scanner
```
1. HTTP Request (GET /api/config) → Get user config
2. For Each (keyword in config.keywords)
   3. HTTP Request (Reddit API Search)
   4. Filter Results (by date, market relevance)
   5. Transform Data (map to lead format)
6. HTTP Request (POST /api/leads) → Save leads
```

### Flow 2: Twitter Lead Scanner
```
1. HTTP Request (GET /api/config) → Get user config
2. For Each (keyword in config.keywords)
   3. HTTP Request (Twitter API Search)
   4. Filter Results (by date, market relevance)
   5. Transform Data (map to lead format)
6. HTTP Request (POST /api/leads) → Save leads
```

## Environment Variables Needed

In the extension's `src/shared/constants.js`, update:

```javascript
export const API_BASE_URL = 'https://your-backend-api.com/api';
```

Replace with your actual backend URL (e.g., your Gumloop webhook URL or API endpoint).

## Testing Without Backend

The extension comes with mock data for testing:
- `src/shared/mockData.js` contains sample leads and stats
- Background worker initializes mock data on install
- You can test the entire UI flow without a backend

When you're ready to connect to Gumloop:
1. Update `API_BASE_URL` in constants.js
2. Implement the backend endpoints listed above
3. Configure your Gumloop agents to scan and post leads

## Authentication (Future Enhancement)

For MVP, authentication is skipped. When you're ready to add auth:

1. Add user login/signup in extension
2. Store JWT token in chrome.storage
3. Include token in API headers:
   ```javascript
   headers: {
     'Authorization': `Bearer ${token}`
   }
   ```
4. Backend validates token before processing requests

## Reddit/Twitter API Keys

The extension UI is designed to let users provide their own API keys, but for MVP, you can:

**Option 1**: Store API keys in your backend (simpler)
- Users don't need to manage keys
- Your Gumloop agents use your API keys
- Limit: Rate limits apply to your account

**Option 2**: Let users provide API keys (more scalable)
- Add API key fields in keywords config page
- Store encrypted in chrome.storage
- Send to backend with each request
- Gumloop agents use user's keys for scanning

## Rate Limiting & Best Practices

1. **Reddit Rate Limits**:
   - 60 requests per minute
   - Use exponential backoff on errors
   - Cache results to reduce API calls

2. **Twitter Rate Limits**:
   - 450 requests per 15 minutes (search)
   - Use streaming API for real-time monitoring
   - Implement request queuing

3. **Extension Performance**:
   - Background worker checks hourly (default)
   - Adjust `LEAD_CHECK_INTERVAL` in background.js if needed
   - Cache aggressively to work offline

## Deployment Checklist

- [ ] Backend API deployed and accessible
- [ ] Gumloop agents configured and tested
- [ ] API_BASE_URL updated in extension
- [ ] CORS enabled on backend for extension origin
- [ ] Test configuration save/load
- [ ] Test lead discovery and display
- [ ] Test status updates
- [ ] Test analytics calculation
- [ ] Monitor error logs for API failures

## Support

If you encounter issues integrating with Gumloop:
1. Check browser console for error messages (F12 → Console)
2. Check background worker console (chrome://extensions → Service Worker)
3. Verify backend API is returning expected JSON format
4. Test API endpoints with Postman or curl
5. Check CORS headers if requests are blocked

## Next Steps

1. Set up a simple backend API (Node.js/Express, Python/Flask, or Gumloop webhook)
2. Implement the 4 required endpoints
3. Build your Gumloop agent workflows for Reddit/Twitter scanning
4. Update API_BASE_URL in the extension
5. Test end-to-end flow
6. Deploy and start finding leads!
