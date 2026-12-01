import { Router } from "express";
import { trackOrder } from "../controller/track.controller.js";

const trackRouter = Router();

trackRouter.get("/:orderId", trackOrder);

export default trackRouter;