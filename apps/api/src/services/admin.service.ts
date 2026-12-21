import bcrypt from "bcryptjs";
import { HttpError } from "../http/errors.js";
import * as userRepository from "../repositories/user.repository.js";
import type { CreateAgentInput } from "../validation/admin.schemas.js";

export function listUsers(role: "CUSTOMER" | "AGENT") {
  return userRepository.findUsersByRole(role);
}

export async function createAgent(input: CreateAgentInput) {
  const existingUser = await userRepository.findUserByEmail(input.email);

  if (existingUser) {
    throw new HttpError(
      409,
      "EMAIL_ALREADY_EXISTS",
      "Email is already registered.",
    );
  }

  const passwordHash = await bcrypt.hash(input.password, 12);

  return userRepository.createAgent({
    name: input.name,
    email: input.email,
    passwordHash,
  });
}