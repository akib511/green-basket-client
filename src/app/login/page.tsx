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

  // Google OAuth callback-এর পর role অনুযায়ী redirect
  useEffect(() => {
    const handleGoogleCallback = async () => {
      const params = new URLSearchParams(window.location.search);

      if (params.get("google") !== "success") return;

      setIsGoogleSubmitting(true);
      setSuccessMessage("Google login successful. Redirecting...");

      try {
        const sessionResult = await authClient.getSession();

        if (sessionResult.error || !sessionResult.data?.user) {
          setError("Unable to retrieve your account. Please try again.");
          setSuccessMessage("");
          setIsGoogleSubmitting(false);
          return;
        }

        const role = (
          sessionResult.data.user as { role?: string }
        ).role;

        router.replace(getDashboardPathForRole(role));
        router.refresh();
      } catch {
        setError("Something went wrong after Google login.");
        setSuccessMessage("");
        setIsGoogleSubmitting(false);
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
      setError("Email and password are required.");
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
        setError(signInError.message || "Invalid email or password.");
        return;
      }

      const sessionResult = await authClient.getSession();

      const role =
        (sessionResult.data?.user as { role?: string } | undefined)?.role ??
        (data?.user as { role?: string } | undefined)?.role;

      setSuccessMessage("Login successful. Redirecting...");
      router.push(getDashboardPathForRole(role));
      router.refresh();
    } catch {
      setError("Something went wrong while signing in. Please try again.");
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
        setError(googleError.message || "Google login failed. Please try again.");
        setIsGoogleSubmitting(false);
      }
    } catch {
      setError("Something went wrong with Google login. Please try again.");
      setIsGoogleSubmitting(false);
    }
  };

  const inputStyle =
    "w-full rounded-xl border border-gray-200 bg-white py-3.5 pl-11 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-green-600 focus:ring-4 focus:ring-green-600/10";

  return (
    <main className="min-h-screen bg-[#f5f8f3] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto grid min-h-[calc(100vh-64px)] max-w-6xl overflow-hidden rounded-3xl bg-white shadow-xl shadow-green-950/5 lg:grid-cols-2">

        {/* Left Side */}
        <section className="relative hidden overflow-hidden bg-[#123b20] p-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-green-400/10" />
          <div className="absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-lime-300/10" />

          <Link href="/" className="relative z-10 flex items-center gap-2">
            <div className="rounded-xl bg-white p-2 text-green-800">
              <Leaf size={25} />
            </div>

            <span className="text-2xl font-bold tracking-tight">
              Green<span className="text-lime-400">Basket</span>
            </span>
          </Link>

          <div className="relative z-10 my-12">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-green-100">
              <ShieldCheck size={15} />
              Welcome Back
            </span>

            <h1 className="max-w-md text-5xl font-bold leading-tight">
              Good food,
              <span className="block text-lime-400">
                good mood.
              </span>
            </h1>

            <p className="mt-6 max-w-md text-base leading-8 text-green-100/75">
              Your favorite fresh groceries are just a few clicks away.
              Sign in to continue your shopping journey with GreenBasket.
            </p>

            {/* Illustration */}
            <div className="relative mt-12 flex h-64 items-center justify-center">
              <div className="absolute h-56 w-56 rounded-full bg-lime-400/10" />

              <div className="relative flex h-48 w-48 items-center justify-center rounded-[40px] border border-white/15 bg-white/10 backdrop-blur-sm">
                <ShoppingBasket
                  size={100}
                  strokeWidth={1.2}
                  className="text-lime-300"
                />

                <div className="absolute -right-7 top-2 rounded-2xl bg-white p-3 text-green-700 shadow-lg">
                  <Leaf size={25} />
                </div>

                <div className="absolute -bottom-5 -left-7 rounded-2xl bg-lime-400 p-3 text-green-950 shadow-lg">
                  <ShieldCheck size={25} />
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 flex items-center gap-3 border-t border-white/15 pt-6 text-sm text-green-100/70">
            <ShieldCheck size={18} className="text-lime-400" />
            Fresh products. Trusted stores. Easy shopping.
          </div>
        </section>

        {/* Right Side */}
        <section className="flex items-center justify-center px-5 py-12 sm:px-10 lg:px-14">
          <div className="w-full max-w-md">

            {/* Mobile Logo */}
            <Link
              href="/"
              className="mb-12 flex items-center justify-center gap-2 lg:hidden"
            >
              <Leaf size={27} className="text-green-700" />

              <span className="text-2xl font-bold text-[#123b20]">
                Green<span className="text-green-600">Basket</span>
              </span>
            </Link>

            <div className="mb-10">
              <span className="text-sm font-semibold uppercase tracking-wider text-green-700">
                Welcome Back
              </span>

              <h2 className="mt-2 text-3xl font-bold text-gray-900">
                Sign in to your account
              </h2>

              <p className="mt-3 text-sm text-gray-500">
                Enter your details to access your GreenBasket account.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">

              {/* Email */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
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
                    className={inputStyle}
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Password
                </label>

                <div className="relative">
                  <Lock
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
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
                    className={`${inputStyle} pr-12`}
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-green-700"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Remember & Forgot Password */}
              <div className="flex items-center justify-between gap-3">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-600">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 accent-green-700"
                  />
                  Remember me
                </label>

                <Link
                  href="/forgot-password"
                  className="text-sm font-semibold text-green-700 transition hover:text-green-900"
                >
                  Forgot Password?
                </Link>
              </div>

              {/* Error */}
              {error && (
                <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
                  {error}
                </p>
              )}

              {successMessage && (
                <p className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
                  {successMessage}
                </p>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting || isGoogleSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#176b35] py-3.5 text-sm font-semibold text-white shadow-lg shadow-green-900/10 transition hover:bg-[#12552a] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? "Signing In..." : "Sign In"}
                {!isSubmitting && <ArrowRight size={18} />}
              </button>
            </form>

            {/* Divider */}
            <div className="my-7 flex items-center gap-4">
              <div className="h-px flex-1 bg-gray-200" />
              <span className="text-xs text-gray-400">
                OR CONTINUE WITH
              </span>
              <div className="h-px flex-1 bg-gray-200" />
            </div>

            {/* Google Login */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isGoogleSubmitting || isSubmitting}
              className="flex w-full items-center justify-center gap-3 rounded-xl border border-gray-200 py-3.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-70"
            >
              <svg viewBox="0 0 48 48" className="h-5 w-5">
                <path
                  fill="#EA4335"
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
                  transform="translate(0 5)"
                />
                <path
                  fill="#4285F4"
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.74 7.18l7.73 6C44.42 37.96 46.98 31.86 46.98 24.55Z"
                />
                <path
                  fill="#FBBC05"
                  d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.86.93 7.52 2.56 10.78l7.97-6.19Z"
                />
                <path
                  fill="#34A853"
                  d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.14 1.44-4.89 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
                />
              </svg>

              {isGoogleSubmitting
                ? "Connecting to Google..."
                : "Continue with Google"}
            </button>

            {/* Register Link */}
            <p className="mt-9 text-center text-sm text-gray-500">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-semibold text-green-700 transition hover:text-green-900"
              >
                Create Account
              </Link>
            </p>

            <p className="mt-8 text-center text-xs leading-6 text-gray-400">
              Secure access to your GreenBasket account.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}