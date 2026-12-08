import { Router } from "express";
import * as aiController from "../controllers/ai.controller.js";
import { asyncHandler } from "../middleware/async-handler.js";
import { requireRole } from "../middleware/require-role.js";
import { aiRateLimit } from "../middleware/ai-rate-limit.js";

export const aiRoutes = Router({ mergeParams: true });
aiRoutes.use(requireRole("ADMIN", "AGENT"));
aiRoutes.use(aiRateLimit);
aiRoutes.post("/suggest-reply", asyncHandler(aiController.suggestReply));
aiRoutes.post("/categorize", asyncHandler(aiController.categorizeTicket));
