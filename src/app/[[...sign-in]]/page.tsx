"use client";

import { useSignIn, useUser } from "@clerk/nextjs";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

type VerificationMode = "device-trust" | "mfa" | null;
type MfaMethod = "phone_code" | "totp" | "backup_code";

const RESEND_COOLDOWN_SECONDS = 30;

const LoginPage = () => {
  const { isLoaded, isSignedIn, user } = useUser();
  const { signIn, errors, fetchStatus } = useSignIn();

  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState("");

  const [verificationMode, setVerificationMode] =
    useState<VerificationMode>(null);

  const [mfaMethod, setMfaMethod] = useState<MfaMethod>("totp");

  const [formError, setFormError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  const isLoading = fetchStatus === "fetching";

  useEffect(() => {
    const role = user?.publicMetadata?.role;

    if (isLoaded && isSignedIn && typeof role === "string" && role.trim()) {
      router.replace(`/${role}`);
    }
  }, [isLoaded, isSignedIn, user, router]);

  useEffect(() => {
    if (resendCooldown <= 0) return;

    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setStatusMessage(null);

    try {
      const { error } = await signIn.password({
        identifier: username.trim(),
        password,
      });

      if (error) {
        setFormError("Nama pengguna atau kata sandi tidak sesuai.");
        return;
      }

      if (signIn.status === "complete") {
        await signIn.finalize();
        return;
      }

      if (signIn.status === "needs_client_trust") {
        const emailCodeFactor = signIn.supportedSecondFactors?.find(
          (factor) => factor.strategy === "email_code",
        );

        if (!emailCodeFactor) {
          setFormError("Metode verifikasi perangkat belum didukung.");
          return;
        }

        const { error: sendError } = await signIn.mfa.sendEmailCode();

        if (sendError) {
          setFormError("Kode verifikasi gagal dikirim. Silakan coba kembali.");
          return;
        }

        setVerificationMode("device-trust");
        setStatusMessage("Kode verifikasi telah dikirim ke email terdaftar Anda.");
        setResendCooldown(RESEND_COOLDOWN_SECONDS);
        return;
      }

      if (signIn.status === "needs_second_factor") {
        const factors = signIn.supportedSecondFactors ?? [];

        if (factors.some((factor) => factor.strategy === "totp")) {
          setMfaMethod("totp");
        } else if (factors.some((factor) => factor.strategy === "phone_code")) {
          const { error: sendError } = await signIn.mfa.sendPhoneCode();

          if (sendError) {
            setFormError("Kode verifikasi gagal dikirim. Silakan coba kembali.");
            return;
          }

          setMfaMethod("phone_code");
          setStatusMessage("Kode verifikasi telah dikirim melalui SMS.");
          setResendCooldown(RESEND_COOLDOWN_SECONDS);
        } else if (
          factors.some((factor) => factor.strategy === "backup_code")
        ) {
          setMfaMethod("backup_code");
        } else {
          setFormError(
            "Metode verifikasi dua langkah untuk akun ini belum didukung.",
          );
          return;
        }

        setVerificationMode("mfa");
        return;
      }

      setFormError("Proses masuk belum selesai. Silakan coba kembali.");
    } catch {
      setFormError("Terjadi kesalahan saat masuk. Silakan coba kembali.");
    }
  };

  const handleVerify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setStatusMessage(null);

    try {
      let verificationError: string | null = null;
      const trimmedCode = code.trim();

      if (verificationMode === "device-trust") {
        const { error } = await signIn.mfa.verifyEmailCode({
          code: trimmedCode,
        });

        verificationError = error?.message ?? null;
      } else if (verificationMode === "mfa") {
        if (mfaMethod === "phone_code") {
          const { error } = await signIn.mfa.verifyPhoneCode({
            code: trimmedCode,
          });

          verificationError = error?.message ?? null;
        } else if (mfaMethod === "totp") {
          const { error } = await signIn.mfa.verifyTOTP({
            code: trimmedCode,
          });

          verificationError = error?.message ?? null;
        } else {
          const { error } = await signIn.mfa.verifyBackupCode({
            code: trimmedCode,
          });

          verificationError = error?.message ?? null;
        }
      }

      if (verificationError) {
        setFormError("Kode verifikasi tidak valid atau sudah kedaluwarsa.");
        return;
      }

      if (signIn.status === "complete") {
        await signIn.finalize();
        return;
      }

      setFormError("Verifikasi belum selesai. Silakan coba kembali.");
    } catch {
      setFormError("Verifikasi gagal. Silakan coba kembali.");
    }
  };

  const handleResendCode = async () => {
    if (resendCooldown > 0 || isLoading) return;

    setFormError(null);
    setStatusMessage(null);

    try {
      if (verificationMode === "device-trust") {
        const { error } = await signIn.mfa.sendEmailCode();

        if (error) {
          setFormError("Kode verifikasi gagal dikirim. Silakan coba kembali.");
          return;
        }

        setStatusMessage("Kode verifikasi baru telah dikirim ke email Anda.");
        setResendCooldown(RESEND_COOLDOWN_SECONDS);
      } else if (mfaMethod === "phone_code") {
        const { error } = await signIn.mfa.sendPhoneCode();

        if (error) {
          setFormError("Kode verifikasi gagal dikirim. Silakan coba kembali.");
          return;
        }

        setStatusMessage("Kode verifikasi baru telah dikirim melalui SMS.");
        setResendCooldown(RESEND_COOLDOWN_SECONDS);
      }
    } catch {
      setFormError("Kode verifikasi gagal dikirim. Silakan coba kembali.");
    }
  };

  const isEmailVerification = verificationMode === "device-trust";
  const isNumericOtp =
    isEmailVerification || mfaMethod === "phone_code" || mfaMethod === "totp";

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-lamaSkyLight via-white to-lamaPurpleLight px-4 py-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 size-80 rounded-full bg-lamaSky/40 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -right-24 size-96 rounded-full bg-lamaPurple/35 blur-3xl"
      />

      {!isLoaded || isSignedIn ? (
        <div className="relative mx-4 flex w-fit max-w-[calc(100vw-2rem)] items-center gap-5 rounded-2xl border border-slate-200/80 bg-white/95 p-5 shadow-xl shadow-slate-900/5 backdrop-blur-sm sm:p-6">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-sky-50 p-2 ring-1 ring-sky-100">
            <Image
              src="/widyaloka-icon.png"
              alt="Logo Widyaloka"
              width={1024}
              height={1024}
              className="h-9 w-9 object-contain"
              priority
            />
          </div>

          <div className="flex min-w-0 items-center gap-3">
            <span className="h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-indigo-500" />
            <h3 className="text-base font-semibold leading-6 tracking-tight text-slate-800 sm:text-lg">
              {!isLoaded
                ? "Memeriksa sesi"
                : typeof user?.publicMetadata?.role === "string" &&
                    user.publicMetadata.role.trim()
                  ? "Mengarahkan ke dashboard"
                  : "Peran akun belum ditetapkan"}
            </h3>
          </div>
        </div>
      ) : verificationMode ? (
        // Verification Screen (Device Trust Email Code / MFA)
        <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white/95 shadow-2xl shadow-slate-900/10 ring-1 ring-slate-200/80 backdrop-blur-sm">
          <div
            aria-hidden="true"
            className="h-1.5 w-full bg-gradient-to-r from-indigo-600 via-sky-500 to-cyan-400"
          />

          <form
            onSubmit={handleVerify}
            className="flex flex-col gap-5 p-8 sm:p-10"
          >
            <Image
              src="/widyaloka-logo-horizontal.png"
              alt="Logo Widyaloka"
              width={2812}
              height={800}
              className="h-7 w-auto self-start object-contain"
            />

            <div className="flex items-start gap-3.5 rounded-2xl border border-indigo-100/90 bg-gradient-to-br from-indigo-50/80 via-sky-50/50 to-white p-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm ring-1 ring-indigo-100">
                {isEmailVerification ? (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.8}
                    className="size-5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75"
                    />
                  </svg>
                ) : (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.8}
                    className="size-5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z"
                    />
                  </svg>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <h1 className="text-lg font-bold tracking-tight text-slate-900">
                  {isEmailVerification
                    ? "Cek email Anda"
                    : "Verifikasi keamanan"}
                </h1>
                <p className="text-xs leading-relaxed text-slate-600">
                  {isEmailVerification
                    ? "Kami mendeteksi perangkat baru. Masukkan 6 digit kode verifikasi yang dikirim ke email terdaftar Anda."
                    : mfaMethod === "totp"
                      ? "Masukkan kode 6 digit dari aplikasi autentikator Anda."
                      : mfaMethod === "phone_code"
                        ? "Masukkan kode verifikasi yang dikirim melalui SMS."
                        : "Masukkan kode pemulihan akun Anda."}
                </p>
              </div>
            </div>

            {statusMessage && !formError && (
              <div
                role="status"
                aria-live="polite"
                className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/85 px-3.5 py-2.5 text-xs font-medium text-emerald-800"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="mt-0.5 size-4 shrink-0 text-emerald-600"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>{statusMessage}</span>
              </div>
            )}

            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50/90 px-3.5 py-2.5 text-xs font-medium text-rose-700"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="mt-0.5 size-4 shrink-0 text-rose-500"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM8.28 7.22a.75.75 0 0 0-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 1 0 1.06 1.06L10 11.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L11.06 10l1.72-1.72a.75.75 0 0 0-1.06-1.06L10 8.94 8.28 7.22Z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>{formError}</span>
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="verification-code"
                className="text-xs font-semibold tracking-tight text-slate-700"
              >
                Kode verifikasi
              </label>
              <input
                id="verification-code"
                type="text"
                inputMode={isNumericOtp ? "numeric" : "text"}
                autoComplete="one-time-code"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                maxLength={isNumericOtp ? 6 : 24}
                enterKeyHint="done"
                value={code}
                onChange={(event) =>
                  setCode(
                    isNumericOtp
                      ? event.target.value.replace(/\D/g, "").slice(0, 6)
                      : event.target.value,
                  )
                }
                aria-describedby="verification-code-help"
                aria-invalid={Boolean(formError) || undefined}
                required
                className={`w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3.5 text-slate-900 shadow-sm transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/15 aria-[invalid=true]:border-rose-400 aria-[invalid=true]:bg-rose-50/30 ${
                  isNumericOtp
                    ? "text-center font-mono text-2xl font-bold tracking-[0.45em]"
                    : "text-sm font-medium"
                }`}
                placeholder={isNumericOtp ? "000000" : "Masukkan kode pemulihan"}
              />
              <p
                id="verification-code-help"
                className="text-[11px] text-slate-400"
              >
                {isEmailVerification
                  ? "Tidak melihat email? Periksa folder Spam atau Promosi di Gmail Anda."
                  : "Anda dapat menempelkan (paste) kode secara langsung."}
              </p>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 transition-all hover:from-indigo-700 hover:to-sky-700 hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-indigo-500/25 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-60"
            >
              {isLoading ? "Memverifikasi..." : "Verifikasi & Masuk"}
            </button>

            <div className="flex flex-col items-center gap-2 border-t border-slate-100 pt-4 text-xs">
              {(isEmailVerification || mfaMethod === "phone_code") && (
                <button
                  type="button"
                  onClick={handleResendCode}
                  disabled={isLoading || resendCooldown > 0}
                  className="font-semibold text-indigo-600 transition-colors hover:text-indigo-700 disabled:cursor-not-allowed disabled:text-slate-400"
                >
                  {resendCooldown > 0
                    ? `Kirim ulang kode (${resendCooldown} dtk)`
                    : "Kirim ulang kode verifikasi"}
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  signIn.reset();
                  setVerificationMode(null);
                  setCode("");
                  setFormError(null);
                  setStatusMessage(null);
                  setResendCooldown(0);
                }}
                className="font-medium text-slate-500 transition-colors hover:text-slate-800"
              >
                Kembali ke halaman masuk
              </button>
            </div>
          </form>
        </div>
      ) : (
        // Login Screen
        <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white/95 shadow-2xl shadow-slate-900/10 ring-1 ring-slate-200/80 backdrop-blur-sm">
          <div
            aria-hidden="true"
            className="h-1.5 w-full bg-gradient-to-r from-indigo-600 via-sky-500 to-cyan-400"
          />

          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-4 p-8 sm:p-10"
          >
            <div className="flex flex-col items-center gap-1.5 pb-2 text-center">
              <Image
                src="/widyaloka-logo.png"
                alt="Logo Widyaloka"
                width={2000}
                height={1920}
                className="h-24 w-auto object-contain"
                priority
              />
              <h1 className="sr-only">Widyaloka</h1>
              <p className="text-xs font-medium text-slate-500">
                Masuk ke portal sistem manajemen sekolah
              </p>
            </div>

            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50/90 px-3.5 py-2.5 text-xs font-medium text-rose-700"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="mt-0.5 size-4 shrink-0 text-rose-500"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM8.28 7.22a.75.75 0 0 0-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 1 0 1.06 1.06L10 11.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L11.06 10l1.72-1.72a.75.75 0 0 0-1.06-1.06L10 8.94 8.28 7.22Z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>{formError}</span>
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="username"
                className="text-xs font-semibold tracking-tight text-slate-700"
              >
                Email atau nama pengguna
              </label>

              <input
                id="username"
                type="text"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                autoComplete="username"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                enterKeyHint="next"
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 shadow-sm transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/15"
                placeholder="Masukkan email atau nama pengguna"
              />

              {errors.fields.identifier && (
                <p className="text-xs font-medium text-rose-600">
                  Email atau nama pengguna tidak valid atau belum terdaftar.
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="password"
                className="text-xs font-semibold tracking-tight text-slate-700"
              >
                Kata sandi
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  enterKeyHint="done"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-3.5 pr-11 text-sm text-slate-800 shadow-sm transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/15"
                  placeholder="Masukkan kata sandi"
                />
                <button
                  type="button"
                  aria-pressed={showPassword}
                  aria-label={
                    showPassword
                      ? "Sembunyikan kata sandi"
                      : "Tampilkan kata sandi"
                  }
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 transition-colors hover:text-slate-700 focus:outline-none"
                >
                  {showPassword ? (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.8}
                      className="size-4"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88"
                      />
                    </svg>
                  ) : (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.8}
                      className="size-4"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
                      />
                    </svg>
                  )}
                </button>
              </div>

              {errors.fields.password && (
                <p className="text-xs font-medium text-rose-600">
                  Kata sandi yang dimasukkan tidak sesuai.
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 transition-all hover:from-indigo-700 hover:to-sky-700 hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-indigo-500/25 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-60"
            >
              {isLoading ? "Sedang masuk..." : "Masuk"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default LoginPage;
