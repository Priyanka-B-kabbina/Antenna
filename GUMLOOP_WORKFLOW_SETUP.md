# Gumloop Workflow Setup Guide

This guide shows you how to set up Gumloop workflows to automatically monitor community conversations on Reddit and Twitter, then feed them into your Antenna extension via Google Sheets.

## Architecture

```
Gumloop Workflow → Google Sheets → Chrome Extension Side Panel
```

The extension reads from Google Sheets every minute and displays new leads in the side panel.

## Step 1: Prepare Your Google Sheet

1. **Create a new Google Sheet** with these exact column names:
   - `Post URLs`
   - `Post Contents`
   - `Post Titles`
   - `Post Dates`
   - `Post Comments`
   - `Status`

2. **Make it publicly viewable:**
   - Click "Share" button (top right)
   - Change "Restricted" to "Anyone with the link"
   - Set permission to "Viewer"
   - Copy the link

3. **Get the Sheet ID:**
   - Your URL looks like: `https://docs.google.com/spreadsheets/d/SHEET_ID_HERE/edit`
   - Copy the `SHEET_ID_HERE` part

4. **Update the extension:**
   - Open `src/shared/constants.js`
   - Replace `SHEET_ID` on line 36 with your sheet ID
   - Replace the same ID in `CSV_EXPORT_URL` on line 37

## Step 2: Create Gumloop Workflow for Reddit

### Workflow Name: "Reddit Lead Scanner"

### Trigger
- **Type:** Schedule
- **Frequency:** Every 1 hour (or your preferred frequency)

### Steps

#### 1. Get Configuration
- **Type:** HTTP Request
- **Method:** GET
- **URL:** Your Google Sheet URL or config endpoint
- **Purpose:** Get keywords to search for

#### 2. Search Reddit
- **Type:** HTTP Request (Reddit API) or Web Scraper
- **Method:** GET
- **URL:** `https://www.reddit.com/search.json?q={keyword}&sort=new&t=day`
- **Headers:**
  - `User-Agent: Mozilla/5.0`
- **Repeat for each keyword** from config

**Alternative (if you have Reddit API keys):**
- Use Reddit API: `https://oauth.reddit.com/search`
- Requires OAuth token

#### 3. Filter Results
- **Type:** Filter/Transform
- **Conditions:**
  - Post age < 24 hours
  - Contains pain points or problems
  - Not a duplicate (check against existing sheet data)

#### 4. Transform Data
- **Type:** Data Transformer
- **Map fields:**
  ```javascript
  {
    "Post URLs": post.permalink (full URL: https://reddit.com + permalink),
    "Post Contents": post.selftext or post.title,
    "Post Titles": post.title,
    "Post Dates": post.created_utc (convert to ISO format),
    "Post Comments": post.num_comments,
    "Status": "new"
  }
  ```

#### 5. Write to Google Sheets
- **Type:** Google Sheets - Append Row
- **Sheet:** Your lead sheet
- **Values:** Transformed data from step 4
- **Mode:** Append (don't overwrite existing rows)

### Example Gumloop Nodes

```
┌─────────────────┐
│  Schedule       │  Every 1 hour
│  Trigger        │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Get Keywords   │  From config or hardcoded
│  (Variable)     │  ["order problem", "ghosted", "customer service"]
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Loop: For Each │  For each keyword
│  Keyword        │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  HTTP Request   │  GET Reddit Search
│  Reddit API     │  URL: reddit.com/search.json?q={keyword}
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Filter Posts   │  Only posts from last 24h
│                 │  Only if contains problem/pain
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Transform      │  Map to sheet columns
│  Data           │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Google Sheets  │  Append rows to sheet
│  Append Row     │
└─────────────────┘
```

## Step 3: Create Gumloop Workflow for Twitter

### Workflow Name: "Twitter Lead Scanner"

### Trigger
- **Type:** Schedule
- **Frequency:** Every 1 hour

### Steps

#### 1. Get Configuration
Same as Reddit workflow

#### 2. Search Twitter
- **Type:** HTTP Request (Twitter API v2)
- **Method:** GET
- **URL:** `https://api.twitter.com/2/tweets/search/recent`
- **Query Params:**
  - `query`: Your keyword
  - `max_results`: 50
  - `tweet.fields`: created_at,author_id,public_metrics
- **Headers:**
  - `Authorization: Bearer YOUR_TWITTER_BEARER_TOKEN`

**Note:** You need Twitter API access:
1. Apply for Twitter Developer account: https://developer.twitter.com
2. Create an app
3. Get your Bearer Token
4. Add to Gumloop secrets/env variables

#### 3. Filter Results
- **Type:** Filter
- **Conditions:**
  - Tweet age < 24 hours
  - Not a retweet
  - Contains problem/complaint language

#### 4. Transform Data
- **Type:** Data Transformer
- **Map fields:**
  ```javascript
  {
    "Post URLs": "https://twitter.com/" + tweet.author_id + "/status/" + tweet.id,
    "Post Contents": tweet.text,
    "Post Titles": tweet.text.substring(0, 100),
    "Post Dates": tweet.created_at (ISO format),
    "Post Comments": tweet.public_metrics.reply_count,
    "Status": "new"
  }
  ```

#### 5. Write to Google Sheets
Same as Reddit workflow

## Step 4: Test Your Workflow

### Manual Test in Gumloop

1. Click "Run" on your workflow
2. Check the execution log for errors
3. Verify data appears in Google Sheet
4. Check extension side panel (should auto-refresh every minute)

### Verify Extension Integration

1. Open Chrome and load your extension
2. Click the extension icon to open the side panel
3. Navigate to the Dashboard tab
4. You should see leads appear within 1 minute

## Step 5: Advanced Features (Optional)

### Deduplication

Add a step before "Append Row" to check if URL already exists:

```
┌─────────────────┐
│  Google Sheets  │  Read existing URLs
│  Read Sheet     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Filter         │  Exclude if URL exists
│  Remove Dupes   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Append New     │  Only append unique leads
│  Rows           │
└─────────────────┘
```

### Sentiment Analysis

Add AI analysis to score lead quality:

```
┌─────────────────┐
│  AI/GPT Node    │  Analyze post content
│                 │  Prompt: "Score this complaint 1-10
│                 │   for likelihood they'll buy solution"
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Filter         │  Only leads with score > 6
│  High Quality   │
└─────────────────┘
```

### Multi-Keyword Search

Instead of hardcoding keywords, fetch from Google Sheet:

1. Create a "Config" tab in your sheet with keywords
2. Read keywords in step 1
3. Loop through them

## Step 6: Monitor & Optimize

### Check Workflow Logs
- Go to Gumloop dashboard
- View execution history
- Check for errors or rate limits

### Adjust Frequency
- Start with hourly runs
- Monitor Reddit/Twitter rate limits
- Adjust `REFRESH_INTERVAL` in extension if needed

### Track Performance
The extension's Analytics tab shows:
- Total leads found
- Leads by platform
- Engagement rate
- Top keywords

Use this data to optimize your Gumloop search terms.

## Troubleshooting

### Leads not appearing in extension?

1. **Check Google Sheet:**
   - Is sheet public?
   - Are column names exactly correct?
   - Do rows have data?

2. **Check extension console:**
   - Press F12 → Console tab
   - Look for fetch errors
   - Verify `GOOGLE_SHEETS.CSV_EXPORT_URL` is correct

3. **Check Service Worker:**
   - Go to `chrome://extensions`
   - Click "Service Worker" under your extension
   - Look for API errors

### Gumloop workflow failing?

1. **Reddit API:**
   - Check rate limits (60 req/min)
   - Verify User-Agent header is set
   - Try with smaller keyword list

2. **Twitter API:**
   - Verify Bearer token is valid
   - Check your API plan limits
   - Twitter blocks automated scraping - use official API

3. **Google Sheets:**
   - Check write permissions
   - Verify sheet ID is correct
   - Check quota limits (Gumloop may have limits)

## Cost Considerations

### Free Tier Options

- **Reddit API:** Free for read-only access
- **Twitter API:** Free tier gives 500k tweets/month
- **Gumloop:** Check their pricing for workflow runs
- **Google Sheets:** Free up to 10M cells

### Recommended Limits

- **Max posts per run:** 50-100
- **Scan frequency:** Every 1-2 hours
- **Retention:** Archive old leads weekly

## Next Steps

1. ✅ Set up Google Sheet with correct columns
2. ✅ Update `SHEET_ID` in extension
3. ✅ Create Reddit workflow in Gumloop
4. ✅ Create Twitter workflow in Gumloop
5. ✅ Test both workflows manually
6. ✅ Enable scheduled runs
7. ✅ Monitor the extension side panel for leads
8. ✅ Start engaging with your first customers!

## Support Resources

- **Gumloop Documentation:** https://gumloop.com/docs
- **Reddit API Docs:** https://www.reddit.com/dev/api
- **Twitter API Docs:** https://developer.twitter.com/en/docs
- **Extension Code:** `/Users/Kabbinapriyanka/Documents/LandCustomer/`

## Sample Gumloop Workflow JSON

Here's a sample workflow config you can import into Gumloop:

```json
{
  "name": "Reddit Lead Scanner",
  "trigger": {
    "type": "schedule",
    "cron": "0 * * * *"
  },
  "steps": [
    {
      "id": "keywords",
      "type": "variable",
      "value": ["order problem", "bad customer service", "ghosted"]
    },
    {
      "id": "search_reddit",
      "type": "http",
      "method": "GET",
      "url": "https://www.reddit.com/search.json",
      "params": {
        "q": "{keywords}",
        "sort": "new",
        "t": "day",
        "limit": 50
      },
      "headers": {
        "User-Agent": "LeadGenerator/1.0"
      }
    },
    {
      "id": "transform",
      "type": "javascript",
      "code": "return input.data.children.map(post => ({ 'Post URLs': 'https://reddit.com' + post.data.permalink, 'Post Contents': post.data.selftext || post.data.title, 'Post Titles': post.data.title, 'Post Dates': new Date(post.data.created_utc * 1000).toISOString(), 'Post Comments': post.data.num_comments, 'Status': 'new' }));"
    },
    {
      "id": "write_sheet",
      "type": "google_sheets_append",
      "spreadsheet_id": "YOUR_SHEET_ID",
      "range": "Sheet1",
      "values": "{transform}"
    }
  ]
}
```

---

**You're all set!** Your Gumloop workflows will now automatically find leads and push them to the extension side panel. 🚀
