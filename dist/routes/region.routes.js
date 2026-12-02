import { Router } from "express";
import { requireAuth, requireSuperAdmin } from "../middleware/auth.js";
import { createRegion, deleteRegion, listRegions, updateRegion } from "../controller/region.controller.js";
const regionRouter = Router();
// Public
regionRouter.get("/list-region", listRegions);
// SuperAdmin only
regionRouter.post("/create-region", requireAuth, requireSuperAdmin, createRegion);
regionRouter.patch("/:id/update-region", requireAuth, requireSuperAdmin, updateRegion);
regionRouter.delete("/:id/delete-region", requireAuth, requireSuperAdmin, deleteRegion);
export default regionRouter;
//# sourceMappingURL=region.routes.js.map