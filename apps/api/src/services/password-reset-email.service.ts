import { env } from "../config/env.js";
import { HttpError } from "../http/errors.js";

function getEmailConfiguration(): { apiKey: string; from: string } {
  const { RESEND_API_KEY, PASSWORD_RESET_FROM_EMAIL } = env;
  if (!RESEND_API_KEY || !PASSWORD_RESET_FROM_EMAIL) {
    throw new HttpError(
      503,
      "EMAIL_DELIVERY_UNAVAILABLE",
      "Password reset email is not configured.",
    );
  }

  return { apiKey: RESEND_API_KEY, from: PASSWORD_RESET_FROM_EMAIL };
}

export function assertPasswordResetEmailConfigured(): void {
  getEmailConfiguration();
}

export async function sendPasswordResetEmail(
  email: string,
  resetUrl: string,
): Promise<void> {
  const { apiKey, from } = getEmailConfiguration();

  let response: Response;
  try {
    response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [email],
        subject: "Reset your SupportDesk password",
        text: `We received a request to reset your SupportDesk password. Use this link within one hour: ${resetUrl}\n\nIf you did not request this, you can ignore this email.`,
        html: `<p>We received a request to reset your SupportDesk password.</p><p><a href="${resetUrl}">Reset your password</a></p><p>This link expires in one hour. If you did not request this, you can ignore this email.</p>`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new HttpError(
      503,
      "EMAIL_DELIVERY_UNAVAILABLE",
      "Password reset email could not be sent. Please try again later.",
    );
  }

  if (!response.ok) {
    throw new HttpError(
      503,
      "EMAIL_DELIVERY_UNAVAILABLE",
      "Password reset email could not be sent. Please try again later.",
    );
  }
}
