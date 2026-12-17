/**
 * Meta Pixel helpers. Everything here is safe on the server (no window) and when
 * the Pixel script has not loaded (missing ID, ad blocker, not yet ready).
 */

export const FB_PIXEL_ID = process.env.NEXT_PUBLIC_FB_PIXEL_ID ?? "";

export type FbStandardEvent =
    | "PageView"
    | "ViewContent"
    | "AddToCart"
    | "InitiateCheckout"
    | "Purchase";

export type FbEventData = {
    content_ids?: string[];
    content_type?: "product";
    content_name?: string;
    num_items?: number;
    quantity?: number;
    value?: number;
    currency?: "BDT";
};

type Fbq = (command: "init" | "track", ...args: unknown[]) => void;

declare global {
    interface Window {
        fbq?: Fbq;
        _fbq?: Fbq;
    }
}

export function fbTrack(eventName: FbStandardEvent, data: FbEventData = {}, eventId?: string) {
    if (typeof window === "undefined" || typeof window.fbq !== "function") return;
    if (eventId) window.fbq("track", eventName, data, { eventID: eventId });
    else window.fbq("track", eventName, data);
}

const readCookie = (name: string) => {
    if (typeof document === "undefined") return undefined;
    const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
    return match ? decodeURIComponent(match[1]) : undefined;
};

/** Browser identifiers the server needs for Conversions API attribution. */
export function getFbTracking() {
    if (typeof window === "undefined") return undefined;
    let fbc = readCookie("_fbc");
    if (!fbc) {
        const fbclid = new URLSearchParams(window.location.search).get("fbclid");
        if (fbclid) fbc = `fb.1.${Date.now()}.${fbclid}`;
    }
    return { fbp: readCookie("_fbp"), fbc, eventSourceUrl: window.location.href };
}

type Purchasable = { _id?: string; totalAmount?: number; items?: { product?: unknown; quantity?: number }[] };

const asId = (value: unknown) =>
    typeof value === "object" && value !== null && "_id" in value ? String((value as { _id: unknown })._id) : String(value);

/** Fires Purchase once per order. The order id doubles as the dedup eventID. */
export function trackPurchaseOnce(response: unknown) {
    if (typeof window === "undefined") return;
    const raw = response as { data?: Purchasable } & Purchasable;
    const order = raw?.data?._id ? raw.data : raw;
    if (!order?._id) return;

    const key = `fb_purchase_${order._id}`;
    try {
        if (sessionStorage.getItem(key)) return;
        sessionStorage.setItem(key, "1");
    } catch {
        // sessionStorage unavailable: still fire, Meta dedups by eventID anyway.
    }

    const items = order.items ?? [];
    fbTrack(
        "Purchase",
        {
            content_ids: [...new Set(items.map((item) => asId(item.product)))],
            content_type: "product",
            num_items: items.reduce((sum, item) => sum + (item.quantity ?? 0), 0),
            value: order.totalAmount,
            currency: "BDT",
        },
        String(order._id),
    );
}
