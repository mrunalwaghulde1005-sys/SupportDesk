import { z } from "zod";

export const assignTicketSchema = z.object({
  assigneeId: z.number().int().positive().nullable(),
}).strict();

export const userListSchema = z.object({
  role: z.enum(["CUSTOMER", "AGENT"]).default("CUSTOMER"),
});

export const createAgentSchema = z.object({
  name: z.string().trim().min(1, "Name is required."),
  email: z.string().trim().email("A valid email is required."),
  password: z.string().min(8, "Password must be at least 8 characters."),
}).strict();

export type CreateAgentInput = z.infer<typeof createAgentSchema>;