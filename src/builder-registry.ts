import type { RegisteredComponent } from "@builder.io/sdk-react";
import { Callout, Compare, Cta, Faq, Hero, RichText, Sigil, Table } from "@/components/builder-blocks/blocks";
import ProductGridClient from "@/components/shopify/ProductGrid/ProductGridClient";
import ProductGridSelectedClient from "@/components/shopify/ProductGridSelected/ProductGridSelectedClient";

// Component and input names are saved in content. Don't rename one that entries use.
type Input = NonNullable<RegisteredComponent["inputs"]>[number];

const text = (name: string, defaultValue?: string): Input => ({ name, type: "string", defaultValue });
const longText = (name: string): Input => ({ name, type: "longText" });
const richText = (name: string): Input => ({ name, type: "richText" });
const image = (name: string): Input => ({
  name,
  type: "file",
  allowedFileTypes: ["jpeg", "jpg", "png", "svg", "webp", "gif"],
});
const choice = (name: string, options: string[]): Input => ({ name, type: "string", enum: ["", ...options] });
const listOf = (name: string, subFields: Input[]): Input => ({ name, type: "list", subFields, defaultValue: [] });

export const customComponents: RegisteredComponent[] = [
  {
    name: "Hero",
    component: Hero,
    inputs: [
      text("eyebrow"),
      { ...text("heading", "New season, new lines"), required: true },
      longText("body"),
      text("ctaLabel"),
      { name: "ctaHref", type: "url", helperText: "A path on this site or an https:// address" },
      { ...image("image"), helperText: "With an image, the hero is shown in two columns" },
      text("imageAlt"),
    ],
  },
  { name: "RichText", component: RichText, inputs: [{ ...richText("html"), defaultValue: "<p>Text</p>" }] },
  {
    name: "FaqList",
    component: Faq,
    inputs: [text("heading", "Frequently asked questions"), listOf("items", [text("question"), richText("answer")])],
  },
  {
    name: "SigilForge",
    component: Sigil,
    inputs: [text("eyebrow"), text("heading"), text("headingAccent"), longText("body")],
  },
  {
    name: "ProductGrid",
    component: ProductGridClient,
    inputs: [
      text("heading"),
      { ...text("collectionHandle"), helperText: "Leave empty for all products" },
      text("query"),
      { name: "limit", type: "number", defaultValue: 12, min: 1, max: 48 },
      { name: "enableControls", type: "boolean", defaultValue: false },
    ],
  },
  {
    name: "SelectedProducts",
    component: ProductGridSelectedClient,
    inputs: [text("heading"), listOf("handles", [text("shopifyProductHandle")])],
  },
  {
    name: "CompareCards",
    component: Compare,
    inputs: [
      listOf("items", [
        text("label"),
        text("productHandle"),
        image("image"),
        text("imageAlt"),
        richText("sidebarContent"),
      ]),
    ],
  },
  {
    name: "Callout",
    component: Callout,
    inputs: [choice("variant", ["note", "tip", "warning"]), text("title"), longText("body")],
  },
  {
    name: "CallToAction",
    component: Cta,
    inputs: [text("heading"), longText("body"), text("actionLabel"), text("actionHref"), choice("variant", ["default", "emphasis"])],
  },
  {
    name: "DataTable",
    component: Table,
    inputs: [text("caption"), listOf("headers", [text("value")]), listOf("rows", [listOf("cells", [text("value")])])],
  },
];
