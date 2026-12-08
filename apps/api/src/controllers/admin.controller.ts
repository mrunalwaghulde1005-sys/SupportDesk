import type { Request, Response } from "express";
import { sendSuccess } from "../http/response.js";
import * as adminService from "../services/admin.service.js";
import { userListSchema } from "../validation/admin.schemas.js";

export async function listUsers(req: Request, res: Response): Promise<void> {
  const { role } = userListSchema.parse(req.query);
  const users = await adminService.listUsers(role);
  sendSuccess(res, users);
}
