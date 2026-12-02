// import { Order } from "../models/Order";
import { Order } from "../model/Order.js";
/**
 * Format: MJBD-<currentYear>-<6 random digits>
 * e.g. MJBD-2026-482913
 * Loops until a unique one is found.
 */
export async function generateOrderId() {
    const year = new Date().getFullYear();
    const MAX_ATTEMPTS = 10;
    for (let i = 0; i < MAX_ATTEMPTS; i++) {
        const digits = String(Math.floor(100000 + Math.random() * 900000)); // 100000–999999
        const candidate = `MJBD-${year}-${digits}`;
        const exists = await Order.exists({ orderId: candidate });
        if (!exists)
            return candidate;
    }
    throw new Error("Could not generate a unique Order-ID after multiple attempts");
}
//# sourceMappingURL=orderId.service.js.map