import { useState, type ReactElement } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { resetPassword } from "../features/auth/api/auth-api";
import { ApiClientError } from "../lib/api-client";

interface ResetPasswordForm {
  password: string;
  confirmPassword: string;
}

export default function ResetPasswordPage(): ReactElement {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    watch,
  } = useForm<ResetPasswordForm>();
  const token = searchParams.get("token");

  const onSubmit: SubmitHandler<ResetPasswordForm> = async ({ password }) => {
    if (!token) {
      return;
    }
    setSubmitError(null);
    try {
      await resetPassword(token, password);
      navigate("/login?passwordReset=success", { replace: true });
    } catch (error) {
      setSubmitError(
        error instanceof ApiClientError
          ? error.message
          : "Your password could not be reset. Please request a new link.",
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
          Set a new password
        </h1>
        {!token ? (
          <p className="mt-4 text-sm leading-6 text-slate-600">
            This reset link is missing or incomplete.{" "}
            <Link className="font-semibold text-indigo-700 hover:underline" to="/forgot-password">
              Request a new link
            </Link>
            .
          </p>
        ) : (
          <>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Choose a new password with at least 8 characters.
            </p>
            <form className="mt-8 space-y-5" noValidate onSubmit={handleSubmit(onSubmit)}>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-800" htmlFor="password">
                  New password
                </label>
                <input
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 disabled:bg-slate-100"
                  id="password"
                  type="password"
                  {...register("password", {
                    required: "Password is required.",
                    minLength: {
                      value: 8,
                      message: "Password must be at least 8 characters.",
                    },
                  })}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? "password-error" : undefined}
                  disabled={isSubmitting}
                />
                {errors.password && (
                  <p className="mt-2 text-sm text-red-700" id="password-error" role="alert">
                    {errors.password.message}
                  </p>
                )}
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-800" htmlFor="confirmPassword">
                  Confirm new password
                </label>
                <input
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-100 disabled:bg-slate-100"
                  id="confirmPassword"
                  type="password"
                  {...register("confirmPassword", {
                    required: "Please confirm your password.",
                    validate: (value) =>
                      value === watch("password") || "Passwords do not match.",
                  })}
                  aria-invalid={Boolean(errors.confirmPassword)}
                  aria-describedby={
                    errors.confirmPassword ? "confirm-password-error" : undefined
                  }
                  disabled={isSubmitting}
                />
                {errors.confirmPassword && (
                  <p className="mt-2 text-sm text-red-700" id="confirm-password-error" role="alert">
                    {errors.confirmPassword.message}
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
                {isSubmitting ? "Updating password..." : "Reset password"}
              </button>
            </form>
          </>
        )}
      </section>
    </main>
  );
}
