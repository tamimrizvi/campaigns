"use client";
/* eslint-disable @next/next/no-img-element */

import { DEAL_END, useCountdown, type Countdown } from "@/lib/deal";

const A = "/assets/deal-cta";

const CTA_HREF = "#pricing";

const PLATFORM_ICONS = [
  { name: "Facebook", src: `${A}/facebook.svg` },
  { name: "Instagram", src: `${A}/instagram.svg` },
  { name: "YouTube", src: `${A}/youtube.svg` },
];

const COUNTDOWN_UNITS: { key: keyof Countdown; label: string }[] = [
  { key: "days", label: "days" },
  { key: "hours", label: "hours" },
  { key: "minutes", label: "mins" },
  { key: "seconds", label: "secs" },
];

function CountdownBoxes() {
  // Deal end date lives in src/lib/deal.ts (DEAL_END).
  const time = useCountdown(DEAL_END);
  return (
    <ul
      className="flex w-full gap-2 px-0.5"
      aria-label="Time left until the deal ends"
      role="timer"
    >
      {COUNTDOWN_UNITS.map(({ key, label }) => (
        <li
          key={key}
          className="flex min-w-0 flex-1 flex-col items-center justify-end gap-1 rounded-2xl bg-[#191919] px-2 py-3"
        >
          <span className="text-[32px] leading-[37px] font-medium text-white tabular-nums sm:text-[42px]">
            {time[key]}
          </span>
          <span className="text-[14px] tracking-[0.42px] text-[#b3b1b1]">
            {label}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function DealCta() {
  return (
    <section
      aria-labelledby="deal-cta-heading"
      className="mx-auto w-full max-w-[1440px] px-4 py-10 md:px-8 md:py-16 xl:px-16"
    >
      {/* data-deal-cta: hooks for the Cyber Monday theme, which restyles this block (cyber.css) */}
      <div
        data-deal-cta="card"
        className="flex flex-col overflow-hidden rounded-[24px] border border-[#303030] bg-[#0f0f0f] md:rounded-[32px] lg:h-[540px] lg:flex-row lg:items-stretch"
      >
        {/* Left: offer copy */}
        <div className="flex shrink-0 flex-col justify-center gap-8 p-5 sm:p-7 lg:w-auto">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col items-start gap-2">
              <span
                data-deal-cta="tag"
                className="rounded-[10px] bg-gradient-to-r from-[#950054] to-[#cb0976] px-2 py-1.5 text-[14px] font-semibold text-white italic"
              >
                Cyber Monday
              </span>
              <h2
                id="deal-cta-heading"
                className="text-[28px] leading-[36px] font-semibold tracking-[-0.48px] text-white sm:text-[40px] sm:leading-[48px]"
              >
                The clock&apos;s on: save up to{" "}
                <span className="text-[#fcb5dd]">$834</span>
              </h2>
            </div>
            <div className="flex justify-center">
              <div className="flex items-center gap-2 rounded-full bg-[#212121] pr-3">
                <ul
                  className="flex shrink-0 items-center"
                  aria-label="Supported platforms"
                >
                  {PLATFORM_ICONS.map((icon, i) => (
                    <li
                      key={icon.name}
                      className={`flex size-9 items-center justify-center rounded-full bg-[#424242] p-1.5 ${
                        i > 0 ? "-ml-[15px]" : ""
                      }`}
                    >
                      <img
                        src={icon.src}
                        alt={icon.name}
                        width={24}
                        height={24}
                        className="size-6"
                      />
                    </li>
                  ))}
                </ul>
                <p className="py-1 text-[12px] leading-[18px] font-medium tracking-[0.28px] text-white sm:text-[14px] sm:leading-5">
                  Plan, create and publish to 12 social channels
                </p>
              </div>
            </div>
          </div>

          <div className="flex w-full flex-col gap-4 text-center">
            <p
              data-deal-cta="offer-line"
              className="text-[26px] leading-[40px] font-semibold tracking-[-0.48px] text-white sm:text-[36px] sm:leading-[48px]"
            >
              Up to <span className="text-[#fcb5dd]">50% off</span> on every
              plan
            </p>
            <div className="flex flex-col items-center gap-3">
              <p className="text-[16px] leading-[18.5px] font-medium text-[#e3e3e3]">
                Offer ends in:
              </p>
              <CountdownBoxes />
            </div>
          </div>

          <div className="flex w-full flex-col items-center gap-2.5">
            <a
              href={CTA_HREF}
              data-deal-cta="button"
              className="flex w-full items-center justify-center gap-3 rounded-full py-4 text-[18px] font-medium tracking-[0.15px] text-white transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fcb5dd] sm:text-[20px]"
              style={{
                backgroundImage:
                  "linear-gradient(180deg, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0) 100%), linear-gradient(90deg, #950054 0%, #950054 100%)",
              }}
            >
              <img
                src={`${A}/gift.svg`}
                alt=""
                width={24}
                height={24}
                className="size-6"
              />
              Claim my deal
            </a>
            <p className="text-[14px] leading-5 font-medium tracking-[0.28px] text-white">
              Managing social media doesn&apos;t get cheaper than this
            </p>
          </div>
        </div>

        {/* Right: photo */}
        <div
          data-deal-cta="photo"
          className="relative h-[320px] min-w-0 shrink-0 overflow-hidden lg:flex-1 sm:h-[420px] lg:h-auto"
        >
          <img
            src={`${A}/woman-social-icons.png`}
            alt="Smiling woman surrounded by floating social media like, heart and star icons"
            width={896}
            height={1200}
            loading="lazy"
            className="absolute inset-0 size-full object-cover object-[50%_35%] lg:object-center"
          />
          {/* Blend into the dark card: from top on mobile, from left on desktop */}
          <div
            aria-hidden
            className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#0f0f0f] to-transparent lg:hidden"
          />
          <div
            aria-hidden
            className="absolute inset-y-0 left-0 hidden w-[303px] max-w-[40%] lg:block"
            style={{
              backgroundImage:
                "linear-gradient(90deg, #0f0f0f 7.9%, rgba(15,15,15,0) 99.8%)",
            }}
          />
        </div>
      </div>
    </section>
  );
}
