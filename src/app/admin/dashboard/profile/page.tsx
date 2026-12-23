"use client";
import { deferInEffect } from "@/lib/defer-effect";

import { useEffect, useState } from "react";
import {
  User,
  Mail,
  Camera,
  Save,
  Loader2,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  CalendarDays,
  BadgeCheck,
  Image as ImageIcon,
  AlertCircle,
  Link as LinkIcon,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

type ProfileUser = {
  id?: string;
  name?: string;
  email?: string;
  image?: string | null;
  profileImage?: string;
  createdAt?: Date | string;
  role?: string;
};

export default function AdminProfilePage() {
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as ProfileUser | undefined;

  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [showImageInput, setShowImageInput] = useState(false);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => deferInEffect(() => {
    if (user) {
      setName(user.name || "");
      setImage(user.image || user.profileImage || "");
    }
  }), [user]);

  // Apply Image URL
  const handleImageUrl = () => {
    const url = imageUrl.trim();

    if (!url) {
      setError("Please enter an image URL.");
      return;
    }

    try {
      const parsedUrl = new URL(url);

      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        setError("Please enter a valid image URL.");
        return;
      }

      setImage(url);
      setImageUrl("");
      setShowImageInput(false);
      setError("");
      setMessage("Image preview updated. Click Save Changes to apply it.");
    } catch {
      setError("Please enter a valid image URL.");
    }
  };

  // Update Profile
  const handleUpdateProfile = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    try {
      setLoading(true);

      const { error: updateError } = await authClient.updateUser({
        name: name.trim(),
        image: image || "",
      });

      if (updateError) {
        setError(updateError.message || "Failed to update profile.");
        return;
      }

      setMessage("Your profile has been updated successfully!");

      window.dispatchEvent(
        new CustomEvent("profile-updated", {
          detail: {
            name: name.trim(),
            photoURL: image,
          },
        })
      );
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-9 w-9 animate-spin text-emerald-500" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4 text-center text-sm text-gray-500 sm:text-base">
        Please sign in to view your profile.
      </div>
    );
  }

  const joinedDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "Not available";

  return (
   <main className="relative isolate min-h-screen w-full min-w-0 max-w-none overflow-hidden bg-[#F4F7F1] px-2 py-4 sm:px-3 sm:py-5 lg:px-4">
      <div className="pointer-events-none absolute -left-32 -top-20 h-80 w-80 rounded-full bg-emerald-400/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-20 -right-32 h-80 w-80 rounded-full bg-green-500/10 blur-[120px]" />

      {/* Full width container — no right side empty gap */}
      <div className="relative w-full min-w-0 max-w-none">
        {/* Main Card */}
<div className="w-full min-w-0 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl shadow-gray-200/50 sm:rounded-3xl">          {/* Profile Header */}
          <div className="relative overflow-hidden border-b border-emerald-100 bg-gradient-to-r from-[#E4F5E9] via-[#EDF8EF] to-[#F4FBF5] px-4 py-5 sm:px-6 sm:py-7 lg:px-10 lg:py-9">
            <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full bg-emerald-400/10 blur-3xl" />

            <div className="relative flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
              {/* Avatar */}
              <div className="relative shrink-0">
                <div className="h-20 w-20 overflow-hidden rounded-full border-4 border-white bg-emerald-100 shadow-xl ring-2 ring-emerald-400/40 sm:h-24 sm:w-24 lg:h-28 lg:w-28">
                  {image ? (
                    <img
                      src={image}
                      alt="Admin Profile"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-emerald-600">
                      <User className="h-9 w-9 sm:h-11 sm:w-11 lg:h-12 lg:w-12" />
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setShowImageInput((previous) => !previous);
                    setError("");
                    setMessage("");
                  }}
                  disabled={loading}
                  title="Change profile picture"
                  className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border-[3px] border-white bg-emerald-600 text-white shadow-lg transition hover:scale-110 hover:bg-emerald-700 disabled:opacity-50 sm:bottom-1 sm:right-1 sm:h-9 sm:w-9 lg:h-10 lg:w-10"
                >
                  {showImageInput ? (
                    <X size={14} className="sm:h-4 sm:w-4 lg:h-[17px] lg:w-[17px]" />
                  ) : (
                    <Camera size={14} className="sm:h-4 sm:w-4 lg:h-[17px] lg:w-[17px]" />
                  )}
                </button>
              </div>

              {/* User Info */}
              <div className="min-w-0 text-center sm:text-left">
                <h2 className="truncate text-xl font-bold text-gray-900 sm:text-2xl">
                  {name || "Administrator"}
                </h2>

                <p className="mt-1.5 flex items-center justify-center gap-1.5 text-xs text-gray-500 sm:mt-2 sm:justify-start sm:gap-2 sm:text-sm">
                  <Mail size={14} className="shrink-0 sm:h-[15px] sm:w-[15px]" />
                  <span className="truncate">{user.email}</span>
                </p>

                <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700 sm:mt-4 sm:gap-2 sm:px-3 sm:py-1.5 sm:text-xs">
                  <ShieldCheck size={13} className="sm:h-[14px] sm:w-[14px]" />
                  Administrator
                  <BadgeCheck size={13} className="sm:h-[14px] sm:w-[14px]" />
                </div>

                <p className="mt-2 text-[11px] text-gray-500 sm:mt-3 sm:text-xs">
                  Click the camera icon to change your profile photo.
                </p>
              </div>
            </div>

            {/* Image URL Input */}
            {showImageInput && (
              <div className="relative mt-4 rounded-xl border border-emerald-200 bg-white p-3.5 shadow-sm sm:mt-6 sm:rounded-2xl sm:p-4 lg:p-5">
                <div className="mb-2.5 flex items-center gap-2 sm:mb-3">
                  <ImageIcon size={16} className="text-emerald-600 sm:h-[18px] sm:w-[18px]" />
                  <h3 className="text-xs font-bold text-gray-800 sm:text-sm">
                    Change Profile Picture
                  </h3>
                </div>

                <div className="flex flex-col gap-2.5 sm:flex-row sm:gap-3">
                  <div className="relative flex-1">
                    <LinkIcon
                      size={16}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 sm:left-4 sm:h-[17px] sm:w-[17px]"
                    />

                    <input
                      type="url"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleImageUrl();
                        }
                      }}
                      placeholder="https://example.com/profile.jpg"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-3 text-xs text-gray-800 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 sm:py-3 sm:pl-11 sm:pr-4 sm:text-sm"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleImageUrl}
                    className="rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700 sm:px-6 sm:py-3 sm:text-sm"
                  >
                    Apply URL
                  </button>
                </div>

                <p className="mt-2 text-[11px] text-gray-400 sm:mt-3 sm:text-xs">
                  Paste a direct image URL (JPG, PNG, WEBP, etc.).
                </p>
              </div>
            )}
          </div>

          {/* Profile Form */}
          <form onSubmit={handleUpdateProfile} className="p-4 sm:p-6 lg:p-10">
            <div className="mb-6 sm:mb-8">
              <div className="mb-4 sm:mb-6">
                <h3 className="text-base font-bold text-gray-900 sm:text-lg">
                  Personal Information
                </h3>
                <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                  Update your administrator account details.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
                {/* Full Name */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-gray-700 sm:mb-2 sm:text-sm">
                    Full Name
                  </label>

                  <div className="relative">
                    <User
                      size={16}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 sm:left-4 sm:h-[18px] sm:w-[18px]"
                    />

                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-3 text-xs text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 sm:py-3.5 sm:pl-12 sm:pr-4 sm:text-sm"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-gray-700 sm:mb-2 sm:text-sm">
                    Email Address
                  </label>

                  <div className="relative">
                    <Mail
                      size={16}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 sm:left-4 sm:h-[18px] sm:w-[18px]"
                    />

                    <input
                      type="email"
                      value={user.email || ""}
                      readOnly
                      className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-100 py-2.5 pl-10 pr-3 text-xs text-gray-500 outline-none sm:py-3.5 sm:pl-12 sm:pr-4 sm:text-sm"
                    />
                  </div>

                  <p className="mt-1.5 text-[11px] text-gray-400 sm:mt-2 sm:text-xs">
                    Your email address cannot be changed here.
                  </p>
                </div>
              </div>
            </div>

            {/* Account Information */}
            <div className="mb-6 rounded-xl border border-gray-100 bg-gray-50/80 p-3.5 sm:mb-8 sm:rounded-2xl sm:p-5">
              <h3 className="mb-3.5 text-sm font-bold text-gray-800 sm:mb-5 sm:text-base">
                Account Information
              </h3>

              <div className="grid gap-3.5 sm:grid-cols-2 sm:gap-5">
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 sm:h-10 sm:w-10 sm:rounded-xl">
                    <ShieldCheck size={16} className="sm:h-[19px] sm:w-[19px]" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[10px] text-gray-400 sm:text-xs">
                      Account Role
                    </p>
                    <p className="mt-0.5 truncate text-xs font-semibold text-gray-800 sm:mt-1 sm:text-sm">
                      Administrator
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 sm:gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-600 sm:h-10 sm:w-10 sm:rounded-xl">
                    <CalendarDays size={16} className="sm:h-[19px] sm:w-[19px]" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[10px] text-gray-400 sm:text-xs">
                      Member Since
                    </p>
                    <p className="mt-0.5 truncate text-xs font-semibold text-gray-800 sm:mt-1 sm:text-sm">
                      {joinedDate}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="space-y-2.5 sm:space-y-3">
              {message && (
                <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700 sm:gap-3 sm:p-4 sm:text-sm">
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0 sm:h-[19px] sm:w-[19px]" />
                  <p>{message}</p>
                </div>
              )}

              {error && (
                <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-600 sm:gap-3 sm:p-4 sm:text-sm">
                  <AlertCircle size={17} className="mt-0.5 shrink-0 sm:h-[19px] sm:w-[19px]" />
                  <p>{error}</p>
                </div>
              )}
            </div>

            {/* Save Button */}
            <div className="mt-6 flex flex-col-reverse justify-between gap-3 border-t border-gray-100 pt-5 sm:mt-8 sm:flex-row sm:items-center sm:gap-4 sm:pt-6">
              <p className="text-[11px] text-gray-400 sm:text-xs">
                Your profile information is securely managed.
              </p>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 px-5 py-3 text-xs font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:-translate-y-0.5 hover:shadow-emerald-600/30 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 sm:w-auto sm:px-7 sm:py-3.5 sm:text-sm"
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin sm:h-[18px] sm:w-[18px]" />
                    Saving Changes...
                  </>
                ) : (
                  <>
                    <Save size={16} className="sm:h-[18px] sm:w-[18px]" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-gray-400 sm:mt-6 sm:text-xs">
          <ShieldCheck size={13} className="sm:h-[14px] sm:w-[14px]" />
          Your administrator account is securely managed.
        </div>
      </div>
    </main>
  );
}