# Google Sheets Data Flow - Complete Guide

This document explains exactly how data flows from Google Sheets into your extension's side panel.

## 🔄 Complete Data Flow

```
Google Sheets
    ↓
    ↓ (Fetched every 60 seconds)
    ↓
API Module (fetchLeadsFromGoogleSheets)
    ↓
    ↓ (Parses CSV, transforms data)
    ↓
Dashboard Page (dashboard.js)
    ↓
    ↓ (Renders lead cards)
    ↓
Side Panel Display
```

## 📊 Step-by-Step Flow

### Step 1: Google Sheet Structure

Your Google Sheet must have these exact column names (case-sensitive):

| Column Name | Description | Example |
|------------|-------------|---------|
| `Post URLs` | Full URL to the post | `https://reddit.com/r/ecommerce/comments/xyz/...` |
| `Post Contents` | Full text of the post | `"I had a terrible experience with..."` |
| `Post Titles` | Title or first line | `"Order never arrived"` |
| `Post Dates` | ISO timestamp | `2026-01-17T10:30:00Z` |
| `Post Comments` | Number or text | `"15"` or `"15 comments"` |
| `Status` | Lead status | `"new"`, `"done"`, or `"not_done"` |

**Current Sheet ID:** `16b0EJn8cc9eomRg4si-C1G4tkmp8AYNpWedtVcjb7wY`

### Step 2: Data Fetching (Every 60 Seconds)

**File:** `src/pages/dashboard.js` (Line 19-21)

```javascript
setInterval(() => {
  loadLeads();
}, GOOGLE_SHEETS.REFRESH_INTERVAL); // 60000ms = 1 minute
```

### Step 3: API Call to Google Sheets

**File:** `src/shared/api.js` (Line 127-178)

**Function:** `fetchLeadsFromGoogleSheets()`

**What happens:**

1. Fetches CSV export from Google Sheets:
   ```
   https://docs.google.com/spreadsheets/d/SHEET_ID/export?format=csv
   ```

2. Parses CSV into rows

3. Transforms each row into a lead object:

```javascript
{
  id: "abc123",                          // Generated from URL hash
  platform: "reddit",                     // Detected from URL
  postUrl: "https://reddit.com/...",     // From sheet
  authorUsername: "user123",              // Extracted from URL
  authorProfileUrl: "https://reddit.com/u/user123", // Built
  postContent: "Full post text...",      // From sheet
  postExcerpt: "First 100 chars...",     // Truncated
  timestamp: "2026-01-17T10:30:00Z",     // From sheet
  matchedKeywords: ["order problem"],     // Matched against config
  status: "new",                          // From sheet or default
  comments: "5",                          // From sheet
  createdAt: "2026-01-17T10:30:00Z"      // From sheet
}
```

### Step 4: Platform Detection

**File:** `src/shared/utils.js` (Line 162-171)

**Function:** `detectPlatform(url)`

Detects whether the post is from Reddit or Twitter based on URL:

```javascript
if (url.includes('reddit.com') || url.includes('redd.it')) {
  return 'reddit';
}
if (url.includes('twitter.com') || url.includes('x.com')) {
  return 'twitter';
}
```

### Step 5: Username Extraction

**File:** `src/shared/utils.js` (Line 176-197)

**Function:** `extractUsername(url, platform)`

Extracts the username from the post URL:

**Reddit:** Matches `/u/username` or `/user/username`
**Twitter:** Matches `/username/status/...`

### Step 6: Keyword Matching

**File:** `src/shared/utils.js` (Line 241-254)

**Function:** `findMatchedKeywords(content, keywords)`

Compares post content against your configured keywords and returns matches.

### Step 7: Caching

**File:** `src/pages/dashboard.js` (Line 62)

```javascript
await cacheLeads(allLeads);
```

Stores leads in Chrome local storage (`chrome.storage.local`) for offline access.

### Step 8: Filtering & Display

**File:** `src/pages/dashboard.js` (Line 98-115)

Users can filter by:
- **Platform:** All, Reddit, Twitter
- **Status:** All, New, Done, Not Relevant
- **Search:** Keyword search in content, username, or tags

### Step 9: Rendering Lead Cards

**File:** `src/pages/dashboard.js` (Line 151-235)

**Function:** `createLeadCard(lead)`

Creates an HTML card for each lead with:

- Platform badge (🔴 Reddit or 🐦 Twitter)
- Timestamp (relative time: "2h ago")
- Author username (clickable link to profile)
- Post content (truncated to 200 chars)
- Keyword badges
- Action buttons:
  - 🔗 Open Post
  - ✓ Mark as Done
  - ✗ Not Relevant

### Step 10: Real-time Updates

**File:** `src/pages/dashboard.js` (Line 43-48)

```javascript
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'local' && changes.leadgen_leads) {
    loadLeads();
  }
});
```

Automatically refreshes when leads change.

## 🔧 Key Configuration Files

### 1. Constants (`src/shared/constants.js`)

```javascript
export const GOOGLE_SHEETS = {
  SHEET_ID: '16b0EJn8cc9eomRg4si-C1G4tkmp8AYNpWedtVcjb7wY',
  CSV_EXPORT_URL: 'https://docs.google.com/spreadsheets/d/16b0EJn8cc9eomRg4si-C1G4tkmp8AYNpWedtVcjb7wY/export?format=csv',
  REFRESH_INTERVAL: 60 * 1000, // 1 minute
};
```

**To change:** Update both `SHEET_ID` and `CSV_EXPORT_URL` with your sheet ID.

### 2. Storage Keys

```javascript
export const STORAGE_KEYS = {
  CONFIG: 'leadgen_config',
  LEADS: 'leadgen_leads',
  STATS: 'leadgen_stats',
  LAST_SYNC: 'leadgen_last_sync'
};
```

## 📱 Side Panel Integration

### How the Side Panel Loads Dashboard

**File:** `src/sidepanel/sidepanel.js` (Line 50-55)

```javascript
function loadPage(page) {
  currentPage = page;
  const iframe = document.getElementById('pageFrame');
  const pageUrl = `../pages/${page}.html`;
  iframe.src = pageUrl;
}
```

The side panel uses an **iframe** to load pages:
- Keywords page: `../pages/keywords.html`
- Dashboard page: `../pages/dashboard.html`
- Analytics page: `../pages/analytics.html`

### Quick Stats in Side Panel

**File:** `src/sidepanel/sidepanel.js` (Line 60-76)

The top of the side panel shows:
- **Total Leads:** All leads from Google Sheets
- **New Today:** Leads added today
- **Pending:** Leads with status = "new"

These stats update every 30 seconds (Line 133).

## 🧪 Testing the Integration

### Test 1: Manual Google Sheets Entry

1. Open your Google Sheet: https://docs.google.com/spreadsheets/d/16b0EJn8cc9eomRg4si-C1G4tkmp8AYNpWedtVcjb7wY/edit

2. Add a test row:
   ```
   Post URLs: https://reddit.com/r/ecommerce/comments/test123/help_with_order
   Post Contents: I ordered a product but it never arrived. Has anyone else experienced this?
   Post Titles: Order never arrived - need help
   Post Dates: 2026-01-17T15:30:00Z
   Post Comments: 5
   Status: new
   ```

3. Wait 60 seconds (or reload the extension)

4. Open extension side panel → Click "Dashboard" tab

5. You should see your test lead appear!

### Test 2: Check Browser Console

**Open DevTools:**
1. Right-click extension side panel
2. Select "Inspect"
3. Go to Console tab

**Look for these messages:**
```
Loaded 1 leads from Google Sheets
```

**If you see errors:**
```
Failed to fetch Google Sheets: 404
```
→ Check that your sheet ID is correct and sheet is publicly viewable

### Test 3: Verify Data Transformation

**Open Console and run:**

```javascript
// Get cached leads
chrome.storage.local.get(['leadgen_leads'], (result) => {
  console.log('Cached leads:', result.leadgen_leads);
});
```

**You should see:**
```json
[
  {
    "id": "abc123",
    "platform": "reddit",
    "postUrl": "https://reddit.com/...",
    "authorUsername": "user123",
    "status": "new",
    ...
  }
]
```

## 🐛 Troubleshooting

### Issue: Leads not appearing

**Check 1:** Is the sheet publicly viewable?
- Go to Google Sheet → Share → "Anyone with the link can view"

**Check 2:** Are column names exactly correct?
- Must be: `Post URLs`, `Post Contents`, `Post Titles`, `Post Dates`, `Post Comments`, `Status`
- Case matters! (`Post URLs` not `post urls`)

**Check 3:** Is the sheet ID correct?
- Open `src/shared/constants.js`
- Verify `SHEET_ID` matches your actual sheet ID

**Check 4:** Check the browser console for errors
- Right-click side panel → Inspect → Console tab
- Look for fetch errors or CORS errors

### Issue: Data appears but platform shows "unknown"

**Cause:** URL doesn't contain `reddit.com` or `twitter.com`

**Fix:** Make sure `Post URLs` column contains full URLs like:
- ✅ `https://reddit.com/r/...`
- ✅ `https://twitter.com/user/status/...`
- ❌ `reddit.com/...` (missing https://)
- ❌ `/r/...` (partial URL)

### Issue: Keywords not matching

**Cause:** Keywords are configured in extension but not matching

**Check:**
1. Go to Keywords tab in side panel
2. Verify keywords are saved
3. Keywords are case-insensitive: "Order Problem" matches "order problem"

### Issue: Slow loading

**Cause:** Large Google Sheet (1000+ rows)

**Optimization:**
1. Archive old leads to a separate sheet
2. Increase `REFRESH_INTERVAL` to 5 minutes (300000ms)
3. Implement pagination in Gumloop (only last 100 rows)

## 🚀 Performance Tips

### 1. Reduce Refresh Frequency

For production, change refresh interval to 5 minutes:

**File:** `src/shared/constants.js` (Line 38)

```javascript
REFRESH_INTERVAL: 5 * 60 * 1000, // 5 minutes instead of 1
```

### 2. Limit Rows in Google Sheets

Keep only recent leads (last 7 days) in the sheet. Archive older ones.

### 3. Use Pagination

The dashboard shows 20 leads per page. Click "Load More" to see more.

**Change page size:**

**File:** `src/shared/constants.js` (Line 57)

```javascript
export const LEADS_PER_PAGE = 50; // Default is 20
```

## 📊 Data Flow Diagram

```
┌─────────────────────┐
│   Google Sheets     │ ← Gumloop writes here
│   (Public CSV)      │
└──────────┬──────────┘
           │
           │ HTTP GET (every 60s)
           │ /export?format=csv
           ▼
┌─────────────────────┐
│  fetchLeadsFrom     │
│  GoogleSheets()     │  ← Fetches CSV
│  (api.js)           │
└──────────┬──────────┘
           │
           │ Parse CSV → Transform
           ▼
┌─────────────────────┐
│   Lead Objects      │
│   [{id, platform,   │
│     postUrl, ...}]  │
└──────────┬──────────┘
           │
           │ Cache locally
           ▼
┌─────────────────────┐
│  chrome.storage     │
│  .local             │  ← Offline access
└──────────┬──────────┘
           │
           │ Read from cache
           ▼
┌─────────────────────┐
│  dashboard.js       │
│  loadLeads()        │  ← Loads & filters
└──────────┬──────────┘
           │
           │ Render cards
           ▼
┌─────────────────────┐
│  Side Panel         │
│  Dashboard Tab      │  ← User sees leads
└─────────────────────┘
```

## ✅ Quick Checklist

- [ ] Google Sheet created with correct columns
- [ ] Sheet is publicly viewable (Share > Anyone with link)
- [ ] SHEET_ID updated in `src/shared/constants.js`
- [ ] Extension loaded in Chrome (chrome://extensions)
- [ ] Side panel opened (click extension icon)
- [ ] Dashboard tab showing leads
- [ ] Can filter by platform/status
- [ ] Can mark leads as done/not relevant
- [ ] Quick stats updating in header

## 🔗 Related Files

- **API Module:** `src/shared/api.js` (Google Sheets fetching)
- **Utilities:** `src/shared/utils.js` (Parsing, platform detection)
- **Dashboard:** `src/pages/dashboard.js` (Display logic)
- **Side Panel:** `src/sidepanel/sidepanel.js` (Main UI)
- **Constants:** `src/shared/constants.js` (Configuration)

---

**Your Google Sheets data is now flowing into the extension!** 🎉

Any data you add to the sheet (manually or via Gumloop) will appear in the side panel within 60 seconds.
