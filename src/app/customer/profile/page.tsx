"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  UserRound,
  Mail,
  Camera,
  Save,
  Loader2,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

type UserProfile = {
  name: string;
  email: string;
  photoURL?: string;
  role?: string;
};

export default function CustomerProfilePage() {
  const [profile, setProfile] = useState<UserProfile>({
    name: "",
    email: "",
    photoURL: "",
    role: "customer",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/auth/get-session", {
        credentials: "include",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result?.user) {
        throw new Error("Unable to load your profile.");
      }

      setProfile({
        name: result.user.name || "",
        email: result.user.email || "",
        photoURL: result.user.photoURL || "",
        role: result.user.role || "customer",
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const name = profile.name.trim();
      const photoURL = profile.photoURL?.trim() || "";

      if (name.length < 2) {
        throw new Error("Name must be at least 2 characters.");
      }

      if (photoURL && !/^https?:\/\/.+/i.test(photoURL)) {
        throw new Error("Please enter a valid image URL.");
      }

      const { error: updateError } = await authClient.updateUser({
        name,
        photoURL,
      });

      if (updateError) {
        throw new Error(updateError.message || "Profile update failed.");
      }

      // Immediately update Navbar
      window.dispatchEvent(
        new CustomEvent("profile-updated", {
          detail: {
            name,
            photoURL,
          },
        })
      );

      setProfile((previous) => ({
        ...previous,
        name,
        photoURL,
      }));

      setMessage("Your profile has been updated successfully!");

      // Refresh profile data from Better Auth
      const response = await fetch("/api/auth/get-session", {
        credentials: "include",
        cache: "no-store",
      });

      const result = await response.json();

      if (response.ok && result?.user) {
        setProfile({
          name: result.user.name || name,
          email: result.user.email || profile.email,
          photoURL: result.user.photoURL || photoURL,
          role: result.user.role || profile.role,
        });

        window.dispatchEvent(
          new CustomEvent("profile-updated", {
            detail: {
              name: result.user.name || name,
              photoURL: result.user.photoURL || photoURL,
            },
          })
        );
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-green-700" />
      </div>
    );
  }

  if (error && !profile.email) {
    return (
      <div className="rounded-xl border border-red-100 bg-red-50 p-8 text-center">
        <p className="font-semibold text-red-700">{error}</p>

        <button
          onClick={fetchProfile}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-green-700 px-5 py-2.5 text-sm font-semibold text-white"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-10">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          My Profile
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Manage your personal information and profile details.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
        <div className="h-32 bg-gradient-to-r from-green-800 via-green-700 to-emerald-500" />

        <div className="px-6 pb-6">
          <div className="-mt-14 flex flex-wrap items-end justify-between gap-4">
            <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-green-50 shadow-sm">
              {profile.photoURL ? (
                <img
                  src={profile.photoURL}
                  alt={profile.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <UserRound size={45} className="text-green-700" />
              )}
            </div>

            <span className="mb-2 inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-xs font-bold capitalize text-green-700">
              <ShieldCheck size={15} />
              {profile.role}
            </span>
          </div>

          <h2 className="mt-4 text-xl font-bold text-gray-900">
            {profile.name || "Customer"}
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            {profile.email}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-gray-100 bg-white p-6 sm:p-8"
      >
        <div className="mb-7">
          <h2 className="text-lg font-bold text-gray-900">
            Personal Information
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Update your account information below.
          </p>
        </div>

        <div className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Full Name
            </label>

            <div className="relative">
              <UserRound
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={profile.name}
                onChange={(e) =>
                  setProfile({ ...profile, name: e.target.value })
                }
                placeholder="Enter your full name"
                className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
              />
            </div>
          </div>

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
                value={profile.email}
                readOnly
                className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm text-gray-500 outline-none"
              />
            </div>

            <p className="mt-2 text-xs text-gray-400">
              Your registered email address cannot be changed here.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Profile Photo URL
            </label>

            <div className="relative">
              <Camera
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="url"
                value={profile.photoURL || ""}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    photoURL: e.target.value,
                  })
                }
                placeholder="https://example.com/profile.jpg"
                className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
              />
            </div>

            <p className="mt-2 text-xs text-gray-400">
              Paste an image URL to update your profile picture.
            </p>
          </div>
        </div>

        {message && (
          <div className="mt-5 rounded-lg border border-green-100 bg-green-50 p-3 text-sm font-medium text-green-700">
            {message}
          </div>
        )}

        {error && (
          <div className="mt-5 rounded-lg border border-red-100 bg-red-50 p-3 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        <div className="mt-8 flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-6">
          <button
            type="button"
            onClick={fetchProfile}
            disabled={saving}
            className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
          >
            Reset
          </button>

          <button
            type="submit"
            disabled={saving || !profile.name.trim()}
            className="inline-flex items-center gap-2 rounded-xl bg-green-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save size={17} />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}