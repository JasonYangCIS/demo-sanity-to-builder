import "server-only";
import { fetchEntries, fetchOneEntry } from "@builder.io/sdk-react";
import { cacheLife, cacheTag } from "next/cache";

export const builderApiKey = process.env.NEXT_PUBLIC_BUILDER_API_KEY ?? "";

/** Shared by every cached Builder read, so the publish webhook can expire them all. */
export const BUILDER_CACHE_TAG = "builder";

export interface Entry {
  id?: string;
  data?: Record<string, unknown>;
  query?: { property?: string; value?: unknown }[];
}

const PAGE_SIZE = 100;

/** Null for a model the space doesn't have yet; other errors still surface. */
async function orMissing<T>(request: Promise<T>): Promise<T | null> {
  try {
    return await request;
  } catch (error) {
    if (String(error instanceof Error ? error.message : JSON.stringify(error)).includes("Model not found")) return null;
    throw error;
  }
}

/** Every published entry of a model. A model that doesn't exist yet reads as empty. */
export async function listEntries(model: string): Promise<Entry[]> {
  "use cache";
  cacheTag(BUILDER_CACHE_TAG);
  cacheLife({ stale: 60, revalidate: 60, expire: 3600 });
  const all: Entry[] = [];
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const request = fetchEntries({ apiKey: builderApiKey, model, limit: PAGE_SIZE, offset, enrich: true });
    const batch = ((await orMissing(request)) ?? []) as Entry[];
    all.push(...batch);
    if (batch.length < PAGE_SIZE) return all;
  }
}

/** The entry targeted at a URL, for the current request (drafts when the editor asks). */
export async function getEntryForUrl(
  model: string,
  urlPath: string,
  locale: string,
  options?: Record<string, unknown>,
) {
  return orMissing(
    fetchOneEntry({
      apiKey: builderApiKey,
      model,
      userAttributes: { urlPath, locale },
      options,
      fetchOptions: { next: { revalidate: 5, tags: [BUILDER_CACHE_TAG] } },
    }),
  );
}

/** The URLs that published entries of a page or section model are targeted at. */
export async function listEntryPaths(model: string): Promise<string[]> {
  const paths = (await listEntries(model)).flatMap((entry) =>
    (entry.query ?? [])
      .filter((rule) => rule.property === "urlPath")
      .flatMap((rule) => (Array.isArray(rule.value) ? rule.value : [rule.value]))
      .filter((value): value is string => typeof value === "string"),
  );
  return [...new Set(paths)];
}

// Readers for fields an editor may leave empty or fill with the wrong type.
export const str = (value: unknown): string | null =>
  typeof value === "string" && value.trim() ? value : null;
export const list = (value: unknown): Record<string, unknown>[] =>
  Array.isArray(value) ? value.filter((v): v is Record<string, unknown> => !!v && typeof v === "object") : [];
/** The data of a referenced entry (references are resolved with `enrich`). */
export const refEntry = (value: unknown) => {
  const ref = value as { id?: string; value?: Entry } | null | undefined;
  return ref?.value?.data ? { id: ref.id ?? ref.value.id ?? "", data: ref.value.data } : null;
};
