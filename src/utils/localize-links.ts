import { localePath, type Locale } from "@/i18n/config";

/** Keeps site links inside rich text in the visitor's language. */
export function localizeLinks(html: string, locale: Locale): string {
  return html.replace(/(<a\b[^>]*?href=")(\/[^"]*)"/gi, (_, start: string, href: string) => `${start}${localePath(locale, href)}"`);
}
