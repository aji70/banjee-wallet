import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { COMPANY_LEGAL_NAME, SUPPORT_EMAIL } from "@/lib/constants";
import { LEGAL_LAST_UPDATED } from "@/lib/legal";
import { legalDocuments } from "@/lib/site";

export const metadata: Metadata = {
  title: "Legal centre",
  description: "BANJEE's Terms of Service, Privacy Policy and Risk Disclosure.",
  alternates: { canonical: "/legal" },
};

export default function LegalIndexPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto max-w-3xl px-4 pb-20 pt-10 sm:px-6 sm:pt-16">
        <h1 className="text-display font-semibold text-fg">Legal centre</h1>
        <p className="mt-2 text-prose text-fg-muted">
          Information about using BANJEE and how we handle your data. These apply in WhatsApp and in
          the web app.
        </p>

        <ul className="mt-10 divide-y divide-border border-y border-border">
          {legalDocuments.map((doc) => (
            <li key={doc.slug}>
              <Link
                href={`/legal/${doc.slug}`}
                className="group grid gap-1 py-6 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-8"
              >
                <span>
                  <span className="block text-heading font-semibold text-fg">{doc.title}</span>
                  <span className="mt-1 block text-body text-fg-muted">{doc.summary}</span>
                </span>
                <span className="mt-2 inline-flex items-center gap-1 text-small font-medium text-primary-soft-fg group-hover:underline sm:mt-0 dark:text-primary">
                  {doc.action}
                  <ChevronRight
                    className="size-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-6 text-small text-fg-muted">
          Last updated {LEGAL_LAST_UPDATED}. {COMPANY_LEGAL_NAME}. Questions:{" "}
          <a href={`mailto:${SUPPORT_EMAIL}`} className="text-fg underline underline-offset-4">
            {SUPPORT_EMAIL}
          </a>
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
