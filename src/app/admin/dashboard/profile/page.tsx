
"use client";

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

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setImage(user.image || user.profileImage || "");
    }
  }, [user]);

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
      <div className="flex min-h-[60vh] items-center justify-center text-gray-500">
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
    <main className="relative min-h-[calc(100vh-73px)] overflow-hidden bg-[#F4F8F4] px-4 py-8 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute -left-32 -top-20 h-80 w-80 rounded-full bg-emerald-400/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-20 -right-32 h-80 w-80 rounded-full bg-green-500/10 blur-[120px]" />

      <div className="relative mx-auto max-w-5xl">
        {/* Heading */}
        <div className="mb-8">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold tracking-wider text-emerald-700">
            <Sparkles size={14} />
            ADMIN ACCOUNT
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            My Profile<span className="text-emerald-500">.</span>
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage your personal information and administrator account.
          </p>
        </div>

        {/* Main Card */}
        <div className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-xl shadow-gray-200/50">
          {/* Profile Header */}
          <div className="relative overflow-hidden border-b border-emerald-100 bg-gradient-to-r from-[#E4F5E9] via-[#EDF8EF] to-[#F4FBF5] px-6 py-9 sm:px-10">
            <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full bg-emerald-400/10 blur-3xl" />

            <div className="relative flex flex-col items-center gap-6 sm:flex-row">
              {/* Avatar */}
              <div className="relative shrink-0">
                <div className="h-28 w-28 overflow-hidden rounded-full border-4 border-white bg-emerald-100 shadow-xl ring-2 ring-emerald-400/40">
                  {image ? (
                    <img
                      src={image}
                      alt="Admin Profile"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-emerald-600">
                      <User size={48} />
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
                  className="absolute bottom-1 right-1 flex h-10 w-10 items-center justify-center rounded-full border-[3px] border-white bg-emerald-600 text-white shadow-lg transition hover:scale-110 hover:bg-emerald-700 disabled:opacity-50"
                >
                  {showImageInput ? <X size={17} /> : <Camera size={17} />}
                </button>
              </div>

              {/* User Info */}
              <div className="text-center sm:text-left">
                <h2 className="text-2xl font-bold text-gray-900">
                  {name || "Administrator"}
                </h2>

                <p className="mt-2 flex items-center justify-center gap-2 text-sm text-gray-500 sm:justify-start">
                  <Mail size={15} />
                  {user.email}
                </p>

                <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-700">
                  <ShieldCheck size={14} />
                  Administrator
                  <BadgeCheck size={14} />
                </div>

                <p className="mt-3 text-xs text-gray-500">
                  Click the camera icon to change your profile photo.
                </p>
              </div>
            </div>

            {/* Image URL Input */}
            {showImageInput && (
              <div className="relative mt-7 rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">
                <div className="mb-3 flex items-center gap-2">
                  <ImageIcon size={18} className="text-emerald-600" />
                  <h3 className="text-sm font-bold text-gray-800">
                    Change Profile Picture
                  </h3>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative flex-1">
                    <LinkIcon
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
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
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm text-gray-800 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleImageUrl}
                    className="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
                  >
                    Apply URL
                  </button>
                </div>

                <p className="mt-3 text-xs text-gray-400">
                  Paste a direct image URL (JPG, PNG, WEBP, etc.).
                </p>
              </div>
            )}
          </div>

          {/* Profile Form */}
          <form onSubmit={handleUpdateProfile} className="p-6 sm:p-10">
            <div className="mb-8">
              <div className="mb-6">
                <h3 className="text-lg font-bold text-gray-900">
                  Personal Information
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Update your administrator account details.
                </p>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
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
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3.5 pl-12 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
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
                      value={user.email || ""}
                      readOnly
                      className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-100 py-3.5 pl-12 pr-4 text-sm text-gray-500 outline-none"
                    />
                  </div>

                  <p className="mt-2 text-xs text-gray-400">
                    Your email address cannot be changed here.
                  </p>
                </div>
              </div>
            </div>

            {/* Account Information */}
            <div className="mb-8 rounded-2xl border border-gray-100 bg-gray-50/80 p-5">
              <h3 className="mb-5 text-base font-bold text-gray-800">
                Account Information
              </h3>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                    <ShieldCheck size={19} />
                  </div>

                  <div>
                    <p className="text-xs text-gray-400">Account Role</p>
                    <p className="mt-1 text-sm font-semibold text-gray-800">
                      Administrator
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                    <CalendarDays size={19} />
                  </div>

                  <div>
                    <p className="text-xs text-gray-400">Member Since</p>
                    <p className="mt-1 text-sm font-semibold text-gray-800">
                      {joinedDate}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="space-y-3">
              {message && (
                <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
                  <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
                  <p>{message}</p>
                </div>
              )}

              {error && (
                <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                  <AlertCircle size={19} className="mt-0.5 shrink-0" />
                  <p>{error}</p>
                </div>
              )}
            </div>

            {/* Save Button */}
            <div className="mt-8 flex flex-col-reverse justify-between gap-4 border-t border-gray-100 pt-6 sm:flex-row sm:items-center">
              <p className="text-xs text-gray-400">
                Your profile information is securely managed.
              </p>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:-translate-y-0.5 hover:shadow-emerald-600/30 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 sm:w-auto"
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Saving Changes...
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-gray-400">
          <ShieldCheck size={14} />
          Your administrator account is securely managed.
        </div>
      </div>
    </main>
  );
}
