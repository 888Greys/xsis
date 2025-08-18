// BreachForums-style mock data

export const mockHackerUser = {
  id: 1,
  username: "d4rk_h4x0r",
  email: "encrypted@protonmail.com",
  rank: "elite" as const,
  reputation: 1337,
  posts_count: 420,
  threads_count: 69,
  join_date: "2023-01-15T10:30:00Z" as const,
  last_activity: "2024-01-20T14:45:00Z" as const,
  status: "online" as const,
  is_verified: true,
  is_banned: false,
  avatar_url: null,
  signature: "In cryptography we trust",
  location: "Behind 7 proxies",
  pgp_key: "-----BEGIN PGP PUBLIC KEY BLOCK-----",
  bitcoin_address: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh",
  monero_address: "4AdUndXHHZ6cfufTMvppY6JwXNouMBzSkbLYfpAV5Usx3skxNgYeYTRJ5BM62tTSCsiHiQJuLrMgQjMxZ6Qd3xEGKaQKLGX"
};

export const mockHackerCategories = [
  {
    id: 1,
    name: "🔐 Security & Exploits",
    description: "Zero-days, vulnerabilities, and exploitation techniques",
    slug: "security-exploits",
    icon: "🔐",
    color: "#00ff41",
    thread_count: 1337,
    post_count: 13370,
    last_post: {
      title: "New Windows 11 UAC Bypass",
      author: "elite_hacker",
      timestamp: "2024-01-20T15:30:00Z" as const
    }
  },
  {
    id: 2,
    name: "💻 Programming & Tools",
    description: "Custom tools, scripts, and development discussions",
    slug: "programming-tools",
    icon: "💻",
    color: "#ff0080",
    thread_count: 420,
    post_count: 4200,
    last_post: {
      title: "Python RAT with AES encryption",
      author: "code_ninja",
      timestamp: "2024-01-20T14:15:00Z" as const
    }
  },
  {
    id: 3,
    name: "🌐 Social Engineering",
    description: "Phishing, pretexting, and human exploitation",
    slug: "social-engineering",
    icon: "🌐",
    color: "#ffff00",
    thread_count: 666,
    post_count: 6660,
    last_post: {
      title: "Advanced LinkedIn OSINT techniques",
      author: "social_ghost",
      timestamp: "2024-01-20T13:45:00Z" as const
    }
  },
  {
    id: 4,
    name: "💰 Marketplace",
    description: "Buy/sell tools, exploits, and services [ESCROW ONLY]",
    slug: "marketplace",
    icon: "💰",
    color: "#00ffff",
    thread_count: 187,
    post_count: 1870,
    last_post: {
      title: "[SELLING] Fresh CC dumps - High validity",
      author: "crypto_vendor",
      timestamp: "2024-01-20T16:00:00Z" as const
    }
  },
  {
    id: 5,
    name: "🔓 Data Leaks",
    description: "Database dumps, credential leaks, and breached data",
    slug: "data-leaks",
    icon: "🔓",
    color: "#ff4444",
    thread_count: 234,
    post_count: 2340,
    last_post: {
      title: "Major tech company employee DB leaked",
      author: "leak_master",
      timestamp: "2024-01-20T12:30:00Z" as const
    }
  },
  {
    id: 6,
    name: "🎓 Tutorials & Guides",
    description: "Educational content and step-by-step guides",
    slug: "tutorials",
    icon: "🎓",
    color: "#8000ff",
    thread_count: 156,
    post_count: 1560,
    last_post: {
      title: "Complete guide to web app pentesting",
      author: "tutorial_king",
      timestamp: "2024-01-20T11:15:00Z" as const
    }
  }
];

export const mockHackerThreads = [
  {
    id: 1,
    title: "🔥 [RELEASE] Advanced keylogger with steganography",
    content: "New undetectable keylogger using image steganography for data exfiltration...",
    type: "tool-release" as const,
    category_id: 2,
    author: {
      id: 2,
      username: "stealth_coder",
      rank: "elite" as const,
      reputation: 2500,
      is_anonymous: false
    },
    is_pinned: true,
    is_locked: false,
    view_count: 13337,
    reply_count: 187,
    created_at: "2024-01-18T09:15:00Z" as const,
    last_post_at: "2024-01-20T15:45:00Z" as const,
    tags: ["keylogger", "steganography", "undetectable", "c++"]
  },
  {
    id: 2,
    title: "💀 Zero-day in popular CMS - Private disclosure",
    content: "Found a critical RCE in a widely used CMS. PM for details...",
    type: "exploit" as const,
    category_id: 1,
    author: {
      id: 3,
      username: "0day_hunter",
      rank: "moderator" as const,
      reputation: 5000,
      is_anonymous: false
    },
    is_pinned: false,
    is_locked: false,
    view_count: 8421,
    reply_count: 93,
    created_at: "2024-01-19T14:30:00Z" as const,
    last_post_at: "2024-01-20T14:20:00Z" as const,
    tags: ["zero-day", "rce", "cms", "private"]
  }
];

export const mockHackerPosts = [
  {
    id: 1,
    content: "Great release! Tested on Windows 11 and works flawlessly. The steganography implementation is genius 🔥",
    thread_id: 1,
    author: {
      id: 4,
      username: "test_pilot",
      rank: "trusted" as const,
      reputation: 750,
      is_anonymous: false
    },
    created_at: "2024-01-18T10:30:00Z" as const,
    is_edited: false,
    likes: 42,
    replies: []
  }
];

export const mockRootProps = {
  user: mockHackerUser,
  categories: mockHackerCategories,
  threads: mockHackerThreads,
  posts: mockHackerPosts,
  theme: "dark" as const,
  terminalMode: false,
  neonAccent: "#00ff41" as const
};