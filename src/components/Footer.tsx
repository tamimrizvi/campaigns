/* eslint-disable @next/next/no-img-element */
import Logo from "@/components/Logo";

const A = "/assets/footer";

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------

const subscriberAvatars = [
  { name: "Lawrence Giordano", src: `${A}/avatar-lawrence.png` },
  { name: "Thomas Smith", src: `${A}/avatar-thomas.png` },
  { name: "Anthony Garcia", src: `${A}/avatar-anthony.png` },
  { name: "Matt Li Haoming", src: `${A}/avatar-matt.png` },
  { name: "Angela R.", src: `${A}/avatar-angela.png` },
];

const youtubeBullets = [
  "Step-by-step tutorial and how-tos",
  "Product deep dives and launch demos",
];

const networks = [
  { label: "Facebook", icon: `${A}/net-facebook.svg`, size: 20, href: "#" },
  { label: "X (Twitter)", icon: `${A}/net-x.svg`, size: 15, href: "#" },
  { label: "Instagram", icon: `${A}/net-instagram.svg`, size: 20, href: "#" },
  { label: "Linkedin", icon: `${A}/net-linkedin.svg`, size: 16, href: "#" },
  { label: "Youtube", icon: `${A}/net-youtube.svg`, size: 20, href: "#" },
  { label: "Tiktok", icon: `${A}/net-tiktok.svg`, size: 16, href: "#" },
  { label: "Pinterest", icon: `${A}/net-pinterest.svg`, size: 20, href: "#" },
  { label: "Bluesky", icon: `${A}/net-bluesky.svg`, size: 16, href: "#" },
  { label: "Threads", icon: `${A}/net-threads.svg`, size: 16, href: "#" },
];

type FooterLink = { label: string; href: string; underline?: boolean };
type LinkColumn = { title: string; links: FooterLink[] };

const l = (label: string, underline = false): FooterLink => ({
  label,
  href: "#",
  underline,
});

const linkColumns: LinkColumn[] = [
  {
    title: "Product",
    links: [
      l("Publishing"),
      l("AI Studio"),
      l("Analytics"),
      l("Inbox"),
      l("Social Listening"),
      l("Discover"),
    ],
  },
  {
    title: "Features",
    links: [
      l("Content Calendar"),
      l("Smart Scheduling"),
      l("Automation"),
      l("Content Composer"),
      l("Approval Workflow"),
      l("AI Library"),
      l("See all features", true),
    ],
  },
  {
    title: "Developers",
    links: [
      l("Integrations"),
      l("API"),
      l("MCP Server"),
      l("ContentStudio CLI"),
      l("Zapier"),
      l("Make"),
      l("n8n"),
    ],
  },
  {
    title: "AI Agents",
    links: [
      l("ChatGPT"),
      l("Claude"),
      l("Gemini"),
      l("Grok Bot"),
      l("Hermes Agent"),
      l("Cursor"),
      l("Codex"),
      l("OpenClaw"),
    ],
  },
  {
    title: "Upgrade from",
    links: [
      l("Hootsuite"),
      l("Buffer"),
      l("Sprout Social"),
      l("Sendible"),
      l("Agorapulse"),
      l("Metricool"),
      l("SocialPilot"),
      l("See all", true),
    ],
  },
  {
    title: "Resources",
    links: [
      l("Blog"),
      l("Help Docs"),
      l("Changelog"),
      l("Glossary"),
      l("Free Tools"),
      l("Case Studies"),
      l("Mobile App"),
      l("Chrome Extension"),
    ],
  },
  {
    title: "Company",
    links: [
      l("About Us"),
      l("Plans & Pricing"),
      l("Reviews"),
      l("Careers"),
      l("Write for Us"),
      l("Affiliate Program"),
      l("Brand Assets"),
      l("Contact Us"),
    ],
  },
];

const appBadges = [
  {
    label: "Download on the App Store",
    src: `${A}/badge-app-store.svg`,
    w: 123,
    href: "#",
  },
  {
    label: "Get it on Google Play",
    src: `${A}/badge-google-play.svg`,
    w: 112,
    href: "#",
  },
];

const socialIcons = [
  {
    label: "ContentStudio on Facebook",
    src: `${A}/social-facebook.svg`,
    w: 9,
    h: 16,
    href: "#",
  },
  {
    label: "ContentStudio on X (Twitter)",
    src: `${A}/social-x.svg`,
    w: 16,
    h: 16,
    href: "#",
  },
  {
    label: "ContentStudio on Instagram",
    src: `${A}/social-instagram.svg`,
    w: 16,
    h: 16,
    href: "#",
  },
  {
    label: "ContentStudio on LinkedIn",
    src: `${A}/social-linkedin.svg`,
    w: 16,
    h: 16,
    href: "#",
  },
  {
    label: "ContentStudio on YouTube",
    src: `${A}/social-youtube.svg`,
    w: 16,
    h: 11.29,
    href: "#",
  },
  {
    label: "ContentStudio on TikTok",
    src: `${A}/social-tiktok.svg`,
    w: 16,
    h: 18.28,
    href: "#",
  },
];

const trustBadges = [
  { label: "SSL Secured", src: `${A}/trust-ssl.svg`, h: 25.5 },
  { label: "GDPR Compliant", src: `${A}/trust-gdpr.svg`, h: 29 },
  { label: "CCPA Compliant", src: `${A}/trust-ccpa.svg`, h: 30.6 },
];

const legalLinks = [
  { label: "Privacy", href: "#" },
  { label: "Terms", href: "#" },
  { label: "GDPR", href: "#" },
  { label: "System status", href: "#" },
  { label: "Security policy", href: "#" },
  { label: "Sitemap", href: "#" },
];

// ---------------------------------------------------------------------------
// Shared styles
// ---------------------------------------------------------------------------

const card = "rounded-[24px] border border-white/10 bg-white/[0.04]";
const chip = "border border-white/10 bg-white/5";

// ---------------------------------------------------------------------------
// Sections
// ---------------------------------------------------------------------------

function NewsletterCard() {
  return (
    <div className={`${card} flex flex-col p-6 md:p-8`}>
      <h3 className="max-w-[310px] text-[22px] font-semibold leading-[30px] text-white md:text-[24px]">
        Grow faster on social, every single week
      </h3>
      <p className="mt-3 max-w-[448px] text-[15px] leading-[22.5px] text-[#adb5bd]">
        Get insights, emerging platform trends, AI strategies, and product
        updates trusted by 100,000+ marketers.
      </p>
      <form className="mt-6 flex gap-3" action="#">
        <label htmlFor="footer-email" className="sr-only">
          Email address
        </label>
        <input
          id="footer-email"
          type="email"
          placeholder="Enter you email"
          className={`${chip} h-12 min-w-0 flex-1 rounded-[12px] px-4 text-[15px] text-white placeholder:text-[#6b7280] focus:border-[#146ef5] focus:outline-none`}
        />
        <button
          type="submit"
          className="h-12 shrink-0 rounded-[12px] bg-[#146ef5] px-6 text-[15px] font-semibold leading-[22.5px] text-white transition-colors hover:bg-[#0f5fd6]"
        >
          Subscribe
        </button>
      </form>
      <div className="mt-6 flex items-center gap-3">
        <ul className="flex shrink-0">
          {subscriberAvatars.map((a, i) => (
            <li
              key={a.name}
              className={`size-12 overflow-hidden rounded-full border border-[#6b7280] ${i > 0 ? "-ml-3" : ""}`}
            >
              <img
                src={a.src}
                alt={a.name}
                className="size-full object-cover"
              />
            </li>
          ))}
        </ul>
        <p className="max-w-[134px] text-[15px] leading-[22.5px] text-[#adb5bd]">
          100,000+ marketers subscribed
        </p>
      </div>
    </div>
  );
}

function YoutubeCard() {
  return (
    <div
      className={`${card} grid items-center gap-6 p-6 md:grid-cols-[260px_1fr] md:p-8`}
    >
      <div>
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[red]">
            <img
              src={`${A}/youtube-play.svg`}
              alt=""
              className="h-5 w-[22.5px]"
            />
          </span>
          <div>
            <p className="text-[20px] font-medium leading-5 text-white">
              ContentStudio
            </p>
            <p className="pt-1 text-[12px] leading-4 text-[#adb5bd]">
              5.3K subscribers
            </p>
          </div>
        </div>
        <ul className="mt-5 space-y-2">
          {youtubeBullets.map((b) => (
            <li
              key={b}
              className="flex gap-2 text-[15px] leading-[22.5px] text-[#adb5bd]"
            >
              <span aria-hidden>•</span>
              <span>{b}</span>
            </li>
          ))}
        </ul>
        <a
          href="#"
          className="mt-[23px] inline-flex h-11 items-center justify-center rounded-[12px] bg-[red] px-5 text-[15px] font-semibold leading-[22.5px] text-white transition-opacity hover:opacity-90"
        >
          Subscribe on YouTube
        </a>
      </div>
      {/* Video preview placeholder (empty in the design) */}
      <div className="aspect-[438/233] w-full max-w-[463px] rounded-[16px] bg-[#eee] md:justify-self-start" />
    </div>
  );
}

function NetworksCard() {
  return (
    <div className={`${card} px-6 py-6 md:px-8`}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[20px] font-semibold leading-[30px] text-white md:text-[24px] md:leading-[36px]">
          One scheduler for every social network
        </p>
        <a
          href="#"
          className="inline-flex shrink-0 items-center gap-1 text-[15px] font-medium leading-[22.5px] text-[#3b9eff] hover:underline"
        >
          Social Media Schedulers <span aria-hidden>→</span>
        </a>
      </div>
      <ul className="mt-5 flex gap-3 overflow-x-auto pb-1 [scrollbar-width:none] lg:overflow-hidden">
        {networks.map((n) => (
          <li key={n.label} className="shrink-0">
            <a
              href={n.href}
              className={`${chip} flex h-[44.5px] items-center gap-2 rounded-[12px] px-4 text-[15px] leading-[22.5px] text-white transition-colors hover:bg-white/10`}
            >
              <span className="flex size-5 items-center justify-center">
                <img
                  src={n.icon}
                  alt=""
                  style={{ width: n.size, height: n.size }}
                  className="object-contain"
                />
              </span>
              {n.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function LinkDirectory() {
  return (
    <nav
      aria-label="Footer"
      className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 md:mt-16 lg:grid-cols-4 xl:grid-cols-7 xl:gap-x-10"
    >
      {linkColumns.map((col) => (
        <div key={col.title}>
          <p className="text-[16px] font-semibold leading-6 text-white">
            {col.title}
          </p>
          <ul className="mt-4 space-y-3">
            {col.links.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  className={`text-[15px] leading-[23px] text-white/90 transition-colors hover:text-white ${
                    link.underline
                      ? "underline underline-offset-4"
                      : "hover:underline"
                  }`}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function BottomBar() {
  return (
    <div className="mt-16 md:mt-[68px]">
      {/* Row 1: logo + app badges | social icons */}
      <div className="flex flex-col items-center gap-6 lg:flex-row lg:justify-between">
        <div className="flex flex-col items-center gap-6 md:flex-row">
          <a
            href="#"
            aria-label="ContentStudio home"
            className="block px-[3px]"
          >
            <Logo className="!w-[212px]" />
          </a>
          <ul className="flex gap-3">
            {appBadges.map((b) => (
              <li key={b.label}>
                <a
                  href={b.href}
                  aria-label={b.label}
                  className={`${chip} flex h-[60px] w-[150px] items-center justify-center rounded-[12px] transition-colors hover:bg-white/10 sm:w-[162px]`}
                >
                  <img
                    src={b.src}
                    alt={b.label}
                    className="h-8"
                    style={{ width: b.w }}
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <ul className="flex flex-wrap justify-center gap-3">
          {socialIcons.map((s) => (
            <li key={s.label}>
              <a
                href={s.href}
                aria-label={s.label}
                className={`${chip} flex size-9 items-center justify-center rounded-full transition-colors hover:bg-white/10`}
              >
                <img src={s.src} alt="" style={{ width: s.w, height: s.h }} />
              </a>
            </li>
          ))}
        </ul>
      </div>

      {/* Row 2: rating + brands | trust badges */}
      <div className="mt-10 flex flex-col items-center gap-6 lg:flex-row lg:justify-between">
        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <div
            className={`${chip} flex h-14 w-[173px] items-center justify-center gap-3 rounded-[12px]`}
          >
            <span className="text-[28px] font-bold leading-[42px] text-white">
              4.7
            </span>
            <img
              src={`${A}/rating-stars.png`}
              alt="4.7 star rating, 25,000+ reviews on Capterra and G2"
              className="h-9 w-[84px]"
            />
          </div>
          <p className="text-center text-[15px] leading-[22.5px]">
            <span className="font-semibold text-white">16,500+ brands</span>{" "}
            <span className="text-[#adb5bd]">trust ContentStudio</span>
          </p>
        </div>
        <ul className="flex flex-wrap justify-center gap-3">
          {trustBadges.map((t) => (
            <li
              key={t.label}
              className={`${chip} flex h-[52px] w-[110px] items-center justify-center rounded-[12px] sm:w-[143px]`}
            >
              <img
                src={t.src}
                alt={t.label}
                className="w-[80px] sm:w-24"
                style={{ height: "auto", maxHeight: t.h }}
              />
            </li>
          ))}
        </ul>
      </div>

      <hr className="mt-8 border-white/10" />

      {/* Row 3: copyright | legal */}
      <div className="flex flex-col-reverse items-center gap-4 py-8 md:flex-row md:justify-between">
        <p className="text-[12px] leading-4 text-[#adb5bd]">
          © 2026 ContentStudio. All Rights Reserved.
        </p>
        <ul className="flex flex-wrap justify-center gap-y-2 text-[12px] font-medium leading-4 text-white">
          {legalLinks.map((link, i) => (
            <li key={link.label} className="flex items-center">
              {i > 0 && (
                <span aria-hidden className="px-3">
                  |
                </span>
              )}
              <a href={link.href} className="hover:underline">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Footer
// ---------------------------------------------------------------------------

export default function Footer() {
  return (
    <footer className="rounded-t-[32px] bg-ink pt-12 pb-6 text-white md:rounded-t-[40px] md:pt-[72px] md:pb-10">
      <div className="mx-auto max-w-[1280px] px-4 md:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[404fr_788fr] [&>*]:min-w-0">
          <NewsletterCard />
          <YoutubeCard />
        </div>
        <div className="mt-6">
          <NetworksCard />
        </div>
        <LinkDirectory />
        <BottomBar />
      </div>
    </footer>
  );
}
