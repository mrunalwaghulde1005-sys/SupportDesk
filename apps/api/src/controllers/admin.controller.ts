import type { Request, Response } from "express";
import { sendSuccess } from "../http/response.js";
import * as adminService from "../services/admin.service.js";
import {
  userListSchema,
  createAgentSchema,
} from "../validation/admin.schemas.js";

export async function listUsers(req: Request, res: Response): Promise<void> {
  const { role } = userListSchema.parse(req.query);
  const users = await adminService.listUsers(role);
  sendSuccess(res, users);
}

export async function createAgent(req: Request, res: Response): Promise<void> {
  const input = createAgentSchema.parse(req.body);
  const agent = await adminService.createAgent(input);
  sendSuccess(res, agent, 201);
}