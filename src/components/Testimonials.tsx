/* eslint-disable @next/next/no-img-element */
import { Plus } from "lucide-react";

// "Trusted by 16,500+ SMM teams" impact grid (Figma node 59435:389542): customer results as
// stat cards (tinted, plain or over a photo) around one featured quote.

const A = "/assets/testimonials/impact";

type Stat = {
  logo: string;
  logoAlt: string;
  logoW: number;
  value: string;
  label: string;
  /** Tinted background, or a photo with white text. */
  tone: { bg: string } | { photo: string };
  className?: string;
};

const STATS: Stat[] = [
  {
    logo: "logo-modernfirm.svg",
    logoAlt: "The Modern Firm",
    logoW: 200,
    value: "$1,000+",
    label: "saved monthly",
    tone: { bg: "#c5e2fd" },
  },
  {
    logo: "logo-risely.svg",
    logoAlt: "Risely",
    logoW: 107,
    value: "7x",
    label: "faster response time",
    tone: { photo: "risely.png" },
  },
  {
    logo: "logo-webeing.svg",
    logoAlt: "Webeing",
    logoW: 133,
    value: "40%",
    label: "increase in productivity",
    tone: { bg: "#ffffff" },
  },
  {
    logo: "logo-qabiria.svg",
    logoAlt: "Qabiria",
    logoW: 133,
    value: "$900+",
    label: "saved monthly",
    tone: { photo: "qabiria.png" },
  },
  {
    logo: "logo-webegin.svg",
    logoAlt: "Webegin",
    logoW: 108,
    value: "60%",
    label: "reduction in email volume",
    tone: { photo: "webegin.png" },
  },
  {
    logo: "logo-hurb.svg",
    logoAlt: "Hurb",
    logoW: 113,
    value: "40%",
    label: "productivity increase",
    tone: { bg: "#ffe2a6" },
  },
];

function StatCard({ s }: { s: Stat }) {
  const photo = "photo" in s.tone;
  return (
    <div
      className="relative flex min-h-[260px] flex-col gap-2 overflow-hidden rounded-[12px] p-8 lg:min-h-[326px]"
      style={"bg" in s.tone ? { background: s.tone.bg } : undefined}
    >
      {"photo" in s.tone && (
        <>
          <img
            src={`${A}/${s.tone.photo}`}
            alt=""
            aria-hidden
            className="absolute inset-0 size-full object-cover"
          />
          <span
            aria-hidden
            className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/10 to-transparent"
          />
        </>
      )}
      <img
        src={`${A}/${s.logo}`}
        alt={s.logoAlt}
        style={{ width: s.logoW }}
        className="relative h-8 object-contain object-left"
      />
      <p
        className={`relative text-[44px] leading-[1.15] xl:text-[52px] font-semibold tracking-[-0.02em] ${photo ? "text-white" : "text-[#0d1d39]"}`}
      >
        {s.value}
      </p>
      <div className="relative flex items-center justify-between gap-3">
        <p className={`text-[16px] ${photo ? "text-white" : "text-[#0d1d39]"}`}>
          {s.label}
        </p>
        <span
          aria-hidden
          className={`flex size-[26px] shrink-0 items-center justify-center rounded-full ${photo ? "bg-white text-[#001b38]" : "bg-[#001b38] text-white"}`}
        >
          <Plus className="size-3.5" strokeWidth={2.5} />
        </span>
      </div>
    </div>
  );
}

export default function Testimonials() {
  const [a, b, c, d, e, f] = STATS;
  return (
    <section
      aria-labelledby="testimonials-heading"
      className="bg-white px-4 py-16 md:px-8 md:py-[100px]"
    >
      <div className="mx-auto flex max-w-[1312px] flex-col items-center gap-12">
        <div className="flex max-w-[672px] flex-col items-center gap-6 text-center">
          <h2
            id="testimonials-heading"
            className="text-[32px] leading-[1.15] font-semibold tracking-[-0.03em] text-[#1c1e20] md:text-[44px] md:leading-[52px]"
          >
            Trusted by 16,500+ SMM teams to move businesses forward
          </h2>
          <p className="text-[16px] text-[#1c1e20]">
            See how ContentStudio makes an impact
          </p>
        </div>

        <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          <StatCard s={a} />
          <StatCard s={b} />
          <StatCard s={c} />
          <StatCard s={d} />
          <StatCard s={e} />

          {/* Featured quote */}
          <figure className="flex flex-col justify-between gap-8 rounded-[12px] p-2 sm:col-span-2 lg:py-4">
            <img
              src={`${A}/logo-modernfirm-sm.svg`}
              alt="The Modern Firm"
              className="h-6 w-[153px] object-contain object-left"
            />
            <blockquote className="text-[20px] leading-[28px] text-[#0d1d39]">
              An amazing tool for agencies! Our client experience has improved
              tremendously with ContentStudio&apos;s seamless collaboration and
              approval features.
            </blockquote>
            <figcaption className="flex flex-col gap-0.5">
              <span className="text-[16px] font-semibold text-[#0d1d39]">
                Erin Ricchiazzi
              </span>
              <span className="text-[12px] text-[#0d1d39]">
                VP of marketing at The Modern Firm
              </span>
            </figcaption>
          </figure>

          <StatCard s={f} />
        </div>
      </div>
    </section>
  );
}
