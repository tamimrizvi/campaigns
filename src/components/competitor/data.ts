// The three "ContentStudio vs …" PPC pages. One layout, three sets of copy, taken from the live
// pages on contentstudio.io. Images are loaded from the live site.

export const CS = "https://contentstudio.io";

export type CompetitorId = "hootsuite" | "metricool" | "buffer";

/** A table cell: a tick, a cross, or words (with an optional tick or struck-through price). */
export type Cell =
  | boolean
  | string
  | { text: string; tick?: boolean }
  | { was: string; now: string; rest: string };

/** A line with one highlighted phrase: `[before, highlighted, after]`. */
export type Point = [string, string, string];

export type CompetitorPage = {
  id: CompetitorId;
  slug: string;
  name: string;
  logo: string;
  /** The pill above the hero heading. */
  eyebrow: string;
  hero: { title: string; body: string; image: string };
  why: { title: string; body: string; ours: Point[]; theirs: Point[] };
  reviews: { title: string; body: string };
  table: { title: string; body: string; rows: [string, Cell, Cell][] };
  pricing: {
    title: string;
    body: string;
    theirs: {
      plan: string;
      price: string;
      unit: string;
      billed?: string;
      points: string[];
    };
    ours: string[];
  };
  features: {
    title: string;
    body: string;
    items: { tag: string; title: string; body: string; image: string }[];
  };
  addOns: {
    title: string;
    body: string;
    blurbs: [string, string, string, string];
  };
  proof: { title: string; body?: string };
  faqs: [string, string][];
};

const PRICE_ROW: Cell = { was: "$139", now: "$69", rest: "/ month flat" };
const ADD_ON: Cell = { text: "(Add-on)", tick: true };

const img = (folder: string, file: string) =>
  `${CS}/images/alternative/${folder}/${file}`;

export const COMPETITORS: Record<CompetitorId, CompetitorPage> = {
  hootsuite: {
    id: "hootsuite",
    slug: "hootsuite-vs-contentstudio-ppc",
    name: "Hootsuite",
    logo: img("hootsuite-new", "hootsuite-logo.svg"),
    eyebrow: "ContentStudio vs Hootsuite",
    hero: {
      title: "A Hootsuite alternative that fits your whole team",
      body: "Switch to a Hootsuite alternative that gives your whole team more room to work. ContentStudio gives you the scheduling, analytics, social inbox, approvals, and AI tools with unlimited users and workspaces at just $99/month.",
      image: img("hootsuite-new", "hootsuite-hero.webp"),
    },
    why: {
      title: "Why teams choose ContentStudio over Hootsuite",
      body: "You get the core social media tools you need, without paying for every person who needs access.",
      ours: [
        ["", "Flat plans", " instead of a per-seat bill"],
        ["", "Unlimited users and workspaces", " on Agency Unlimited"],
        ["", "Publishing, inbox, analytics, and approvals", " in one workflow"],
        ["", "AI tools", " for captions, images, videos, and clips"],
        ["", "MCP and API access", " for custom posting and automation"],
        ["", "7-day free trial", " with no credit card required"],
      ],
      theirs: [
        ["", "Advanced costs $399 per user", " each month"],
        ["Your bill ", "increases every time", " you add another seat"],
        [
          "Advanced workflows and deeper analytics ",
          "require higher tiers",
          "",
        ],
        ["Annual contracts are ", "non-refundable", " if you leave early"],
        ["Advanced attribution comes as ", "paid add-ons", ""],
        ["", "AI video and clip generation", " are not available on its plans"],
      ],
    },
    reviews: {
      title: "See why teams made the switch",
      body: "See why teams choose ContentStudio as their Hootsuite alternative for publishing, analytics, approvals, and collaboration in one place.",
    },
    table: {
      title: "ContentStudio vs Hootsuite: Compare what you actually get",
      body: "Price matters, but so does what you get for it. Here is how the two platforms compare on the features teams use to manage social media every day.",
      rows: [
        ["Starting agency price", PRICE_ROW, "$399 / user / month"],
        ["Pricing model", "Flat, per plan", "Per user seat"],
        ["Team members included", "Unlimited", "Billed per seat"],
        ["Social accounts", "25 (scales)", "Unlimited"],
        ["AI captions and images", true, true],
        ["AI video and clip generation", true, false],
        ["Content discovery", true, false],
        ["Social Listening", ADD_ON, "Enterprise Only"],
        ["Approval workflows", true, "Advanced only"],
        ["Client white-label dashboard", true, false],
        ["Social inbox", true, true],
        ["Competitor analytics", true, true],
        ["MCP and API automation", true, "Enterprise/add-on"],
        ["Free trial", "7-day", "No free trial"],
      ],
    },
    pricing: {
      title: "Why pay per user when your whole team can share one plan?",
      body: "Hootsuite Advanced costs $399 per user each month. A five-person team can quickly approach $2,000 a month. ContentStudio Agency Unlimited is $99 a month for unlimited users.",
      theirs: {
        plan: "Advanced",
        price: "$399",
        unit: "/ user / month",
        billed: "Billed annually",
        points: [
          "A team of five runs about $1,995 a month",
          "Adding people or clients raises the bill each time",
          "No free trial, so billing starts on day one",
        ],
      },
      ours: [
        "The same team of five pays $99, about 60% less",
        "Add people or clients and the price stays put",
        "Monthly or annual billing, cancel anytime, no lock-in",
        "Trial runs 7 days with no card required to start",
      ],
    },
    features: {
      title: "See what ContentStudio gives without Hootsuite's pricing limits",
      body: "ContentStudio covers the everyday work of publishing, engaging, and reporting, then adds tools for content discovery, AI video, automation, and client management.",
      items: [
        {
          tag: "AI Studio",
          title: "Generate, refine, and publish content with AI",
          body: "AI Studio helps you write captions, generate images, and create videos and clips from the same place you plan and publish your content. You can keep content creation and publishing in one workflow.",
          image: img("hootsuite-new", "ai-studio.webp"),
        },
        {
          tag: "Discovery",
          title: "Discover content your audience will care about",
          body: "Content discovery helps you find trending topics and relevant articles in your niche. You can spend less time looking for something to post and more time turning useful ideas into content.",
          image: img("hootsuite-new", "discovery.webp"),
        },
        {
          tag: "Workspaces",
          title: "Manage every client from dedicated workspaces",
          body: "Give each client their own workspace with separate permissions, approvals, and a white-label dashboard. Your clients get a cleaner review experience while your team keeps everything organized.",
          image: img("hootsuite-new", "workspaces.webp"),
        },
        {
          tag: "Unified Platform",
          title: "Keep publishing, engagement, and reporting together",
          body: "Schedule and publish content, manage conversations in the social inbox, review performance, and handle approvals from one platform. Your team does not need separate tools for each part of the workflow.",
          image: img("hootsuite-new", "unified-platform.webp"),
        },
      ],
    },
    addOns: {
      title: "Add-ons built for agencies and growing teams",
      body: "Everything core is already in the plan. These are optional extras for teams with specific needs, priced separately so you are never paying for capabilities you will not use.",
      blurbs: [
        "Monitor 5 topics and up to 10,000 mentions with deeper listening coverage.",
        "Brand the platform with your own logo, domain, email identity, and client dashboard.",
        "Connect your identity provider for centralized login and stronger access control.",
        "Resell ContentStudio as your own branded social media management platform.",
      ],
    },
    proof: { title: "Trusted by 16,500+ SMM teams to move businesses forward" },
    faqs: [
      [
        "Is ContentStudio a good Hootsuite alternative?",
        "Yes. ContentStudio covers the core Hootsuite features most teams use every day, including scheduling, a unified inbox, analytics, and approval workflows. It adds content discovery, AI video, and white-label client dashboards, and it does it on a flat plan instead of charging for every user seat.",
      ],
      [
        "How much cheaper is ContentStudio than Hootsuite?",
        "Hootsuite Advanced is $399 per user each month, so a five-person team runs close to $2,000 monthly. ContentStudio Agency Unlimited is $99 a month for unlimited users. Most teams switching from Hootsuite cut their monthly cost by 60% or more.",
      ],
      [
        "Does ContentStudio have the features Hootsuite is known for?",
        "It does. Publishing across all major networks, a unified social inbox, performance analytics, competitor tracking, and team approvals are all included. ContentStudio also generates AI video, which Hootsuite does not offer on any plan.",
      ],
      [
        "Will I lose functionality by paying less?",
        "No. The lower price comes from a flat, per-plan model rather than a stripped-down feature set. Approval workflows, white-label reporting, and workspaces are included as standard on ContentStudio, where Hootsuite locks them behind higher tiers or paid add-ons.",
      ],
      [
        "How does the pricing model differ?",
        "Hootsuite charges per user, so your bill grows every time you add a teammate or client. ContentStudio Agency Unlimited is one flat price with unlimited users and unlimited workspaces, so your cost stays the same whether your team is two people or twenty.",
      ],
      [
        "Which social networks does ContentStudio support?",
        "ContentStudio supports Facebook, Instagram, LinkedIn, X, YouTube, Pinterest, TikTok, Threads, Bluesky, and Google Business Profile. It covers all the major networks Hootsuite supports and adds blog publishing on top.",
      ],
      [
        "Is ContentStudio good for agencies managing multiple clients?",
        "Yes. You can give each client a dedicated workspace with its own approvals and permissions, and a white-label dashboard that shows your agency branding rather than ours. Unlimited workspaces and users are included on the Agency Unlimited plan at no extra cost.",
      ],
      [
        "Does ContentStudio offer a free trial?",
        "Yes. You get a 7-day free trial with full access to the plan you choose, no credit card required to start. You can add payment details whenever you are ready, during or after the trial, and cancel anytime.",
      ],
      [
        "Can I try ContentStudio before moving my whole team over?",
        "Yes. Start the free trial, connect a few accounts, and run your usual weekly workflow to see how it fits. Because users are unlimited on the Agency Unlimited plan, you can bring the whole team in during the trial without any change to the price.",
      ],
    ],
  },

  metricool: {
    id: "metricool",
    slug: "metricool-vs-contentstudio-ppc",
    name: "Metricool",
    logo: img("metricool-new", "metricool-logo.svg"),
    eyebrow: "ContentStudio vs Metricool",
    hero: {
      title: "Run your socials on a Metricool alternative built to create",
      body: "Metricool’s AI stops at capped captions, and creation takes a back seat to reporting. Switch to the Metricool alternative built to create: generate images and video with AI, surface trending content, and publish it all from one place.",
      image: img("metricool-new", "metricool-hero.webp"),
    },
    why: {
      title: "Why creators pick ContentStudio over Metricool",
      body: "Metricool focuses on analytics, and it is priced well for it. The gap opens when you need to create content, not just measure it.",
      ours: [
        ["", "Generate images and video with AI", ", not just captions"],
        ["Get ", "generous AI creation", " without a per-brand credit cap"],
        ["", "Discover trending content", " to post, built into the platform"],
        [
          "Track performance with ",
          "analytics and competitor data",
          " included too",
        ],
        [
          "",
          "Approve posts on your plan",
          ", without waiting for a higher tier",
        ],
        [
          "Bring the whole team on board, with ",
          "unlimited users included",
          "",
        ],
      ],
      theirs: [
        [
          "AI writes captions, but ",
          "generates no images or video",
          " natively",
        ],
        ["", "AI credits are capped per brand", ", so creation runs out fast"],
        ["", "No content discovery feed", " to surface what is worth posting"],
        [
          "The workflow ",
          "centers on reporting",
          ", with creation an afterthought",
        ],
        ["", "Post approval only arrives on the Advanced plan", ""],
        ["", "X and LinkedIn cost an extra add-on", " on top of the plan"],
      ],
    },
    reviews: {
      title: "What users say about ContentStudio",
      body: "Read what marketers and agencies say about ContentStudio, in their own words, on the AI creation, the content discovery, and the all-in-one workflow they rely on.",
    },
    table: {
      title: "ContentStudio vs Metricool, where they differ",
      body: "Metricool focuses on analytics and pricing at scale. ContentStudio leads on creation. Weigh them on what you spend more time doing: making content or measuring it.",
      rows: [
        ["Agency plan price", PRICE_ROW, "Advanced, from $53 / month"],
        ["Pricing model", "Flat, per plan", "Priced by brand count"],
        ["Accounts included", "25 (scales)", "15 brands at $53, up to 50"],
        ["Built around", "Creating and publishing", "Analytics and reporting"],
        ["AI caption and text", "Yes, generous", "Yes, capped credits"],
        ["AI image generation", true, false],
        ["AI video and clip generation", true, false],
        ["Content discovery", true, false],
        ["Approval workflows", true, "Advanced only"],
        ["Social inbox", true, "Yes"],
        ["Analytics and reporting", true, "Yes"],
        ["Ads analytics", "Meta, Google", "Meta, Google, TikTok"],
        ["Competitor analysis", true, "Yes"],
        ["MCP and API", true, "Yes"],
        ["X / Twitter", "Included", "Paid add-on"],
        ["Free trial", "7-day, no card", "Free plan"],
      ],
    },
    pricing: {
      title: "Metricool's price covers the reports, not the content",
      body: "Metricool can cost less at a high brand count, and that is worth saying plainly. The real question is whether you are paying to measure content or to create it.",
      theirs: {
        plan: "Advanced",
        price: "from $53",
        unit: "/ month",
        points: [
          "Analytics, reporting, and ads across three networks",
          "AI helps with captions, but caps credits and makes no visuals",
          "Approvals and some features wait for the Advanced tier",
        ],
      },
      ours: [
        "AI Studio for captions, images, video, and clips, in the plan",
        "Content discovery to keep the calendar full of ideas",
        "A workflow built around creating and publishing, not just reporting",
        "Approvals, inbox, and analytics included, with unlimited users",
      ],
    },
    features: {
      title: "ContentStudio helps you create what your analytics tell you",
      body: "Analytics can tell you what worked, but they cannot create your next post. ContentStudio closes that gap by helping your team turn ideas into finished, publish-ready content.",
      items: [
        {
          tag: "AI Studio",
          title: "Turn a prompt into images and video",
          body: "Describe what you want to create, and AI Studio can generate captions, images, videos, and clips ready to schedule. Metricool's AI focuses on captions and text, without native image or video generation.",
          image: img("metricool-new", "ai-studio.webp"),
        },
        {
          tag: "No credit caps",
          title: "Create what the week needs",
          body: "Draft, generate, and repurpose content with generous AI access instead of counting credits for every brand. Metricool caps AI credits by brand each month, which can limit how much content you create as your workload grows.",
          image: img("metricool-new", "no-credit-caps.webp"),
        },
        {
          tag: "Content discovery",
          title: "Find ideas before you need them",
          body: "Content discovery brings trending posts and articles from your niche into your workflow, giving your team more ideas to work with. Metricool shows how content performs, but does not provide the same built-in discovery feed.",
          image: img("metricool-new", "discovery.webp"),
        },
        {
          tag: "Creation-first",
          title: "Build content where you plan and publish it",
          body: "Plan, create, schedule, and publish from a platform designed around content, with analytics alongside it. Metricool starts with reporting, making measurement the strongest part of its workflow.",
          image: img("metricool-new", "creation-first.webp"),
        },
      ],
    },
    addOns: {
      title: "Add the extras only when the work calls for them",
      body: "Creation, publishing, and analytics are already in the plan, no X add-on or per-brand upsell to worry about. These extras stay optional and separately priced, so you only pay for the ones your work actually needs.",
      blurbs: [
        "Follow up to 5 topics and 10,000 mentions to keep track of how your brand and market are discussed.",
        "Put your own logo, domain, and email across the platform so clients only ever see your brand.",
        "Route the whole team through your identity provider for one secure, centrally managed sign-in.",
        "Sell ContentStudio as your own product and fold a branded platform into what your agency offers.",
      ],
    },
    proof: {
      title: "Hear from brands that count on ContentStudio",
      body: "From small teams to multi-brand agencies, thousands create and publish on ContentStudio. The figures below show what changed once making content sat at the center of the workflow.",
    },
    faqs: [
      [
        "What is the best Metricool alternative?",
        "If you want a Metricool alternative that covers aspects of social media management, including creating content, not just tracking it, ContentStudio fits, with AI image and video generation, content discovery, and a publishing-first workflow.",
      ],
      [
        "Why do people switch from Metricool?",
        "A few reasons recur. The advertised price is not the real price, since X and some networks are paid add-ons. AI credits are capped per brand. And the workflow leans toward analytics, which leaves teams who mainly create content wanting the opposite.",
      ],
      [
        "Is Metricool's price the price you actually pay?",
        "Often not. X or Twitter is a paid add-on per account, and some features sit behind the Advanced tier, so the real cost climbs above the sticker. ContentStudio includes X, approvals, and generous AI in one flat $99 plan.",
      ],
      [
        "Does Metricool cap AI usage?",
        "Yes. Metricool's AI runs on capped credits per brand each month, so a busy roster burns through them quickly. ContentStudio gives generous AI creation with no per-brand cap, plus image and video generation Metricool does not offer natively.",
      ],
      [
        "Is Metricool cheaper than ContentStudio?",
        "At a high brand count, it can be, and that is worth being straight about. The difference is what you get for creation: ContentStudio includes AI image and video generation, generous credits, and content discovery, where Metricool puts its value into reporting.",
      ],
      [
        "Does ContentStudio have the analytics Metricool is known for?",
        "Yes, performance analytics, competitor tracking, and reporting are in the plan. Metricool goes deeper on pure analytics and ads, so if reporting is your core job, weigh that. For teams focused on creating, ContentStudio covers analytics and adds the creation tools Metricool keeps light.",
      ],
      [
        "How hard is it to switch from Metricool to ContentStudio?",
        "Not hard. Connect your accounts, rebuild your schedule, and invite your team, with chat support along the way. Teams that mainly create and publish tend to find ContentStudio quicker to work in day-to-day.",
      ],
      [
        "Does ContentStudio offer a free trial?",
        "Yes. A 7-day free trial with full access to the plan you choose; no credit card needed to start. Add payment details when you are ready, during or after the trial, and cancel any time.",
      ],
    ],
  },

  buffer: {
    id: "buffer",
    slug: "buffer-vs-contentstudio-ppc",
    name: "Buffer",
    logo: img("buffer", "BufferIcon.svg"),
    eyebrow: "Buffer Alternative",
    hero: {
      title: "Buffer alternative: Go beyond scheduling with ContentStudio",
      body: "Buffer keeps scheduling simple. ContentStudio goes further with AI image and video creation, a full inbox, bulk scheduling, competitor tracking, and one flat plan built for teams and agencies.",
      image: img("buffer-new", "buffer-hero.webp"),
    },
    why: {
      title: "What makes ContentStudio a better Buffer alternative",
      body: "Buffer handles basic scheduling fine. The limits show quickly once you want to create visuals, engage properly, or manage more than a handful of channels.",
      ours: [
        [
          "",
          "AI Studio generates images, video, and clips",
          ", not just written captions",
        ],
        [
          "",
          "A full inbox",
          " to assign, reply, and manage every conversation together",
        ],
        [
          "",
          "Content discovery and competitor tracking",
          " built right in to plan smarter",
        ],
        [
          "",
          "Bulk scheduling",
          " from a spreadsheet, so you plan a month at once",
        ],
        [
          "",
          "One flat plan for 25 accounts",
          ", whatever channels you connect",
        ],
        ["", "Unlimited users and workspaces", ", ready for real client work"],
      ],
      theirs: [
        [
          "AI writes and rewrites text, but ",
          "cannot generate images or video",
          "",
        ],
        [
          "The inbox catches comments and mentions, but ",
          "goes no further",
          "",
        ],
        [
          "",
          "No content discovery, no competitor analysis",
          ", no social listening",
        ],
        [
          "",
          "No bulk or spreadsheet scheduling",
          ", so posts go in one at a time",
        ],
        [
          "",
          "Priced per channel",
          ", so 25 channels climbs well past a flat plan",
        ],
        [
          "Approvals are ",
          "a single step",
          ", with no multi-stage review for clients",
        ],
      ],
    },
    reviews: {
      title: "See why teams made the switch",
      body: "See why teams choose ContentStudio as their Buffer alternative for publishing, analytics, approvals, and collaboration in one place.",
    },
    table: {
      title: "ContentStudio vs Buffer, line by line",
      body: "Buffer is lean and priced per channel. Weigh it on what you can create, how deep engagement goes, and what the bill looks like across a full roster.",
      rows: [
        ["Team plan price", PRICE_ROW, "$10 / channel / month"],
        ["Price at 25 channels", PRICE_ROW, "About $150 / month"],
        ["Pricing model", "Per plan", "Per channel"],
        ["Social accounts", "25 (scales)", "Charged per channel"],
        ["Users", "Unlimited", "Unlimited"],
        ["AI caption and text", true, true],
        ["AI image generation", true, false],
        ["AI video and clip generation", true, false],
        ["Social inbox", "Full, with assignment", "Comments and mentions"],
        ["Content discovery", true, false],
        ["Competitor analysis", true, false],
        ["Social listening", ADD_ON, false],
        ["Bulk and CSV scheduling", true, false],
        ["Approval workflows", "Robust, multi-step", "Single step"],
        ["White-label", ADD_ON, "Branded reports"],
        ["Free trial", "7-day, no card", "14-day, no card"],
      ],
    },
    pricing: {
      title: "The more channels you add, the more Buffer costs you",
      body: "A channel or two on Buffer is cheap. But every channel is billed on its own, so a roster of 25 on the Team plan runs around $150 a month, while ContentStudio covers the same 25 accounts flat at $99.",
      theirs: {
        plan: "Team",
        price: "$10",
        unit: "/ channel / month",
        billed: "Billed annually",
        points: [
          "AI helps with text, but will not create images or video",
          "The inbox handles comments and mentions, and stops there",
          "No bulk scheduling, so every post is built one at a time",
        ],
      },
      ours: [
        "One flat price for 25 accounts, connect as many as you need",
        "AI Studio for captions, images, video, and clips in the plan",
        "A full inbox, analytics, competitor tracking, and discovery included",
        "Bulk scheduling and multi-step approvals ready for client work",
      ],
    },
    features: {
      title: "The depth Buffer trades away for simplicity",
      body: "Buffer keeps things deliberately basic. That holds up until you need to create visuals, engage at scale, or plan in bulk. These are the areas where ContentStudio reaches further.",
      items: [
        {
          tag: "AI Studio",
          title: "You get everything from AI captions to ready-to-use visuals",
          body: "Hand AI Studio a prompt and get images, video, and clips ready to schedule. Buffer's AI is genuinely useful for drafting and rewriting text, but it stops at words, so every visual still gets made in another tool.",
          image: img("buffer-new", "ai-studio.webp"),
        },
        {
          tag: "Social Inbox",
          title: "Give your team a better way to manage conversations",
          body: "Assign conversations, save replies, and avoid double answers with a full unified inbox. Buffer's Community catches comments and mentions on your own posts, which helps, but it does not stretch to proper team engagement across every channel.",
          image: img("buffer-new", "social-inbox.webp"),
        },
        {
          tag: "Bulk Schedule",
          title: "Schedule a month of content in one go",
          body: "Upload a spreadsheet and schedule a whole campaign at once with bulk tools. Buffer builds posts one at a time with no CSV import, which turns a planned month into a slow, manual afternoon.",
          image: img("buffer-new", "bulk-scheduling.webp"),
        },
        {
          tag: "Analytics",
          title: "Discover what works and see how competitors perform",
          body: "Content discovery surfaces trending posts to share, and competitor tracking shows how you stack up. Buffer offers neither, so finding ideas and benchmarking performance mean leaving the tool and piecing it together yourself.",
          image: img("buffer-new", "analytics.webp"),
        },
      ],
    },
    addOns: {
      title: "Add-ons built for agencies and growing teams",
      body: "The plan already carries what most teams use daily. The specialist tools below sit outside it, each priced on its own, so your base bill stays simple, and you add only what earns a place.",
      blurbs: [
        "Watch up to 5 topics and 10,000 mentions to stay close to what your brand and market are saying.",
        "Brand the platform end to end with your logo, domain, and email so clients only ever see your name.",
        "Connect your identity provider so the whole team signs in through one secure, managed gateway.",
        "Repackage ContentStudio under your own brand and sell it on as part of what your agency offers.",
      ],
    },
    proof: { title: "Trusted by 16,500+ SMM teams to move businesses forward" },
    faqs: [
      [
        "What is the best Buffer alternative?",
        "It depends on why you are leaving. If it is the per-channel bill, the text-only AI, or the missing depth, ContentStudio covers all three: flat pricing for 25 accounts, AI Studio that generates images and video, and a full inbox, analytics, and bulk scheduling in one plan.",
      ],
      [
        "Why do people leave Buffer?",
        "Three reasons, mostly. Per-channel pricing that climbs as you add accounts, an AI that only writes text, and missing depth like bulk scheduling, content discovery, and competitor tracking.",
      ],
      [
        "Is ContentStudio cheaper than Buffer?",
        "At a few channels, no. But Buffer bills per channel, so 25 channels on Team runs around $150 a month, while ContentStudio covers 25 accounts flat at $99 with unlimited users. Past about ten channels, the flat plan wins.",
      ],
      [
        "Can Buffer generate images and video with AI?",
        "No. Buffer's AI writes and rewrites text, but cannot generate images or video on any tier. ContentStudio's AI Studio creates captions, images, video, and clips from a prompt.",
      ],
      [
        "Does Buffer support bulk scheduling?",
        "No. Buffer builds posts one at a time with no CSV import on any plan. ContentStudio includes bulk scheduling, so you can upload and queue a whole campaign at once.",
      ],
      [
        "What does ContentStudio do that Buffer cannot?",
        "Generate images and video with AI, surface trending content through discovery, track competitors, import posts in bulk, and run multi-step approvals. Buffer stays light, so each of these means a workaround or a separate tool.",
      ],
      [
        "Does ContentStudio have the simple scheduling Buffer is known for?",
        "Yes. You get a clean calendar, queues, and reliable publishing across every major network. ContentStudio then adds AI creation, a full inbox, analytics, and bulk tools on top.",
      ],
      [
        "Which social networks does ContentStudio support?",
        "Facebook, Instagram, LinkedIn, X, YouTube, Pinterest, TikTok, Threads, Bluesky, and Google Business Profile, plus Zapier, Make, n8n, and Claude through its API. That matches the major networks Buffer handles, with automation on top.",
      ],
      [
        "How hard is it to switch from Buffer to ContentStudio?",
        "Not hard. Connect your accounts, rebuild your queues, and invite your team, with chat support along the way. Most teams settle in within the first week, and you can start on a 7-day free trial with no card.",
      ],
    ],
  },
};

export const COMPETITOR_LIST = [
  COMPETITORS.hootsuite,
  COMPETITORS.metricool,
  COMPETITORS.buffer,
];

export const competitorBySlug = (slug: string) =>
  COMPETITOR_LIST.find((c) => c.slug === slug);

/* ------------------------------------------------------------------ */
/* Shared across the three pages                                        */
/* ------------------------------------------------------------------ */

export const CLIENT_LOGOS = [
  ["Unilever", "/images/clients-logo/unilever.svg"],
  ["Mint Social", "/images/clients-logo/mintsocial.svg"],
  ["New York University", "/images/clients-logo/new-york-uni.svg"],
  ["Decathlon", "/images/clients-logo/decathlon.svg"],
  ["The Modern Firm", "/images/trusted-by-section/logo-modern-firm.svg"],
  ["Qabiria", "/images/trusted-by-section/logo-qabiria-new.svg"],
  ["EcoCarrier", "/images/clients-logo/ecocarrier.svg"],
  ["Doppler", "/images/clients-logo/doppler.svg"],
  ["Cointelegraph", "/images/clients-logo/the-coin-tele.svg"],
].map(([name, src]) => ({ name, src: CS + src }));

const AVATARS = `${CS}/images/new-home-assets/testimonials`;
const G2 = {
  name: "G2",
  src: `${CS}/images/alternative/loomly-alternative/g2.png`,
};
const CAPTERRA = {
  name: "Capterra",
  src: `${CS}/images/alternative/capterra.svg`,
};
const ADVICE = {
  name: "Software Advice",
  src: `${CS}/images/alternative/hootsuite/software-advice.svg`,
};

export const REVIEWS = [
  {
    rating: 5,
    text: "Feature-Rich, Easy Social Media Management. I find ContentStudio incredibly easy to use, which is a major plus, especially when managing multiple social media profiles. I love the scheduling feature, as it enhances efficiency by streamlining the process of planning and publishing content across different platforms. The ability to link all relevant social media accounts simplifies the management task significantly, relieving my social media manager from the burden of dealing with multiple credentials.",
    name: "Nichole M.",
    role: "Field Manager",
    avatar: `${AVATARS}/nichole.jpg`,
    source: G2,
  },
  {
    rating: 5,
    text: "ContentStudio is Better Than The Big Boys. I love the way all of the social/content marketing modules are tightly integrated. There are still a few rough edges as far as UI/UX, but the tool is SO much better than other more widely recognized tools.",
    name: "Dennis L.",
    role: "Advisor, Marketing and Advertising",
    avatar: `${CS}/images/solutions/small-business/dennis.png`,
    source: G2,
  },
  {
    rating: 4,
    text: "An amazing all-in-one social media platform. It has more or less all the features you could ask for in a social media platform. It feels like a very mature platform with excellent UI and a lot of unique elements that make it stand out from similar social media schedulers.",
    name: "Lawrence G.",
    role: "Marketing Coordinator",
    avatar: `${AVATARS}/lawrence.jpg`,
    source: G2,
  },
  {
    rating: 5,
    text: "Social media planning, scheduling, and monitoring is a breeze. ContentStudio is easily my favourite social media content planner. The analytics that come with the content planner make the platform a very complete offering. Integrations with the major social media platforms are seamless. The ability to schedule posts to multiple platforms at one time with features such as 'first comment' are priceless.",
    name: "Jason B.",
    role: "Proprietor, Music",
    avatar: `${AVATARS}/jason.png`,
    source: CAPTERRA,
  },
  {
    rating: 5,
    text: "“ContentStudio is a must-have!!!” ContentStudio is an excellent platform for content management and social media scheduling. I particularly like using it because of its user-friendly interface, which allows me to easily plan, create, and distribute engaging content across multiple channels. I highly recommend it to anyone looking to elevate their content game!",
    name: "Nelson W.",
    role: "President, Insurance",
    avatar: `${AVATARS}/nelson.png`,
    source: CAPTERRA,
  },
  {
    rating: 5,
    text: "ContentStudio is our go-to for content ideas, research, and syndication across platforms. ContentStudio takes what used to be the multi-day chore of content creation and syndication and condenses it into a mere 15-30 minute session every couple of days. I couldn't be more pleased with the amount of time saved and the cost/benefit ratio.",
    name: "Ken I.",
    role: "Marketing and Advertising",
    avatar: `${AVATARS}/ken.jpg`,
    source: ADVICE,
  },
  {
    rating: 5,
    text: "“ContentStudio excellent performance” ContentStudio simplifies my company's content publishing schedule, it is safe to use and easy. It guarantees me the automation and satisfies my requirements, it is an excellent software. I have nothing negative to comment about ContentStudio, it is excellent and easy to use.",
    name: "Romina S.",
    role: "Telecommunications Engineer",
    avatar: `${AVATARS}/romina.jpg`,
    source: ADVICE,
  },
  {
    rating: 5,
    text: "ContentStudio the best tool for network management. ContentStudio is an easy to use platform, it adapts my needs for my company, manages my social networks and makes it easy for me to address my audience in a simple and empathetic way. I do not dislike any features of ContentStudio, on the contrary I am fascinated.",
    name: "Thomas S.",
    role: "Digital Marketing Specialist, Marketing and Advertising",
    avatar: `${AVATARS}/Thomas.jpg`,
    source: ADVICE,
  },
];

/** Add-on cards: the blurb under each name is the page's own (`addOns.blurbs`, same order). */
export const ADD_ONS = [
  {
    name: "Social listening",
    bg: "#cfe5fb",
    monthly: "$150",
    yearly: "$1,440",
    yearlyWas: "$1,800",
    off: "20% OFF",
  },
  { name: "White-label", bg: "#ffe09c", monthly: "$50", yearly: "$500" },
  { name: "SSO (SAML)", bg: "#c5b6fa", monthly: "$150", yearly: "$1,440" },
  {
    name: "White-label reseller",
    bg: "#d8efc2",
    monthly: "$50",
    yearly: "$500",
  },
] as const;

export const AWARDS = [
  "/images/awards/capterra-with-shadow-2025.svg",
  "/images/awards/software-advice-2025.svg",
  "/images/awards/getapp-2025.svg",
].map((src) => CS + src);

export const STATS = [
  ["$1,000+", "saved monthly"],
  ["7x", "faster response time"],
  ["40%", "increase in productivity"],
  ["$900+", "saved monthly"],
  ["60%", "reduction in email volume"],
  ["40%", "productivity increase"],
];

export const QUOTES = [
  {
    text: "An amazing tool for agencies! Our client experience has improved tremendously with ContentStudio's seamless collaboration and approval features.",
    name: "Erin Ricchiazzi",
    role: "VP of Marketing at The Modern Firm",
  },
  {
    text: "ContentStudio has been a game-changer for us. Managing content across multiple platforms is now incredibly easy, saving us loads of time while ensuring consistency. We can now engage more effectively and maintain a strong online presence.",
    name: "Marco Cevoli",
    role: "Managing Director at Qabiria",
  },
  {
    text: "ContentStudio has made a huge difference to our social media management! We particularly appreciate the easy scheduling, Canva integration, and streamlined approval process.",
    name: "Netta Pegler",
    role: "Project Manager",
  },
];

export const INTEGRATIONS_IMAGE = `${CS}/images/alternative/cta-bg-3x.webp`;
export const CS_LOGO = `${CS}/images/cs-high.png`;
