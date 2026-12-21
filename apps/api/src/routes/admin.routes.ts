import { Router } from "express";
import * as adminController from "../controllers/admin.controller.js";
import * as ticketController from "../controllers/ticket.controller.js";
import { asyncHandler } from "../middleware/async-handler.js";
import { requireRole } from "../middleware/require-role.js";

export const adminRoutes = Router();

adminRoutes.use(requireRole("ADMIN"));

adminRoutes.get("/tickets", asyncHandler(ticketController.listTickets));
adminRoutes.patch("/tickets/:id", asyncHandler(ticketController.updateTicket));
adminRoutes.patch("/tickets/:id/assignment", asyncHandler(ticketController.assignTicket));

adminRoutes.get("/users", asyncHandler(adminController.listUsers));
adminRoutes.post("/agents", asyncHandler(adminController.createAgent));