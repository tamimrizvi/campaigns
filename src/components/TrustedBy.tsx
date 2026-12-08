/* eslint-disable @next/next/no-img-element */

type LogoItem = {
  name: string;
  src: string;
  width: number;
  height: number;
  /** extra classes for the img (e.g. flips) */
  imgClassName?: string;
  /** optional wordmark rendered next to the icon */
  text?: string;
};

const LOGOS: LogoItem[] = [
  {
    name: "MINT Social",
    src: "/assets/trusted-by/mint-social.png",
    width: 136,
    height: 29,
  },
  {
    name: "The Modern Firm",
    src: "/assets/trusted-by/modern-firm-icon.svg",
    width: 27,
    height: 27,
    text: "themodernfirm",
  },
  {
    name: "marinet",
    src: "/assets/trusted-by/marinet.png",
    width: 106,
    height: 41,
  },
  {
    name: "Qabiria",
    src: "/assets/trusted-by/qabiria.svg",
    width: 120,
    height: 24,
  },
  {
    name: "userpilot",
    src: "/assets/trusted-by/userpilot.png",
    width: 141,
    height: 29,
  },
  {
    name: "EcoCarrier",
    src: "/assets/trusted-by/ecocarrier.svg",
    width: 119,
    height: 28,
    imgClassName: "-scale-y-100",
  },
  {
    name: "Doppler",
    src: "/assets/trusted-by/doppler.svg",
    width: 132,
    height: 21,
  },
  {
    name: "webeing",
    src: "/assets/trusted-by/webeing.svg",
    width: 120,
    height: 35,
  },
  {
    name: "getdone",
    src: "/assets/trusted-by/getdone.svg",
    width: 113,
    height: 29,
  },
  {
    name: "Modern TV",
    src: "/assets/trusted-by/modern-tv.png",
    width: 129,
    height: 29,
  },
  {
    name: "Decathlon",
    src: "/assets/trusted-by/decathlon.png",
    width: 138,
    height: 22,
  },
  {
    name: "RoseHosting",
    src: "/assets/trusted-by/rosehosting.png",
    width: 138,
    height: 27,
  },
];

function Logo({ logo, hidden }: { logo: LogoItem; hidden?: boolean }) {
  return (
    <li
      className="flex shrink-0 items-center gap-[5px]"
      aria-hidden={hidden || undefined}
    >
      <img
        src={logo.src}
        alt={hidden || logo.text ? "" : logo.name}
        width={logo.width}
        height={logo.height}
        loading="lazy"
        className={`block h-auto max-w-none object-contain ${logo.imgClassName ?? ""}`}
        style={{ width: logo.width, height: logo.height }}
      />
      {logo.text && (
        <span className="whitespace-nowrap text-[17.6px] font-bold leading-[22px] tracking-[-0.2px] text-[#0d1d39]">
          {logo.text}
          {!hidden && <span className="sr-only"> ({logo.name})</span>}
        </span>
      )}
    </li>
  );
}

export default function TrustedBy() {
  return (
    <section aria-labelledby="trusted-by-heading" className="py-10 md:py-12">
      <style>{`
        @keyframes trusted-by-marquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        .trusted-by-track { animation: trusted-by-marquee 45s linear infinite; }
        .trusted-by-viewport:hover .trusted-by-track { animation-play-state: paused; }
        @media (prefers-reduced-motion: reduce) {
          .trusted-by-track { animation: none; flex-wrap: wrap; justify-content: center; width: 100%; row-gap: 32px; }
          .trusted-by-dup { display: none; }
        }
      `}</style>

      <h2
        id="trusted-by-heading"
        className="mx-auto max-w-[1312px] px-4 text-center text-[15px] font-medium leading-[28px] tracking-[-0.32px] text-[#1c1e20] md:px-8 md:text-[16px]"
      >
        Trusted by forward-thinking agencies and brands world-wide
      </h2>

      {/* Infinite marquee: the list is rendered twice and translated by -50% for a seamless loop. */}
      <div className="trusted-by-viewport relative mt-8 overflow-hidden md:mt-[42px] [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
        <div className="trusted-by-track flex w-max items-center">
          <ul className="flex shrink-0 items-center gap-10 pr-10 md:gap-[55px] md:pr-[55px]">
            {LOGOS.map((logo) => (
              <Logo key={logo.name} logo={logo} />
            ))}
          </ul>
          <ul
            className="trusted-by-dup flex shrink-0 items-center gap-10 pr-10 md:gap-[55px] md:pr-[55px]"
            aria-hidden="true"
          >
            {LOGOS.map((logo) => (
              <Logo key={`dup-${logo.name}`} logo={logo} hidden />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
