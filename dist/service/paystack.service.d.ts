interface InitResponse {
    authorization_url: string;
    access_code: string;
    reference: string;
}
interface VerifyResponse {
    status: string;
    reference: string;
    amount: number;
    currency: string;
    paid_at: string;
    customer: {
        email: string;
    };
}
/** Initialize a transaction. Amount is in kobo (₦1 = 100 kobo). */
export declare function initializeTransaction(params: {
    email: string;
    amountKobo: number;
    reference: string;
    callbackUrl: string;
}): Promise<InitResponse>;
/** Verify a transaction by reference. Call this server-side before giving value. */
export declare function verifyTransaction(reference: string): Promise<VerifyResponse>;
/** Verify the x-paystack-signature header against the raw body. */
export declare function verifyWebhookSignature(rawBody: Buffer, signature: string): boolean;
export {};
//# sourceMappingURL=paystack.service.d.ts.map