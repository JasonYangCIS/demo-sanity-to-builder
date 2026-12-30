"use client";
import { BlogCallout, BlogCta, BlogTable } from "@jasonyangcis/core-ui";
import { useI18n } from "@/components/i18n/LocaleProvider";
import FaqList from "@/components/marketing/FaqList/FaqList";
import HeroCentered from "@/components/marketing/HeroCentered/HeroCentered";
import HeroSplit from "@/components/marketing/HeroSplit/HeroSplit";
import SigilForge from "@/components/marketing/SigilForge/SigilForge";
import CompareCards from "@/components/shopify/CompareCards/CompareCards";
import type { CompareCardItem } from "@/components/shopify/CompareCards/CompareCards.types";
import { localePath } from "@/i18n/config";
import { localizeLinks } from "@/utils/localize-links";
import { sanitizeHtml } from "@/utils/sanitize-html";
import { usePersonalized } from "./personalization";

// Adapters between Builder inputs (any of which may be empty) and the components' props.

type HeroProps = {
  eyebrow?: string;
  heading?: string;
  body?: string;
  ctaLabel?: string;
  ctaHref?: string;
  image?: string;
  imageAlt?: string;
};

export function Hero(input: HeroProps) {
  const { image, imageAlt, ctaHref, heading = "", ...rest } = usePersonalized(input);
  const { locale } = useI18n();
  const props = { ...rest, heading, ctaHref: ctaHref && localePath(locale, ctaHref) };
  return image ? (
    <HeroSplit {...props} imageUrl={image} imageAlt={imageAlt ?? ""} />
  ) : (
    <HeroCentered {...props} headingLevel="h1" />
  );
}

export function RichText({ html }: { html?: string }) {
  const { locale } = useI18n();
  const filled = usePersonalized({ html: html ?? "" }).html;
  return (
    <div className="prose-page" dangerouslySetInnerHTML={{ __html: localizeLinks(sanitizeHtml(filled), locale) }} />
  );
}

export function Faq({ heading, items }: { heading?: string; items?: { question?: string; answer?: string }[] }) {
  const { locale } = useI18n();
  const text = usePersonalized({ heading });
  return (
    <FaqList
      heading={text.heading}
      items={(items ?? []).map((item) => ({
        question: item.question ?? "",
        answerHtml: item.answer ? localizeLinks(item.answer, locale) : null,
      }))}
    />
  );
}

export function Sigil(input: { eyebrow?: string; heading?: string; headingAccent?: string; body?: string }) {
  const { eyebrow, heading, headingAccent, body } = usePersonalized(input);
  // Empty inputs fall back to the component's own translated copy.
  return (
    <SigilForge
      eyebrow={eyebrow || undefined}
      heading={heading || undefined}
      headingAccent={headingAccent || undefined}
      body={body || undefined}
    />
  );
}

export function Compare({ items }: { items?: Partial<CompareCardItem>[] }) {
  const { locale } = useI18n();
  return (
    <CompareCards
      items={(items ?? []).map((item) => ({
        label: item.label ?? "",
        productHandle: item.productHandle ?? null,
        image: item.image ?? "",
        imageAlt: item.imageAlt ?? null,
        sidebarContent: item.sidebarContent ? localizeLinks(sanitizeHtml(item.sidebarContent), locale) : null,
      }))}
    />
  );
}

export function Callout({ title, body, variant }: { title?: string; body?: string; variant?: string }) {
  return (
    <BlogCallout
      title={title}
      body={body ?? ""}
      variant={variant as React.ComponentProps<typeof BlogCallout>["variant"]}
    />
  );
}

export function Cta({ actionHref, variant, ...rest }: {
  heading?: string;
  body?: string;
  actionLabel?: string;
  actionHref?: string;
  variant?: string;
}) {
  const { locale } = useI18n();
  return (
    <BlogCta
      {...usePersonalized(rest)}
      actionHref={actionHref && localePath(locale, actionHref)}
      variant={variant === "emphasis" ? "emphasis" : "default"}
    />
  );
}

export function Table({ caption, headers, rows }: {
  caption?: string;
  headers?: { value?: string }[];
  rows?: { cells?: { value?: string }[] }[];
}) {
  const columns = (headers ?? []).map((header, i) => ({ key: `c${i}`, header: header.value ?? "" }));
  const data = (rows ?? []).map((row) =>
    Object.fromEntries((row.cells ?? []).map((cell, i) => [`c${i}`, cell.value ?? ""])),
  );
  return <BlogTable caption={caption} columns={columns} rows={data} />;
}
