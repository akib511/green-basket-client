"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { getDashboardPathForRole, normalizeRole } from "@/lib/auth-utils";
import { fetchManagerContext, type ManagerContext } from "@/lib/api";
import {
  LayoutDashboard,
  Store,
  Package,
  Plus,
  ShoppingBag,
  Bell,
  UserRound,
  LogOut,
  Menu,
  X,
  Leaf,
  CheckCircle2,
  CircleAlert,
  Info,
  Star,
} from "lucide-react";
import DashboardUserActions from "@/components/shared/dashboard-user-actions";

type ToastType = "success" | "error" | "info";

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | null>(null);

export function useManagerToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useManagerToast must be used inside ManagerLayout");
  }

  return context;
}

const navigation = [
  { label: "Dashboard", href: "/manager/dashboard", icon: LayoutDashboard },
  { label: "My Store", href: "/manager/store", icon: Store },
  { label: "Products", href: "/manager/products", icon: Package },
  { label: "Add Product", href: "/manager/products/add", icon: Plus },
  { label: "Manage Orders", href: "/manager/orders", icon: ShoppingBag },
  { label: "Reviews", href: "/manager/reviews", icon: Star },
];

const accountNavigation = [
  { label: "Notifications", href: "/manager/notifications", icon: Bell },
  { label: "My Profile", href: "/manager/profile", icon: UserRound },
];

export default function ManagerLayout({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const { data: session, isPending } = authClient.useSession();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [managerContext, setManagerContext] =
    useState<ManagerContext | null>(null);

  const [toast, setToast] = useState<{
    message: string;
    type: ToastType;
    id: number;
  } | null>(null);

  const role = normalizeRole(
    (session?.user as { role?: string } | undefined)?.role
  );

  const showToast = useCallback(
    (message: string, type: ToastType = "success") => {
      setToast({ message, type, id: Date.now() });
    },
    []
  );

  // Authentication and role protection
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

  // Load manager and store information
  useEffect(() => {
    if (!session?.user || role !== "manager") return;

    let active = true;

    const loadContext = async () => {
      try {
        const result = await fetchManagerContext();

        if (active && result.success) {
          setManagerContext(result.data as ManagerContext);
        }
      } catch {
        if (active) {
          showToast("Unable to load your store information.", "error");
        }
      }
    };

    loadContext();

    return () => {
      active = false;
    };
  }, [session?.user, role, showToast]);

  // Store approval protection
  useEffect(() => {
    if (!managerContext) return;

    const status = managerContext.store?.status;

    const registrationStatus = (
      managerContext.store as
        | { registrationStatus?: string }
        | null
        | undefined
    )?.registrationStatus;

    const approved =
      status === "active" &&
      (registrationStatus === "approved" ||
        registrationStatus === undefined);

    const allowedWhenNotApproved = [
      "/manager/dashboard",
      "/manager/store",
      "/manager/profile",
      "/manager/notifications",
    ];

    const isAllowed = allowedWhenNotApproved.some(
      (path) =>
        pathname === path || pathname.startsWith(`${path}/`)
    );

    if (!approved && !isAllowed) {
      router.replace("/manager/store");
    }
  }, [managerContext, pathname, router]);

  // Toast auto close
  useEffect(() => {
    if (!toast) return;

    const timer = window.setTimeout(() => {
      setToast(null);
    }, 3500);

    return () => window.clearTimeout(timer);
  }, [toast]);

  if (isPending || !session?.user || role !== "manager") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F8F2]">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-green-100 border-t-green-700" />
      </div>
    );
  }

  const pageTitle =
    navigation.find((item) => item.href === pathname)?.label ||
    accountNavigation.find((item) => item.href === pathname)?.label ||
    (pathname.startsWith("/manager/products/")
      ? "Product Management"
      : "Manager Portal");

  return (
    <ToastContext.Provider value={{ showToast }}>
      <div className="min-h-screen bg-[#F7FAF7] text-gray-800">
        {/* Mobile Sidebar Overlay */}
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
          className={`fixed inset-y-0 left-0 z-50 flex w-[210px] flex-col border-r border-gray-100 bg-white transition-transform duration-300 lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {/* Logo */}
          <div className="flex h-[64px] items-center justify-between border-b border-gray-100 px-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-700 text-white">
                <Leaf size={20} />
              </div>

              <div>
                <h1 className="text-[16px] font-extrabold tracking-tight text-gray-900">
                  Green<span className="text-green-700">Basket</span>
                </h1>

                <p className="text-[9px] font-semibold uppercase tracking-[1.6px] text-gray-400">
                  Manager Portal
                </p>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 lg:hidden"
            >
              <X size={18} />
            </button>
          </div>

          {/* Navigation */}
          <div className="flex-1 overflow-y-auto px-3 py-5">
            <p className="mb-2 px-2.5 text-[10px] font-bold uppercase tracking-[1.4px] text-gray-400">
              Workspace
            </p>

            <nav className="space-y-1">
              {navigation.map((item) => {
                const Icon = item.icon;

                const active =
                  pathname === item.href ||
                  (item.href === "/manager/products" &&
                    pathname.startsWith("/manager/products/") &&
                    pathname !== "/manager/products/add");

                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`group flex items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-[13px] font-semibold transition ${
                      active
                        ? "bg-green-700 text-white shadow-md shadow-green-700/15"
                        : "text-gray-500 hover:bg-green-50 hover:text-green-800"
                    }`}
                  >
                    <Icon size={17} />

                    {item.label}

                    {active && (
                      <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white" />
                    )}
                  </Link>
                );
              })}
            </nav>

            <p className="mb-2 mt-7 px-2.5 text-[10px] font-bold uppercase tracking-[1.4px] text-gray-400">
              Account
            </p>

            <nav className="space-y-1">
              {accountNavigation.map((item) => {
                const Icon = item.icon;

                const active =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-[13px] font-semibold transition ${
                      active
                        ? "bg-green-700 text-white"
                        : "text-gray-500 hover:bg-green-50 hover:text-green-800"
                    }`}
                  >
                    <Icon size={17} />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Store Information */}
          <div className="px-3 pb-4">
            <div className="rounded-xl bg-green-50 p-3">
              <div className="mb-2 flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-green-700">
                  <Store size={15} />
                </div>

                <span className="text-[10px] font-bold uppercase tracking-wide text-green-900">
                  Your Store
                </span>
              </div>

              <p className="truncate text-[13px] font-bold text-gray-800">
                {managerContext?.store?.name || "Store not assigned"}
              </p>

              <p className="mt-0.5 text-[10px] capitalize text-gray-500">
                {managerContext?.store?.status || "Waiting for assignment"}
              </p>
            </div>

            <button
              type="button"
              onClick={() => router.push("/")}
              className="mt-3 flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-[13px] font-semibold text-gray-500 transition hover:bg-red-50 hover:text-red-600"
            >
              <LogOut size={17} />
              Back to Website
            </button>
          </div>
        </aside>

        {/* Main Area */}
        <div className="min-h-screen min-w-0 lg:pl-[210px]">
          {/* Header */}
          <header className="sticky top-0 z-30 border-b border-gray-100 bg-white/90 backdrop-blur-md">
            <div className="flex h-[64px] items-center justify-between gap-3 px-4 sm:px-5 lg:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 shadow-sm hover:bg-gray-50 lg:hidden"
                  aria-label="Open sidebar menu"
                >
                  <Menu size={18} />
                </button>

                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-gray-400">
                    GreenBasket / Manager
                  </p>

                  <h2 className="truncate text-base font-bold text-gray-900 sm:text-lg">
                    {pageTitle}
                  </h2>

                  <p className="hidden text-xs text-gray-400 sm:block">
                    Manage your store and daily operations
                  </p>
                </div>
              </div>

              <DashboardUserActions
                user={{
                  name:
                    (session?.user as { name?: string | null } | undefined)
                      ?.name?.trim() || "Manager",
                  email:
                    (session?.user as { email?: string | null } | undefined)
                      ?.email || "",
                  role: "store_manager",
                  photoURL:
                    ((session?.user as
                      | {
                          image?: string | null;
                          photoURL?: string | null;
                        }
                      | undefined)?.image ||
                      (session?.user as
                        | {
                            image?: string | null;
                            photoURL?: string | null;
                          }
                        | undefined)?.photoURL ||
                      "") as string,
                }}
                onLogout={async () => {
                  await authClient.signOut();
                  router.push("/login");
                  router.refresh();
                }}
              />
            </div>
          </header>

          {/* Page Content - Reduced Spacing */}
          <main className="min-h-[calc(100vh-64px)] px-3 py-4 sm:px-4 sm:py-5 lg:px-5 lg:py-6">
            {children}
          </main>
        </div>

        {/* Toast Notification */}
        {toast && (
          <div
            key={toast.id}
            role="status"
            className={`fixed right-5 top-5 z-[100] flex w-[calc(100%-40px)] max-w-sm items-center gap-3 rounded-2xl border bg-white p-4 shadow-2xl animate-in slide-in-from-top-3 ${
              toast.type === "success"
                ? "border-green-200"
                : toast.type === "error"
                  ? "border-red-200"
                  : "border-blue-200"
            }`}
          >
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                toast.type === "success"
                  ? "bg-green-50 text-green-700"
                  : toast.type === "error"
                    ? "bg-red-50 text-red-600"
                    : "bg-blue-50 text-blue-600"
              }`}
            >
              {toast.type === "success" ? (
                <CheckCircle2 size={21} />
              ) : toast.type === "error" ? (
                <CircleAlert size={21} />
              ) : (
                <Info size={21} />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-gray-900">
                {toast.type === "success"
                  ? "Success"
                  : toast.type === "error"
                    ? "Something went wrong"
                    : "Information"}
              </p>

              <p className="mt-0.5 text-xs leading-5 text-gray-500">
                {toast.message}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Close notification"
              className="text-gray-400 hover:text-gray-700"
            >
              <X size={17} />
            </button>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}