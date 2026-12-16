"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { getDashboardPathForRole, getRoleLabel, normalizeRole } from "@/lib/auth-utils";

export default function ManagerDashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const role = normalizeRole((session?.user as { role?: string } | undefined)?.role);

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace("/login");
      return;
    }
    if (role !== "manager") {
      router.replace(getDashboardPathForRole(role));
    }
  }, [isPending, session, role, router]);

  if (isPending) {
    return <div className="mx-auto max-w-5xl px-4 py-16 text-sm text-gray-500">Loading your dashboard...</div>;
  }

  if (!session?.user || role !== "manager") {
    return <div className="mx-auto max-w-5xl px-4 py-16 text-sm text-gray-500">Redirecting...</div>;
  }

  const user = session.user as { name?: string | null; email?: string; role?: string };

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-wider text-green-700">Dashboard</p>
        <h1 className="mt-2 text-3xl font-bold text-gray-900">Store Manager Dashboard</h1>
        <p className="mt-3 text-sm text-gray-600">
          Welcome, <span className="font-semibold text-gray-900">{user.name || "Manager"}</span>.
        </p>
        <div className="mt-6 grid gap-3 text-sm text-gray-700 sm:grid-cols-2">
          <div className="rounded-xl bg-green-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-green-700">Email</p>
            <p className="mt-1 break-all">{user.email}</p>
          </div>
          <div className="rounded-xl bg-green-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-green-700">Role</p>
            <p className="mt-1">{getRoleLabel(user.role)}</p>
          </div>
        </div>
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Manager account created with role <span className="font-semibold">manager</span>. Store-specific access rules can be added later when store ownership flows are implemented.
        </div>
        <div className="mt-6">
          <Link href="/" className="inline-flex rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800">
            Go to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
