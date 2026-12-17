"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  LockKeyhole,
  ShieldCheck,
  LogOut,
  Save,
  Loader2,
  Eye,
  EyeOff,
  UserRound,
  Mail,
  AlertCircle,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

type Preferences = {
  orderUpdates: boolean;
  promotionalEmails: boolean;
  newsletter: boolean;
};

const defaultPreferences: Preferences = {
  orderUpdates: true,
  promotionalEmails: false,
  newsletter: true,
};

export default function CustomerSettingsPage() {
  const router = useRouter();

  const [preferences, setPreferences] =
    useState<Preferences>(defaultPreferences);

  const [email, setEmail] = useState("");
  const [name, setName] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const response = await fetch("/api/auth/get-session", {
          credentials: "include",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result?.user) {
          throw new Error("Unable to load account information.");
        }

        setName(result.user.name || "");
        setEmail(result.user.email || "");

        const stored = localStorage.getItem(
          "greenbasket-customer-preferences"
        );

        if (stored) {
          try {
            setPreferences({
              ...defaultPreferences,
              ...JSON.parse(stored),
            });
          } catch {
            setPreferences(defaultPreferences);
          }
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, []);

  const handlePreferenceChange = (
    key: keyof Preferences,
    value: boolean
  ) => {
    setPreferences((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const savePreferences = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      localStorage.setItem(
        "greenbasket-customer-preferences",
        JSON.stringify(preferences)
      );

      setMessage("Notification preferences saved successfully!");
    } catch {
      setError("Unable to save your preferences.");
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");
    setMessage("");

    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    setChangingPassword(true);

    try {
      const { error: passwordError } =
        await authClient.changePassword({
          currentPassword,
          newPassword,
        });

      if (passwordError) {
        throw new Error(
          passwordError.message || "Password change failed."
        );
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setMessage("Your password has been changed successfully!");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to change password."
      );
    } finally {
      setChangingPassword(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);

    try {
      await authClient.signOut();
      router.replace("/login");
      router.refresh();
    } catch {
      setError("Unable to logout. Please try again.");
      setLoggingOut(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-green-700" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-10">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Account Settings
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage your preferences and account security.
        </p>
      </div>

      {/* Account Information */}
      <section className="rounded-2xl border border-gray-100 bg-white p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-green-50 p-3 text-green-700">
            <UserRound size={22} />
          </div>

          <div>
            <h2 className="font-bold text-gray-900">
              Account Information
            </h2>
            <p className="text-xs text-gray-500">
              Your registered account details.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-gray-50 p-4">
            <p className="mb-2 flex items-center gap-2 text-xs text-gray-500">
              <UserRound size={15} />
              Full Name
            </p>
            <p className="text-sm font-semibold text-gray-800">
              {name || "Not available"}
            </p>
          </div>

          <div className="rounded-xl bg-gray-50 p-4">
            <p className="mb-2 flex items-center gap-2 text-xs text-gray-500">
              <Mail size={15} />
              Email Address
            </p>
            <p className="break-all text-sm font-semibold text-gray-800">
              {email || "Not available"}
            </p>
          </div>
        </div>
      </section>

      {/* Notification Preferences */}
      <form
        onSubmit={savePreferences}
        className="rounded-2xl border border-gray-100 bg-white p-6"
      >
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
            <Bell size={22} />
          </div>

          <div>
            <h2 className="font-bold text-gray-900">
              Notification Preferences
            </h2>
            <p className="text-xs text-gray-500">
              Choose which notifications you want to receive.
            </p>
          </div>
        </div>

        <div className="space-y-5">
          {[
            {
              key: "orderUpdates" as const,
              title: "Order Updates",
              description:
                "Receive updates about your order status and delivery.",
            },
            {
              key: "promotionalEmails" as const,
              title: "Promotional Emails",
              description:
                "Receive special offers, discounts and promotional emails.",
            },
            {
              key: "newsletter" as const,
              title: "Newsletter",
              description:
                "Receive grocery tips, updates and latest news.",
            },
          ].map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between gap-4"
            >
              <div>
                <h3 className="text-sm font-semibold text-gray-800">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-5 text-gray-500">
                  {item.description}
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={preferences[item.key]}
                onClick={() =>
                  handlePreferenceChange(
                    item.key,
                    !preferences[item.key]
                  )
                }
                className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                  preferences[item.key]
                    ? "bg-green-700"
                    : "bg-gray-300"
                }`}
              >
                <span
                  className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                    preferences[item.key]
                      ? "left-6"
                      : "left-1"
                  }`}
                />
              </button>
            </div>
          ))}
        </div>

        <div className="mt-7 flex justify-end border-t border-gray-100 pt-5">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:opacity-50"
          >
            {saving ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}
            Save Preferences
          </button>
        </div>
      </form>

      {/* Password & Security */}
      <form
        onSubmit={handlePasswordChange}
        className="rounded-2xl border border-gray-100 bg-white p-6"
      >
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-purple-50 p-3 text-purple-700">
            <ShieldCheck size={22} />
          </div>

          <div>
            <h2 className="font-bold text-gray-900">
              Password & Security
            </h2>
            <p className="text-xs text-gray-500">
              Keep your account safe with a strong password.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {/* Current Password */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Current Password
            </label>

            <div className="relative">
              <input
                required
                type={showCurrent ? "text" : "password"}
                value={currentPassword}
                onChange={(e) =>
                  setCurrentPassword(e.target.value)
                }
                placeholder="Enter current password"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 pr-12 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
              />

              <button
                type="button"
                onClick={() => setShowCurrent(!showCurrent)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
              >
                {showCurrent ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          {/* New Password */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              New Password
            </label>

            <div className="relative">
              <input
                required
                minLength={8}
                type={showNew ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 pr-12 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
              />

              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
              >
                {showNew ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>

            <p className="mt-2 text-xs text-gray-400">
              Password must contain at least 8 characters.
            </p>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Confirm New Password
            </label>

            <input
              required
              type="password"
              value={confirmPassword}
              onChange={(e) =>
                setConfirmPassword(e.target.value)
              }
              placeholder="Confirm your new password"
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
            />
          </div>
        </div>

        <div className="mt-7 flex justify-end border-t border-gray-100 pt-5">
          <button
            type="submit"
            disabled={changingPassword}
            className="inline-flex items-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:opacity-50"
          >
            {changingPassword ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <LockKeyhole size={17} />
            )}
            Update Password
          </button>
        </div>
      </form>

      {/* Logout */}
      <section className="rounded-2xl border border-red-100 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-bold text-gray-900">
              Logout from Account
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Sign out from your GreenBasket account.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
          >
            {loggingOut ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <LogOut size={17} />
            )}
            Logout
          </button>
        </div>
      </section>

      {/* Feedback */}
      {(message || error) && (
        <div
          className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
            error
              ? "border-red-100 bg-red-50 text-red-700"
              : "border-green-100 bg-green-50 text-green-700"
          }`}
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p>{error || message}</p>
        </div>
      )}
    </div>
  );
}