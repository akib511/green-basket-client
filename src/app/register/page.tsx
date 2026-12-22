"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";
import {
  Leaf,
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  Camera,
  ArrowRight,
  CheckCircle2,
  ShoppingBasket,
  Store,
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

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const [formData, setFormData] = useState<RegisterFormData>({
    name: "",
    email: "",
    photoURL: "",
    password: "",
    role: "customer",
  });

  const [error, setError] = useState("");

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    if (name === "role") {
      setFormData((prev) => ({
        ...prev,
        role: value === "manager" ? "manager" : "customer",
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Email and Password Registration
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccessMessage("");

    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();
    const photoURL = formData.photoURL.trim();
    const password = formData.password;
    const role = formData.role;

    if (!name) {
      setError("Full name is required.");
      return;
    }

    if (!email) {
      setError("Email address is required.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (!/[A-Z]/.test(password)) {
      setError("Password must contain at least one uppercase letter.");
      return;
    }

    if (!/[a-z]/.test(password)) {
      setError("Password must contain at least one lowercase letter.");
      return;
    }

    if (photoURL) {
      try {
        const parsed = new URL(photoURL);

        if (!["http:", "https:"].includes(parsed.protocol)) {
          setError("Photo URL must start with http:// or https://.");
          return;
        }
      } catch {
        setError("Please enter a valid photo URL.");
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const { data, error: signUpError } =
        await authClient.signUp.email({
          name,
          email,
          password,
          image: photoURL || undefined,
          role,
          photoURL: photoURL || undefined,
        } as {
          name: string;
          email: string;
          password: string;
          image?: string;
          role: "customer" | "manager";
          photoURL?: string;
        });

      if (signUpError) {
        setError(
          signUpError.message ||
            "Registration failed. Please try again."
        );
        return;
      }

      const sessionResult = await authClient.getSession();

      const actualRole =
        (sessionResult.data?.user as { role?: string } | undefined)
          ?.role ??
        (data?.user as { role?: string } | undefined)?.role ??
        role;

      setSuccessMessage(
        "Account created successfully. Redirecting..."
      );

      router.push(getDashboardPathForRole(actualRole));
      router.refresh();
    } catch {
      setError(
        "Something went wrong while creating your account. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Google Registration
  const handleGoogleRegister = async () => {
    setError("");
    setSuccessMessage("");
    setIsGoogleSubmitting(true);

    try {
      const { error: googleError } =
        await authClient.signIn.social({
          provider: "google",
          callbackURL: "/",
          errorCallbackURL: "/register",
          additionalData: {
            role: formData.role,
          },
        });

      if (googleError) {
        setError(
          googleError.message ||
            "Google registration failed. Please try again."
        );
        setIsGoogleSubmitting(false);
      }
    } catch {
      setError(
        "Unable to connect with Google. Please try again."
      );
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
              <Leaf size={15} />
              Freshness starts here
            </span>

            <h1 className="max-w-md text-5xl font-bold leading-tight">
              Fresh groceries,
              <span className="block text-lime-400">
                happier living.
              </span>
            </h1>

            <p className="mt-6 max-w-md text-base leading-8 text-green-100/75">
              Join GreenBasket and discover a smarter way to shop for
              fresh, quality groceries delivered right to your doorstep.
            </p>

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
                  <CheckCircle2 size={25} />
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 flex items-center gap-3 border-t border-white/15 pt-6 text-sm text-green-100/70">
            <CheckCircle2 size={18} className="text-lime-400" />
            Fresh products. Trusted stores. Easy shopping.
          </div>
        </section>

        {/* Right Side */}
        <section className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-14">
          <div className="w-full max-w-md">

            {/* Mobile Logo */}
            <Link
              href="/"
              className="mb-10 flex items-center justify-center gap-2 lg:hidden"
            >
              <Leaf size={27} className="text-green-700" />

              <span className="text-2xl font-bold text-[#123b20]">
                Green<span className="text-green-600">Basket</span>
              </span>
            </Link>

            <div className="mb-8">
              <span className="text-sm font-semibold uppercase tracking-wider text-green-700">
                Get Started
              </span>

              <h2 className="mt-2 text-3xl font-bold text-gray-900">
                Create your account
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Join GreenBasket and start shopping fresh.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Full Name */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Full Name
                </label>

                <div className="relative">
                  <User
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="text"
                    name="name"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={handleChange}
                    className={inputStyle}
                    required
                  />
                </div>
              </div>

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
                    onChange={handleChange}
                    className={inputStyle}
                    required
                  />
                </div>
              </div>

              {/* Photo URL */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Profile Photo URL{" "}
                  <span className="font-normal text-gray-400">
                    (Optional)
                  </span>
                </label>

                <div className="relative">
                  <Camera
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="url"
                    name="photoURL"
                    placeholder="https://example.com/photo.jpg"
                    value={formData.photoURL}
                    onChange={handleChange}
                    className={inputStyle}
                  />
                </div>
              </div>

              {/* Account Type */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Account Type
                </label>

                <div className="relative">
                  <Store
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    className={`${inputStyle} appearance-none`}
                  >
                    <option value="customer">Customer</option>
                    <option value="manager">Store Manager</option>
                  </select>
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
                    placeholder="Create a strong password"
                    value={formData.password}
                    onChange={handleChange}
                    className={`${inputStyle} pr-12`}
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-green-700"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>

                <p className="mt-2 text-xs text-gray-400">
                  Minimum 6 characters, including uppercase and lowercase letters.
                </p>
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
                {isSubmitting ? "Creating Account..." : "Create Account"}

                {!isSubmitting && <ArrowRight size={18} />}
              </button>
            </form>

            {/* Divider */}
            <div className="my-6 flex items-center gap-4">
              <div className="h-px flex-1 bg-gray-200" />
              <span className="text-xs text-gray-400">
                OR CONTINUE WITH
              </span>
              <div className="h-px flex-1 bg-gray-200" />
            </div>

            {/* Google Button */}
            <button
              type="button"
              disabled={isSubmitting || isGoogleSubmitting}
              onClick={handleGoogleRegister}
              className="flex w-full items-center justify-center gap-3 rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isGoogleSubmitting ? (
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-green-700" />
              ) : (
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
              )}

              {isGoogleSubmitting
                ? "Connecting to Google..."
                : "Sign up with Google"}
            </button>

            {/* Login Link */}
            <p className="mt-8 text-center text-sm text-gray-500">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-green-700 transition hover:text-green-900"
              >
                Sign in
              </Link>
            </p>

            <p className="mt-6 text-center text-xs leading-6 text-gray-400">
              By creating an account, you agree to our Terms of Service and
              Privacy Policy.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}