import { Router } from "express";
import { requireAuth, requireSuperAdmin } from "../middleware/auth.js";
import { createRegion, deleteRegion, listRegions, updateRegion } from "../controller/region.controller.js";

const regionRouter = Router();

// Public
regionRouter.get("/", listRegions);

// SuperAdmin only
regionRouter.post("/", requireAuth, requireSuperAdmin, createRegion);
regionRouter.patch("/:id", requireAuth, requireSuperAdmin, updateRegion);
regionRouter.delete("/:id", requireAuth, requireSuperAdmin, deleteRegion);

export default regionRouter;