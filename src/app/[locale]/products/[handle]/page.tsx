import { localeAlternates, localePath, toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getProductByHandle, listProductHandles } from "@/lib/shopify/product";
import ProductDetail from "@/components/shopify/ProductDetail/ProductDetail";
import PersonalizedContent from "@/components/personalized-content";
import { getEntryForUrl } from "@/lib/content/builder";
import { getBuilderSearchParams, isPreviewing } from "@builder.io/sdk-react";
import { Suspense } from "react";
import { env } from "@/lib/env";
import { serializeJsonLd } from "@/lib/blog/json-ld";

export async function generateStaticParams() {
  return (await listProductHandles(50)).map((handle) => ({ handle }));
}

export async function generateMetadata(
  { params }: { params: Promise<{ locale: string; handle: string }> },
): Promise<Metadata> {
  const { handle, ...rest } = await params;
  const locale = toLocale(rest.locale);
  const product = await getProductByHandle(handle, locale);
  if (!product) return {};
  return {
    title: product.title,
    description: product.description.slice(0, 160),
    alternates: localeAlternates(locale, `/products/${product.handle}`),
    openGraph: {
      title: product.title,
      description: product.description.slice(0, 160),
      images: product.featuredImage ? [{ url: product.featuredImage.url }] : undefined,
    },
  };
}

type ProductProps = {
  params: Promise<{ locale: string; handle: string }>;
  searchParams: Promise<Record<string, string>>;
};

export default function ProductPage({ params, searchParams }: ProductProps) {
  return (
    <Suspense fallback={<p>…</p>}>
      {Promise.all([params, searchParams]).then(([{ handle, locale }, query]) => (
        <Product handle={handle} locale={toLocale(locale)} query={query} />
      ))}
    </Suspense>
  );
}

async function Product({
  handle,
  locale,
  query,
}: {
  handle: string;
  locale: Locale;
  query: Record<string, string>;
}) {
  const t = getDictionary(locale);
  const [product, content] = await Promise.all([
    getProductByHandle(handle, locale),
    // Extra content below the product, from the "product-page" section model.
    getEntryForUrl("product-page", `/products/${handle}`, locale, getBuilderSearchParams(query)),
  ]);
  if (!product) notFound();

  const variant = product.variants[0];
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    image: product.images.map((i) => i.url),
    offers: {
      "@type": "Offer",
      url: `${env.APP_ORIGIN}${localePath(locale, `/products/${product.handle}`)}`,
      priceCurrency: product.priceRange.minVariantPrice.currencyCode,
      price: product.priceRange.minVariantPrice.amount,
      availability: variant?.availableForSale
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
  };

  return (
    <>
      <nav aria-label={t.product.breadcrumb} className="mb-6 text-sm text-muted-foreground">
        <ol className="flex gap-2">
          <li><Link href={localePath(locale, "/")} className="hover:underline">{t.common.home}</Link></li>
          <li aria-hidden>/</li>
          <li><Link href={localePath(locale, "/collections/all")} className="hover:underline">{t.product.products}</Link></li>
          <li aria-hidden>/</li>
          <li className="text-foreground">{product.title}</li>
        </ol>
      </nav>
      <ProductDetail product={product} />
      {content || (isPreviewing(query) && query["builder.preview"] === "product-page") ? (
        <section aria-label={t.product.additionalContent} className="mt-12">
          <PersonalizedContent content={content} model="product-page" />
        </section>
      ) : null}
      {/* Render JSON-LD as raw HTML to avoid React 19's script-element warning. */}
      <div
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: `<script type="application/ld+json">${serializeJsonLd(productJsonLd)}</script>`,
        }}
      />
    </>
  );
}
