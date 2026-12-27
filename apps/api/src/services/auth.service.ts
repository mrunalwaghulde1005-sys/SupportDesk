import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { createHash, randomBytes } from "node:crypto";
import { env } from "../config/env.js";
import { HttpError } from "../http/errors.js";
import {
  consumePasswordResetToken,
  createPasswordResetToken,
  createUser,
  deletePasswordResetToken,
  findUserByEmail,
} from "../repositories/user.repository.js";
import {
  assertPasswordResetEmailConfigured,
  sendPasswordResetEmail,
} from "./password-reset-email.service.js";
import type {
  RegisterInput,
  LoginInput,
  RequestPasswordResetInput,
  ResetPasswordInput,
} from "../validation/auth.schemas.js";

function createToken(userId: number): string {
  return jwt.sign(
    { sub: String(userId) },
    env.JWT_SECRET,
    { expiresIn: 3600 },
  );
}

function publicUser(user: {
  id: number;
  name: string;
  email: string;
  role: string;
}) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export async function registerUser(input: RegisterInput) {
  const existingUser = await findUserByEmail(input.email);

  if (existingUser) {
    throw new HttpError(409, "EMAIL_ALREADY_EXISTS", "Email is already registered.");
  }

  const passwordHash = await bcrypt.hash(input.password, 12);

  const user = await createUser({
    name: input.name,
    email: input.email,
    passwordHash,
  });

  return {
    user: publicUser(user),
    token: createToken(user.id),
  };
}

export async function loginUser(input: LoginInput) {
  const user = await findUserByEmail(input.email);

  if (!user) {
    throw new HttpError(401, "INVALID_CREDENTIALS", "Email or password is incorrect.");
  }

  const passwordMatches = await bcrypt.compare(
    input.password,
    user.passwordHash,
  );

  if (!passwordMatches) {
    throw new HttpError(401, "INVALID_CREDENTIALS", "Email or password is incorrect.");
  }

  return {
    user: publicUser(user),
    token: createToken(user.id),
  };
}

export async function requestPasswordReset(
  input: RequestPasswordResetInput,
): Promise<void> {
  assertPasswordResetEmailConfigured();

  const user = await findUserByEmail(input.email);
  if (!user) {
    return;
  }

  const token = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
  await createPasswordResetToken({
    userId: user.id,
    tokenHash,
    expiresAt,
  });

  const resetUrl = new URL("/reset-password", env.CORS_ORIGIN);
  resetUrl.searchParams.set("token", token);

  try {
    await sendPasswordResetEmail(user.email, resetUrl.toString());
  } catch (error) {
    await deletePasswordResetToken(tokenHash);
    throw error;
  }
}

export async function resetPassword(input: ResetPasswordInput): Promise<void> {
  const tokenHash = createHash("sha256").update(input.token).digest("hex");
  const passwordHash = await bcrypt.hash(input.password, 12);
  const consumed = await consumePasswordResetToken({
    tokenHash,
    passwordHash,
    now: new Date(),
  });

  if (!consumed) {
    throw new HttpError(
      400,
      "INVALID_OR_EXPIRED_RESET_TOKEN",
      "This password reset link is invalid or has expired. Request a new link.",
    );
  }
}
