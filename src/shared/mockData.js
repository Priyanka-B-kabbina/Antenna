/**
 * Mock data for local testing without backend
 */

export const mockLeads = [
  {
    id: 'lead_001',
    platform: 'reddit',
    postUrl: 'https://reddit.com/r/ecommerce/comments/abc123',
    authorUsername: 'frustrated_buyer',
    authorProfileUrl: 'https://reddit.com/u/frustrated_buyer',
    postContent: 'I ordered a product 3 weeks ago and the company has completely ghosted me. No response to emails, support tickets ignored. This is ridiculous!',
    postExcerpt: 'I ordered a product 3 weeks ago and the company has completely ghosted me. No response to emails...',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
    matchedKeywords: ['ghosted', 'company'],
    status: 'new',
    engagementStyle: 'personal',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'lead_002',
    platform: 'twitter',
    postUrl: 'https://twitter.com/user123/status/1234567890',
    authorUsername: 'angry_customer',
    authorProfileUrl: 'https://twitter.com/angry_customer',
    postContent: 'Horrible customer service experience with my recent order. Package was damaged and they won\'t issue a refund. Never ordering again!',
    postExcerpt: 'Horrible customer service experience with my recent order. Package was damaged and they won\'t issue...',
    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), // 5 hours ago
    matchedKeywords: ['order', 'customer service'],
    status: 'done',
    engagementStyle: 'personal',
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'lead_003',
    platform: 'reddit',
    postUrl: 'https://reddit.com/r/smallbusiness/comments/def456',
    authorUsername: 'startup_owner',
    authorProfileUrl: 'https://reddit.com/u/startup_owner',
    postContent: 'Anyone else having issues with tracking orders? My customers keep complaining they can\'t see where their packages are.',
    postExcerpt: 'Anyone else having issues with tracking orders? My customers keep complaining they can\'t see where...',
    timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    matchedKeywords: ['order', 'tracking'],
    status: 'new',
    engagementStyle: 'personal',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'lead_004',
    platform: 'twitter',
    postUrl: 'https://twitter.com/user456/status/9876543210',
    authorUsername: 'tech_entrepreneur',
    authorProfileUrl: 'https://twitter.com/tech_entrepreneur',
    postContent: 'Why do companies ghost customers after taking their money? This needs to stop. Business ethics matter!',
    postExcerpt: 'Why do companies ghost customers after taking their money? This needs to stop. Business ethics matter!',
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
    matchedKeywords: ['ghost', 'company'],
    status: 'not_done',
    engagementStyle: 'personal',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'lead_005',
    platform: 'reddit',
    postUrl: 'https://reddit.com/r/entrepreneur/comments/ghi789',
    authorUsername: 'saas_founder',
    authorProfileUrl: 'https://reddit.com/u/saas_founder',
    postContent: 'Lost 3 customers this week due to poor order fulfillment. Looking for better solutions. Any recommendations?',
    postExcerpt: 'Lost 3 customers this week due to poor order fulfillment. Looking for better solutions. Any recommend...',
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
    matchedKeywords: ['order', 'customer'],
    status: 'new',
    engagementStyle: 'personal',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'lead_006',
    platform: 'twitter',
    postUrl: 'https://twitter.com/user789/status/1111222333',
    authorUsername: 'ecom_seller',
    authorProfileUrl: 'https://twitter.com/ecom_seller',
    postContent: 'Customer service nightmare! Supplier ghosted me right before Black Friday. Now I have angry customers waiting for their orders.',
    postExcerpt: 'Customer service nightmare! Supplier ghosted me right before Black Friday. Now I have angry customers...',
    timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), // 4 days ago
    matchedKeywords: ['ghosted', 'order', 'customer service'],
    status: 'done',
    engagementStyle: 'personal',
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'lead_007',
    platform: 'reddit',
    postUrl: 'https://reddit.com/r/business/comments/jkl012',
    authorUsername: 'retail_manager',
    authorProfileUrl: 'https://reddit.com/u/retail_manager',
    postContent: 'Dealing with order tracking issues is killing our reputation. Need to find a reliable system ASAP.',
    postExcerpt: 'Dealing with order tracking issues is killing our reputation. Need to find a reliable system ASAP.',
    timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
    matchedKeywords: ['order'],
    status: 'new',
    engagementStyle: 'personal',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  }
];

export const mockStats = {
  totalLeads: 247,
  newToday: 15,
  leadsDone: 132,
  engagementRate: 53.4,
  leadsOverTime: [
    { date: '2025-01-10', count: 28 },
    { date: '2025-01-11', count: 35 },
    { date: '2025-01-12', count: 42 },
    { date: '2025-01-13', count: 31 },
    { date: '2025-01-14', count: 38 },
    { date: '2025-01-15', count: 45 },
    { date: '2025-01-16', count: 28 }
  ],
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
    { keyword: 'order problem', count: 89 },
    { keyword: 'ghosted', count: 67 },
    { keyword: 'customer service', count: 54 },
    { keyword: 'tracking', count: 37 }
  ]
};

export const mockConfig = {
  keywords: ['order problem', 'company ghosted', 'customer service issue'],
  market: 'E-commerce',
  platforms: ['reddit', 'twitter'],
  scanFrequency: 'hourly',
  maxPosts: 50,
  dateRange: '24h'
};
