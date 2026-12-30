import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { BUILDER_CACHE_TAG } from "@/lib/content/builder";

/** Set this as a Builder webhook, with the header `x-builder-secret`. */
export async function POST(request: NextRequest) {
  const secret = process.env.BUILDER_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "Webhook not configured" }, { status: 503 });

  const given = Buffer.from(request.headers.get("x-builder-secret") ?? "");
  const expected = Buffer.from(secret);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
    return NextResponse.json({ error: "Invalid secret" }, { status: 401 });
  }

  revalidateTag(BUILDER_CACHE_TAG, { expire: 0 });
  return NextResponse.json({ revalidated: true });
}
