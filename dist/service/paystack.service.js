import crypto from "crypto";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";
const PAYSTACK_BASE = "https://api.paystack.co";
/** Initialize a transaction. Amount is in kobo (₦1 = 100 kobo). */
export async function initializeTransaction(params) {
    const res = await fetch(`${PAYSTACK_BASE}/transaction/initialize`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${env.PAYSTACK_SECRET_KEY}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            email: params.email,
            amount: params.amountKobo,
            reference: params.reference,
            callback_url: params.callbackUrl,
            currency: "NGN",
        }),
    });
    const json = (await res.json());
    if (!json.status || !json.data) {
        throw ApiError.badRequest(json.message ?? "Paystack initialization failed");
    }
    return json.data;
}
/** Verify a transaction by reference. Call this server-side before giving value. */
export async function verifyTransaction(reference) {
    const res = await fetch(`${PAYSTACK_BASE}/transaction/verify/${reference}`, {
        headers: { Authorization: `Bearer ${env.PAYSTACK_SECRET_KEY}` },
    });
    const json = (await res.json());
    if (!json.status || !json.data) {
        throw ApiError.badRequest(json.message ?? "Paystack verification failed");
    }
    return json.data;
}
/** Verify the x-paystack-signature header against the raw body. */
export function verifyWebhookSignature(rawBody, signature) {
    if (!signature)
        return false;
    const expected = crypto
        .createHmac("sha512", env.PAYSTACK_SECRET_KEY)
        .update(rawBody)
        .digest("hex");
    try {
        return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
    }
    catch {
        return false;
    }
}
//# sourceMappingURL=paystack.service.js.map