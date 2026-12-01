import type { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { verifyTransaction, verifyWebhookSignature } from "../service/paystack.service.js";
import { fulfillPaidOrder } from "./order.controller.js";
import { logger } from "../utils/logger.js";
import { ApiError } from "../utils/ApiError.js";

/**
 * POST /api/payments/webhook
 * Paystack sends charge.success here.
 * MUST use raw body (configured in app.ts).
 */
export const paystackWebhook = asyncHandler(async (req: Request, res: Response) => {
  const signature = req.headers["x-paystack-signature"] as string;
  const rawBody = (req as any).rawBody as Buffer;

  if (!rawBody || !verifyWebhookSignature(rawBody, signature)) {
    logger.warn("Paystack webhook: invalid signature");
    return res.status(401).send("Invalid signature");
  }

  const event = JSON.parse(rawBody.toString());

  if (event.event === "charge.success") {
    const reference: string = event.data.reference;

    // Double-verify with Paystack API (never trust webhook alone)
    try {
      const verified = await verifyTransaction(reference);
      if (verified.status === "success") {
        await fulfillPaidOrder(reference);
        logger.info(`✅ Payment fulfilled: ${reference}`);
      } else {
        logger.warn(`Webhook reference ${reference} not success: ${verified.status}`);
      }
    } catch (err) {
      logger.error(`Webhook verify failed for ${reference}`, err);
    }
  }

  // Always 200 quickly so Paystack doesn't retry
  res.sendStatus(200);
});

/**
 * GET /api/payments/verify/:reference
 * Optional client-side fallback — verifies after redirect.
 */
export const verifyPayment = asyncHandler(async (req: Request, res: Response) => {
  const reference = String(req.params.reference ?? "");
  if (!reference) throw ApiError.badRequest("Payment reference is required");

  const verified = await verifyTransaction(reference);

  if (verified.status === "success") {
    await fulfillPaidOrder(reference);
  }

  res.json({
    success: verified.status === "success",
    status: verified.status,
    amount: verified.amount / 100,
  });
});
