import { Router } from "express";
import { authenticateToken } from "../../auth/middleware/authMiddleware.js";
import {
  getSessionsController,
  revokeSessionController,
  revokeAllSessionsController,
} from "../controllers/sessionController.js";
import { asyncHandler } from "../../../shared/middleware/asyncHandler.js";
import { validate } from "../../../shared/middleware/validate.js";
import { sessionIdParamSchema } from "../validation/session.schemas.js";

const router = Router();

router.use(authenticateToken);

router.get("/", asyncHandler(getSessionsController));
router.delete(
  "/:id",
  validate({ params: sessionIdParamSchema }),
  asyncHandler(revokeSessionController)
);
router.delete("/", asyncHandler(revokeAllSessionsController));

export default router;
