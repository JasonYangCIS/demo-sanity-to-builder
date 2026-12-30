import { localePath, type Locale } from "@/i18n/config";
import { BlogCallout, BlogCta, BlogTable } from "@jasonyangcis/core-ui";
import BlogRichText from "@/components/blog/BlogRichText/BlogRichText";
import type { BlogBody } from "@/lib/blog/body";
import { localizeLinks } from "@/utils/localize-links";

export default function PostBody({ body, locale }: { body: BlogBody; locale: Locale }) {
  return (
    <div>
      {body.map((part, index) => {
        switch (part.type) {
          case "text":
            return <BlogRichText key={index} html={localizeLinks(part.html, locale)} />;
          case "callout":
            return (
              <BlogCallout
                key={index}
                title={part.title}
                body={part.body}
                variant={part.variant as React.ComponentProps<typeof BlogCallout>["variant"]}
              />
            );
          case "cta":
            return (
              <BlogCta
                key={index}
                data-blog-analytics="cta"
                heading={part.heading}
                body={part.body}
                actionLabel={part.actionLabel}
                actionHref={part.actionHref && localePath(locale, part.actionHref)}
                variant={part.variant === "emphasis" ? "emphasis" : "default"}
              />
            );
          case "table": {
            const columns = part.headers.map((header, i) => ({ key: `c${i}`, header }));
            const rows = part.rows.map((cells) => Object.fromEntries(cells.map((cell, i) => [`c${i}`, cell])));
            return <BlogTable key={index} caption={part.caption} columns={columns} rows={rows} />;
          }
        }
      })}
    </div>
  );
}
