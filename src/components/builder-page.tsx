import { isPreviewing, type BuilderContent } from "@builder.io/sdk-react";
import { notFound } from "next/navigation";
import PersonalizedContent from "@/components/personalized-content";
import SwrFallback from "@/components/sections/SwrFallback";
import { productGridKey } from "@/components/shopify/ProductGrid/ProductGrid.shared";
import {
  extractSelectedHandles,
  selectedProductsKey,
} from "@/components/shopify/ProductGridSelected/ProductGridSelected.shared";
import type { Locale } from "@/i18n/config";
import { resolveProductGrid, resolveProductsByHandles } from "@/lib/shopify/product";

/** Loads the product blocks' data so products are in the server HTML. */
async function productData(content: BuilderContent | null, locale: Locale) {
  const loads: Promise<[string, unknown] | null>[] = [];
  const walk = (node: unknown) => {
    if (!node || typeof node !== "object") return;
    const component = (node as { component?: { name?: string; options?: Record<string, never> } }).component;
    const options: Record<string, never> = component?.options ?? ({} as Record<string, never>);
    if (component?.name === "ProductGrid") {
      const grid = { limit: 12, ...(options as Parameters<typeof resolveProductGrid>[0]), locale };
      loads.push(
        resolveProductGrid(grid)
          .then((data): [string, unknown] => [productGridKey(grid as Parameters<typeof productGridKey>[0]), data])
          .catch(() => null),
      );
    }
    if (component?.name === "SelectedProducts") {
      const handles = extractSelectedHandles(options.handles);
      const key = selectedProductsKey(handles, locale);
      if (key) {
        loads.push(
          resolveProductsByHandles(handles, locale)
            .then((results): [string, unknown] => [key, { results }])
            .catch(() => null),
        );
      }
    }
    Object.values(node).forEach(walk);
  };
  walk(content?.data?.blocks);
  return Object.fromEntries((await Promise.all(loads)).filter((entry) => entry !== null));
}

/** Renders a page or section entry; not-found when there is none outside the editor. */
export default async function BuilderPage({
  content,
  model,
  locale,
  searchParams,
}: {
  content: BuilderContent | null;
  model: string;
  locale: Locale;
  searchParams: Record<string, string>;
}) {
  if (!content && !isPreviewing(searchParams)) notFound();
  return (
    <SwrFallback fallback={await productData(content, locale)}>
      <PersonalizedContent content={content} model={model} />
    </SwrFallback>
  );
}
