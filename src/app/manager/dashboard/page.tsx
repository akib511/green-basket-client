"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  authClient,
} from "@/lib/auth-client";
import {
  getDashboardPathForRole,
  getRoleLabel,
  normalizeRole,
} from "@/lib/auth-utils";
import {
  fetchManagerContext,
  type ManagerContext,
} from "@/lib/api";

import {
  LayoutDashboard,
  Store,
  Package,
  Plus,
  ShoppingBag,
  Bell,
  UserRound,
  Settings,
  LogOut,
  Search,
  Menu,
  X,
  ChevronDown,
  TrendingUp,
  TrendingDown,
  Boxes,
  CircleAlert,
  CheckCircle2,
  Clock3,
  ArrowUpRight,
  ArrowRight,
  ChartNoAxesCombined,
  Leaf,
} from "lucide-react";

const navigation = [
  { label: "Dashboard", href: "/manager/dashboard", icon: LayoutDashboard },
  { label: "My Store", href: "/manager/store", icon: Store },
  { label: "Products", href: "/manager/products", icon: Package },
  { label: "Add Product", href: "/manager/products/add", icon: Plus },
  { label: "Manage Orders", href: "/manager/orders", icon: ShoppingBag },
];

const accountNavigation = [
  { label: "Notifications", href: "/manager/notifications", icon: Bell },
  { label: "My Profile", href: "/manager/profile", icon: UserRound },
  { label: "Settings", href: "/manager/settings", icon: Settings },
];

const metrics = [
  {
    title: "Total Products",
    value: "—",
    description: "Products in your store",
    icon: Package,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Available Products",
    value: "—",
    description: "Currently available",
    icon: CheckCircle2,
    color: "bg-green-50 text-green-600",
  },
  {
    title: "Low Stock",
    value: "—",
    description: "Need restocking",
    icon: CircleAlert,
    color: "bg-amber-50 text-amber-600",
  },
  {
    title: "Out of Stock",
    value: "—",
    description: "Currently unavailable",
    icon: Boxes,
    color: "bg-red-50 text-red-600",
  },
];

const orderMetrics = [
  {
    title: "Total Orders",
    value: "—",
    icon: ShoppingBag,
    color: "text-blue-600 bg-blue-50",
  },
  {
    title: "Pending Orders",
    value: "—",
    icon: Clock3,
    color: "text-amber-600 bg-amber-50",
  },
  {
    title: "Completed Orders",
    value: "—",
    icon: CheckCircle2,
    color: "text-green-600 bg-green-50",
  },
];

export default function ManagerDashboardPage() {
  const router = useRouter();
  const pathname = usePathname();

  const { data: session, isPending } = authClient.useSession();

  const [managerContext, setManagerContext] =
    useState<ManagerContext | null>(null);

  const [isLoadingContext, setIsLoadingContext] = useState(true);
  const [contextError, setContextError] = useState("");
  const [noStoreError, setNoStoreError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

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

    const loadManagerContext = async () => {
      setIsLoadingContext(true);
      setContextError("");
      setNoStoreError("");

      try {
        const result = await fetchManagerContext();

        if (!isMounted) return;

        if (!result.success) {
          if (
            result.message ===
            "No assigned store found for this manager"
          ) {
            setNoStoreError(result.message);
          } else {
            setContextError(
              result.message || "Failed to load manager context."
            );
          }

          return;
        }

        setManagerContext(result.data as ManagerContext);
      } catch {
        if (isMounted) {
          setContextError(
            "Something went wrong while loading manager information."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoadingContext(false);
        }
      }
    };

    loadManagerContext();

    return () => {
      isMounted = false;
    };
  }, [session?.user, role]);

  if (isPending || !session?.user || role !== "manager") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7faf7]">
        <div className="text-sm font-medium text-gray-500">
          Loading your dashboard...
        </div>
      </div>
    );
  }

  const user = session.user as {
    name?: string | null;
    email?: string;
    role?: string;
    image?: string | null;
  };

  const initials = (user.name || "Manager")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#f7faf7] text-gray-800">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[265px] flex-col border-r border-gray-100 bg-white transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex h-[76px] items-center justify-between border-b border-gray-100 px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-700 text-white">
              <Leaf size={23} />
            </div>

            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-gray-900">
                Green<span className="text-green-700">Basket</span>
              </h1>
              <p className="text-[10px] font-semibold uppercase tracking-[2px] text-gray-400">
                Manager Portal
              </p>
            </div>
          </Link>

          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-7">
          <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[1.5px] text-gray-400">
            Workspace
          </p>

          <nav className="space-y-1.5">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`group flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition ${
                    active
                      ? "bg-green-700 text-white shadow-lg shadow-green-700/15"
                      : "text-gray-500 hover:bg-green-50 hover:text-green-800"
                  }`}
                >
                  <Icon size={19} />
                  {item.label}

                  {active && (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white" />
                  )}
                </Link>
              );
            })}
          </nav>

          <p className="mb-3 mt-9 px-3 text-[11px] font-bold uppercase tracking-[1.5px] text-gray-400">
            Account
          </p>

          <nav className="space-y-1.5">
            {accountNavigation.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold text-gray-500 transition hover:bg-green-50 hover:text-green-800"
                >
                  <Icon size={19} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Store Card */}
        <div className="px-4 pb-5">
          <div className="rounded-2xl bg-green-50 p-4">
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-green-700">
                <Store size={18} />
              </div>

              <span className="text-xs font-bold text-green-900">
                Your Store
              </span>
            </div>

            <p className="truncate text-sm font-bold text-gray-800">
              {managerContext?.store?.name || "Store not assigned"}
            </p>

            <p className="mt-1 text-xs text-gray-500">
              {managerContext?.store?.status || "Waiting for assignment"}
            </p>
          </div>

          <button
            onClick={() => router.push("/")}
            className="mt-4 flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold text-gray-500 transition hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={19} />
            Back to Website
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <div className="min-h-screen lg:pl-[265px]">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-gray-100 bg-white/95 px-4 backdrop-blur-md sm:px-7 lg:px-9">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-gray-200 p-2 text-gray-600 lg:hidden"
            >
              <Menu size={21} />
            </button>

            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Manager Dashboard
              </h2>
              <p className="hidden text-xs text-gray-400 sm:block">
                Manage your store and daily operations
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <div className="hidden h-10 w-60 items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 md:flex">
              <Search size={17} className="text-gray-400" />
              <input
                type="text"
                placeholder="Search anything..."
                className="w-full bg-transparent text-xs outline-none placeholder:text-gray-400"
              />
            </div>

            <button
              aria-label="Notifications"
              className="relative rounded-xl border border-gray-100 p-2.5 text-gray-500 transition hover:bg-green-50 hover:text-green-700"
            >
              <Bell size={19} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-red-500" />
            </button>

            <div className="flex items-center gap-2.5 border-l border-gray-100 pl-3 sm:pl-5">
              <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-green-100 text-sm font-bold text-green-800">
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.image}
                    alt={user.name || "Manager"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initials
                )}
              </div>

              <div className="hidden sm:block">
                <p className="max-w-32 truncate text-sm font-bold text-gray-800">
                  {user.name || "Manager"}
                </p>
                <p className="text-[11px] text-gray-400">
                  {getRoleLabel(user.role)}
                </p>
              </div>

              <ChevronDown size={15} className="hidden text-gray-400 sm:block" />
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="mx-auto max-w-[1600px] px-4 py-7 sm:px-7 lg:px-9">
          {/* Welcome */}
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
                Here&apos;s what&apos;s happening with your store today.
                Keep track of products, orders and store performance.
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

          {/* Context Errors */}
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

          {/* Product Metrics */}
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

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {metrics.map((metric) => {
                const Icon = metric.icon;

                return (
                  <div
                    key={metric.title}
                    className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <div className={`rounded-xl p-3 ${metric.color}`}>
                        <Icon size={21} />
                      </div>
                      <ArrowUpRight
                        size={17}
                        className="text-gray-300"
                      />
                    </div>

                    <p className="mt-5 text-2xl font-extrabold text-gray-900">
                      {metric.value}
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

          {/* Order Metrics */}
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
                      <p className="text-2xl font-extrabold text-gray-900">
                        {metric.value}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-gray-500">
                        {metric.title}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Analytics + Store Information */}
          <section className="mb-9 grid grid-cols-1 gap-5 xl:grid-cols-3">
            {/* Sales Analytics */}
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
                  Sales chart will appear here when the analytics API is connected.
                </p>
              </div>
            </div>

            {/* Store Information */}
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-gray-900">
                  My Store
                </h2>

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
                  <span className="text-xs text-gray-500">
                    Store Status
                  </span>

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

          {/* Recent Orders */}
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
                Connect the orders API to display your latest customer orders.
              </p>
            </div>
          </section>

          {/* Footer */}
          <footer className="mt-8 flex flex-col justify-between gap-2 border-t border-gray-200 py-5 text-xs text-gray-400 sm:flex-row">
            <p>© 2026 GreenBasket. Manager Portal.</p>
            <p className="flex items-center gap-1">
              Made for better grocery management
              <Leaf size={13} className="text-green-600" />
            </p>
          </footer>
        </main>
      </div>
    </div>
  );
}