import { Router } from "express";
import {
  registerController,
  loginController,
  refreshTokenController,
  logoutController,
} from "../controllers/authController.js";
import { asyncHandler } from "../../../shared/middleware/asyncHandler.js";
import { validate } from "../../../shared/middleware/validate.js";
import { loginSchema, logoutSchema, refreshSchema, registerSchema } from "../validation/auth.schemas.js";

const router = Router();

router.post("/register", validate({ body: registerSchema }), asyncHandler(registerController));
router.post("/login", validate({ body: loginSchema }), asyncHandler(loginController));
router.post(
  "/refresh-token",
  validate({ body: refreshSchema }),
  asyncHandler(refreshTokenController)
);
router.post(
  "/logout",
  validate({ body: logoutSchema }),
  asyncHandler(logoutController)
);

export default router;
