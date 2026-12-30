import {
  fetchOneEntry,
  getBuilderSearchParams,
  isPreviewing,
} from "@builder.io/sdk-react";
import { notFound } from "next/navigation";
import { RenderBuilderContent } from "@/components/builder";

const apiKey = process.env.NEXT_PUBLIC_BUILDER_API_KEY ?? "";
const model = "page";

// Required with cacheComponents: the route reads per-request data.
export const instant = false;

export default async function Page(props: {
  params: Promise<{ page?: string[] }>;
  searchParams: Promise<Record<string, string>>;
}) {
  const [{ page }, searchParams] = await Promise.all([
    props.params,
    props.searchParams,
  ]);
  const urlPath = "/" + (page?.join("/") ?? "");

  const content = await fetchOneEntry({
    apiKey,
    model,
    userAttributes: { urlPath },
    // Forwards the Visual Editor's builder.* query params so the server fetch
    // returns the draft being edited.
    options: getBuilderSearchParams(searchParams),
    fetchOptions: { next: { revalidate: 5 } },
  });

  if (!content && !isPreviewing(searchParams)) {
    notFound();
  }

  return <RenderBuilderContent content={content} model={model} />;
}
