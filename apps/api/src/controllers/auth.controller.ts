import type { Request, Response } from "express";
import { sendSuccess } from "../http/response.js";
import * as authService from "../services/auth.service.js";
import {
  registerSchema,
  loginSchema,
  requestPasswordResetSchema,
  resetPasswordSchema,
} from "../validation/auth.schemas.js";

export async function register(req: Request, res: Response): Promise<void> {
  const input = registerSchema.parse(req.body);
  const result = await authService.registerUser(input);

  sendSuccess(res, result, 201);
}

export async function login(req: Request, res: Response): Promise<void> {
  const input = loginSchema.parse(req.body);
  const result = await authService.loginUser(input);

  sendSuccess(res, result);
}

export async function requestPasswordReset(
  req: Request,
  res: Response,
): Promise<void> {
  const input = requestPasswordResetSchema.parse(req.body);
  await authService.requestPasswordReset(input);

  sendSuccess(res, {
    message: "If an account exists for that email, a reset link has been sent.",
  });
}

export async function resetPassword(
  req: Request,
  res: Response,
): Promise<void> {
  const input = resetPasswordSchema.parse(req.body);
  await authService.resetPassword(input);

  sendSuccess(res, { message: "Your password has been reset." });
}
