import { Router } from "express";
import { upload } from "../middleware/upload.js";
import { requireAuth } from "../middleware/auth.js";
import { uploadImages } from "../controller/upload.controller.js";
const uploadRouter = Router();
uploadRouter.post("/upload-image", requireAuth, upload.array("files", 5), uploadImages);
export default uploadRouter;
//# sourceMappingURL=upload.routes.js.map