"use client";

import { useSignIn, useUser } from "@clerk/nextjs";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";

type VerificationMode = "device-trust" | "mfa" | null;
type MfaMethod = "phone_code" | "totp" | "backup_code";

const LoginPage = () => {
  const { isLoaded, isSignedIn, user } = useUser();
  const { signIn, errors, fetchStatus } = useSignIn();

  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");

  const [verificationMode, setVerificationMode] =
    useState<VerificationMode>(null);

  const [mfaMethod, setMfaMethod] = useState<MfaMethod>("totp");

  const [formError, setFormError] = useState<string | null>(null);

  const isLoading = fetchStatus === "fetching";

  useEffect(() => {
    const role = user?.publicMetadata?.role;

    if (isLoaded && isSignedIn && typeof role === "string" && role.trim()) {
      router.replace(`/${role}`);
    }
  }, [isLoaded, isSignedIn, user, router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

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

    try {
      let verificationError: string | null = null;

      if (verificationMode === "device-trust") {
        const { error } = await signIn.mfa.verifyEmailCode({ code });

        verificationError = error?.message ?? null;
      } else if (verificationMode === "mfa") {
        if (mfaMethod === "phone_code") {
          const { error } = await signIn.mfa.verifyPhoneCode({ code });

          verificationError = error?.message ?? null;
        } else if (mfaMethod === "totp") {
          const { error } = await signIn.mfa.verifyTOTP({ code });

          verificationError = error?.message ?? null;
        } else {
          const { error } = await signIn.mfa.verifyBackupCode({ code });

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
    setFormError(null);

    try {
      if (verificationMode === "device-trust") {
        const { error } = await signIn.mfa.sendEmailCode();

        if (error) {
          setFormError("Kode verifikasi gagal dikirim. Silakan coba kembali.");
        }
      } else if (mfaMethod === "phone_code") {
        const { error } = await signIn.mfa.sendPhoneCode();

        if (error) {
          setFormError("Kode verifikasi gagal dikirim. Silakan coba kembali.");
        }
      }
    } catch {
      setFormError("Kode verifikasi gagal dikirim. Silakan coba kembali.");
    }
  };

  return (
    <div className="h-screen flex items-center justify-center bg-lamaSkyLight">
      {!isLoaded || isSignedIn ? (
        <div className="mx-4 flex w-fit max-w-[calc(100vw-2rem)] items-center gap-5 rounded-2xl border border-slate-100 bg-white p-5 shadow-xl shadow-slate-200/60 sm:p-6">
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
            <span className="h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-sky-500" />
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
        // Verification Screen
        <form
          onSubmit={handleVerify}
          className="bg-white p-12 rounded-md shadow-2xl flex flex-col gap-4 w-full max-w-md"
        >
          <Image
            src="/widyaloka-logo-horizontal.png"
            alt="Logo Widyaloka"
            width={2812}
            height={800}
            className="h-8 w-auto self-start object-contain"
          />
          <h1 className="text-xl font-bold">Verifikasi akun</h1>

          <p className="text-sm text-gray-500">
            {verificationMode === "device-trust"
              ? "Masukkan kode verifikasi yang dikirim ke email Anda."
              : mfaMethod === "totp"
                ? "Masukkan kode dari aplikasi autentikator."
                : mfaMethod === "phone_code"
                  ? "Masukkan kode verifikasi yang dikirim melalui SMS."
                  : "Masukkan kode pemulihan akun Anda."}
          </p>

          <input
            type="text"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            autoComplete="one-time-code"
            required
            className="p-3 rounded-md ring-1 ring-gray-300"
            placeholder="Kode verifikasi"
          />

          {formError && <p className="text-xs text-red-400">{formError}</p>}

          <button
            type="submit"
            disabled={isLoading}
            className="bg-blue-500 text-white text-wrap rounded-md text-sm p-3 disabled:opacity-50"
          >
            {isLoading ? "Memverifikasi..." : "Verifikasi"}
          </button>

          {(verificationMode === "device-trust" ||
            mfaMethod === "phone_code") && (
            <button
              type="button"
              onClick={handleResendCode}
              disabled={isLoading}
              className="text-sm text-blue-500"
            >
              Kirim ulang kode
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              signIn.reset();
              setVerificationMode(null);
              setCode("");
              setFormError(null);
            }}
            className="text-sm text-gray-500"
          >
            Kembali ke halaman masuk
          </button>
        </form>
      ) : (
        // Login screen
        <form
          onSubmit={handleSubmit}
          className="bg-white p-10 sm:p-12 rounded-xl shadow-2xl flex flex-col gap-3 w-full max-w-md"
        >
          <div className="flex flex-col items-center gap-1.5 pb-2 text-center">
            <Image
              src="/widyaloka-logo.png"
              alt="Logo Widyaloka"
              width={2000}
              height={1920}
              className="h-28 w-auto object-contain"
              priority
            />
            <h1 className="sr-only">Widyaloka</h1>
            <h2 className="text-sm text-gray-500">Masuk ke akun Anda</h2>
          </div>

          {formError && <p className="text-sm text-red-400">{formError}</p>}

          <div className="flex flex-col gap-2">
            <label htmlFor="username" className="text-xs text-gray-500">
              Nama pengguna
            </label>

            <input
              id="username"
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoCapitalize="username"
              required
              className="p-2 rounded-md ring-1 ring-gray-300"
              placeholder="Masukkan nama pengguna"
            />

            {errors.fields.identifier && (
              <p className="text-xs text-red-400">
                Nama pengguna tidak valid atau belum terdaftar.
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="password" className="text-xs text-gray-500">
              Kata sandi
            </label>

            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
              className="p-2 rounded-md ring-1 ring-gray-300"
              placeholder="Masukkan kata sandi"
            />

            {errors.fields.password && (
              <p className="text-xs text-red-400">
                Kata sandi yang dimasukkan tidak sesuai.
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="bg-blue-500 text-white my-1 rounded-md text-sm p-[10px] disabled:opacity-50"
          >
            {isLoading ? "Sedang masuk..." : "Masuk"}
          </button>
        </form>
      )}
    </div>
  );
};

export default LoginPage;
