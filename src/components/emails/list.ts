// The email designs shown on /emails. Each one is a standalone HTML file in public/email-html,
// written for email clients: tables for layout, inline styles, no scripts. The two Cyber Monday
// emails come in the two kinds we send: text-heavy (reads like a note) and design-heavy (an offer
// card first, then the detail).
export type EmailDesign = {
  /** File name in public/email-html, without ".html". */
  id: string;
  name: string;
  kind: "Text-heavy" | "Design-heavy";
  subject: string;
  preheader: string;
};

export const EMAILS: EmailDesign[] = [
  {
    id: "cyber-monday-text",
    name: "Cyber Monday deal reminder",
    kind: "Text-heavy",
    subject: "Your Cyber Monday deal ends December 6",
    preheader:
      "Every ContentStudio plan is up to 50% off until December 6, 09:59 AM UTC.",
  },
  {
    id: "cyber-monday-upgrade",
    name: "Cyber Monday upgrade offer",
    kind: "Design-heavy",
    subject: "Agency Unlimited for the price of Advanced, this Cyber Monday",
    preheader:
      "$69 a month, the same price you pay for Advanced today. Until December 6, 09:59 AM UTC.",
  },
  {
    id: "cyber-monday-plan-compare",
    name: "Advanced yearly to Agency Unlimited",
    kind: "Design-heavy",
    subject: "Go unlimited for $27 more a month, this Cyber Monday",
    preheader:
      "Agency Unlimited is half price for your first year. Ends December 6, 09:59 AM UTC.",
  },
];

export const emailSrc = (id: string) => `/email-html/${id}.html`;
