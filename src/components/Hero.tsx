/* eslint-disable @next/next/no-img-element */
import SymbolField from "@/components/dashboard/SymbolField";
import type { CSSProperties } from "react";
import HeroBackdrop from "@/components/HeroBackdrop";
import WaitlistForm from "@/components/WaitlistForm";
const ASSET = "/assets/hero";

const socialIcons = [
  { name: "Facebook", src: `${ASSET}/facebook.svg` },
  { name: "Instagram", src: `${ASSET}/instagram.svg` },
  { name: "LinkedIn", src: `${ASSET}/linkedin.svg` },
  { name: "TikTok", src: `${ASSET}/tiktok.svg` },
];

const cta = {
  label: "Claim my deal",
  href: "#pricing",
  note: "30-day money-back guarantee",
};

type Rating = {
  title: string;
  subtitle: string;
  icons: { src: string; w: number }[];
};

const fullStars = ["star-1", "star-2", "star-3", "star-4"].map((s) => ({
  src: `${ASSET}/${s}.svg`,
  w: 24,
}));

const ratings: Rating[] = [
  {
    title: "G2",
    subtitle: "4.6 Star Rating",
    icons: [...fullStars, { src: `${ASSET}/star-half-g2.svg`, w: 24 }],
  },
  {
    title: "The SaaS Awards",
    subtitle: "Winner",
    icons: [{ src: `${ASSET}/trophy.svg`, w: 31 }],
  },
  {
    title: "GetApp",
    subtitle: "4.7 Star Rating",
    icons: [...fullStars, { src: `${ASSET}/star-half-getapp.svg`, w: 24 }],
  },
];

// Decorative floating images, positioned relative to the 1440px design frame.
const decorations = [
  { src: "deco-tag-left.png", w: 72, h: 67, top: 160, left: "5.26%" },
  { src: "deco-gift-right.png", w: 86, h: 88, top: 495, left: "87.02%" },
  { src: "sparkle-top-right.png", w: 89, h: 80, top: 174, left: "91.6%" },
  { src: "sparkle-mid-left.png", w: 71, h: 53, top: 448, left: "14.44%" },
  { src: "sparkle-bottom-left.png", w: 100, h: 74, top: 736, left: "6.02%" },
  { src: "sparkle-bottom-right.png", w: 67, h: 56, top: 776, left: "84.38%" },
];

export default function Hero({
  variant = "deal",
}: {
  variant?: "deal" | "waitlist";
}) {
  return (
    <section
      data-hero
      className="relative flex min-h-svh flex-col overflow-hidden font-display text-white"
      style={{
        backgroundImage:
          "linear-gradient(180deg, #0f0f0f 0.97%, #111111 18.91%, #000509 47%, #001d48 96%)",
      }}
    >
      {/* Decorative floating images (hidden below lg, scaled down below xl) */}
      <div
        aria-hidden="true"
        className="fade-in-late pointer-events-none absolute inset-0 mx-auto hidden max-w-[1440px] lg:block"
      >
        {decorations.map((d) => (
          <img
            key={d.src}
            src={`${ASSET}/${d.src}`}
            alt=""
            width={d.w}
            height={d.h}
            className="absolute origin-top-left scale-75 xl:scale-100"
            style={{ top: d.top, left: d.left, width: d.w, height: d.h }}
          />
        ))}
      </div>

      <SymbolField where="hero" />

      <HeroBackdrop>
        <div className="relative mx-auto flex w-full max-w-[1312px] flex-1 flex-col items-center justify-center gap-8 px-4 pt-[104px] pb-8 md:gap-10 md:px-8 md:pt-[120px] lg:gap-[clamp(24px,6vh,80px)] lg:pt-[clamp(104px,16vh,164px)] lg:pb-[clamp(24px,5vh,63px)]">
          <div className="flex flex-col items-center gap-10 lg:gap-[clamp(24px,4vh,48px)]">
            <div className="flex w-full max-w-[896px] flex-col items-center gap-4">
              {/* Platforms badge */}
              <div className="rise-in flex max-w-full items-center gap-2 rounded-full bg-[#212121] py-0 pr-3 min-h-[37px]">
                <ul
                  className="flex shrink-0 items-center"
                  aria-label="Supported platforms"
                >
                  {socialIcons.map((icon, i) => (
                    <li
                      key={icon.name}
                      className={`flex size-9 items-center justify-center overflow-hidden rounded-full bg-[#424242] p-1.5 ${
                        i < socialIcons.length - 1 ? "-mr-[15px]" : ""
                      }`}
                      style={{ zIndex: i + 1 }}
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
                <p className="text-xs font-medium leading-5 tracking-[0.28px] sm:text-sm">
                  Plan, create and publish across 12 social channels
                </p>
              </div>

              {/* Heading + discount */}
              <div className="flex flex-col items-center gap-4 px-4 pt-2">
                <h1
                  style={{ "--rise-delay": "90ms" } as CSSProperties}
                  className="rise-in text-center text-[44px] font-bold leading-[1.05] tracking-[-0.02em] sm:text-6xl md:text-7xl lg:text-[96px] lg:leading-[119px] lg:whitespace-nowrap"
                >
                  Our lowest price ever
                </h1>

                <p
                  className="rise-in flex items-end gap-3 sm:gap-4"
                  aria-label="up to 50% OFF on all plans"
                  style={{ "--rise-delay": "180ms" } as CSSProperties}
                >
                  <span
                    className="flex flex-col items-start gap-3"
                    aria-hidden="true"
                  >
                    <span className="pl-3 text-lg font-bold leading-none tracking-[-1px] sm:pl-4 sm:text-2xl">
                      up to
                    </span>
                    <span className="flex items-end font-extrabold text-[#fcb5dd]">
                      <span className="text-[88px] leading-[0.8] tracking-[-8px] sm:text-[110px] lg:text-[130px] lg:tracking-[-12px]">
                        50
                      </span>
                      <span className="ml-3 flex flex-col items-center gap-2 lg:gap-[11px]">
                        <span className="text-[56px] leading-[0.75] sm:text-[70px] lg:text-[83px]">
                          %
                        </span>
                        <span className="text-[25px] leading-[0.75] tracking-[-1.1px] sm:text-[31px] lg:text-[37px]">
                          OFF
                        </span>
                      </span>
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-[64px] w-[1.76px] self-end bg-white sm:h-[80px] lg:h-[93px]"
                  />
                  <span
                    aria-hidden="true"
                    className="flex flex-col text-xl font-bold leading-[1.18] tracking-[-1px] sm:text-[25px] lg:text-[30px]"
                  >
                    <span>on</span>
                    <span>all plans</span>
                  </span>
                </p>
              </div>
            </div>

            {/* CTA: deal button, or the email waitlist field */}
            {variant === "waitlist" ? (
              <div
                className="rise-in flex w-full flex-col items-center"
                style={{ "--rise-delay": "280ms" } as CSSProperties}
              >
                <WaitlistForm />
              </div>
            ) : (
              <div
                className="rise-in flex w-full flex-col items-center gap-4"
                style={{ "--rise-delay": "280ms" } as CSSProperties}
              >
                <a
                  href={cta.href}
                  className="flex w-full max-w-[464px] items-center justify-center gap-3 rounded-full px-8 py-4 font-sans text-lg font-medium tracking-[0.15px] text-white transition hover:brightness-110 sm:text-xl"
                  style={{
                    backgroundImage:
                      "linear-gradient(180deg, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0) 100%), linear-gradient(90deg, #950054 0%, #950054 100%)",
                  }}
                >
                  <img
                    src={`${ASSET}/gift.svg`}
                    alt=""
                    width={28}
                    height={28}
                    className="size-7"
                  />
                  {cta.label}
                </a>
                <p className="font-sans text-base font-medium text-[#e3e3e3]">
                  {cta.note}
                </p>
              </div>
            )}
          </div>

          {/* Ratings row */}
          <ul
            style={{ "--rise-delay": "380ms" } as CSSProperties}
            className="rise-in flex flex-wrap items-center justify-center gap-x-8 gap-y-6 py-4 font-sans sm:gap-x-0 lg:py-[clamp(0px,1vh,16px)]"
          >
            {ratings.map((r, i) => (
              <li key={r.title} className="flex items-center">
                {i > 0 && (
                  <span
                    aria-hidden="true"
                    className="mx-8 hidden h-[79px] w-px bg-white/20 sm:block"
                  />
                )}
                <div className="flex min-w-[110px] flex-col items-center gap-3 text-center">
                  <div className="flex items-center gap-1">
                    {r.icons.map((icon, j) => (
                      <img
                        key={j}
                        src={icon.src}
                        alt=""
                        width={icon.w}
                        height={24}
                        className="h-5 w-auto sm:h-6"
                      />
                    ))}
                  </div>
                  <div className="flex flex-col gap-0.5 text-sm leading-[24.8px] sm:text-base">
                    <span className="font-bold text-white">{r.title}</span>
                    <span className="text-[#e3e3e3]">{r.subtitle}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </HeroBackdrop>
    </section>
  );
}
