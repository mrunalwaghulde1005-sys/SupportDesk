import { z } from "zod";

export const registerSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required."),
    email: z.string().trim().email("A valid email is required."),
    password: z.string().min(8, "Password must be at least 8 characters."),
  })
  .strict();

export const loginSchema = z
  .object({
    email: z.string().trim().email("A valid email is required."),
    password: z.string().min(1, "Password is required."),
  })
  .strict();

export const requestPasswordResetSchema = z
  .object({
    email: z.string().trim().email("A valid email is required."),
  })
  .strict();

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, "Reset token is required."),
    password: z.string().min(8, "Password must be at least 8 characters."),
  })
  .strict();

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RequestPasswordResetInput = z.infer<
  typeof requestPasswordResetSchema
>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
