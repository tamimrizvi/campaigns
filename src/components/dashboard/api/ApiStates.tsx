"use client";

import { openCheckout } from "@/lib/checkout";
import { useVariants } from "@/lib/variants";
import { HoldScreen, type StateListProps } from "../Paused";
import { Guarantee } from "@/components/Pricing";
import { UnlockedBanner } from "../Paywall";
import { ApiPlanCards, ApiPlansModal } from "./ApiDashboard";

// The Social Media API plan's locked states, on the same page as a paused app subscription:
// paused and churned members. "View
// plans" opens the API's own plans (the three billing periods, Black Friday on quarterly and
// yearly); paused members can also resume as they were, at the usual price.
// TODO: placeholder lists. What's kept after a cancellation or a closed account isn't confirmed.

export type ApiLockedKind = "paused" | "churned";

const KEPT = [
  "Your API key and webhooks",
  "Connected social accounts",
  "Request logs",
];
const STOPPED = [
  "API requests",
  "Posts scheduled through the API",
  "Zapier, Make and n8n runs",
];

const COPY: Record<
  ApiLockedKind,
  {
    title: string;
    sub: string;
    lists: [StateListProps, StateListProps];
    dealLead: string;
    /** Start of the plans modal's headline, before "up to 50% off". */
    plansLead: string;
  }
> = {
  paused: {
    title: "Your API plan is paused.",
    sub: "Your key and integrations are saved.",
    lists: [
      { title: "Saved for you", items: KEPT, tone: "saved" },
      { title: "On hold until you’re back", items: STOPPED, tone: "hold" },
    ],
    dealLead: "Come back for up to",
    plansLead: "Resume the API,",
  },
  churned: {
    title: "Your API plan was cancelled.",
    sub: "Come back for less.",
    lists: [
      { title: "Still here", items: KEPT, tone: "saved" },
      { title: "Stopped with your plan", items: STOPPED, tone: "hold" },
    ],
    dealLead: "Come back for up to",
    plansLead: "Restart the API,",
  },
};

/**
 * A cancelled API plan: the same page a cancelled app plan gets (the Black Friday coupon, then the
 * plans), with the API's own plans, as in its upgrade modal, in place of the app's.
 */
function ApiPaywall() {
  return (
    <div className="font-scope-dm min-h-svh bg-white">
      <div className="mx-auto max-w-[1312px] px-4 pt-8 md:px-8 md:pt-16">
        <UnlockedBanner
          trialEnded
          copy={{
            badge: "Your API plan was cancelled",
            title: ["We kept everything.", "Come back for less."],
            offer: ["Restart the API at up to ", "50%", " off."],
            note: "Your API key, webhooks and connected accounts are still here. Pick how you’d like to be billed and carry on where you left off.",
          }}
        />
      </div>
      <section
        aria-labelledby="api-paywall-plans"
        className="mx-auto flex max-w-[960px] flex-col gap-5 px-4 pt-10 pb-4 md:px-8 md:pt-14"
      >
        <header className="flex flex-col items-center gap-2 text-center">
          <h2
            id="api-paywall-plans"
            className="text-[26px] leading-[1.15] font-semibold tracking-[-0.03em] text-black md:text-[34px]"
          >
            Same API on every plan
          </h2>
          <p className="text-[15px] text-[#5b6473]">
            Pick how you’d like to be billed. Cyber Monday is on quarterly and
            yearly.
          </p>
        </header>
        <ApiPlanCards />
      </section>
      <Guarantee />
    </div>
  );
}

export default function ApiLocked({ kind }: { kind: ApiLockedKind }) {
  const { user } = useVariants();
  // Cancelled: the paywall, like a cancelled app plan. Paused keeps the hold page.
  if (kind === "churned") return <ApiPaywall />;
  const c = COPY[kind];
  return (
    <HoldScreen
      title={c.title}
      sub={c.sub}
      lists={c.lists}
      dealLead={c.dealLead}
      dealNote="Your first quarter or year on the API"
      plans={(close) => <ApiPlansModal onClose={close} lead={c.plansLead} />}
      resume={
        kind === "paused"
          ? {
              label: (
                <>
                  Or resume the API {user.billing} as it was,{" "}
                  <span className="font-medium text-[#1f2937]">$19/mo</span>.
                </>
              ),
              onResume: () =>
                openCheckout({
                  plan: "api",
                  period: user.billing,
                  resume: true,
                }),
            }
          : undefined
      }
    />
  );
}
