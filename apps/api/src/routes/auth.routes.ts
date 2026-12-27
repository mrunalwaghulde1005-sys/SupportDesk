import { Router } from "express";
import * as authController from "../controllers/auth.controller.js";
import { asyncHandler } from "../middleware/async-handler.js";
import {
  requestPasswordResetRateLimit,
  resetPasswordRateLimit,
} from "../middleware/password-reset-rate-limit.js";

export const authRoutes = Router();

authRoutes.post("/register", asyncHandler(authController.register));
authRoutes.post("/login", asyncHandler(authController.login));
authRoutes.post(
  "/forgot-password",
  requestPasswordResetRateLimit,
  asyncHandler(authController.requestPasswordReset),
);
authRoutes.post(
  "/reset-password",
  resetPasswordRateLimit,
  asyncHandler(authController.resetPassword),
);
