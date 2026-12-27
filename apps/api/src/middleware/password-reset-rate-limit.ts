import { rateLimit } from "express-rate-limit";
import { sendError } from "../http/response.js";

function createPasswordResetRateLimit() {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (_req, res) => {
      sendError(
        res,
        429,
        "PASSWORD_RESET_RATE_LIMITED",
        "Too many password reset requests. Please wait and try again.",
      );
    },
  });
}

export const requestPasswordResetRateLimit = createPasswordResetRateLimit();
export const resetPasswordRateLimit = createPasswordResetRateLimit();
