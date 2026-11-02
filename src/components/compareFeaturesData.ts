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
  /** Highlighted column (tinted background in the table). */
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
 * - `true`      -> green checkmark (included)
 * - `false`     -> red cross (not included)
 * - `UNLIMITED` -> green infinity icon
 * - string      -> plain text value
 * - object      -> text value, optionally followed by an info icon (with tooltip text)
 *                  and/or emphasised (bold green, as used in the Agency Unlimited column)
 */
export const UNLIMITED = { unlimited: true } as const;

export type CellValue =
  | boolean
  | string
  | typeof UNLIMITED
  | { text: string; info?: boolean; tooltip?: string; emphasis?: boolean };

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

const yes = true;
const no = false;
const U = UNLIMITED;

export const featureCategories: FeatureCategory[] = [
  {
    title: "Publishing & Scheduling",
    rows: [
      { feature: "Social networks", networks: true },
      { feature: "Workspaces", info: true, values: ["1", { text: "2", info: true, tooltip: "$10 per extra workspace" }, U] },
      {
        feature: "Social accounts",
        values: ["5", { text: "10", info: true, tooltip: "$5 per extra social account" }, { text: "25", info: true, emphasis: true }],
      },
      { feature: "Users", values: ["1", { text: "2", info: true, tooltip: "$10 per extra user" }, U] },
      { feature: "Posts per month", values: [U, U, U] },
      { feature: "Media storage", values: ["10 GB", "15 GB", { text: "25 GB", emphasis: true }] },
      { feature: "Post customization", values: [yes, yes, yes] },
      { feature: "AI Studio", values: [yes, yes, yes] },
      { feature: "Audio library", values: [yes, yes, yes] },
      { feature: "Best time to post recommendation", values: [yes, yes, yes] },
      { feature: "Recurring posts", values: [yes, yes, yes] },
      { feature: "Labels", info: true, values: [U, U, U] },
      { feature: "Custom video thumbnails", values: [yes, yes, yes] },
      { feature: "Auto first comment", info: true, values: [yes, yes, yes] },
      { feature: "Content categories", values: [no, yes, yes] },
      { feature: "Third party integrations (PostNitro, Bit.Ly, Pocket, Replug, Canva, VistaCreate)", values: [yes, yes, yes] },
      { feature: "Evergreen campaigns", info: true, values: [no, yes, yes] },
      { feature: "RSS auto-post", info: true, values: [no, yes, yes] },
      { feature: "Bulk schedule", info: true, values: [no, yes, yes] },
    ],
  },
  {
    title: "Client Management & Collaboration",
    rows: [
      { feature: "Planner notes", values: [yes, yes, yes] },
      { feature: "Custom planner views", info: true, values: [yes, yes, yes] },
      { feature: "Instagram grid view", values: [no, yes, yes] },
      { feature: "TikTok grid view", values: [no, yes, yes] },
      { feature: "Instagram collaboration post", values: [no, yes, yes] },
      { feature: "Multi-layered approval workflow", info: true, values: [no, yes, yes] },
      { feature: "Shareable planner link", values: [no, yes, yes] },
      { feature: "Team approvals", values: [no, yes, yes] },
      { feature: "Client approvals", values: [no, no, yes] },
      // In the Figma layers, but clipped by its grid container's fixed height in the design render.
      { feature: "EasyConnect", info: true, values: [no, no, yes] },
    ],
  },
  {
    title: "Creating & Automating with AI",
    rows: [
      { feature: "AI content library", info: true, values: [yes, yes, yes] },
      { feature: "AI text credits (words)", info: true, values: ["25,000", "50,000", "125,000"] },
      { feature: "AI image credits", info: true, values: ["25", "50", "125"] },
      { feature: "AI video credits", values: ["100", "200", "500"] },
      { feature: "AI video clipping credits", values: ["100", "200", "500"] },
      { feature: "ContentStudio API request limits", info: true, values: ["1,500", "3,000", "7,500"] },
    ],
  },
  {
    title: "Analytics & Reporting",
    rows: [
      { feature: "Performance overview", values: [yes, yes, yes] },
      { feature: "Social analytics", values: [yes, yes, yes] },
      { feature: "Historical data", values: [yes, yes, yes] },
      { feature: "Demographic insights", values: [yes, yes, yes] },
      { feature: "Web analytics", values: [yes, yes, yes] },
      { feature: "Labels & campaigns analytics", values: [no, yes, yes] },
      { feature: "Competitor analytics", values: [no, yes, yes] },
      { feature: "Ads analytics", values: [no, yes, yes] },
      { feature: "Export reports", values: [no, yes, yes] },
      { feature: "Schedule reports via email", values: [no, yes, yes] },
      { feature: "Data Studio Integration", values: [no, no, yes] },
      // In the Figma layers, but clipped by its grid container's fixed height in the design render.
      { feature: "Whitelabel reports", info: true, values: [no, yes, yes] },
    ],
  },
  {
    title: "Community Management",
    rows: [
      { feature: "Reply to DMs", values: [no, yes, yes] },
      { feature: "Reply to comments", values: [no, yes, yes] },
      { feature: "Team assignment", info: true, values: [no, yes, yes] },
      { feature: "Tagging & labels", info: true, values: [no, yes, yes] },
      { feature: "AI auto replies", values: [no, { text: "100", info: true }, { text: "250", info: true }] },
      { feature: "Saved replies", info: true, values: [no, yes, yes] },
      { feature: "Internal notes", info: true, values: [no, yes, yes] },
    ],
  },
  {
    title: "RSS Feed Management",
    rows: [
      { feature: "Search & follow feeds", values: [no, yes, yes] },
      { feature: "Import feeds via OPML file", values: [no, yes, yes] },
      { feature: "Feedly integration", values: [no, yes, yes] },
    ],
  },
  {
    title: "Add Ons",
    rows: [
      { feature: "Social listening", info: true, values: [no, yes, yes] },
      { feature: "White-label", info: true, values: [no, no, yes] },
      { feature: "SSO SAML", info: true, values: [no, no, yes] },
      { feature: "White-label reseller", info: true, values: [no, no, yes] },
    ],
  },
];
