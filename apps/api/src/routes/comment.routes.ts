import { Router } from "express";
import * as commentController from "../controllers/comment.controller.js";
import { asyncHandler } from "../middleware/async-handler.js";

export const commentRoutes = Router({ mergeParams: true });

commentRoutes.get("/", asyncHandler(commentController.listComments));
commentRoutes.post("/", asyncHandler(commentController.createComment));
