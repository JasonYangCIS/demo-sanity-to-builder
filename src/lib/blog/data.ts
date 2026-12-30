import type { Locale } from "@/i18n/config";
import { list, listEntries, refEntry, str, type Entry } from "@/lib/content/builder";
import { normalizeBlogFilters, paginate, slugifyTag } from "@/lib/blog/urls";
import { countWords, extractFaqs, toBlogBody, type BlogBody } from "@/lib/blog/body";
import type { BlogCategory, BlogImage, BlogListFilters, BlogListing, BlogPost } from "@/types/blog.types";

// Field names here are the contract for the content migration: see docs/content-model.md.
type Data = Record<string, unknown>;

/** A translation for the locale, else the untranslated field. */
const translated = (data: Data, field: string, locale: Locale) =>
  str(list(data.translations).find((t) => t.locale === locale)?.[field]) ?? str(data[field]);

/** Accepts Builder timestamps (milliseconds) and date strings. */
function isoDate(value: unknown): string | null {
  if (typeof value !== "number" && !str(value)) return null;
  const date = new Date(value as string | number);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

const image = (url: unknown, alt: unknown): BlogImage | null =>
  str(url) ? { url: str(url)!, alt: str(alt), width: null, height: null } : null;

function toCategory(id: string, data: Data, locale: Locale): BlogCategory {
  return {
    id,
    name: translated(data, "title", locale) ?? "",
    slug: str(data.slug) ?? "",
    description: translated(data, "description", locale),
  };
}

function toPost({ id, data = {} }: Entry, locale: Locale): BlogPost {
  const author = refEntry(data.author);
  const cta = data.cta as Data | undefined;
  return {
    id: id ?? "",
    slug: str(data.slug) ?? "",
    title: str(data.title) ?? "",
    excerpt: str(data.excerpt),
    seoTitle: str(data.seoTitle),
    seoDescription: str(data.seoDescription),
    canonicalUrl: str(data.canonicalUrl),
    focusKeyword: str(data.focusKeyword),
    noIndex: data.noIndex === true,
    featured: data.featured === true,
    featuredImage: image(data.featuredImage, data.featuredImageAlt),
    author: author
      ? {
          id: author.id,
          name: str(author.data.name) ?? "",
          slug: str(author.data.slug),
          schemaType: author.data.schemaType === "Organization" ? "Organization" : "Person",
          bio: translated(author.data, "bio", locale),
          profileUrl: str(author.data.profileUrl),
          avatar: image(author.data.avatar, author.data.avatarAlt),
        }
      : null,
    categories: list(data.categories).flatMap((item) => {
      const category = refEntry(item.category);
      return category ? [toCategory(category.id, category.data, locale)] : [];
    }),
    tags: Array.isArray(data.tags) ? data.tags.filter((t): t is string => typeof t === "string") : [],
    citations: list(data.citations).map((c, i) => ({
      id: String(i),
      title: str(c.title) ?? "",
      url: str(c.url),
      publisher: str(c.publisher),
      accessedAt: str(c.accessedAt),
    })),
    relatedPostIds: list(data.relatedPosts).flatMap((item) => {
      const id = (item.post as { id?: string } | undefined)?.id;
      return id ? [id] : [];
    }),
    cta: cta?.heading || cta?.actionHref
      ? {
          heading: str(cta.heading),
          body: str(cta.body),
          actionLabel: str(cta.actionLabel),
          actionHref: str(cta.actionHref),
        }
      : null,
    publishedAt: isoDate(data.publishedAt),
    updatedAt: isoDate(data.updatedAt),
    readingTimeMinutes: typeof data.readingTimeMinutes === "number" ? data.readingTimeMinutes : null,
    wordCount: null,
    faqs: [],
  };
}

/** One entry per slug: the requested language, else English. Newest first. */
async function localizedPostEntries(locale: Locale): Promise<Entry[]> {
  const bySlug = new Map<string, Entry>();
  for (const entry of await listEntries("blog-post")) {
    const slug = str(entry.data?.slug);
    const language = str(entry.data?.locale) ?? "en";
    if (slug && (language === locale || (language === "en" && !bySlug.has(slug)))) bySlug.set(slug, entry);
  }
  const date = (e: Entry) => isoDate(e.data?.publishedAt) ?? isoDate(e.data?.updatedAt) ?? "";
  return [...bySlug.values()].sort((a, b) => date(b).localeCompare(date(a)));
}

export async function listBlogCategories(locale: Locale): Promise<BlogCategory[]> {
  return (await listEntries("blog-category"))
    .map((entry) => toCategory(entry.id ?? "", entry.data ?? {}, locale))
    .filter((category) => category.slug)
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function getBlogCategoryBySlug(slug: string, locale: Locale) {
  return (await listBlogCategories(locale)).find((category) => category.slug === slug) ?? null;
}

/** Posts that may appear in listings, feeds and the sitemap. */
export async function listIndexablePosts(locale: Locale) {
  const posts = (await localizedPostEntries(locale)).map((entry) => toPost(entry, locale));
  return posts.filter((post) => !post.noIndex);
}

export async function listBlogTags(locale: Locale) {
  const tags = new Set((await listIndexablePosts(locale)).flatMap((post) => post.tags));
  return [...tags].sort((a, b) => a.localeCompare(b));
}

export async function listPublishedBlogPosts(locale: Locale, filters: BlogListFilters = {}): Promise<BlogListing> {
  const { category, tag, page, pageSize } = normalizeBlogFilters(filters);
  const posts = (await listIndexablePosts(locale))
    .filter((post) => !category || post.categories.some((c) => c.slug === category))
    .filter((post) => !tag || post.tags.some((t) => slugifyTag(t) === tag));
  const { items, ...pagination } = paginate(posts, page, pageSize);
  return { posts: items, ...pagination };
}

export async function getBlogPostBySlug(
  slug: string,
  locale: Locale,
): Promise<{ post: BlogPost; body: BlogBody } | null> {
  const entry = (await localizedPostEntries(locale)).find((e) => e.data?.slug === slug);
  if (!entry) return null;
  const body = toBlogBody(entry.data?.body);
  return { body, post: { ...toPost(entry, locale), wordCount: countWords(body), faqs: extractFaqs(body) } };
}

export async function listRelatedBlogPosts(post: BlogPost, locale: Locale, limit = 3) {
  const categories = new Set(post.categories.map((c) => c.slug));
  return (await listIndexablePosts(locale))
    .filter((other) => other.id !== post.id)
    .filter(
      (other) =>
        post.relatedPostIds.includes(other.id) ||
        other.categories.some((c) => categories.has(c.slug)),
    )
    .slice(0, limit);
}
