/* eslint-disable @next/next/no-img-element */

type Testimonial = {
  name: string;
  role: string;
  avatar: string;
  quote: string;
};

const A = "/assets/testimonials";

// Row 1 scrolls left, row 2 scrolls right.
const ROW_ONE: Testimonial[] = [
  {
    name: "James Pemberton",
    role: "Proactive Healthcare Recruiters",
    avatar: `${A}/james-pemberton.png`,
    quote:
      "With the amazing new updates being pushed out regularly, it’s the ideal tool for managing your social sharing, content curation, social media campaigns and even blogging. ContentStudio is great!",
  },
  {
    name: "Dennis Lewis",
    role: "Advisor at Image protect",
    avatar: `${A}/dennis-lewis.png`,
    quote:
      "ContentStudio is better than the big boys. I love the way all of the social/content marketing modules are tightly integrated.",
  },
  {
    name: "Anton Sheker",
    role: "Digital Architect at Listen.PH",
    avatar: `${A}/anton-sheker.png`,
    quote:
      "Content Scheduling and planning in a box!\" Helps you fill up your content calendar with related topics that matter. It helps build authority by giving you access to relevant topics in your niche and being able to create content and share it on the fly.",
  },
  {
    name: "Abbied D",
    role: "SENIOR SOFTWARE ENGINEER LAYWERS",
    avatar: `${A}/abbied-d.png`,
    quote:
      "We use ContentStudio to optimize our digital content management, I have been able to easily manage the different accounts in the different social networks of our organization.",
  },
  {
    name: "Anthony Garcia",
    role: "Owner at Aught Media",
    avatar: `${A}/anthony-garcia.png`,
    quote:
      "ContentStudio – the best social media management tool out there. This tool was designed by UX and UI pros, clearly. Not engineers or coders. Everything makes sense and is where I would expect it to be.",
  },
  {
    name: "Angela R.",
    role: "Agency Owner",
    avatar: `${A}/angela-r.png`,
    quote:
      "Before ContentStudio, getting client approvals was a hassle with spreadsheets and missed replies. Now, clients get instant notifications and can easily view and approve posts without us chasing them.",
  },
];

const ROW_TWO: Testimonial[] = [
  {
    name: "Neal Schaffer",
    role: "Author, Global Speaker, Marketing Influencer",
    avatar: `${A}/neal-schaffer.png`,
    quote:
      "ContentStudio.io is a powerful content curation tool that ensures you can become part of, influence, and even generate thought leadership around a topic that is of interest to you or your business.",
  },
  {
    name: "Gareth O'Sullivan",
    role: "Content Marketing Manager - CreationAgency",
    avatar: `${A}/gareth-osullivan.png`,
    quote:
      "Signed up to ContentStudio a few months back, and haven’t stopped using it since! With the amazing new updates being pushed out regularly, it’s the ideal tool for managing your social sharing, content curation, social media campaigns and even blogging.",
  },
  {
    name: "Lawrence Giordano",
    role: "Marketing Coordinator",
    avatar: `${A}/lawrence-giordano.png`,
    quote:
      "\"An amazing all-in-one social media platform\" It has more or less all the features you could ask for in a social media platform. It feels like a very mature platform with excellent UI and a lot of unique elements.",
  },
  {
    name: "Marcos Ruvalcaba",
    role: "USMCUnited States Marine Corps",
    avatar: `${A}/marcos-ruvalcaba.png`,
    quote:
      "ContentStudio is used as one of my favorite tools because it integrates social, blogs, youtube, social inbox to control all your SM accounts in one spot.",
  },
  {
    name: "Matt Li Haoming",
    role: "Managing Director Aimaai Pte Ltd",
    avatar: `${A}/matt-li-haoming.png`,
    quote:
      "ContentStudio is a great tool for digital marketers and writers, it connects your social accounts and Wordpress site and enables users to create+publish from their platform.",
  },
  {
    name: "Thomas Smith",
    role: "Digital Marketing Specialist",
    avatar: `${A}/thomas-smith.png`,
    quote:
      "ContentStudio is an easy to use platform, it adapts my needs for my company, manages my social networks and makes it easy for me to address my audience in a simple and empathetic way.",
  },
];

const MARQUEE_CSS = `
@keyframes testimonials-marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
.testimonials-track { animation: testimonials-marquee var(--marquee-duration, 60s) linear infinite; }
.testimonials-track[data-reverse="true"] { animation-direction: reverse; }
.testimonials-row:hover .testimonials-track,
.testimonials-row:focus-within .testimonials-track { animation-play-state: paused; }
@media (prefers-reduced-motion: reduce) {
  .testimonials-track { animation: none; }
  .testimonials-row { overflow-x: auto; }
}
`;

function TestimonialCard({ t, hidden }: { t: Testimonial; hidden?: boolean }) {
  return (
    <li className="shrink-0 px-3 md:px-6" aria-hidden={hidden || undefined}>
      <figure className="flex min-h-[220px] w-[300px] flex-col rounded-2xl border border-[#e5e7eb] bg-white p-6 sm:w-[420px] sm:p-8">
        <figcaption className="flex items-center gap-4">
          <img
            src={t.avatar}
            alt={hidden ? "" : t.name}
            width={48}
            height={48}
            className="size-12 shrink-0 rounded-full object-cover"
          />
          <div className="min-w-0">
            <p className="text-[15.5px] leading-[20.5px] font-bold tracking-[-0.16px] text-[#1c1e20]">
              {t.name}
            </p>
            <p className="pt-0.5 text-[10.5px] leading-[13.65px] tracking-[-0.16px] text-[#1e1a33]">
              {t.role}
            </p>
          </div>
        </figcaption>
        <blockquote className="pt-6 text-[15px] leading-[18.2px] tracking-[-0.16px] text-[#1c1e20]">
          {t.quote}
        </blockquote>
      </figure>
    </li>
  );
}

function MarqueeRow({
  items,
  reverse = false,
  duration = 60,
  label,
}: {
  items: Testimonial[];
  reverse?: boolean;
  duration?: number;
  label: string;
}) {
  return (
    <div
      className="testimonials-row relative mx-auto w-full max-w-[1424px] overflow-hidden"
      style={{
        maskImage:
          "linear-gradient(to right, transparent, #000 8%, #000 92%, transparent)",
        WebkitMaskImage:
          "linear-gradient(to right, transparent, #000 8%, #000 92%, transparent)",
      }}
    >
      <ul
        aria-label={label}
        data-reverse={reverse}
        className="testimonials-track flex w-max items-center py-1"
        style={{ ["--marquee-duration" as string]: `${duration}s` }}
      >
        {items.map((t) => (
          <TestimonialCard key={t.name} t={t} />
        ))}
        {/* Duplicate set makes the loop seamless; hidden from assistive tech. */}
        {items.map((t) => (
          <TestimonialCard key={`${t.name}-dup`} t={t} hidden />
        ))}
      </ul>
    </div>
  );
}

export default function Testimonials() {
  return (
    <section
      aria-labelledby="testimonials-heading"
      className="overflow-hidden bg-white py-16 md:py-20"
    >
      <style>{MARQUEE_CSS}</style>
      <h2
        id="testimonials-heading"
        className="px-4 text-center text-[28px] leading-9 font-semibold text-[#202324] md:text-[36px]"
      >
        What our customers say
      </h2>
      <div className="pt-10">
        <MarqueeRow items={ROW_ONE} label="Customer testimonials, row 1" />
      </div>
      <div className="py-6">
        <MarqueeRow
          items={ROW_TWO}
          reverse
          duration={65}
          label="Customer testimonials, row 2"
        />
      </div>
    </section>
  );
}
