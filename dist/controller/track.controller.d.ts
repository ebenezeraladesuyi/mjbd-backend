/**
 * GET /api/track/:orderId
 * Public tracking by Order-ID. Returns status timeline + shipping info.
 * Only returns paid orders (security — no peeking at unpaid orders).
 */
export declare const trackOrder: import("express").RequestHandler<import("express-serve-static-core").ParamsDictionary, any, any, import("qs").ParsedQs, Record<string, any>>;
//# sourceMappingURL=track.controller.d.ts.map