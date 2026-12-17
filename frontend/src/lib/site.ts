import { SUPPORT_EMAIL } from "@/lib/constants";
import { SUPPORT_MESSAGE, whatsappLink } from "@/lib/whatsapp";

/** Public origin used for canonical URLs, Open Graph and the sitemap. Set in production. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3001").replace(
  /\/$/,
  "",
);

export const SITE_TITLE = "BANJEE Wallets — Naira, USDC and bill payments, from WhatsApp to the web";
export const SITE_DESCRIPTION =
  "Hold Naira and USDC, send to any Nigerian bank and pay for airtime, data, TV, electricity and betting. Start in WhatsApp and keep a wallet that stays open when the chat closes.";

export type SiteLink = {
  label: string;
  href: string;
  external?: boolean;
  /** Links into the signed-in app: don't prefetch its code from marketing pages. */
  app?: boolean;
};

/** The product tour. The homepage says what BANJEE is; this page shows how it works. */
export const HOW_IT_WORKS = "/how-it-works";

/** Chapters of the product tour, in page order. `nav` chapters appear in its sticky menu. */
export const chapters = [
  { id: "wallets", label: "Wallets", nav: true },
  { id: "send", label: "Send", nav: true },
  { id: "receive", label: "Receive", nav: true },
  { id: "bills", label: "Bills", nav: true },
  { id: "whatsapp", label: "WhatsApp", nav: true },
  { id: "activity", label: "Activity", nav: true },
  { id: "security", label: "Security", nav: true },
  { id: "get-started", label: "Get started", nav: false },
  { id: "faq", label: "FAQ", nav: true },
] as const;

export type ChapterId = (typeof chapters)[number]["id"];

export const chapterHref = (id: ChapterId) => `${HOW_IT_WORKS}#${id}`;

export const headerLinks: SiteLink[] = [
  { label: "Features", href: chapterHref("wallets") },
  { label: "How it works", href: HOW_IT_WORKS },
  { label: "Security", href: chapterHref("security") },
  { label: "Help", href: chapterHref("faq") },
];

export const WHATSAPP_START = whatsappLink("hi");

export type LegalSlug = "privacy" | "terms" | "risk";

export const legalDocuments: { slug: LegalSlug; title: string; summary: string; action: string }[] =
  [
    {
      slug: "terms",
      title: "Terms of Service",
      action: "Read terms",
      summary: "The agreement between you and BANJEE when you use BANJEE Wallets.",
    },
    {
      slug: "privacy",
      title: "Privacy Policy",
      action: "Read policy",
      summary: "What information BANJEE collects, how it's used and the choices you have.",
    },
    {
      slug: "risk",
      title: "Risk Disclosure",
      action: "Read disclosure",
      summary: "The risks of holding and moving USDC and using a wallet that isn't a bank account.",
    },
  ];

export const footerGroups: { title: string; links: SiteLink[] }[] = [
  {
    title: "Product",
    links: [
      { label: "How it works", href: HOW_IT_WORKS },
      { label: "Wallets", href: chapterHref("wallets") },
      { label: "Send and receive", href: chapterHref("send") },
      { label: "Bills", href: chapterHref("bills") },
      { label: "BANJEE on WhatsApp", href: chapterHref("whatsapp") },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Questions", href: chapterHref("faq") },
      { label: "Security", href: chapterHref("security") },
      { label: "Reset your PIN", href: "/forgot-pin" },
      { label: "Chat with support", href: whatsappLink(SUPPORT_MESSAGE), external: true },
      { label: "Email support", href: `mailto:${SUPPORT_EMAIL}`, external: true },
    ],
  },
  {
    title: "Legal",
    links: [
      ...legalDocuments.map((d) => ({ label: d.title, href: `/legal/${d.slug}` })),
      { label: "Legal centre", href: "/legal" },
    ],
  },
];
