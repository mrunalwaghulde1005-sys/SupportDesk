const { env } = require("../src/config/env.ts");
const {
  sendPasswordResetEmail,
} = require("../src/services/password-reset-email.service.ts");

describe("password reset email delivery", () => {
  const originalApiKey = env.RESEND_API_KEY;
  const originalFromEmail = env.PASSWORD_RESET_FROM_EMAIL;
  const originalFetch = global.fetch;

  beforeEach(() => {
    env.RESEND_API_KEY = "test-resend-api-key";
    env.PASSWORD_RESET_FROM_EMAIL = "SupportDesk <support@example.com>";
    global.fetch = jest.fn().mockResolvedValue({ ok: true });
  });

  afterEach(() => {
    env.RESEND_API_KEY = originalApiKey;
    env.PASSWORD_RESET_FROM_EMAIL = originalFromEmail;
    global.fetch = originalFetch;
  });

  test("sends reset links through Resend with the configured sender", async () => {
    await sendPasswordResetEmail(
      "customer@example.com",
      "https://support.example.com/reset-password?token=one-time-token",
    );

    expect(global.fetch).toHaveBeenCalledWith(
      "https://api.resend.com/emails",
      expect.objectContaining({
        method: "POST",
        headers: {
          Authorization: "Bearer test-resend-api-key",
          "Content-Type": "application/json",
        },
      }),
    );
    expect(JSON.parse(global.fetch.mock.calls[0][1].body)).toMatchObject({
      from: "SupportDesk <support@example.com>",
      to: ["customer@example.com"],
    });
    expect(JSON.parse(global.fetch.mock.calls[0][1].body).text).toContain(
      "one-time-token",
    );
  });

  test("surfaces missing configuration and delivery failures", async () => {
    env.RESEND_API_KEY = undefined;
    await expect(
      sendPasswordResetEmail("customer@example.com", "https://example.com/reset"),
    ).rejects.toMatchObject({ status: 503, code: "EMAIL_DELIVERY_UNAVAILABLE" });
    expect(global.fetch).not.toHaveBeenCalled();

    env.RESEND_API_KEY = "test-resend-api-key";
    global.fetch.mockResolvedValue({ ok: false, status: 401 });
    await expect(
      sendPasswordResetEmail("customer@example.com", "https://example.com/reset"),
    ).rejects.toMatchObject({ status: 503, code: "EMAIL_DELIVERY_UNAVAILABLE" });

    global.fetch.mockRejectedValue(new Error("network failure"));
    await expect(
      sendPasswordResetEmail("customer@example.com", "https://example.com/reset"),
    ).rejects.toMatchObject({ status: 503, code: "EMAIL_DELIVERY_UNAVAILABLE" });
  });
});
