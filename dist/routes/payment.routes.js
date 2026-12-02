import { Router } from "express";
import { paystackWebhook, verifyPayment } from "../controller/payment.controller.js";
const paymentRouter = Router();
paymentRouter.post("/webhook", paystackWebhook);
paymentRouter.get("/verify/:reference", verifyPayment);
export default paymentRouter;
//# sourceMappingURL=payment.routes.js.map