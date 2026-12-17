import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronDown } from "lucide-react";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { Notice } from "@/components/ui/notice";
import { LEGAL_LAST_UPDATED, LEGAL_REVIEW_PENDING, type LegalDoc } from "@/lib/legal";
import { legalDocuments } from "@/lib/site";

/** Renders text, turning {{…}} into a visible placeholder for counsel to complete. */
function RichText({ text }: { text: string }) {
  const parts = text.split(/(\{\{[^}]+\}\})/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("{{") ? (
          <mark key={i} className="rounded bg-warning-soft px-1 text-warning">
            [{part.slice(2, -2)}]
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
}

function Contents({ doc }: { doc: LegalDoc }) {
  return (
    <ol className="space-y-0.5 text-small">
      {doc.sections.map((s, i) => (
        <li key={s.id}>
          <a href={`#${s.id}`} className="flex gap-2 rounded-md py-1.5 text-fg-muted hover:text-fg">
            <span className="w-5 shrink-0 tabular-nums">{i + 1}.</span>
            {s.title}
          </a>
        </li>
      ))}
    </ol>
  );
}

export function LegalDocument({ doc }: { doc: LegalDoc }) {
  const index = legalDocuments.findIndex((d) => d.slug === doc.slug);
  const prev = legalDocuments[index - 1];
  const next = legalDocuments[index + 1];

  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 sm:pt-14">
        <nav aria-label="Breadcrumb" className="mb-6 text-small text-fg-muted">
          <Link href="/legal" className="hover:text-fg">
            Legal
          </Link>
          <span aria-hidden className="mx-2">
            /
          </span>
          <span aria-current="page" className="text-fg">
            {doc.title}
          </span>
        </nav>

        <div className="lg:grid lg:grid-cols-[14rem_minmax(0,46rem)] lg:gap-16">
          <aside className="hidden lg:block" aria-label="Contents">
            <div className="sticky top-24 max-h-[calc(100dvh-8rem)] overflow-y-auto pb-4">
              <p className="mb-2 text-small font-semibold text-fg">Contents</p>
              <Contents doc={doc} />
            </div>
          </aside>

          <article className="max-w-[46rem]">
            <header className="border-b border-border pb-8">
              <h1 className="text-display font-semibold text-fg">{doc.title}</h1>
              <p className="mt-2 text-prose text-fg-muted">{doc.description}</p>
              <p className="mt-4 text-small text-fg-muted">
                Last updated: <time>{LEGAL_LAST_UPDATED}</time>
              </p>
            </header>

            {LEGAL_REVIEW_PENDING && (
              <Notice tone="warning" title="Draft pending legal review" className="mt-6">
                This document is being finalised. Highlighted items will be completed before it
                takes effect.
              </Notice>
            )}

            <p className="mt-8 text-prose text-fg">{doc.intro}</p>

            <details className="group mt-8 rounded-panel bg-surface px-4 lg:hidden">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between text-small font-semibold text-fg [&::-webkit-details-marker]:hidden">
                Contents
                <ChevronDown
                  className="size-4 text-fg-muted transition-transform group-open:rotate-180"
                  aria-hidden
                />
              </summary>
              <div className="pb-3">
                <Contents doc={doc} />
              </div>
            </details>

            {doc.sections.map((section, i) => (
              <section
                key={section.id}
                id={section.id}
                aria-labelledby={`${section.id}-h`}
                className="scroll-mt-24 pt-10"
              >
                <h2 id={`${section.id}-h`} className="flex gap-3 text-title font-semibold text-fg">
                  <span className="tabular-nums text-fg-muted">{i + 1}.</span>
                  {section.title}
                </h2>
                <div className="mt-3 space-y-4 text-prose text-fg">
                  {section.blocks.map((block, j) =>
                    block.type === "p" ? (
                      <p key={j}>
                        <RichText text={block.text} />
                      </p>
                    ) : (
                      <ul key={j} className="list-disc space-y-2 pl-5 marker:text-fg-muted">
                        {block.items.map((item) => (
                          <li key={item}>
                            <RichText text={item} />
                          </li>
                        ))}
                      </ul>
                    ),
                  )}
                </div>
              </section>
            ))}

            <nav
              aria-label="Legal documents"
              className="mt-16 grid gap-3 border-t border-border pt-8 sm:grid-cols-3"
            >
              {prev ? (
                <Link
                  href={`/legal/${prev.slug}`}
                  className="group rounded-panel bg-surface p-4 hover:bg-surface-2"
                >
                  <span className="flex items-center gap-1 text-micro text-fg-muted">
                    <ArrowLeft className="size-3" aria-hidden /> Previous
                  </span>
                  <span className="mt-1 block text-small font-medium text-fg">{prev.title}</span>
                </Link>
              ) : (
                <span className="hidden sm:block" />
              )}
              <Link
                href="/legal"
                className="rounded-panel bg-surface p-4 text-center hover:bg-surface-2"
              >
                <span className="block text-micro text-fg-muted">All documents</span>
                <span className="mt-1 block text-small font-medium text-fg">Legal centre</span>
              </Link>
              {next && (
                <Link
                  href={`/legal/${next.slug}`}
                  className="rounded-panel bg-surface p-4 text-right hover:bg-surface-2"
                >
                  <span className="flex items-center justify-end gap-1 text-micro text-fg-muted">
                    Next <ArrowRight className="size-3" aria-hidden />
                  </span>
                  <span className="mt-1 block text-small font-medium text-fg">{next.title}</span>
                </Link>
              )}
            </nav>
          </article>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
