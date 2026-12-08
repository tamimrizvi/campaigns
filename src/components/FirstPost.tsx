"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

type Cta = {
  label: string;
  href: string;
  variant: "pink" | "blue";
  badge?: string;
};

type Tab = {
  id: string;
  label: string;
  icon: string;
  iconSize: { w: number; h: number };
  title: string;
  description: string;
  primaryCta: Cta;
  secondaryCta?: { label: string; href: string };
  bullets: { icon: string; text: string }[];
  image: string;
  imageAlt: string;
  imageBg: string;
};

const IMAGE = "/assets/first-post/ai-powerpack.jpg";

const TABS: Tab[] = [
  {
    id: "create",
    label: "Create with AI",
    icon: "/assets/first-post/icon-create-ai.svg",
    iconSize: { w: 26, h: 25 },
    title: "Create branded posts with AI in mins",
    description:
      "AI learns your brand, turns ideas into images and videos, and schedules them on your social channels.",
    primaryCta: {
      label: "Get started",
      href: "#pricing",
      variant: "pink",
      badge: "50% OFF",
    },
    bullets: [
      {
        icon: "/assets/first-post/bullet-1.svg",
        text: "Access to premium AI models to generate images and videos",
      },
      {
        icon: "/assets/first-post/bullet-6.svg",
        text: "Schedule your months’ post with 1 prompt",
      },
      {
        icon: "/assets/first-post/bullet-3.svg",
        text: "Generate multi-lingual posts ready for global campaigns across every market you serve.",
      },
    ],
    image: IMAGE,
    imageAlt:
      "ContentStudio AI Writing Assistant generating captions and hashtags",
    imageBg: "#b1d8fd",
  },
  {
    id: "schedule",
    label: "Schedule & publish",
    icon: "/assets/first-post/icon-schedule.svg",
    iconSize: { w: 25, h: 25 },
    title: "Unified content calendar for your social media management",
    description:
      "Simplify your social media campaigns with built-in scheduling, team approvals, and multi-channel publishing all in one place.",
    primaryCta: {
      label: "Start free trial",
      href: "#pricing",
      variant: "blue",
    },
    secondaryCta: { label: "Learn more", href: "#pricing" },
    bullets: [
      {
        icon: "/assets/first-post/bullet-4.svg",
        text: "List, feed, and grid view of the content calendar",
      },
      {
        icon: "/assets/first-post/bullet-5.svg",
        text: "Store, organize, and share your marketing assets",
      },
      {
        icon: "/assets/first-post/bullet-6.svg",
        text: "Instantly share your calendar with external users & approvers",
      },
    ],
    image: IMAGE,
    imageAlt: "ContentStudio content calendar",
    imageBg: "#c4b1f9",
  },
  {
    id: "track",
    label: "Track results",
    icon: "/assets/first-post/icon-track.svg",
    iconSize: { w: 23, h: 23 },
    title: "Start growing by tracking your performance & your competitors",
    description:
      "Pinpoint what drives your success on every platform, track your KPIs, and monitor the competition in one place. Effortlessly showcase your progress to your team and client with automated, presentation-ready reports.",
    primaryCta: {
      label: "Start free trial",
      href: "#pricing",
      variant: "blue",
    },
    secondaryCta: { label: "Learn more", href: "#pricing" },
    bullets: [
      {
        icon: "/assets/first-post/bullet-7.svg",
        text: "Analyze campaign and label performance",
      },
      {
        icon: "/assets/first-post/bullet-8.svg",
        text: "Track competitor trends on Facebook & Instagram",
      },
      {
        icon: "/assets/first-post/bullet-9.svg",
        text: "Get AI-driven insights to see what’s working and what’s not",
      },
    ],
    image: IMAGE,
    imageAlt: "ContentStudio analytics dashboard",
    imageBg: "#ffe37d",
  },
  {
    id: "reply",
    label: "Reply to messages",
    icon: "/assets/first-post/icon-reply.svg",
    iconSize: { w: 26, h: 25 },
    title: "Never miss a Direct Message (DM) or comment again",
    description:
      "Stop switching between platforms. Effortlessly manage and reply to all incoming messages, post comments, and mentions from every connected social account in a single, streamlined view.",
    primaryCta: {
      label: "Start free trial",
      href: "#pricing",
      variant: "blue",
    },
    secondaryCta: { label: "Learn more", href: "#pricing" },
    bullets: [
      {
        icon: "/assets/first-post/bullet-9.svg",
        text: "Manage all comments and DMs in one single place",
      },
      {
        icon: "/assets/first-post/bullet-10.svg",
        text: "Team notes for consistent and collaborative replies",
      },
      {
        icon: "/assets/first-post/bullet-11.svg",
        text: "On-the-go message management with mobile apps",
      },
    ],
    image: IMAGE,
    imageAlt: "ContentStudio social inbox",
    imageBg: "#c4b1f9",
  },
];

const CTA_BG: Record<Cta["variant"], string> = {
  pink: "linear-gradient(180deg, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0) 100%), #b80068",
  blue: "linear-gradient(180deg, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0) 100%), #1972f5",
};

// How long each step stays on screen before the carousel moves to the next one.
const STEP_DURATION_MS = 18000;

const CTA_SHADOW =
  "drop-shadow(0px 15px 3px rgba(0,0,0,0.01)) drop-shadow(0px 9px 2.5px rgba(0,0,0,0.05)) drop-shadow(0px 4px 2px rgba(0,0,0,0.08)) drop-shadow(0px 1px 1px rgba(0,0,0,0.09))";

export default function FirstPost() {
  const [active, setActive] = useState(0);
  const [focused, setFocused] = useState(false);
  const [inView, setInView] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const tablistRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const baseId = useId();
  const tab = TABS[active];
  // The progress bar's CSS animation drives the timer, so pausing the bar pauses the carousel.
  // It keeps running on hover and after mouse clicks; it only pauses while off screen
  // or while a keyboard user is focused inside it.
  const paused = focused || !inView;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Keep the active tab visible in the horizontally scrolling tab row (mobile)
  // without scrolling the page itself.
  useEffect(() => {
    const list = tablistRef.current;
    const el = tabRefs.current[active];
    if (!list || !el) return;
    list.scrollTo({
      left: el.offsetLeft - (list.clientWidth - el.offsetWidth) / 2,
      behavior: "smooth",
    });
  }, [active]);

  const advance = () => setActive((i) => (i + 1) % TABS.length);

  const select = (index: number) => {
    setActive(index);
    tabRefs.current[index]?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const last = TABS.length - 1;
    if (e.key === "ArrowRight") select(active === last ? 0 : active + 1);
    else if (e.key === "ArrowLeft") select(active === 0 ? last : active - 1);
    else if (e.key === "Home") select(0);
    else if (e.key === "End") select(last);
    else return;
    e.preventDefault();
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby={`${baseId}-heading`}
      aria-roledescription="carousel"
      className="py-12 md:py-16"
      onFocus={(e) => setFocused(e.target.matches(":focus-visible"))}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
      }}
    >
      <div className="mx-auto max-w-[768px] px-4">
        <h2
          id={`${baseId}-heading`}
          className="text-center text-[30px] font-semibold leading-[1.1] tracking-[-0.22px] text-[#1c1e20] sm:text-[36px] md:text-[44px] md:leading-[46.2px]"
        >
          Schedule 30 days of content in under 3 minutes
        </h2>
      </div>

      {/* Tabs */}
      <div
        ref={tablistRef}
        role="tablist"
        aria-label="Product features"
        className="mx-auto mt-8 flex max-w-[1200px] snap-x snap-mandatory gap-5 overflow-x-auto px-4 py-2 [scrollbar-width:none] md:justify-center [&::-webkit-scrollbar]:hidden"
      >
        {TABS.map((t, i) => {
          const selected = i === active;
          return (
            <button
              key={t.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              id={`${baseId}-tab-${t.id}`}
              role="tab"
              type="button"
              aria-selected={selected}
              aria-controls={`${baseId}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => select(i)}
              onKeyDown={onKeyDown}
              className="group w-[170px] shrink-0 snap-center cursor-pointer rounded-md text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4ea9ff] md:w-[200px]"
            >
              <span className="flex items-center justify-center gap-[7px]">
                <img
                  src={t.icon}
                  alt=""
                  width={t.iconSize.w}
                  height={t.iconSize.h}
                  className={`shrink-0 transition-opacity ${selected ? "opacity-100" : "opacity-50 group-hover:opacity-80"}`}
                />
                <span
                  className={`whitespace-nowrap text-[16px] font-medium leading-[21.6px] transition-colors md:text-[18px] ${
                    selected
                      ? "text-[#1c1e20]"
                      : "text-[#868686] group-hover:text-[#1c1e20]"
                  }`}
                >
                  {t.label}
                </span>
              </span>
              <span className="mt-[10px] block h-[6px] overflow-hidden rounded-[10px] bg-[#d2d2d2]">
                {selected && (
                  <span
                    key={active}
                    className="firstpost-progress block h-full w-full origin-left bg-[#4ea9ff]"
                    style={{
                      animationDuration: `${STEP_DURATION_MS}ms`,
                      animationPlayState: paused ? "paused" : "running",
                    }}
                    onAnimationEnd={advance}
                  />
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Panel */}
      <div
        id={`${baseId}-panel`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${tab.id}`}
        aria-live={paused ? "polite" : "off"}
        tabIndex={0}
        className="mx-auto mt-4 grid max-w-[1200px] gap-6 px-4 focus:outline-none lg:grid-cols-[512fr_624fr] lg:gap-8"
      >
        <div
          key={`${tab.id}-text`}
          className="firstpost-anim flex animate-[firstpost-fade_.35s_ease-out] flex-col justify-center rounded-[16px] bg-[#f6f3ed] p-6 md:p-8 lg:min-h-[569px]"
        >
          <h3 className="text-[22px] font-bold leading-[1.2] tracking-[-0.14px] text-[#1c1e20] md:text-[26px] md:leading-[31.2px] lg:max-w-[449px]">
            {tab.title}
          </h3>
          <p className="mt-4 text-[16px] leading-[27.2px] text-[#1c1e20] lg:max-w-[449px]">
            {tab.description}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <a
              href={tab.primaryCta.href}
              data-claim={tab.primaryCta.badge ? "button" : undefined}
              className="relative inline-flex h-[46px] items-center justify-center rounded-full px-[25px] text-[14px] font-medium leading-[14px] tracking-[0.15px] text-white transition-[filter] hover:brightness-110"
              style={{
                background: CTA_BG[tab.primaryCta.variant],
                filter: CTA_SHADOW,
              }}
            >
              {tab.primaryCta.label}
              {tab.primaryCta.badge && (
                <span
                  data-claim="badge"
                  className="absolute left-1/2 top-[32px] -translate-x-1/2 whitespace-nowrap rounded-[10px] bg-gradient-to-r from-[#0099ff] to-[#086eb1] px-2 py-[6px] text-[12px] font-semibold italic leading-none text-white"
                >
                  {tab.primaryCta.badge}
                </span>
              )}
            </a>
            {tab.secondaryCta && (
              <a
                href={tab.secondaryCta.href}
                className="inline-flex h-[48px] w-[128px] items-center justify-center rounded-full border border-white bg-white text-[14px] font-medium leading-[14px] text-[#1c1e20] transition-colors hover:bg-[#fafafa]"
                style={{
                  filter:
                    "drop-shadow(1px 3px 1.5px rgba(0,0,0,0.04)) drop-shadow(0px 1px 1px rgba(0,0,0,0.04))",
                }}
              >
                {tab.secondaryCta.label}
              </a>
            )}
          </div>

          <ul
            className={`flex flex-col gap-[18px] ${tab.primaryCta.badge ? "mt-12" : "mt-10"}`}
          >
            {tab.bullets.map((b) => (
              <li
                key={b.text}
                className="flex items-start gap-2 text-[16px] leading-[24px] text-[#1c1e20]"
              >
                <img
                  src={b.icon}
                  alt=""
                  width={24}
                  height={24}
                  className="size-6 shrink-0"
                />
                <span>{b.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <div
          key={`${tab.id}-image`}
          className="firstpost-anim flex animate-[firstpost-fade_.35s_ease-out] items-center justify-center overflow-hidden rounded-[12px] lg:min-h-[569px]"
          style={{ backgroundColor: tab.imageBg }}
        >
          <img
            src={tab.image}
            alt={tab.imageAlt}
            width={1500}
            height={1123}
            className="block h-auto w-full object-contain"
          />
        </div>
      </div>

      <style>{`
        @keyframes firstpost-fade {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: none; }
        }
        @keyframes firstpost-progress {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
        .firstpost-progress {
          animation-name: firstpost-progress;
          animation-timing-function: linear;
          animation-fill-mode: forwards;
        }
        /* Reduced motion: no auto-advance; the active tab just shows a full bar. */
        @media (prefers-reduced-motion: reduce) {
          .firstpost-anim, .firstpost-progress { animation: none !important; }
        }
      `}</style>
    </section>
  );
}
