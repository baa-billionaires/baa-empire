// AI TV Network Seed Data

export interface TVChannel {
  id: string;
  name: string;
  slug: string;
  description: string;
  thumbnail_url: string;
  is_live: boolean;
  viewers: number;
}

export interface TVShow {
  id: string;
  channel_id: string;
  title: string;
  description: string;
  video_url: string;
  thumbnail_url: string;
  type: 'news' | 'education' | 'entertainment' | 'documentary';
  ai_generated: boolean;
  creator_name: string;
  views: number;
  likes: number;
  baacoin_earned: number;
  duration_minutes: number;
  status: 'published' | 'live';
  created_at: string;
}

export interface TVScheduleItem {
  id: string;
  channel_name: string;
  show_title: string;
  time_slot: string;
  is_ai_hosted: boolean;
}

export const INITIAL_TV_CHANNELS: TVChannel[] = [
  {
    id: "chan-1",
    name: "BAA TV (Billionaires Channel)",
    slug: "baa-tv",
    description: "24/7 sovereign wealth blueprints, billionaire interviews, and real-time autonomous data center revenue feeds.",
    thumbnail_url: "https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?w=600&auto=format&fit=crop&q=80",
    is_live: true,
    viewers: 1420
  },
  {
    id: "chan-2",
    name: "Blockchain TV Africa",
    slug: "blockchain-tv",
    description: "Live memecoin sniper tracking, smart contract security audits, and Pan-African CBDC development roundtables.",
    thumbnail_url: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=600&auto=format&fit=crop&q=80",
    is_live: true,
    viewers: 940
  },
  {
    id: "chan-3",
    name: "Nollywood AI TV",
    slug: "nollywood-ai-tv",
    description: "AI-generated dramas, procedural African cinema, and indigenous sci-fi animations created by academy scholars.",
    thumbnail_url: "https://images.unsplash.com/photo-1518676590629-3dcbd9c5a5c9?w=600&auto=format&fit=crop&q=80",
    is_live: false,
    viewers: 610
  },
  {
    id: "chan-4",
    name: "Student AI TV",
    slug: "student-tv",
    description: "Graduate prompt reviews, real-time bounty demonstrations, and student success stories from across Africa.",
    thumbnail_url: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&auto=format&fit=crop&q=80",
    is_live: true,
    viewers: 820
  },
  {
    id: "chan-5",
    name: "Kids AI TV",
    slug: "kids-ai-tv",
    description: "Animated robotics tutorials, coding games, and mathematics stories for Africa's next trillion-dollar generation.",
    thumbnail_url: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=600&auto=format&fit=crop&q=80",
    is_live: false,
    viewers: 430
  }
];

export const INITIAL_TV_SHOWS: TVShow[] = [
  {
    id: "show-1",
    channel_id: "chan-1",
    title: "AI Governor Live: The Trillion Dollar Sovereign Compute Shift",
    description: "Our autonomous AI Governor breaks down how African hydro data centers are outcompeting legacy Western cloud providers.",
    video_url: "/api/media/stream/show-1",
    thumbnail_url: "/assets/aistudio/ai_tv_22777be1.png",
    type: "news",
    ai_generated: true,
    creator_name: "AI Governor Sovereign Node",
    views: 0,
    likes: 0,
    baacoin_earned: 0,
    duration_minutes: 1,
    status: "live",
    created_at: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    id: "show-2",
    channel_id: "chan-1",
    title: "Builder Case Study: Deploying Cash-Flowing AI Prompts & Micro-SaaS",
    description: "Graduate case study analyzing prompt chains and commercial deployment architectures on the Marketplace.",
    video_url: "/api/media/stream/show-2",
    thumbnail_url: "/assets/explainers/explainer_solution_factory.jpg",
    type: "education",
    ai_generated: false,
    creator_name: "BAA Creator Studio",
    views: 0,
    likes: 0,
    baacoin_earned: 0,
    duration_minutes: 1,
    status: "published",
    created_at: new Date(Date.now() - 3600000 * 12).toISOString()
  },
  {
    id: "show-3",
    channel_id: "chan-2",
    title: "Smart Contract Security Audit Lab: Inspecting Mint & Access Hooks",
    description: "Live Solidity audit breakdown showing how to detect malicious mint hooks and verify smart contracts.",
    video_url: "/api/media/stream/show-3",
    thumbnail_url: "/assets/aistudio/africa_blockchain_university_4dedecab.png",
    type: "education",
    ai_generated: true,
    creator_name: "Prof. Adaeze AI",
    views: 0,
    likes: 0,
    baacoin_earned: 0,
    duration_minutes: 1,
    status: "published",
    created_at: new Date(Date.now() - 3600000 * 20).toISOString()
  },
  {
    id: "show-4",
    channel_id: "chan-3",
    title: "Welcome to Billionaires AI Academy & Africa Blockchain University",
    description: "Institutional broadcast covering sovereign AI education, distributed compute, and digital enterprise tracks.",
    video_url: "/api/media/stream/vid-baa-intro",
    thumbnail_url: "/assets/explainers/explainer_baa_intro.jpg",
    type: "entertainment",
    ai_generated: true,
    creator_name: "BAA Broadcast Desk",
    views: 0,
    likes: 0,
    baacoin_earned: 0,
    duration_minutes: 1,
    status: "published",
    created_at: new Date(Date.now() - 3600000 * 30).toISOString()
  },
  {
    id: "show-5",
    channel_id: "chan-4",
    title: "Universal Autonomous Data Center (UADC) — Distributed Compute Mesh",
    description: "Explore sandboxed edge compute architecture and verified decentralized infrastructure workloads.",
    video_url: "/api/media/stream/vid-uadc-universe",
    thumbnail_url: "/assets/explainers/explainer_uadc_compute.jpg",
    type: "documentary",
    ai_generated: false,
    creator_name: "UADC Engineering Desk",
    views: 0,
    likes: 0,
    baacoin_earned: 0,
    duration_minutes: 1,
    status: "published",
    created_at: new Date(Date.now() - 3600000 * 40).toISOString()
  }
];

export const INITIAL_TV_SCHEDULE: TVScheduleItem[] = [
  { id: "sched-1", channel_name: "BAA TV", show_title: "AI Governor Live Sovereign Compute", time_slot: "NOW (12:00 - 13:00)", is_ai_hosted: true },
  { id: "sched-2", channel_name: "BAA TV", show_title: "Student Bounty Showcase & Payouts", time_slot: "NEXT (13:00 - 14:00)", is_ai_hosted: false },
  { id: "sched-3", channel_name: "Blockchain TV", show_title: "Smart Contract Sniper Audit Lab", time_slot: "NOW (12:00 - 12:45)", is_ai_hosted: true },
  { id: "sched-4", channel_name: "Nollywood AI", show_title: "Chief Adeleke's Digital Naira Ep. 1", time_slot: "NEXT (13:30 - 14:00)", is_ai_hosted: true }
];
