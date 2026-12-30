import { DEFAULT_LOCALE, localePath, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { decodeEntities, type BlogBody } from "@/lib/blog/body";
import type { BlogPost } from "@/types/blog.types";

/** Absolute form of a web or mail link; other schemes are dropped. */
function safeHref(value: string | undefined, origin: string): string | null {
  if (!value) return null;
  try {
    const url = new URL(value, origin);
    return ["http:", "https:", "mailto:"].includes(url.protocol) ? url.toString() : null;
  } catch {
    return null;
  }
}

/** The tags a rich-text field commonly holds, as markdown. */
function htmlMarkdown(html: string, origin: string): string {
  return decodeEntities(
    html
      .replace(/<a\b[^>]*?href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href: string, text: string) => {
        const safe = safeHref(decodeEntities(href), origin);
        return safe ? `[${text}](${safe})` : text;
      })
      .replace(/<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>/gi, "**$2**")
      .replace(/<(em|i)\b[^>]*>([\s\S]*?)<\/\1>/gi, "_$2_")
      .replace(/<code\b[^>]*>([\s\S]*?)<\/code>/gi, "`$1`")
      .replace(/<ol\b[^>]*>([\s\S]*?)<\/ol>/gi, (_, items: string) => items.replace(/<li\b[^>]*>/gi, "\n1. "))
      .replace(/<li\b[^>]*>/gi, "\n- ")
      .replace(/<h2\b[^>]*>/gi, "\n\n## ")
      .replace(/<h3\b[^>]*>/gi, "\n\n### ")
      .replace(/<\/(p|h[1-6]|ul|ol)>|<br\s*\/?>/gi, "\n\n")
      .replace(/<[^>]*>/g, ""),
  )
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function bodyMarkdown(body: BlogBody, origin: string): string {
  return body
    .map((item) => {
      if (item.type === "text") return htmlMarkdown(item.html, origin);
      if (item.type === "callout") return `> ${[item.title, item.body].filter(Boolean).join(" — ")}`;
      if (item.type !== "table") return "";
      const row = (cells: string[]) => `| ${cells.map((c) => c.replace(/\|/g, "\\|")).join(" | ")} |`;
      return [
        ...(item.caption ? [`*${item.caption}*`, ""] : []),
        row(item.headers),
        row(item.headers.map(() => "---")),
        ...item.rows.map(row),
      ].join("\n");
    })
    .filter(Boolean)
    .join("\n\n");
}

const isoDate = (value: string | null) => (value ? new Date(value).toISOString().slice(0, 10) : null);

export function createBlogMarkdown(
  post: BlogPost,
  body: BlogBody,
  origin: string,
  locale: Locale = DEFAULT_LOCALE,
): string {
  const url = post.canonicalUrl ?? `${origin}${localePath(locale, `/blog/${post.slug}`)}`;
  const frontmatter = [
    "---",
    `title: ${JSON.stringify(post.title)}`,
    `canonical: ${JSON.stringify(url)}`,
    `published: ${JSON.stringify(isoDate(post.publishedAt))}`,
    `updated: ${JSON.stringify(isoDate(post.updatedAt))}`,
    `author: ${JSON.stringify(post.author?.name ?? null)}`,
    `categories: ${JSON.stringify(post.categories.map((c) => c.name))}`,
    `tags: ${JSON.stringify(post.tags)}`,
    "---",
  ];
  const sources = post.citations.map(
    (c) => `- ${c.url ? `[${c.title}](${new URL(c.url, origin)})` : c.title}${c.publisher ? ` — ${c.publisher}` : ""}`,
  );
  const { cta } = post;
  const sections = [
    `# ${post.title}`,
    post.excerpt,
    post.featuredImage && `![${post.featuredImage.alt ?? post.title}](${post.featuredImage.url})`,
    bodyMarkdown(body, origin),
    sources.length ? [`## ${getDictionary(locale).blog.sources}`, ...sources].join("\n") : null,
    cta?.heading &&
      [
        `## ${cta.heading}`,
        cta.body,
        cta.actionHref && cta.actionLabel && `[${cta.actionLabel}](${new URL(cta.actionHref, origin)})`,
      ].filter(Boolean).join("\n\n"),
  ].filter(Boolean);
  return `${frontmatter.join("\n")}\n\n${sections.join("\n\n").trim()}\n`;
}
