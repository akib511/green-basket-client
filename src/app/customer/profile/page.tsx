"use client";

import { UserRound } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function CustomerProfilePage() {
  const { data: session } = authClient.useSession();
  const user = session?.user as { name?: string | null; email?: string | null; role?: string } | undefined;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[1.5px] text-[#247A35]">Account</p>
        <h1 className="mt-2 text-2xl font-extrabold text-gray-800">My Profile</h1>
        <p className="mt-1 text-sm text-gray-500">Your account information.</p>
      </div>
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-[#247A35]"><UserRound size={28} /></div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">{user?.name || "Customer"}</h2>
            <p className="text-sm text-gray-500">{user?.email || "-"}</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-gray-50 p-4">
            <p className="text-[11px] font-bold uppercase tracking-wide text-gray-400">Name</p>
            <p className="mt-1 text-sm font-semibold text-gray-800">{user?.name || "-"}</p>
          </div>
          <div className="rounded-xl bg-gray-50 p-4">
            <p className="text-[11px] font-bold uppercase tracking-wide text-gray-400">Role</p>
            <p className="mt-1 text-sm font-semibold capitalize text-gray-800">{user?.role || "customer"}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
