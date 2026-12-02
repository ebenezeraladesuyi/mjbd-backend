import { Router } from "express";
import { trackOrder } from "../controller/track.controller.js";
const trackRouter = Router();
trackRouter.get("/:orderId/track-order", trackOrder);
export default trackRouter;
//# sourceMappingURL=track.routes.js.map