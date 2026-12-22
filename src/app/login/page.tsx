
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import {
  Leaf,
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  ShoppingBasket,
  ShieldCheck,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { getDashboardPathForRole } from "@/lib/auth-utils";
import { showToast } from "@/lib/toast";

export default function LoginPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  useEffect(() => {
    const handleGoogleCallback = async () => {
      const params = new URLSearchParams(window.location.search);

      if (params.get("google") !== "success") return;

      setIsGoogleSubmitting(true);
      setSuccessMessage("Google login successful. Redirecting...");

      try {
        const sessionResult = await authClient.getSession();

        if (sessionResult.error || !sessionResult.data?.user) {
          const message =
            "Unable to retrieve your account. Please try again.";

          setError(message);
          setSuccessMessage("");
          setIsGoogleSubmitting(false);
          showToast.error("Google sign-in failed", message);
          return;
        }

        const role = (
          sessionResult.data.user as { role?: string }
        ).role;

        showToast.success(
          "Logged in successfully",
          "Redirecting to your dashboard..."
        );

        router.replace(getDashboardPathForRole(role));
        router.refresh();
      } catch {
        const message = "Something went wrong after Google login.";

        setError(message);
        setSuccessMessage("");
        setIsGoogleSubmitting(false);
        showToast.error("Google sign-in failed", message);
      }
    };

    void handleGoogleCallback();
  }, [router]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccessMessage("");

    const email = formData.email.trim().toLowerCase();
    const password = formData.password;

    if (!email || !password) {
      const message = "Email and password are required.";

      setError(message);
      showToast.warning("Missing information", message);
      return;
    }

    setIsSubmitting(true);

    try {
      const { data, error: signInError } = await authClient.signIn.email({
        email,
        password,
        rememberMe,
      });

      if (signInError) {
        const message =
          signInError.message || "Invalid email or password.";

        setError(message);
        showToast.error("Login failed", message);
        return;
      }

      const sessionResult = await authClient.getSession();

      const role =
        (sessionResult.data?.user as { role?: string } | undefined)?.role ??
        (data?.user as { role?: string } | undefined)?.role;

      setSuccessMessage("Login successful. Redirecting...");

      showToast.success(
        "Logged in successfully",
        "Redirecting to your dashboard..."
      );

      router.push(getDashboardPathForRole(role));
      router.refresh();
    } catch {
      const message =
        "Something went wrong while signing in. Please try again.";

      setError(message);
      showToast.error("Login failed", message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    setSuccessMessage("");
    setIsGoogleSubmitting(true);

    try {
      const { error: googleError } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/login?google=success",
        errorCallbackURL: "/login",
      });

      if (googleError) {
        const message =
          googleError.message || "Google login failed. Please try again.";

        setError(message);
        setIsGoogleSubmitting(false);
        showToast.error("Google sign-in failed", message);
      } else {
        showToast.info(
          "Redirecting to Google",
          "Complete sign-in to continue."
        );
      }
    } catch {
      const message =
        "Something went wrong with Google login. Please try again.";

      setError(message);
      setIsGoogleSubmitting(false);
      showToast.error("Google sign-in failed", message);
    }
  };

  const inputClass =
    "h-11 w-full rounded-xl border border-gray-200 bg-white pl-11 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-green-600 focus:ring-4 focus:ring-green-600/10";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f8f3] px-3 py-4 sm:px-6 sm:py-8">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-lg shadow-green-950/5 md:grid-cols-2 md:rounded-3xl">

        {/* Desktop Visual Section */}
        <section className="relative hidden overflow-hidden bg-[#123b20] p-10 text-white md:flex md:flex-col md:justify-between lg:p-12">
          <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-green-400/10" />
          <div className="absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-lime-300/10" />

          <Link href="/" className="relative z-10 flex items-center gap-2">
            <div className="rounded-xl bg-white p-2 text-green-800">
              <Leaf size={24} />
            </div>

            <span className="text-2xl font-bold tracking-tight">
              Green<span className="text-lime-400">Basket</span>
            </span>
          </Link>

          <div className="relative z-10 my-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-green-100">
              <ShieldCheck size={15} />
              Welcome Back
            </span>

            <h1 className="mt-5 text-4xl font-bold leading-tight lg:text-5xl">
              Good food,
              <span className="block text-lime-400">good mood.</span>
            </h1>

            <p className="mt-5 max-w-sm text-sm leading-7 text-green-100/75 lg:text-base">
              Your favorite fresh groceries are just a few clicks away.
              Sign in to continue your shopping journey with GreenBasket.
            </p>

            <div className="relative mt-10 flex h-52 items-center justify-center">
              <div className="absolute h-48 w-48 rounded-full bg-lime-400/10" />

              <div className="relative flex h-40 w-40 items-center justify-center rounded-[35px] border border-white/15 bg-white/10 backdrop-blur-sm">
                <ShoppingBasket
                  size={85}
                  strokeWidth={1.2}
                  className="text-lime-300"
                />

                <div className="absolute -right-5 top-2 rounded-xl bg-white p-3 text-green-700 shadow-lg">
                  <Leaf size={22} />
                </div>

                <div className="absolute -bottom-4 -left-5 rounded-xl bg-lime-400 p-3 text-green-950 shadow-lg">
                  <ShieldCheck size={22} />
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 flex items-center gap-3 border-t border-white/15 pt-5 text-xs text-green-100/70">
            <ShieldCheck size={17} className="text-lime-400" />
            Fresh products. Trusted stores. Easy shopping.
          </div>
        </section>

        {/* Login Section */}
        <section className="flex items-center justify-center px-5 py-7 sm:px-10 sm:py-10 md:px-8 lg:px-12">
          <div className="mx-auto w-full max-w-[370px]">

            {/* Brand Logo */}
            <Link
              href="/"
              className="mb-8 flex items-center justify-center gap-2 md:mb-7"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-100 text-green-700">
                <Leaf size={21} />
              </div>

              <span className="text-xl font-bold tracking-tight text-[#123b20]">
                Green<span className="text-green-600">Basket</span>
              </span>
            </Link>

            {/* Heading */}
            <div className="mb-7 text-center md:mb-6 md:text-left">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-[11px] font-semibold text-green-700">
                <ShieldCheck size={13} />
                Welcome Back
              </span>

              <h2 className="mt-3 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                Sign in to your account
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Welcome back! Please enter your details.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    id="email"
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        email: e.target.value,
                      })
                    }
                    className={inputClass}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Password
                </label>

                <div className="relative">
                  <Lock
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        password: e.target.value,
                      })
                    }
                    className={`${inputClass} pr-11`}
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-green-700"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>
              </div>

              {/* Remember & Forgot Password */}
              <div className="flex items-center justify-between gap-2 pt-1">
                <label className="flex cursor-pointer items-center gap-2 text-xs text-gray-600 sm:text-sm">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded accent-green-700"
                  />
                  Remember me
                </label>

                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold text-green-700 transition hover:text-green-900 sm:text-sm"
                >
                  Forgot Password?
                </Link>
              </div>

              {/* Error */}
              {error && (
                <p className="rounded-xl border border-red-100 bg-red-50 px-3 py-2.5 text-xs text-red-600">
                  {error}
                </p>
              )}

              {/* Success */}
              {successMessage && (
                <p className="rounded-xl border border-green-100 bg-green-50 px-3 py-2.5 text-xs text-green-700">
                  {successMessage}
                </p>
              )}

              {/* Login Button */}
              <button
                type="submit"
                disabled={isSubmitting || isGoogleSubmitting}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#176b35] text-sm font-semibold text-white shadow-md shadow-green-900/10 transition hover:bg-[#12552a] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Signing In..." : "Sign In"}
                {!isSubmitting && <ArrowRight size={17} />}
              </button>
            </form>

            {/* Divider */}
            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-gray-200" />
              <span className="text-[10px] font-medium tracking-wider text-gray-400">
                OR CONTINUE WITH
              </span>
              <div className="h-px flex-1 bg-gray-200" />
            </div>

            {/* Google Login */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isGoogleSubmitting || isSubmitting}
              className="flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-700 transition hover:border-gray-300 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <svg viewBox="0 0 48 48" className="h-[18px] w-[18px]">
                <path
                  fill="#EA4335"
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
                />
                <path
                  fill="#4285F4"
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.74 7.18l7.35 5.7c4.29-3.96 7.43-9.8 7.43-17.35Z"
                />
                <path
                  fill="#FBBC05"
                  d="M10.54 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.98-6.19Z"
                />
                <path
                  fill="#34A853"
                  d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.35-5.7c-2.04 1.37-4.65 2.18-8.56 2.18-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 43.62 14.62 48 24 48Z"
                />
              </svg>

              {isGoogleSubmitting
                ? "Connecting to Google..."
                : "Continue with Google"}
            </button>

            {/* Register Link */}
            <p className="mt-7 text-center text-sm text-gray-500">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-semibold text-green-700 transition hover:text-green-900"
              >
                Create Account
              </Link>
            </p>

            {/* Footer */}
            <div className="mt-6 flex items-center justify-center gap-1.5 text-[11px] text-gray-400">
              <ShieldCheck size={13} />
              Secure access to your GreenBasket account.
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
