import type { BlogFaq } from "@/types/blog.types";
import { list, str } from "@/lib/content/builder";

export type BlogBlock =
  | { type: "text"; html: string }
  | { type: "callout"; title: string | null; body: string | null; variant: string | null }
  | {
      type: "cta";
      heading: string | null;
      body: string | null;
      actionLabel: string | null;
      actionHref: string | null;
      variant: string | null;
    }
  | { type: "table"; caption: string | null; headers: string[]; rows: string[][] };

export type BlogBody = BlogBlock[];

const values = (items: unknown) => list(items).map((item) => str(item.value) ?? "");

/** The `body` list of a blog-post entry. Unknown or empty items are dropped. */
export function toBlogBody(value: unknown): BlogBody {
  return list(value).flatMap((item): BlogBody => {
    switch (item.type) {
      case "text":
        return str(item.html) ? [{ type: "text", html: str(item.html)! }] : [];
      case "callout":
        return [{ type: "callout", title: str(item.title), body: str(item.body), variant: str(item.variant) }];
      case "cta":
        return [{
          type: "cta",
          heading: str(item.heading),
          body: str(item.body),
          actionLabel: str(item.actionLabel),
          actionHref: str(item.actionHref),
          variant: str(item.variant),
        }];
      case "table":
        return [{
          type: "table",
          caption: str(item.caption),
          headers: values(item.headers),
          rows: list(item.rows).map((row) => values(row.cells)),
        }];
      default:
        return [];
    }
  });
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", nbsp: " " };
export const decodeEntities = (text: string) =>
  text.replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, name: string) => ENTITIES[name]);

export const htmlToText = (html: string) =>
  decodeEntities(html.replace(/<\/(p|h[1-6]|li)>|<br\s*\/?>/gi, " ").replace(/<[^>]*>/g, ""))
    .replace(/\s+/g, " ")
    .trim();

export function countWords(body: BlogBody): number | null {
  const text = body.flatMap((b) => (b.type === "text" ? [htmlToText(b.html)] : [])).join(" ");
  return text.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu)?.length ?? null;
}

const FAQ_HEADINGS = ["frequently asked questions", "preguntas frecuentes", "questions fréquentes"];

/** Questions are the H3s under a "Frequently asked questions" H2, in any site language. */
export function extractFaqs(body: BlogBody): BlogFaq[] {
  const faqs: BlogFaq[] = [];
  let inSection = false;
  const html = body.flatMap((b) => (b.type === "text" ? [b.html] : [])).join("");
  for (const [, tag, inner] of html.matchAll(/<(h2|h3|p|li)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
    const text = htmlToText(inner);
    if (tag.toLowerCase() === "h2") inSection = FAQ_HEADINGS.includes(text.toLowerCase());
    else if (!inSection) continue;
    else if (tag.toLowerCase() === "h3") faqs.push({ question: text, answer: "" });
    else {
      const last = faqs.at(-1);
      if (last) last.answer = `${last.answer} ${text}`.trim();
    }
  }
  return faqs.filter((faq) => faq.question && faq.answer);
}
