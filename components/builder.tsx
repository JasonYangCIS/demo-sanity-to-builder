"use client";
import { Content, type BuilderContent } from "@builder.io/sdk-react";
import { customComponents } from "@/builder-registry";

const apiKey = process.env.NEXT_PUBLIC_BUILDER_API_KEY ?? "";

// The route decides between this and a 404. Don't call isPreviewing() here:
// it is false during server rendering and true in the editor's browser, which
// would make the two renders disagree.
export function RenderBuilderContent({
  content,
  model,
}: {
  content: BuilderContent | null;
  model: string;
}) {
  return (
    <Content
      content={content}
      model={model}
      apiKey={apiKey}
      customComponents={customComponents}
    />
  );
}
