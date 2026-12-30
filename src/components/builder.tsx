"use client";
import { Content, setClientUserAttributes, type BuilderContent } from "@builder.io/sdk-react";
import { useLayoutEffect } from "react";
import { FirstName } from "@/components/builder-blocks/personalization";
import VisitorAttributes, { type Attributes } from "@/components/builder-blocks/visitor-attributes";
import { useI18n } from "@/components/i18n/LocaleProvider";
import { customComponents } from "@/builder-registry";

const apiKey = process.env.NEXT_PUBLIC_BUILDER_API_KEY ?? "";

// The route decides between this and a 404. Don't call isPreviewing() here:
// it is false during server rendering and true in the editor's browser, which
// would make the two renders disagree.
export function RenderBuilderContent({
  content,
  model,
  attributes,
  firstName = null,
}: {
  content: BuilderContent | null;
  model: string;
  /** What Builder targets personalized variants on. */
  attributes?: Attributes;
  firstName?: string | null;
}) {
  const { locale } = useI18n();
  // For in-app navigation, where the inline script below doesn't run.
  useLayoutEffect(() => {
    if (attributes) setClientUserAttributes(attributes);
  }, [attributes]);

  return (
    <FirstName.Provider value={firstName}>
      {attributes && <VisitorAttributes attributes={attributes} />}
      <Content
        content={content}
        model={model}
        locale={locale}
        apiKey={apiKey}
        customComponents={customComponents}
      />
    </FirstName.Provider>
  );
}
