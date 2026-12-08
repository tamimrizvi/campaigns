import type { Metadata } from "next";
import { notFound } from "next/navigation";

import CompetitorPage from "@/components/competitor/CompetitorPage";
import {
  COMPETITOR_LIST,
  competitorBySlug,
} from "@/components/competitor/data";

// The "ContentStudio vs …" PPC pages: /hootsuite-vs-contentstudio-ppc and the like.
export const dynamicParams = false;

export function generateStaticParams() {
  return COMPETITOR_LIST.map((c) => ({ slug: c.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = competitorBySlug((await params).slug);
  return { title: page ? `${page.eyebrow} · ContentStudio` : "ContentStudio" };
}

export default async function Page({ params }: Props) {
  const page = competitorBySlug((await params).slug);
  if (!page) notFound();
  return <CompetitorPage page={page} />;
}
