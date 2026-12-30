import { getBuilderSearchParams } from "@builder.io/sdk-react";
import type { Metadata } from "next";
import BuilderPage from "@/components/builder-page";
import { localeAlternates, toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getEntryForUrl } from "@/lib/content/builder";

// Required with cacheComponents: the route reads per-request data.
export const instant = false;

type Props = {
  params: Promise<{ locale: string; page?: string[] }>;
  searchParams: Promise<Record<string, string>>;
};

async function load({ params, searchParams }: Props) {
  const [{ page, locale: raw }, query] = await Promise.all([params, searchParams]);
  const locale = toLocale(raw);
  const urlPath = "/" + (page?.join("/") ?? "");
  const content = await getEntryForUrl("page", urlPath, locale, getBuilderSearchParams(query));
  return { content, locale, urlPath, query };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { content, locale, urlPath } = await load(props);
  if (!content) return {};
  return {
    title: content.data?.title ?? (urlPath === "/" ? getDictionary(locale).common.home : undefined),
    description: content.data?.description ?? undefined,
    alternates: localeAlternates(locale, urlPath),
  };
}

export default async function CmsPage(props: Props) {
  const { content, locale, query } = await load(props);
  return <BuilderPage content={content} model="page" locale={locale} searchParams={query} />;
}
