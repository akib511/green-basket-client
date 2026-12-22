
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Leaf,
  Lock,
  Mail,
  ShoppingBasket,
  Store,
  User,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { getDashboardPathForRole } from "@/lib/auth-utils";

type RegisterFormData = {
  name: string;
  email: string;
  photoURL: string;
  password: string;
  role: "customer" | "manager";
};

export default function RegisterPage() {
  const router = useRouter();

  const [formData, setFormData] = useState<RegisterFormData>({
    name: "",
    email: "",
    photoURL: "",
    password: "",
    role: "customer",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccessMessage("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const cleanName = formData.name.trim();
    const cleanEmail = formData.email.trim();

    if (!cleanName || !cleanEmail || !formData.password) {
      setError("Please fill in all required fields.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (
      !/[A-Z]/.test(formData.password) ||
      !/[a-z]/.test(formData.password)
    ) {
      setError("Password must contain uppercase and lowercase letters.");
      return;
    }

    try {
      setIsSubmitting(true);
      setError("");
      setSuccessMessage("");

      const result = await authClient.signUp.email({
        name: cleanName,
        email: cleanEmail,
        password: formData.password,
        image: formData.photoURL.trim() || undefined,
        role: formData.role,
        photoURL: formData.photoURL.trim() || undefined,
      } as {
        name: string;
        email: string;
        password: string;
        image?: string;
        role: "customer" | "manager";
        photoURL?: string;
      });

      if (result.error) {
        setError(result.error.message || "Registration failed.");
        return;
      }

      const actualRole =
        result.data?.user?.role === "manager" ? "manager" : "customer";

      setSuccessMessage("Account created successfully!");

      router.push(getDashboardPathForRole(actualRole));
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignup = async () => {
    try {
      setIsGoogleSubmitting(true);
      setError("");

      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/",
        errorCallbackURL: "/register",
        additionalData: {
          role: formData.role,
        },
      });

      if (result.error) {
        setError(result.error.message || "Google registration failed.");
        setIsGoogleSubmitting(false);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Google registration failed."
      );
      setIsGoogleSubmitting(false);
    }
  };

  const inputClass =
    "h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-green-600 focus:ring-2 focus:ring-green-100";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f8f4] px-4 py-5">
      <div className="grid w-full max-w-[820px] overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-[0_8px_35px_rgba(0,0,0,0.06)] md:grid-cols-[0.85fr_1.15fr]">

        {/* Compact Visual Section */}
        <section className="relative hidden flex-col items-center justify-center overflow-hidden bg-[#eaf5e9] px-5 py-8 text-center md:flex">
          <div className="absolute -left-16 -top-16 h-40 w-40 rounded-full bg-green-200/40" />
          <div className="absolute -bottom-16 -right-16 h-44 w-44 rounded-full bg-green-200/40" />

          <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl bg-white shadow-sm">
            <ShoppingBasket size={48} className="text-green-700" />
            <span className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full bg-green-600 text-white">
              <Leaf size={17} />
            </span>
          </div>

          <h2 className="relative mt-5 text-xl font-bold text-gray-900">
            Freshness Starts Here
          </h2>

          <p className="relative mt-2 max-w-[220px] text-sm leading-6 text-gray-600">
            Create your account and enjoy a smarter grocery shopping experience.
          </p>

          <div className="relative mt-6 flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-medium text-green-700 shadow-sm">
            <Leaf size={14} />
            <span>Fresh • Simple • Convenient</span>
          </div>
        </section>

        {/* Register Form */}
        <section className="px-5 py-6 sm:px-8 sm:py-7">
          <div className="mx-auto max-w-[360px]">
            <div className="mb-5 text-center md:text-left">
              <div className="mb-2 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-green-100 text-green-700 md:hidden">
                <Leaf size={21} />
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                Create Account
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                Join GreenBasket today.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* Full Name */}
              <div>
                <label
                  htmlFor="name"
                  className="mb-1.5 block text-xs font-semibold text-gray-700"
                >
                  Full Name
                </label>

                <div className="relative">
                  <User
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    id="name"
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    className={`${inputClass} pl-9`}
                    autoComplete="name"
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-xs font-semibold text-gray-700"
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@example.com"
                    className={`${inputClass} pl-9`}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              {/* Photo URL */}
              <div>
                <label
                  htmlFor="photoURL"
                  className="mb-1.5 block text-xs font-semibold text-gray-700"
                >
                  Profile Photo URL
                  <span className="ml-1 font-normal text-gray-400">
                    (Optional)
                  </span>
                </label>

                <input
                  id="photoURL"
                  name="photoURL"
                  type="url"
                  value={formData.photoURL}
                  onChange={handleChange}
                  placeholder="https://example.com/photo.jpg"
                  className={inputClass}
                />
              </div>

              {/* Account Type */}
              <div>
                <label
                  htmlFor="role"
                  className="mb-1.5 block text-xs font-semibold text-gray-700"
                >
                  Account Type
                </label>

                <select
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className={`${inputClass} cursor-pointer`}
                >
                  <option value="customer">Customer</option>
                  <option value="manager">Store Manager</option>
                </select>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-xs font-semibold text-gray-700"
                >
                  Password
                </label>

                <div className="relative">
                  <Lock
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Create a password"
                    className={`${inputClass} px-9`}
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-gray-700"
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

              {/* Feedback */}
              {error && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
                  {error}
                </p>
              )}

              {successMessage && (
                <p className="rounded-lg bg-green-50 px-3 py-2 text-xs text-green-700">
                  {successMessage}
                </p>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting || isGoogleSubmitting}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-green-700 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Creating Account..." : "Create Account"}
                {!isSubmitting && <ArrowRight size={16} />}
              </button>
            </form>

            {/* Divider */}
            <div className="my-4 flex items-center gap-3">
              <div className="h-px flex-1 bg-gray-200" />
              <span className="text-xs text-gray-400">OR</span>
              <div className="h-px flex-1 bg-gray-200" />
            </div>

            {/* Google Signup */}
            <button
              type="button"
              onClick={handleGoogleSignup}
              disabled={isSubmitting || isGoogleSubmitting}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isGoogleSubmitting ? (
                "Connecting to Google..."
              ) : (
                <>
                  <svg
                    viewBox="0 0 48 48"
                    className="h-[17px] w-[17px]"
                    aria-hidden="true"
                  >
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
                  Continue with Google
                </>
              )}
            </button>

            {/* Login Link */}
            <p className="mt-5 text-center text-xs text-gray-500">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-green-700 hover:text-green-800"
              >
                Sign in
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
