"use client";
/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { useState } from "react";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronRight,
  Coins,
  Hourglass,
  Palette,
  Rss,
  ShieldCheck,
  Star,
  X,
} from "lucide-react";

import DealCta from "@/components/DealCta";
import Footer from "@/components/Footer";
import { useCountdown } from "@/lib/deal";
import { cn } from "@/lib/utils";

import {
  ADD_ONS,
  AWARDS,
  CLIENT_LOGOS,
  COMPETITOR_LIST,
  CS_LOGO,
  INTEGRATIONS_IMAGE,
  QUOTES,
  REVIEWS,
  STATS,
  type Cell,
  type CompetitorPage as Page,
  type Point,
} from "./data";

// Where the deal buttons go: the plans on the Black Friday landing page.
const DEAL_HREF = "/landing#pricing";

const NAV = [
  ["Why switch", "#why-switch"],
  ["Reviews", "#reviews"],
  ["Compare", "#compare"],
  ["Pricing", "#pricing"],
  ["Features", "#features"],
  ["Integrations", "#integrations"],
  ["FAQ", "#faq"],
];

const WRAP = "mx-auto w-full max-w-[1200px] px-4 md:px-8";
const H2 =
  "text-[30px] leading-[1.2] font-semibold tracking-[-0.01em] text-[#1c1e20] md:text-[42px] md:leading-[52px]";
const LEAD = "text-base leading-7 text-[#475467] md:text-lg";

export default function CompetitorPage({ page }: { page: Page }) {
  return (
    <main className="relative bg-white text-[#1c1e20]">
      <TopBar />
      <SiteNav />
      <Hero page={page} />
      <Clients name={page.name} />
      <WhySwitch page={page} />
      <Reviews page={page} />
      <CompareTable page={page} />
      <PricingCards page={page} />
      <Features page={page} />
      <Integrations />
      <AddOns page={page} />
      <Awards />
      <OtherTools current={page.id} />
      <Proof page={page} />
      <Faqs page={page} />
      <DealCta />
      <Footer />
      <CompetitorSwitch current={page.id} />
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* Segmented control: flips between the three competitor pages          */
/* ------------------------------------------------------------------ */

function CompetitorSwitch({ current }: { current: Page["id"] }) {
  return (
    <nav
      aria-label="Competitor page"
      className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/10 bg-[#1b1b1b]/90 p-1 font-sans shadow-[0_8px_24px_rgba(0,0,0,0.25)] backdrop-blur"
    >
      {COMPETITOR_LIST.map((c) => (
        <Link
          key={c.id}
          href={`/${c.slug}`}
          aria-current={c.id === current ? "page" : undefined}
          className={cn(
            "rounded-full px-4 py-1.5 text-[13px] font-medium whitespace-nowrap transition",
            c.id === current
              ? "bg-white text-[#1b1b1b]"
              : "text-white/70 hover:text-white",
          )}
        >
          {c.name}
        </Link>
      ))}
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* Top bar and navigation                                               */
/* ------------------------------------------------------------------ */

function TopBar() {
  const t = useCountdown();
  const units = [
    [t.days, "d"],
    [t.hours, "h"],
    [t.minutes, "m"],
    [t.seconds, "s"],
  ];
  return (
    <div className="sticky top-0 z-50 flex items-center justify-center gap-3 bg-gradient-to-r from-[#1b1b1b] via-brand-pink to-[#1b1b1b] px-4 py-1.5 text-white">
      <Hourglass className="hidden size-5 shrink-0 sm:block" aria-hidden />
      <div
        role="timer"
        aria-label="Time left in the deal"
        className="flex shrink-0 items-center divide-x divide-white/15 rounded-[10px] bg-black/60 px-0.5 text-[15px] font-medium"
      >
        {units.map(([value, label]) => (
          <span key={label} className="px-2 py-2 tabular-nums">
            {value} <span className="text-[#b3b1b1]">{label}</span>
          </span>
        ))}
      </div>
      <p className="hidden text-[15px] font-bold md:block">
        <span>Cyber Monday:</span> save up to 50% on all plans
      </p>
      <Link
        href={DEAL_HREF}
        className="shrink-0 rounded-full bg-white px-3 py-2.5 text-[15px] leading-none font-medium text-black transition hover:bg-white/90"
      >
        Claim now
      </Link>
    </div>
  );
}

function SiteNav() {
  return (
    <header className={cn(WRAP, "pt-3")}>
      <nav className="flex items-center justify-between gap-4 rounded-full border border-[#eef0f3] bg-white py-2.5 pr-2.5 pl-5 shadow-[0_4px_16px_rgba(16,24,40,0.06)]">
        <Link href="/" className="shrink-0">
          <img src={CS_LOGO} alt="ContentStudio" className="h-7 w-auto" />
        </Link>
        <ul className="hidden items-center gap-7 lg:flex">
          {NAV.map(([label, href]) => (
            <li key={href}>
              <a
                href={href}
                className="text-sm text-[#475467] transition hover:text-[#1c1e20]"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
        <BlueButton href={DEAL_HREF}>Start free trial</BlueButton>
      </nav>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* Buttons                                                              */
/* ------------------------------------------------------------------ */

function BlueButton({
  href,
  children,
  badge = false,
  className,
}: {
  href: string;
  children: React.ReactNode;
  /** The magenta "50% OFF" tag hanging off the button. */
  badge?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "relative inline-flex h-[46px] shrink-0 items-center justify-center rounded-full bg-[#1972f5] bg-[linear-gradient(180deg,rgba(255,255,255,0.24)_0%,rgba(255,255,255,0)_100%)] px-5 text-sm font-medium text-white transition hover:brightness-110",
        className,
      )}
    >
      {children}
      {badge && (
        <span className="absolute top-[34px] left-1/2 -translate-x-1/2 rounded-[10px] bg-gradient-to-r from-[#b80068] to-[#980075] px-2 py-1.5 text-xs leading-none font-semibold whitespace-nowrap text-white italic">
          50% OFF
        </span>
      )}
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/* Hero                                                                 */
/* ------------------------------------------------------------------ */

function Hero({ page }: { page: Page }) {
  return (
    <section
      className={cn(
        WRAP,
        "grid items-center gap-10 pt-12 pb-14 lg:grid-cols-[1fr_1fr] lg:gap-12 lg:pt-20",
      )}
    >
      <div className="flex flex-col items-start gap-5">
        <p className="flex items-center gap-2 rounded-[56px] border border-[#eef0f3] bg-white py-1 pr-3 pl-1.5 text-[15px] font-medium text-[#050415] shadow-[0_1px_2px_rgba(16,24,40,0.05)]">
          <img
            src="/assets/navbar/logo-mark.svg"
            alt=""
            className="size-6 rounded-full"
          />
          {page.eyebrow}
        </p>
        <h1 className="text-[34px] leading-[1.1] font-semibold tracking-[-0.01em] md:text-[42px] md:leading-[45px]">
          {page.hero.title}
        </h1>
        <p className="max-w-[560px] text-[15px] leading-[22.5px] text-black">
          {page.hero.body}
        </p>
        <div className="flex flex-wrap items-start gap-3 pt-3 pb-4">
          <BlueButton href={DEAL_HREF} badge>
            Get started
          </BlueButton>
          <a
            href="#faq"
            className="inline-flex h-[46px] items-center rounded-full border border-[#e2e8f0] bg-white px-6 text-sm font-medium text-[#1c1e20] shadow-[0_1px_2px_rgba(16,24,40,0.06)] transition hover:bg-[#f7f8fa]"
          >
            Book a demo
          </a>
        </div>
      </div>
      <img
        src={page.hero.image}
        alt={`ContentStudio vs ${page.name}`}
        className="w-full rounded-[20px]"
      />
    </section>
  );
}

function Clients({ name }: { name: string }) {
  return (
    <section className={cn(WRAP, "flex flex-col items-center gap-8 py-10")}>
      <p className="max-w-[640px] text-center text-[17px] leading-[26px] font-semibold md:text-[19px]">
        Join thousands of marketing teams and agencies that chose ContentStudio
        over {name}
      </p>
      <ul className="flex flex-wrap items-center justify-center gap-x-10 gap-y-5">
        {CLIENT_LOGOS.map((l) => (
          <li key={l.name}>
            <img src={l.src} alt={l.name} className="h-5 w-auto" />
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Why switch                                                           */
/* ------------------------------------------------------------------ */

function SectionHead({
  title,
  body,
  className,
}: {
  title: string;
  body?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mx-auto flex max-w-[820px] flex-col items-center gap-4 text-center",
        className,
      )}
    >
      <h2 className={H2}>{title}</h2>
      {body && <p className={LEAD}>{body}</p>}
    </div>
  );
}

export function PointList({
  points,
  good,
}: {
  points: Point[];
  good: boolean;
}) {
  const Icon = good ? Check : X;
  return (
    <ul className="flex flex-col gap-4">
      {points.map(([before, strong, after]) => (
        <li key={strong} className="flex items-start gap-2.5">
          <Icon
            aria-hidden
            className={cn(
              "mt-0.5 size-[18px] shrink-0",
              good ? "text-[#4eb17c]" : "text-[#ff4068]",
            )}
          />
          <span className="text-[15px] leading-[22.5px] text-[#374151]">
            {before}
            <span
              className={cn(
                "font-semibold",
                good ? "text-[#4eb17c]" : "text-[#ff4068]",
              )}
            >
              {strong}
            </span>
            {after}
          </span>
        </li>
      ))}
    </ul>
  );
}

function WhySwitch({ page }: { page: Page }) {
  return (
    <section
      id="why-switch"
      className={cn(
        WRAP,
        "flex scroll-mt-16 flex-col items-center gap-10 py-14",
      )}
    >
      <SectionHead title={page.why.title} body={page.why.body} />
      <div className="grid w-full max-w-[900px] gap-6 md:grid-cols-2">
        <div className="flex flex-col gap-6 rounded-[15px] bg-[#f7f8fa] p-[30px]">
          <img
            src={CS_LOGO}
            alt="ContentStudio"
            className="h-7 w-auto self-start"
          />
          <PointList points={page.why.ours} good />
        </div>
        <div className="flex flex-col gap-6 rounded-[15px] bg-[#f7f8fa] p-[30px]">
          <img
            src={page.logo}
            alt={page.name}
            className="h-7 w-auto self-start"
          />
          <PointList points={page.why.theirs} good={false} />
        </div>
      </div>
      <BlueButton href={DEAL_HREF} badge className="mb-4">
        Claim your deal
      </BlueButton>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Reviews                                                              */
/* ------------------------------------------------------------------ */

function Reviews({ page }: { page: Page }) {
  return (
    <section id="reviews" className="scroll-mt-16 py-14">
      <SectionHead
        title={page.reviews.title}
        body={page.reviews.body}
        className="px-4"
      />
      <ul className="mt-10 flex snap-x gap-5 overflow-x-auto px-4 pb-4 md:px-8">
        {REVIEWS.map((r) => (
          <li
            key={r.name}
            className="flex w-[340px] shrink-0 snap-start flex-col gap-4 rounded-[15px] bg-[#fafafa] p-[22px] md:w-[380px]"
          >
            <div className="flex items-center gap-2">
              <span className="text-xl leading-none font-medium text-[#101828]">
                {r.rating.toFixed(1)}
              </span>
              <span
                className="flex"
                role="img"
                aria-label={`${r.rating} out of 5 stars`}
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    aria-hidden
                    className={cn(
                      "size-[18px]",
                      n <= r.rating
                        ? "fill-[#f59e0b] text-[#f59e0b]"
                        : "fill-[#e5e7eb] text-[#e5e7eb]",
                    )}
                  />
                ))}
              </span>
              <img
                src={r.source.src}
                alt={r.source.name}
                className="ml-auto h-5 w-auto max-w-[130px]"
              />
            </div>
            <p className="text-[15px] leading-[22.5px]">{r.text}</p>
            <div className="mt-auto flex items-center gap-3 pt-2">
              <img
                src={r.avatar}
                alt=""
                className="size-[38px] rounded-full object-cover"
              />
              <div className="min-w-0">
                <p className="text-[15px] leading-[18px] font-bold">{r.name}</p>
                <p className="text-xs leading-4 text-[#5b6473]">{r.role}</p>
              </div>
              <ArrowUpRight
                aria-hidden
                className="ml-auto size-[15px] shrink-0 text-[#9ca3af]"
              />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Comparison table                                                     */
/* ------------------------------------------------------------------ */

export function TableCell({ cell }: { cell: Cell }) {
  if (cell === true)
    return (
      <span className="inline-flex size-[25px] items-center justify-center rounded-full bg-[#1972f5]">
        <Check
          aria-label="Yes"
          className="size-3.5 text-white"
          strokeWidth={3}
        />
      </span>
    );
  if (cell === false)
    return <X aria-label="No" className="inline size-[23px] text-[#fb7185]" />;
  if (typeof cell === "string") return <span>{cell}</span>;
  if ("was" in cell)
    return (
      <span>
        <s className="text-[#9ca3af]">{cell.was}</s>{" "}
        <span className="font-semibold text-[#1c1e20]">{cell.now}</span>{" "}
        {cell.rest}
      </span>
    );
  return (
    <span className="inline-flex items-center gap-2">
      {cell.tick && <TableCell cell />}
      <span className="text-[11px] text-[#6b7280]">{cell.text}</span>
    </span>
  );
}

function CompareTable({ page }: { page: Page }) {
  return (
    <section
      id="compare"
      className={cn(
        WRAP,
        "flex scroll-mt-16 flex-col items-center gap-10 py-14",
      )}
    >
      <SectionHead title={page.table.title} body={page.table.body} />
      <div className="w-full max-w-[964px] overflow-x-auto rounded-[15px] border border-[#f3f4f6] bg-white shadow-[0_8px_30px_rgba(16,24,40,0.06)]">
        <table className="w-full min-w-[560px] border-collapse text-[13px] leading-[19px] text-[#4b5563]">
          <thead>
            <tr className="border-b border-[#f3f4f6] bg-[#f9fafb]/50">
              <th
                scope="col"
                className="w-[34%] px-5 py-5 text-left text-[11px] font-semibold tracking-[0.06em] text-[#9ca3af] uppercase"
              >
                Features
              </th>
              <th scope="col" className="w-[33%] px-4 py-5">
                <img
                  src={CS_LOGO}
                  alt="ContentStudio"
                  className="mx-auto h-[30px] w-auto"
                />
              </th>
              <th scope="col" className="w-[33%] px-4 py-5">
                <img
                  src={page.logo}
                  alt={page.name}
                  className="mx-auto h-[30px] w-auto"
                />
              </th>
            </tr>
          </thead>
          <tbody>
            {page.table.rows.map(([label, ours, theirs]) => (
              <tr
                key={label}
                className="border-b border-[#f9fafb] last:border-0"
              >
                <th scope="row" className="px-5 py-4 text-left font-normal">
                  {label}
                </th>
                <td className="bg-[#f5f9ff] px-4 py-3 text-center">
                  <TableCell cell={ours} />
                </td>
                <td className="px-4 py-3 text-center">
                  <TableCell cell={theirs} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Pricing cards                                                        */
/* ------------------------------------------------------------------ */

function Included({
  points,
  tone,
}: {
  points: string[];
  tone: "ours" | "theirs";
}) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-[13px] font-semibold text-[#111827]">
        What&apos;s Included
      </p>
      <ul className="flex flex-col gap-2.5">
        {points.map((p) => (
          <li key={p} className="flex items-start gap-2">
            <span
              className={cn(
                "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full",
                tone === "ours" ? "bg-[#4eb17c]" : "bg-[#9ca3af]",
              )}
            >
              <Check
                aria-hidden
                className="size-2.5 text-white"
                strokeWidth={3.5}
              />
            </span>
            <span
              className={cn(
                "text-[13px] leading-[19px]",
                tone === "ours" ? "text-[#374151]" : "text-[#4b5563]",
              )}
            >
              {p}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PricingCards({ page }: { page: Page }) {
  const theirs = page.pricing.theirs;
  return (
    <section
      id="pricing"
      className={cn(
        WRAP,
        "flex scroll-mt-16 flex-col items-center gap-10 py-14",
      )}
    >
      <SectionHead title={page.pricing.title} body={page.pricing.body} />
      <div className="grid w-full max-w-[800px] items-center gap-6 md:grid-cols-2">
        <div className="flex flex-col gap-5 rounded-[15px] bg-[#f3f4f6] p-[26px]">
          <img
            src={page.logo}
            alt={page.name}
            className="h-8 w-auto self-start"
          />
          <div>
            <p className="text-[13px] text-[#6b7280]">Plan</p>
            <p className="text-[17px] leading-[26px] font-semibold text-[#111827]">
              {theirs.plan}
            </p>
          </div>
          <div>
            <p className="flex items-baseline gap-2">
              <span className="text-[34px] leading-[38px] font-bold text-[#f0684f] tabular-nums">
                {theirs.price}
              </span>
              <span className="text-[13px] font-medium text-[#6b7280]">
                {theirs.unit}
              </span>
            </p>
            {theirs.billed && (
              <p className="mt-1 text-[11px] text-[#9ca3af]">{theirs.billed}</p>
            )}
          </div>
          <hr className="border-[#e5e7eb]" />
          <Included points={theirs.points} tone="theirs" />
        </div>

        <div className="flex flex-col gap-5 rounded-[15px] border-2 border-[#1677ff] bg-gradient-to-b from-white to-[#eaf9fe] p-[26px] shadow-[0_16px_40px_rgba(22,119,255,0.14)]">
          <img
            src={CS_LOGO}
            alt="ContentStudio"
            className="h-8 w-auto self-start"
          />
          <div>
            <p className="text-[13px] text-[#6b7280]">Plan</p>
            <p className="text-[17px] leading-[26px] font-semibold text-[#111827]">
              Agency Unlimited
            </p>
          </div>
          <div>
            <p className="flex items-baseline gap-2">
              <s className="text-[22px] font-semibold text-[#9ca3af] tabular-nums">
                $139
              </s>
              <span className="text-[34px] leading-[38px] font-bold text-[#4eb17c] tabular-nums">
                $69
              </span>
              <span className="text-[13px] font-medium text-[#6b7280]">
                / month
              </span>
            </p>
            <p className="mt-1 text-[11px] text-[#9ca3af]">
              <span className="font-semibold text-[#4b5563]">$828</span> billed
              annually
            </p>
          </div>
          <hr className="border-[#f3f4f6]" />
          <Included points={page.pricing.ours} tone="ours" />
          <BlueButton href={DEAL_HREF} badge className="mt-1 mb-3 w-full">
            Claim your deal
          </BlueButton>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Features                                                             */
/* ------------------------------------------------------------------ */

function Features({ page }: { page: Page }) {
  return (
    <section
      id="features"
      className={cn(WRAP, "flex scroll-mt-16 flex-col gap-14 py-14")}
    >
      <div className="mx-auto flex max-w-[760px] flex-col items-center gap-4 text-center">
        <h2 className="text-[28px] leading-[1.15] font-bold text-[#202324] md:text-[34px] md:leading-[38px]">
          {page.features.title}
        </h2>
        <p className={LEAD}>{page.features.body}</p>
      </div>
      {page.features.items.map((f, i) => (
        <div
          key={f.tag}
          className="grid items-center gap-8 md:grid-cols-2 md:gap-16"
        >
          <img
            src={f.image}
            alt={f.tag}
            loading="lazy"
            className={cn("w-full", i % 2 === 1 && "md:order-2")}
          />
          <div className="flex flex-col gap-4">
            <p className="text-[13px] font-semibold tracking-[0.04em] text-[#005fd0] uppercase">
              {f.tag}
            </p>
            <h3 className="text-[24px] leading-[1.2] font-bold text-[#202324] md:text-[28px] md:leading-[34px]">
              {f.title}
            </h3>
            <p className="text-[15px] leading-[22.5px] text-[#374151]">
              {f.body}
            </p>
          </div>
        </div>
      ))}
    </section>
  );
}

function Integrations() {
  return (
    <section id="integrations" className={cn(WRAP, "scroll-mt-16 py-14")}>
      <div className="relative flex min-h-[380px] items-center justify-center overflow-hidden rounded-[20px] md:min-h-[455px]">
        <img
          src={INTEGRATIONS_IMAGE}
          alt=""
          loading="lazy"
          className="absolute inset-0 size-full object-cover"
        />
        <div className="relative flex max-w-[675px] flex-col items-center gap-5 bg-[radial-gradient(closest-side,#fff_0%,rgba(255,255,255,0.95)_45%,rgba(255,255,255,0.8)_70%,rgba(255,255,255,0)_100%)] px-8 py-16 text-center">
          <h2 className="text-[28px] leading-[1.2] font-semibold md:text-[36px] md:leading-[43px]">
            Connects with the tools your team already uses
          </h2>
          <p className="max-w-[420px] text-sm leading-[22px] text-[#475467]">
            ContentStudio works across every major social network and integrates
            with the platforms your team relies on.
          </p>
          <a
            href="https://contentstudio.io/integrations"
            className="inline-flex items-center gap-2 rounded-full bg-[#1972f5] bg-[linear-gradient(180deg,rgba(255,255,255,0.24)_0%,rgba(255,255,255,0)_100%)] px-6 py-4 text-sm font-medium text-white transition hover:brightness-110"
          >
            See All Integrations
            <ChevronRight aria-hidden className="size-4" />
          </a>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Add-ons                                                              */
/* ------------------------------------------------------------------ */

const ADD_ON_ICONS = [Rss, Palette, ShieldCheck, Coins];

function AddOns({ page }: { page: Page }) {
  return (
    <section className={cn(WRAP, "flex flex-col items-center gap-10 py-14")}>
      <SectionHead title={page.addOns.title} body={page.addOns.body} />
      <div className="grid w-full max-w-[964px] gap-5 md:grid-cols-2">
        {ADD_ONS.map((a, i) => {
          const Icon = ADD_ON_ICONS[i];
          return (
            <article
              key={a.name}
              className="flex flex-col gap-4 rounded-3xl p-[26px] shadow-[0_8px_24px_rgba(16,24,40,0.06)]"
              style={{ background: a.bg }}
            >
              <span className="flex size-[62px] items-center justify-center rounded-[22px] bg-white/90 shadow-[0_4px_12px_rgba(16,24,40,0.08)]">
                <Icon aria-hidden className="size-[22px] text-[#101828]" />
              </span>
              <h3 className="text-2xl leading-[27px] font-semibold text-[#101828]">
                {a.name}
              </h3>
              <p className="text-[15px] leading-[22.5px] text-[#475467]">
                {page.addOns.blurbs[i]}
              </p>
              <div className="mt-auto flex flex-wrap items-end gap-x-8 gap-y-3 pt-4">
                <p className="flex items-baseline gap-1">
                  <span className="text-[30px] leading-none font-semibold text-[#101828] tabular-nums">
                    {a.monthly}
                  </span>
                  <span className="text-[15px] font-medium text-[#475467]">
                    /month
                  </span>
                </p>
                <p className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1">
                  {"yearlyWas" in a && (
                    <s className="text-xl font-medium text-[#667085] tabular-nums">
                      {a.yearlyWas}
                    </s>
                  )}
                  <span className="text-[30px] leading-none font-semibold text-[#101828] tabular-nums">
                    {a.yearly}
                  </span>
                  <span className="text-[15px] font-medium text-[#475467]">
                    /year
                  </span>
                  {"off" in a && (
                    <span className="ml-1 self-center rounded-full bg-[#dff6e6] px-3 py-1 text-[13px] font-semibold text-[#2a9a57]">
                      {a.off}
                    </span>
                  )}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Awards, other tools, proof                                           */
/* ------------------------------------------------------------------ */

function Awards() {
  return (
    <section className={cn(WRAP, "flex flex-col items-center gap-8 py-14")}>
      <SectionHead title="Rated the #1 SMM platform" />
      <ul className="flex flex-wrap items-center justify-center gap-8">
        {AWARDS.map((src, i) => (
          <li key={src}>
            <img
              src={src}
              alt="ContentStudio award"
              loading="lazy"
              className={i === 0 ? "h-[200px] w-auto" : "h-[126px] w-auto"}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

function OtherTools({ current }: { current: Page["id"] }) {
  return (
    <section className={cn(WRAP, "flex flex-col items-center gap-10 py-14")}>
      <SectionHead
        title="Compare ContentStudio with other tools"
        body="Everything you need to run a professional social media operation, without switching tools."
      />
      <ul className="grid w-full max-w-[720px] gap-4 sm:grid-cols-2">
        {COMPETITOR_LIST.filter((c) => c.id !== current).map((c) => (
          <li key={c.id}>
            <Link
              href={`/${c.slug}`}
              className="flex h-[110px] items-center justify-center rounded-[15px] border border-[#f3f4f6] bg-[#fafafb] px-6 transition hover:border-[#d0d5dd] hover:bg-white"
            >
              <img
                src={c.logo}
                alt={`ContentStudio vs ${c.name}`}
                className="h-8 w-auto"
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Proof({ page }: { page: Page }) {
  return (
    <section className={cn(WRAP, "flex flex-col items-center gap-10 py-14")}>
      <SectionHead title={page.proof.title} body={page.proof.body} />
      <ul className="grid w-full grid-cols-2 gap-px overflow-hidden rounded-[20px] border border-[#eef0f3] bg-[#eef0f3] md:grid-cols-3">
        {STATS.map(([value, label], i) => (
          <li
            key={`${value}-${label}`}
            className={cn(
              "flex flex-col gap-1 px-6 py-8",
              i % 3 === 0 ? "bg-[#c2e2ff]" : "bg-white",
            )}
          >
            <span className="text-[40px] leading-[1.2] font-semibold text-[#001b38] tabular-nums md:text-[52px]">
              {value}
            </span>
            <span className="text-[15px] text-[#475467]">{label}</span>
          </li>
        ))}
      </ul>
      <ul className="grid w-full gap-5 md:grid-cols-3">
        {QUOTES.map((q) => (
          <li
            key={q.name}
            className="flex flex-col gap-5 rounded-[15px] bg-[#fafafa] p-6"
          >
            <p className="text-[15px] leading-[22.5px]">{q.text}</p>
            <div className="mt-auto">
              <p className="text-[15px] font-bold">{q.name}</p>
              <p className="text-xs tracking-[0.04em] text-[#5b6473] uppercase">
                {q.role}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* FAQs                                                                 */
/* ------------------------------------------------------------------ */

function Faqs({ page }: { page: Page }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section
      id="faq"
      className={cn(
        WRAP,
        "grid scroll-mt-16 gap-10 py-14 lg:grid-cols-[360px_1fr] lg:gap-16",
      )}
    >
      <div className="flex flex-col items-start gap-5">
        <p className="text-[13px] font-semibold tracking-[0.04em] text-[#005fd0] uppercase">
          FAQs
        </p>
        <h2 className={H2}>Frequently asked questions</h2>
        <div className="flex w-full flex-col items-start gap-3 rounded-[15px] bg-[#f7f8fa] p-6">
          <p className="text-[17px] font-semibold">Book a 30 min call</p>
          <p className="text-[15px] leading-[22.5px] text-[#475467]">
            Have questions? Schedule a quick call and we will guide you through
            everything.
          </p>
          <a
            href="https://contentstudio.io/demo"
            className="inline-flex h-[46px] items-center rounded-full border border-[#e2e8f0] bg-white px-6 text-sm font-medium shadow-[0_1px_2px_rgba(16,24,40,0.06)] transition hover:bg-[#fdfdfd]"
          >
            Book a demo
          </a>
        </div>
      </div>
      <ul className="flex flex-col">
        {page.faqs.map(([q, a], i) => {
          const isOpen = open === i;
          return (
            <li key={q} className="border-b border-[#eef0f3]">
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-${i}`}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left font-sans text-[17px] leading-[26px] font-semibold"
                >
                  {q}
                  <ChevronDown
                    aria-hidden
                    className={cn(
                      "size-5 shrink-0 text-[#667085] transition-transform",
                      isOpen && "rotate-180",
                    )}
                  />
                </button>
              </h3>
              <p
                id={`faq-${i}`}
                hidden={!isOpen}
                className="pb-5 text-[15px] leading-[22.5px] text-[#475467]"
              >
                {a}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
