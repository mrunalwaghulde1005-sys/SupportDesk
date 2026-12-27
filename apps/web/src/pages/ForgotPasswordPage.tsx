import { useState, type ReactElement } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { Link } from "react-router-dom";
import { requestPasswordReset } from "../features/auth/api/auth-api";
import { ApiClientError } from "../lib/api-client";

interface ForgotPasswordForm {
  email: string;
}

export default function ForgotPasswordPage(): ReactElement {
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<ForgotPasswordForm>();

  const onSubmit: SubmitHandler<ForgotPasswordForm> = async ({ email }) => {
    setSubmitError(null);
    try {
      await requestPasswordReset(email);
      setSubmitted(true);
    } catch (error) {
      setSubmitError(
        error instanceof ApiClientError
          ? error.message
          : "We could not send a reset link. Please try again.",
      );
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 sm:px-6">
      <section className="w-full max-w-lg rounded-3xl bg-white p-8 shadow-2xl shadow-slate-950/25 sm:p-12">
        <Link className="text-sm font-semibold text-indigo-700 hover:underline" to="/login">
          &larr; Back to sign in
        </Link>
        <p className="mt-10 text-sm font-semibold uppercase tracking-[0.16em] text-indigo-700">
          Account recovery
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
          Forgot your password?
        </h1>
        {submitted ? (
          <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-6 text-emerald-900" role="status">
            If an account exists for that email, a password reset link has been sent. Check your inbox.
          </p>
        ) : (
          <>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Enter your account email and we’ll send you a link to choose a new password.
            </p>
            <form className="mt-8 space-y-5" noValidate onSubmit={handleSubmit(onSubmit)}>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-800" htmlFor="email">
                  Email address
                </label>
                <input
                  autoComplete="email"
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 disabled:bg-slate-100"
                  id="email"
                  type="email"
                  {...register("email", {
                    setValueAs: (value: unknown) =>
                      typeof value === "string" ? value.trim() : value,
                    required: "Email is required.",
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: "Enter a valid email address.",
                    },
                  })}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "email-error" : undefined}
                  disabled={isSubmitting}
                />
                {errors.email && (
                  <p className="mt-2 text-sm text-red-700" id="email-error" role="alert">
                    {errors.email.message}
                  </p>
                )}
              </div>
              {submitError && (
                <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
                  {submitError}
                </p>
              )}
              <button
                className="flex w-full items-center justify-center rounded-xl bg-indigo-700 px-4 py-3 font-semibold text-white transition hover:bg-indigo-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={isSubmitting}
                type="submit"
              >
                {isSubmitting ? "Sending link..." : "Send reset link"}
              </button>
            </form>
          </>
        )}
      </section>
    </main>
  );
}
