"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Store,
  User,
  UserRound,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type ManagerProfile = {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
  photoURL: string;
  role: string;
};

type ManagerStore = {
  id: string;
  name: string;
  status: string;
};

type ProfileResponse = {
  success: boolean;
  message: string;
  data?: {
    manager: ManagerProfile;
    store: ManagerStore;
  };
};

export default function ManagerProfilePage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [manager, setManager] = useState<ManagerProfile | null>(null);
  const [store, setStore] = useState<ManagerStore | null>(null);

  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [photoURL, setPhotoURL] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    const role = session.user.role;

    if (role !== "manager") {
      router.replace("/");
      return;
    }

    const loadProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_BASE_URL}/api/manager/profile`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          }
        );

        const result: ProfileResponse = await response.json();

        if (!response.ok || !result.success || !result.data) {
          throw new Error(
            result.message || "Failed to load manager profile"
          );
        }

        const profile = result.data.manager;

        setManager(profile);
        setStore(result.data.store);

        setName(profile.name || "");
        setPhoneNumber(profile.phoneNumber || "");
        setPhotoURL(profile.photoURL || "");
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [session, isPending, router]);

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/manager/profile`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            phoneNumber,
            photoURL,
          }),
        }
      );

      const result: ProfileResponse = await response.json();

      if (!response.ok || !result.success || !result.data) {
        throw new Error(
          result.message || "Failed to update profile"
        );
      }

      const updatedManager = result.data.manager;

      setManager(updatedManager);
      setStore(result.data.store);

      setName(updatedManager.name);
      setPhoneNumber(updatedManager.phoneNumber);
      setPhotoURL(updatedManager.photoURL);

      window.dispatchEvent(
        new CustomEvent("profile-updated", {
          detail: {
            name: updatedManager.name,
            photoURL: updatedManager.photoURL,
          },
        })
      );

      setSuccess("Your profile has been updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong"
      );
    } finally {
      setSaving(false);
    }
  };

  if (isPending || loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-9 w-9 animate-spin text-green-700" />
          <p className="text-sm font-medium text-gray-500">
            Loading your profile...
          </p>
        </div>
      </div>
    );
  }

  if (!manager) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="text-center">
          <p className="text-sm text-red-500">
            {error || "Unable to load your profile."}
          </p>
          <button
            onClick={() => router.refresh()}
            className="mt-4 rounded-xl bg-green-700 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F7F1] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-7">
          <button
            onClick={() => router.push("/manager/dashboard")}
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-green-700"
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </button>

          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-green-700">
              Account Settings
            </p>

            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              My Profile
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Manage your personal information and account details.
            </p>
          </div>
        </div>

        {/* Profile Card */}
        <div className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
          {/* Banner */}
          <div className="relative h-36 bg-gradient-to-r from-green-800 via-green-700 to-emerald-500 sm:h-44">
            <div className="absolute -bottom-12 left-6 sm:left-10">
              <div className="relative flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-green-100 shadow-lg sm:h-32 sm:w-32">
                {photoURL ? (
                  <img
                    src={photoURL}
                    alt="Manager profile"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserRound className="h-14 w-14 text-green-700" />
                )}
              </div>

              <div className="absolute bottom-1 right-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-green-700 text-white shadow">
                <Camera size={16} />
              </div>
            </div>
          </div>

          <div className="px-6 pb-6 pt-16 sm:px-10">
            <h2 className="text-xl font-bold text-gray-900">
              {manager.name}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {manager.email}
            </p>

            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold capitalize text-green-700">
              <ShieldCheck size={15} />
              Store Manager
            </div>
          </div>
        </div>

        {/* Alerts */}
        {error && (
          <div className="mt-5 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <span className="font-semibold">Error:</span>
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mt-5 flex items-center gap-3 rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle2 size={19} />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="mt-6 space-y-6">
          {/* Personal Information */}
          <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-7 flex items-center gap-3 border-b border-gray-100 pb-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-700">
                <User size={21} />
              </div>

              <div>
                <h3 className="font-bold text-gray-900">
                  Personal Information
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  Update your personal details.
                </p>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {/* Full Name */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Full Name
                </label>

                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                  minLength={2}
                  maxLength={100}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-50"
                />
              </div>

              {/* Email */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Email Address
                </label>

                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                  <input
                    type="email"
                    value={manager.email}
                    readOnly
                    className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-100 py-3 pl-11 pr-4 text-sm text-gray-500 outline-none"
                  />
                </div>

                <p className="mt-2 text-xs text-gray-400">
                  Email address cannot be changed.
                </p>
              </div>

              {/* Phone */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Phone Number
                </label>

                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="Enter your phone number"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm text-gray-800 outline-none transition focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-50"
                  />
                </div>
              </div>

              {/* Profile Photo */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Profile Photo URL
                </label>

                <div className="relative">
                  <Camera className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                  <input
                    type="url"
                    value={photoURL}
                    onChange={(e) => setPhotoURL(e.target.value)}
                    placeholder="https://example.com/photo.jpg"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm text-gray-800 outline-none transition focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-50"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Account Information */}
          <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-7 flex items-center gap-3 border-b border-gray-100 pb-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                <ShieldCheck size={21} />
              </div>

              <div>
                <h3 className="font-bold text-gray-900">
                  Account Information
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  Your account role and store details.
                </p>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {/* Role */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Account Role
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-100 px-4 py-3">
                  <ShieldCheck size={18} className="text-green-700" />
                  <span className="text-sm font-medium capitalize text-gray-600">
                    {manager.role}
                  </span>
                  <span className="ml-auto text-xs text-gray-400">
                    Read Only
                  </span>
                </div>
              </div>

              {/* Store Name */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Store Name
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-100 px-4 py-3">
                  <Store size={18} className="text-green-700" />
                  <span className="text-sm font-medium text-gray-600">
                    {store?.name || "No store assigned"}
                  </span>
                </div>
              </div>

              {/* Store Status */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Store Status
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-100 px-4 py-3">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      store?.status === "active"
                        ? "bg-green-500"
                        : "bg-orange-500"
                    }`}
                  />

                  <span className="text-sm font-medium capitalize text-gray-600">
                    {store?.status || "Unknown"}
                  </span>
                </div>
              </div>

              {/* Store ID */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Store Reference
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-100 px-4 py-3">
                  <MapPin size={18} className="text-green-700" />
                  <span className="truncate text-sm text-gray-600">
                    {store?.id || "Not available"}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Actions */}
          <div className="flex flex-col-reverse justify-end gap-3 pb-8 sm:flex-row">
            <button
              type="button"
              onClick={() => router.push("/manager/dashboard")}
              className="rounded-xl border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-green-700/20 transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Saving Changes...
                </>
              ) : (
                <>
                  <CheckCircle2 size={17} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}