/**
 * POST /api/payments/webhook
 * Paystack sends charge.success here.
 * MUST use raw body (configured in app.ts).
 */
export declare const paystackWebhook: import("express").RequestHandler<import("express-serve-static-core").ParamsDictionary, any, any, import("qs").ParsedQs, Record<string, any>>;
/**
 * GET /api/payments/verify/:reference
 * Optional client-side fallback — verifies after redirect.
 */
export declare const verifyPayment: import("express").RequestHandler<import("express-serve-static-core").ParamsDictionary, any, any, import("qs").ParsedQs, Record<string, any>>;
//# sourceMappingURL=payment.controller.d.ts.map