import { getBuilderSearchParams } from "@builder.io/sdk-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import BuilderPage from "@/components/builder-page";
import { localeAlternates, toLocale } from "@/i18n/config";
import { getEntryForUrl, listEntryPaths } from "@/lib/content/builder";

type Props = {
  params: Promise<{ locale: string; handle: string }>;
  searchParams: Promise<Record<string, string>>;
};

export async function generateStaticParams() {
  const handles = (await listEntryPaths("collection-page")).flatMap((path) => {
    const handle = path.match(/^\/collections\/([^/]+)$/)?.[1];
    return handle ? [{ handle }] : [];
  });
  // Cache Components requires at least one param; an unknown handle renders not-found.
  return handles.length ? handles : [{ handle: "all" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle, ...rest } = await params;
  const locale = toLocale(rest.locale);
  const content = await getEntryForUrl("collection-page", `/collections/${handle}`, locale);
  if (!content) return {};
  return {
    title: content.data?.title ?? handle,
    description: content.data?.description ?? undefined,
    alternates: localeAlternates(locale, `/collections/${handle}`),
  };
}

export default function CollectionPage(props: Props) {
  return (
    <Suspense fallback={<p>…</p>}>
      <Collection {...props} />
    </Suspense>
  );
}

async function Collection({ params, searchParams }: Props) {
  const [{ handle, locale: raw }, query] = await Promise.all([params, searchParams]);
  const locale = toLocale(raw);
  const content = await getEntryForUrl(
    "collection-page",
    `/collections/${handle}`,
    locale,
    getBuilderSearchParams(query),
  );
  return <BuilderPage content={content} model="collection-page" locale={locale} searchParams={query} />;
}
