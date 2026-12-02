import { Router } from "express";
import { createAdmin, login, me } from "../controller/auth.controller.js";
import { requireAuth, requireSuperAdmin } from "../middleware/auth.js";
// import { login, me, createAdmin } from "../controllers/auth.controller";
// import { requireAuth, requireSuperAdmin } from "../middleware/auth";
const authRouter = Router();
authRouter.post("/login", login);
authRouter.get("/me", requireAuth, me);
authRouter.post("/createadmins", requireAuth, requireSuperAdmin, createAdmin);
export default authRouter;
//# sourceMappingURL=auth.routes.js.map