// Data for the "Compare Features" table (Figma node 59132:131704).
// Edit plans, prices, categories and rows here; CompareFeatures.tsx only renders it.

export type BillingCycle = "monthly" | "quarterly" | "yearly";

export const billingCycles: { id: BillingCycle; label: string; badge?: string }[] = [
  { id: "monthly", label: "Monthly" },
  { id: "quarterly", label: "Quarterly", badge: "-40%" },
  { id: "yearly", label: "Yearly", badge: "-50%" },
];

export type Plan = {
  name: string;
  /** Price per month for each billing cycle (USD). */
  price: Record<BillingCycle, number>;
  ctaLabel: string;
  ctaHref: string;
  featured?: boolean;
};

// Yearly prices are from the design ($19 / $49 / $99). Monthly and quarterly
// are derived from the toggle's discount badges (-50% / -40% vs. monthly);
// replace them with the real figures if they differ.
export const plans: [Plan, Plan, Plan] = [
  {
    name: "Standard",
    price: { monthly: 38, quarterly: 23, yearly: 19 },
    ctaLabel: "Get this Plan",
    ctaHref: "#pricing",
  },
  {
    name: "Advanced",
    price: { monthly: 98, quarterly: 59, yearly: 49 },
    ctaLabel: "Get this Plan",
    ctaHref: "#pricing",
  },
  {
    name: "Agency Unlimited",
    price: { monthly: 198, quarterly: 119, yearly: 99 },
    ctaLabel: "Get this Plan",
    ctaHref: "#pricing",
    featured: true,
  },
];

/**
 * A single plan cell:
 * - `true`  -> green checkmark (included)
 * - `false` -> "-" (not included)
 * - string  -> plain text value
 * - object  -> text value followed by an info icon (optional tooltip text)
 */
export type CellValue = boolean | string | { text: string; info?: boolean; tooltip?: string };

export type FeatureRow =
  | {
      feature: string;
      /** Shows an info icon next to the feature name. */
      info?: boolean;
      tooltip?: string;
      /** [Standard, Advanced, Agency Unlimited] */
      values: [CellValue, CellValue, CellValue];
    }
  | {
      feature: string;
      info?: boolean;
      tooltip?: string;
      /** Row whose value spans all three plans and shows the social network icons. */
      networks: true;
    };

export type FeatureCategory = {
  title: string;
  rows: FeatureRow[];
};

export const socialNetworks: { name: string; icon: string }[] = [
  { name: "Facebook", icon: "/assets/compare/facebook.png" },
  { name: "Instagram", icon: "/assets/compare/instagram.png" },
  { name: "YouTube", icon: "/assets/compare/youtube.png" },
  { name: "LinkedIn", icon: "/assets/compare/linkedin.png" },
  { name: "Pinterest", icon: "/assets/compare/pinterest.png" },
  { name: "TikTok", icon: "/assets/compare/tiktok.png" },
  { name: "Threads", icon: "/assets/compare/threads.png" },
  { name: "X (Twitter)", icon: "/assets/compare/x-twitter.png" },
  { name: "Bluesky", icon: "/assets/compare/bluesky.png" },
  { name: "Telegram", icon: "/assets/compare/telegram.svg" },
  { name: "Google My Business", icon: "/assets/compare/google-business.png" },
];

export const featureCategories: FeatureCategory[] = [
  {
    title: "Publishing & Scheduling",
    rows: [
      { feature: "Workspaces", info: true, values: ["1", "2 ($10 per extra)", "Unlimited workspaces"] },
      { feature: "Social accounts", info: true, values: ["5", "10 ($5 per extra)", { text: "25", info: true }] },
      { feature: "Users", info: true, values: ["1 User", "2 Users ($10 per extra)", "Unlimited users"] },
      { feature: "Posts per month", info: true, values: ["Unlimited", "Unlimited", "Unlimited"] },
      { feature: "Social networks", networks: true },
      { feature: "Media storage", info: true, values: ["10 GB", "15 GB", "25 GB"] },
      { feature: "Post customization per network", info: true, values: [true, true, true] },
      { feature: "AI assistant", info: true, values: [true, true, true] },
      { feature: "AI content library", info: true, values: [true, true, true] },
      { feature: "AI text credits (words)", info: true, values: [{ text: "25,000", info: true }, { text: "50,000", info: true }, { text: "125,000", info: true }] },
      { feature: "AI image credits", info: true, values: [{ text: "25", info: true }, { text: "50", info: true }, { text: "125", info: true }] },
      { feature: "AI video credits", values: [{ text: "100", info: true }, { text: "200", info: true }, { text: "500", info: true }] },
      { feature: "AI video clipping credits", values: [{ text: "100", info: true }, { text: "200", info: true }, { text: "500", info: true }] },
      { feature: "ContentStudio API request limits", info: true, values: [{ text: "1,500", info: true }, { text: "3,000", info: true }, { text: "7,500", info: true }] },
      { feature: "Audio library", info: true, values: [true, true, true] },
      { feature: "Best time to post recommendation", info: true, values: [true, true, true] },
      { feature: "Hashtag suggestions", info: true, values: [true, true, true] },
      { feature: "Recurring posts", info: true, values: [true, true, true] },
      { feature: "Labels", info: true, values: ["Unlimited", "Unlimited", "Unlimited"] },
      { feature: "Content categories", values: [false, true, true] },
      { feature: "Canva & VistaCreate integration", values: [true, true, true] },
      { feature: "Feedly integration", values: [false, true, true] },
      { feature: "Third party integrations (PostNitro, Bit.Ly, Pocket, Replug)", values: [true, true, true] },
      { feature: "EasyConnect", info: true, values: [false, false, true] },
      { feature: "Sign in with Gmail", values: [true, true, true] },
      { feature: "Custom link shortener", info: true, values: [true, true, true] },
      { feature: "Custom video thumbnails", values: [true, true, true] },
      { feature: "Auto first comment", info: true, values: [true, true, true] },
      { feature: "Evergreen campaigns for automated posting", values: [false, true, true] },
      { feature: "Auto-posting via RSS Feeds", info: true, values: [false, true, true] },
      { feature: "Bulk upload via CSV", info: true, values: [false, true, true] },
    ],
  },
  {
    title: "Planning & Collaboration",
    rows: [
      { feature: "Calendar view", info: true, values: [true, true, true] },
      { feature: "Shareable post link", values: [false, true, true] },
      { feature: "List view", info: true, values: [true, true, true] },
      { feature: "Feed view", info: true, values: [true, true, true] },
      { feature: "Instagram grid view", info: true, values: [false, true, true] },
      { feature: "Instagram collaboration post", values: [false, true, true] },
      { feature: "TikTok grid view", info: true, values: [false, true, true] },
      { feature: "Planner notes", values: [true, true, true] },
      { feature: "Approval workflow system", info: true, values: [false, true, true] },
      { feature: "Invite clients/team", info: true, values: [false, true, true] },
      { feature: "Approver or client dashboard", info: true, values: [false, true, true] },
    ],
  },
  {
    title: "Analytics & Reporting",
    rows: [
      { feature: "Performance overview", values: [true, true, true] },
      { feature: "Individual network analytics", values: [true, true, true] },
      { feature: "Historical data", values: [true, true, true] },
      { feature: "Demographics insights", values: [true, true, true] },
      { feature: "Usermaven web analytics dashboard", values: [true, true, true] },
      { feature: "Boosted post insights", values: [true, true, true] },
      { feature: "Labels & campaigns analytics", values: [false, true, true] },
      { feature: "Competitor benchmark analytics", info: true, values: [false, true, true] },
      { feature: "Export reports in PDF", values: [false, true, true] },
      { feature: "Schedule reports via email", values: [false, true, true] },
      { feature: "Whitelabel reports", info: true, values: [false, true, true] },
    ],
  },
  {
    title: "Social Inbox",
    rows: [
      { feature: "Monitor and reply to incoming messages", values: [false, true, true] },
      { feature: "Monitor and reply to comments on posts", values: [false, true, true] },
      { feature: "Inbox integration on mobile app (iOS)", values: [false, true, true] },
      { feature: "Team assignment", info: true, values: [false, true, true] },
      { feature: "Tagging & labels", info: true, values: [false, true, true] },
      { feature: "AI replies", values: [false, true, true] },
      { feature: "AI auto replies", values: [false, { text: "100", info: true }, { text: "250", info: true }] },
      { feature: "Saved replies", info: true, values: [false, true, true] },
      { feature: "Internal notes", info: true, values: [false, true, true] },
    ],
  },
  {
    title: "RSS Feed Management",
    rows: [
      { feature: "Search feeds", values: [false, true, true] },
      { feature: "Import feeds via OPML file", values: [false, true, true] },
      { feature: "Follow feed topics", values: [false, true, true] },
    ],
  },
  {
    title: "Essentials & Support",
    rows: [
      { feature: "iOS mobile app", info: true, values: [true, true, true] },
      { feature: "Android mobile app", info: true, values: [true, true, true] },
      { feature: "Chrome extension", info: true, values: [true, true, true] },
      { feature: "Self-service knowledgebase", info: true, values: [true, true, true] },
      { feature: "Live training", values: ["On-demand", "On-demand", "2 hours onboarding & training session with full team"] },
      { feature: "Customer support", values: ["Standard", "Standard", "Priority"] },
    ],
  },
];
