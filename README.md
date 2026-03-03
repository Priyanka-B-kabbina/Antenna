# Antenna - Chrome Extension

Find your first customers on Reddit and Twitter by listening to real conversations and engaging authentically. This Chrome extension helps startups and new businesses discover people who are actively discussing problems your product solves — so you can show up with genuine value.

## 🎯 What It Does

1. **Track Keywords**: Configure keywords related to community pain points (e.g., "order problem", "company ghosted")
2. **Monitor Social Media**: Agents scan Reddit and Twitter for posts matching your keywords
3. **Surface Conversations**: View relevant community posts in a clean dashboard with all post details
4. **Engage Personally**: Open posts in new tabs to comment and build relationships
5. **Track Progress**: Mark conversations as done/not relevant and view engagement analytics

## 🚀 Quick Start

### Prerequisites

- Google Chrome browser
- (Optional) Backend API with Gumloop agents for automated community monitoring

### Installation

1. **Prepare Icons** (Important!)
   - Navigate to `src/assets/icons/`
   - Follow instructions in `README.md` to create PNG icons
   - Or use the provided SVG files and convert to PNG

2. **Load Extension**
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top right)
   - Click "Load unpacked"
   - Select the `chrome-extension` directory

3. **Start Using**
   - Click the extension icon in your toolbar
   - Configure your keywords in the Keywords tab
   - View surfaced conversations in the Dashboard tab
   - Track performance in the Analytics tab

## 📁 Project Structure

```
chrome-extension/
├── manifest.json                 # Extension configuration (Manifest V3)
├── GUMLOOP_INTEGRATION.md       # Guide for integrating Gumloop agents
├── src/
│   ├── popup/                   # Main popup UI
│   │   ├── popup.html
│   │   ├── popup.css
│   │   └── popup.js
│   ├── pages/                   # Page components
│   │   ├── keywords.html        # Keyword configuration
│   │   ├── keywords.css
│   │   ├── keywords.js
│   │   ├── dashboard.html       # Conversations dashboard
│   │   ├── dashboard.css
│   │   ├── dashboard.js
│   │   ├── analytics.html       # Analytics view
│   │   ├── analytics.css
│   │   └── analytics.js
│   ├── background/              # Background service worker
│   │   └── background.js        # Agent communication hub
│   ├── shared/                  # Shared utilities
│   │   ├── constants.js         # Configuration constants
│   │   ├── utils.js             # Helper functions
│   │   ├── storage.js           # Chrome storage wrapper
│   │   ├── api.js               # Backend API client
│   │   └── mockData.js          # Test data
│   └── assets/
│       └── icons/               # Extension icons
└── dist/                        # (Future) Build output
```

## 🎨 Features

### 1. Keywords Configuration
- Add/remove keywords to track
- Select target market (B2B, B2C, E-commerce, SaaS, etc.)
- Choose platforms (Reddit, Twitter, or both)
- Advanced options:
  - Scan frequency (realtime, hourly, daily)
  - Maximum posts per scan
  - Date range filter

### 2. Conversations Dashboard
- View all discovered conversations with:
  - Platform badge (Reddit/Twitter)
  - Post excerpt and full content
  - Author username and profile link
  - Matched keywords
  - Timestamp (relative time)
- Filter by:
  - Platform (All, Reddit, Twitter)
  - Status (All, New, Done, Not Relevant)
  - Search text
- Actions:
  - Open post in new tab
  - Mark as done
  - Mark as not relevant
- Pagination for large datasets

### 3. Analytics
- Summary cards:
  - Total conversations found
  - New conversations today
  - Conversations engaged with
  - Engagement rate %
- Visual charts:
  - Conversations by platform (bar chart)
  - Status distribution
  - Top performing keywords
- Date range filter (7, 30, 90 days)

### 4. Background Agent Integration
- Periodic conversation checking (configurable interval)
- Local caching for offline access
- Badge notification count for new conversations
- Desktop notifications when new conversations are found
- Automatic sync with backend API

## 🔧 Configuration

### Update Backend API URL

Edit `src/shared/constants.js`:

```javascript
export const API_BASE_URL = 'https://your-backend-api.com/api';
```

Replace with your actual backend URL.

### Adjust Scanning Frequency

Edit `src/background/background.js`:

```javascript
const CHECK_INTERVAL = 60; // minutes (default: hourly)
const SYNC_INTERVAL = 5; // minutes
```

## 🤖 Gumloop Agent Integration

This extension is designed to work with Gumloop agents for automated community monitoring. See **[GUMLOOP_INTEGRATION.md](./GUMLOOP_INTEGRATION.md)** for complete integration guide.

### Quick Integration Steps:

1. Set up backend API with these endpoints:
   - `POST /api/config` - Save configuration
   - `GET /api/conversations` - Fetch conversations
   - `PATCH /api/conversations/:id` - Update conversation status
   - `GET /api/stats` - Get analytics

2. Create Gumloop agents to:
   - Scan Reddit for keyword matches
   - Scan Twitter for keyword matches
   - Post discovered conversations to your backend

3. Update `API_BASE_URL` in extension

4. Test end-to-end flow!

## 🧪 Testing Without Backend

The extension includes mock data for testing without a backend:

- Mock conversations are automatically loaded on install
- All UI features work with mock data
- Test keywords configuration, filtering, status updates, etc.
- When backend is ready, just update `API_BASE_URL`

## 🔒 Permissions

The extension requests these permissions:

- `storage` - Cache conversations and config locally
- `alarms` - Periodic background checks
- `notifications` - Desktop notifications for new conversations
- `tabs` - Open posts in new tabs
- `host_permissions` - API calls to backend

All permissions are used solely for community engagement features.

## 🎯 User Flow

1. **Setup** (First time):
   - User opens extension
   - Navigates to Keywords tab
   - Adds keywords like "order problem", "company ghosted"
   - Selects market and platforms
   - Clicks "Save Configuration"

2. **Discovery** (Background):
   - Gumloop agents scan Reddit/Twitter every hour
   - New matching posts are sent to backend
   - Extension fetches new conversations periodically
   - Badge count shows new conversations

3. **Engagement**:
   - User opens Dashboard tab
   - Reviews surfaced conversations
   - Clicks "Open Post" to engage
   - Manually comments on Reddit/Twitter
   - Marks conversation as "Done" after engaging

4. **Analysis**:
   - User checks Analytics tab
   - Reviews total conversations, engagement rate
   - Identifies top-performing keywords
   - Adjusts strategy based on data

## 🛠️ Development

### Making Changes

1. Edit files in `src/` directory
2. Go to `chrome://extensions/`
3. Click reload icon on the extension card
4. For background worker changes, also click "Service Worker" to check logs

### Debugging

- **Popup Console**: Right-click extension icon → Inspect Popup → Console
- **Background Worker**: chrome://extensions → Service Worker → Console
- **Storage Inspection**: chrome://extensions → Inspect Popup → Application → Storage

### Common Issues

**Extension won't load:**
- Check that icon PNG files exist in `src/assets/icons/`
- Verify manifest.json is valid JSON
- Check console for errors

**No conversations showing:**
- Extension uses mock data by default
- Check Dashboard tab - mock conversations should appear
- Verify backend API is running (if connected)

**Status updates not working:**
- Check browser console for errors
- Verify chrome.storage permissions
- Ensure background worker is active

## 📊 Data Storage

### Local Storage (chrome.storage.local)

- `leadgen_config` - User configuration
- `leadgen_leads` - Cached conversations
- `leadgen_stats` - Cached analytics (15 min TTL)
- `leadgen_last_sync` - Last sync timestamp

### Backend Database (Your Implementation)

See GUMLOOP_INTEGRATION.md for suggested schema.

## 🚢 Deployment

### Publishing to Chrome Web Store

1. Create PNG icons (required)
2. Update API_BASE_URL to production
3. Test thoroughly with real backend
4. Create developer account at https://chrome.google.com/webstore/developer
5. Pay one-time $5 fee
6. Submit extension for review
7. Wait 1-3 days for approval

### Private Distribution

For internal use only:
1. Zip the chrome-extension directory
2. Share with team members
3. Each person loads as unpacked extension
4. Updates require manual reload

## 🎨 Customization

### Branding

- Update extension name in `manifest.json`
- Replace icons in `src/assets/icons/`
- Update color scheme in `src/popup/popup.css` and `src/shared/constants.js`

### Features

- Modify pages in `src/pages/` for UI changes
- Update `background.js` for agent workflow changes
- Add new API endpoints in `src/shared/api.js`

## 🤝 Contributing

This is a custom extension for your business. Modify as needed!

## 📝 License

Proprietary - All rights reserved

## 🆘 Support

For issues:
1. Check browser console (F12 → Console)
2. Check background worker logs (chrome://extensions)
3. Verify backend API responses
4. Review GUMLOOP_INTEGRATION.md

## 🎯 Roadmap

### Phase 1 (Current)
- ✅ Keywords configuration
- ✅ Conversations dashboard
- ✅ Analytics view
- ✅ Manual engagement (personal)
- ✅ Basic filtering and search

### Phase 2 (Future)
- ⏳ Assisted engagement suggestions
- ⏳ AI-assisted comment generation
- ⏳ Reddit/Twitter OAuth integration
- ⏳ Sentiment analysis
- ⏳ Team collaboration features
- ⏳ CRM integrations
- ⏳ Web dashboard (not just extension)

## 💡 Tips

1. **Start Small**: Test with 2-3 keywords first
2. **Be Specific**: Use exact pain point phrases
3. **Lead with Value**: Don't pitch — listen first and respond with genuine help
4. **Track Results**: Use analytics to refine keywords
5. **Set Realistic Expectations**: Quality > quantity

## ⚠️ Important Notes

- This extension is for **authentic community engagement only**
- Always follow Reddit and Twitter's terms of service
- Engage genuinely — provide real value, never spam
- Respect user privacy and platform rules
- Rate limits apply — don't overwhelm APIs

---

Built for startups who want to show up where real conversations are already happening. Be helpful first, and customers will follow. 🚀
