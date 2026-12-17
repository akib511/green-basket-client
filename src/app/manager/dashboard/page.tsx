"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { getDashboardPathForRole, normalizeRole } from "@/lib/auth-utils";
import {
  fetchManagerContext,
  fetchManagerDashboardStats,
  type ManagerContext,
  type ManagerDashboardStats,
} from "@/lib/api";
import {
  Store,
  Package,
  Plus,
  ShoppingBag,
  CheckCircle2,
  CircleAlert,
  Boxes,
  Clock3,
  ArrowUpRight,
  ArrowRight,
  ChartNoAxesCombined,
  RefreshCw,
} from "lucide-react";

const metrics = [
  {
    title: "Total Products",
    key: "total",
    description: "Products in your store",
    icon: Package,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Available Products",
    key: "available",
    description: "Currently available",
    icon: CheckCircle2,
    color: "bg-green-50 text-green-600",
  },
  {
    title: "Low Stock",
    key: "lowStock",
    description: "Need restocking (1–10)",
    icon: CircleAlert,
    color: "bg-amber-50 text-amber-600",
  },
  {
    title: "Out of Stock",
    key: "outOfStock",
    description: "Currently unavailable",
    icon: Boxes,
    color: "bg-red-50 text-red-600",
  },
] as const;

const orderMetrics = [
  {
    title: "Total Orders",
    icon: ShoppingBag,
    color: "text-blue-600 bg-blue-50",
  },
  {
    title: "Pending Orders",
    icon: Clock3,
    color: "text-amber-600 bg-amber-50",
  },
  {
    title: "Completed Orders",
    icon: CheckCircle2,
    color: "text-green-600 bg-green-50",
  },
];

export default function ManagerDashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [managerContext, setManagerContext] =
    useState<ManagerContext | null>(null);

  const [dashboardStats, setDashboardStats] =
    useState<ManagerDashboardStats | null>(null);

  const [isLoadingContext, setIsLoadingContext] = useState(true);
  const [isLoadingStats, setIsLoadingStats] = useState(true);

  const [contextError, setContextError] = useState("");
  const [statsError, setStatsError] = useState("");
  const [noStoreError, setNoStoreError] = useState("");

  const role = normalizeRole(
    (session?.user as { role?: string } | undefined)?.role
  );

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

  useEffect(() => {
    if (!session?.user || role !== "manager") return;

    let isMounted = true;

    const loadDashboard = async () => {
      setIsLoadingContext(true);
      setIsLoadingStats(true);
      setContextError("");
      setStatsError("");
      setNoStoreError("");

      const [contextResult, statsResult] = await Promise.all([
        fetchManagerContext(),
        fetchManagerDashboardStats(),
      ]);

      if (!isMounted) return;

      if (contextResult.success && contextResult.data) {
        setManagerContext(contextResult.data);
      } else if (
        contextResult.message === "No assigned store found for this manager"
      ) {
        setNoStoreError(contextResult.message);
      } else {
        setContextError(
          contextResult.message || "Failed to load manager information."
        );
      }

      if (statsResult.success && statsResult.data) {
        setDashboardStats(statsResult.data);
      } else {
        setStatsError(
          statsResult.message || "Failed to load product statistics."
        );
      }

      setIsLoadingContext(false);
      setIsLoadingStats(false);
    };

    loadDashboard();

    return () => {
      isMounted = false;
    };
  }, [session?.user, role]);

  if (isPending || !session?.user || role !== "manager") {
    return (
      <div className="flex min-h-[calc(100vh-76px)] items-center justify-center">
        <div className="text-sm font-medium text-gray-500">
          Loading your dashboard...
        </div>
      </div>
    );
  }

  const user = session.user as { name?: string | null };

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-7 sm:px-7 lg:px-9">
      <section className="mb-8 flex flex-col justify-between gap-5 rounded-2xl bg-gradient-to-r from-green-800 via-green-700 to-green-600 p-6 text-white shadow-lg shadow-green-900/10 sm:flex-row sm:items-center sm:p-8">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-[11px] font-semibold text-green-50">
            <span className="h-1.5 w-1.5 rounded-full bg-green-300" />
            Store Management Portal
          </div>

          <h1 className="text-2xl font-extrabold sm:text-3xl">
            Welcome back, {user.name?.split(" ")[0] || "Manager"}!
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-green-100">
            Here&apos;s what&apos;s happening with your store today. Keep track
            of products, orders and store performance.
          </p>
        </div>

        <Link
          href="/manager/products/add"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-green-800 shadow-sm transition hover:bg-green-50"
        >
          <Plus size={18} />
          Add New Product
        </Link>
      </section>

      {isLoadingContext && (
        <div className="mb-6 rounded-xl border border-green-100 bg-white p-4 text-sm text-gray-500">
          Loading your store information...
        </div>
      )}

      {contextError && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {contextError}
        </div>
      )}

      {noStoreError && (
        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          {noStoreError}
        </div>
      )}

      <section className="mb-9">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-gray-900">
              Products Overview
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              Monitor your store inventory
            </p>
          </div>

          <Link
            href="/manager/products"
            className="flex items-center gap-1 text-xs font-bold text-green-700 hover:text-green-900"
          >
            View Products <ArrowUpRight size={15} />
          </Link>
        </div>

        {statsError && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <span>{statsError}</span>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex shrink-0 items-center gap-1 font-bold"
            >
              <RefreshCw size={14} />
              Retry
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric) => {
            const Icon = metric.icon;
            const value = dashboardStats?.products[metric.key];

            return (
              <div
                key={metric.title}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div className={`rounded-xl p-3 ${metric.color}`}>
                    <Icon size={21} />
                  </div>
                  <ArrowUpRight size={17} className="text-gray-300" />
                </div>

                <p className="mt-5 text-2xl font-extrabold text-gray-900">
                  {isLoadingStats ? (
                    <span className="text-gray-300">...</span>
                  ) : (
                    value ?? "-"
                  )}
                </p>

                <p className="mt-1 text-sm font-semibold text-gray-700">
                  {metric.title}
                </p>

                <p className="mt-1 text-xs text-gray-400">
                  {metric.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mb-9">
        <div className="mb-5">
          <h2 className="text-lg font-extrabold text-gray-900">
            Orders Overview
          </h2>
          <p className="mt-1 text-xs text-gray-400">
            Track your customer orders
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {orderMetrics.map((metric) => {
            const Icon = metric.icon;

            return (
              <div
                key={metric.title}
                className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
              >
                <div className={`rounded-xl p-3 ${metric.color}`}>
                  <Icon size={23} />
                </div>

                <div>
                  <p className="text-2xl font-extrabold text-gray-400">—</p>
                  <p className="mt-1 text-sm font-semibold text-gray-500">
                    {metric.title}
                  </p>
                  <p className="mt-1 text-[11px] text-gray-400">
                    Orders API not connected
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mb-9 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-gray-900">
                Sales Overview
              </h2>
              <p className="mt-1 text-xs text-gray-400">
                Your store revenue performance
              </p>
            </div>

            <select
              disabled
              aria-label="Sales period"
              className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-500 outline-none"
            >
              <option>Last 7 Days</option>
            </select>
          </div>

          <div className="mt-8 flex h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50/70 text-center">
            <div className="mb-3 rounded-xl bg-green-50 p-3 text-green-700">
              <ChartNoAxesCombined size={26} />
            </div>
            <p className="text-sm font-bold text-gray-700">
              Sales Analytics
            </p>
            <p className="mt-1 max-w-xs text-xs leading-5 text-gray-400">
              Sales analytics will be available after the Orders and Payment
              APIs are connected.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-gray-900">My Store</h2>
            <Store size={20} className="text-green-700" />
          </div>

          <div className="mt-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-green-700">
            <Store size={27} />
          </div>

          <h3 className="mt-4 text-lg font-bold text-gray-900">
            {managerContext?.store?.name || "Store Information"}
          </h3>

          <p className="mt-1 text-xs text-gray-400">
            Your assigned grocery store
          </p>

          <div className="mt-5 border-t border-gray-100 pt-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">Store Status</span>
              <span className="rounded-full bg-green-50 px-3 py-1 text-[11px] font-bold capitalize text-green-700">
                {managerContext?.store?.status || "Not available"}
              </span>
            </div>
          </div>

          <Link
            href="/manager/store"
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-4 py-3 text-xs font-bold text-white transition hover:bg-green-800"
          >
            Manage My Store <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-gray-900">
              Recent Orders
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              Latest orders from your store
            </p>
          </div>

          <Link
            href="/manager/orders"
            className="flex items-center gap-1 text-xs font-bold text-green-700 hover:text-green-900"
          >
            View All Orders <ArrowUpRight size={15} />
          </Link>
        </div>

        <div className="mt-6 flex min-h-[190px] flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50/70 px-4 text-center">
          <div className="mb-3 rounded-xl bg-white p-3 text-gray-400 shadow-sm">
            <ShoppingBag size={25} />
          </div>

          <p className="text-sm font-bold text-gray-700">
            Recent orders will appear here
          </p>

          <p className="mt-1 max-w-sm text-xs leading-5 text-gray-400">
            Recent orders will appear after the Orders API is implemented.
          </p>
        </div>
      </section>
    </div>
  );
}