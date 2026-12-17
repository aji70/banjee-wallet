import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LegalDocument } from "@/components/site/legal-document";
import { legalDocs } from "@/lib/legal";
import { legalDocuments, type LegalSlug } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return legalDocuments.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: PageProps<"/legal/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const doc = legalDocs[slug as LegalSlug];
  if (!doc) return {};
  return {
    title: doc.title,
    description: doc.description,
    alternates: { canonical: `/legal/${doc.slug}` },
    openGraph: {
      title: `${doc.title} · BANJEE`,
      description: doc.description,
      url: `/legal/${doc.slug}`,
    },
  };
}

export default async function LegalPage({ params }: PageProps<"/legal/[slug]">) {
  const { slug } = await params;
  const doc = legalDocs[slug as LegalSlug];
  if (!doc) notFound();
  return <LegalDocument doc={doc} />;
}
