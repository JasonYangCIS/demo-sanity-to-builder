import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { connection } from "next/server";
import { customerFetch } from "@/lib/auth/customer-token";
import { COOKIE_NAMES, decryptSession } from "@/lib/auth/session";
import { getCart } from "@/lib/shopify/cart";
import { CUSTOMER_ORDERS, CUSTOMER_PROFILE } from "@/lib/shopify/queries/customer";
import { CAMPAIGN_COOKIE, CAMPAIGN_HEADER, FIRST_SEEN_COOKIE } from "./signals";

const RETURNING_AFTER_MS = 30 * 60 * 1000;

// The lookups below run at most once per request, and only when an audience needs them.
const getAccessToken = cache(async (): Promise<{ signedIn: boolean; token: string | null }> => {
  const value = (await cookies()).get(COOKIE_NAMES.session)?.value;
  const none = { signedIn: false, token: null };
  if (!value) return none;
  try {
    const session = await decryptSession(value);
    if (!session?.accessToken) return none;
    const fresh = !session.expiresAt || session.expiresAt > Date.now() / 1000;
    // A server component cannot save a refreshed token, so an expired one is only
    // evidence of being signed in; /api/customer refreshes it.
    return { signedIn: fresh || Boolean(session.refreshToken), token: fresh ? session.accessToken : null };
  } catch {
    return none;
  }
});

const getFirstName = cache(async () => {
  const { token } = await getAccessToken();
  if (!token) return null;
  try {
    const data = await customerFetch<{ customer: { firstName: string | null } }>(token, CUSTOMER_PROFILE);
    return data.customer.firstName;
  } catch {
    return null;
  }
});

const getHasOrders = cache(async () => {
  const { token } = await getAccessToken();
  if (!token) return null;
  try {
    const data = await customerFetch<{ customer: { orders: { edges: unknown[] } } }>(token, CUSTOMER_ORDERS, {
      first: 1,
    });
    return data.customer.orders.edges.length > 0;
  } catch {
    return null;
  }
});

const getHasCartItems = cache(async () => {
  const cartId = (await cookies()).get(COOKIE_NAMES.cartId)?.value;
  if (!cartId) return false;
  try {
    return ((await getCart(cartId))?.totalQuantity ?? 0) > 0;
  } catch {
    return null;
  }
});

/**
 * The visitor as Builder targeting attributes. Unknown values are empty, so they
 * match no rule. The names must match the custom targeting attributes in Builder.
 */
export async function getVisitorAttributes(needs: { attributes: Set<string>; firstName: boolean }) {
  // Depends on the current time and cookies, so only for a real request.
  await connection();
  const [jar, head] = await Promise.all([cookies(), headers()]);
  const { signedIn } = await getAccessToken();
  const hasOrders = needs.attributes.has("orderHistory") ? await getHasOrders() : null;
  const hasCartItems = needs.attributes.has("cart") ? await getHasCartItems() : null;
  const firstSeen = Number(jar.get(FIRST_SEEN_COOKIE)?.value);
  const header = head.get(CAMPAIGN_HEADER);
  const campaign = header ? decodeURIComponent(header) : (jar.get(CAMPAIGN_COOKIE)?.value ?? "");

  const attributes: Record<string, string | boolean> = {
    signedIn,
    orderHistory: hasOrders === null ? "" : hasOrders ? "some" : "none",
    cart: hasCartItems === null ? "" : hasCartItems ? "filled" : "empty",
    visitor: firstSeen > 0 && Date.now() - firstSeen > RETURNING_AFTER_MS ? "returning" : "new",
    campaign: campaign.toLowerCase(),
    // Set by Vercel; absent in local development.
    country: head.get("x-vercel-ip-country") ?? "",
  };
  // Looked up only when the page uses it.
  return { attributes, firstName: needs.firstName && signedIn ? await getFirstName() : null };
}
