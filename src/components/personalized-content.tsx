import type { BuilderContent } from "@builder.io/sdk-react";
import { RenderBuilderContent } from "@/components/builder";
import { getVisitorAttributes } from "@/lib/personalization/context";
import { personalizationNeeds } from "@/lib/personalization/requirements";

/** Renders an entry, telling Builder about the visitor when its content asks. */
export default async function PersonalizedContent({
  content,
  model,
}: {
  content: BuilderContent | null;
  model: string;
}) {
  const needs = personalizationNeeds(content?.data?.blocks);
  const visitor = needs.attributes.size || needs.firstName ? await getVisitorAttributes(needs) : null;
  return (
    <RenderBuilderContent
      content={content}
      model={model}
      attributes={visitor?.attributes}
      firstName={visitor?.firstName}
    />
  );
}
