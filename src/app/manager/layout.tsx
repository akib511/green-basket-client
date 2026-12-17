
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
import {
  getDashboardPathForRole,
  getRoleLabel,
  normalizeRole,
} from "@/lib/auth-utils";
import { fetchManagerContext, type ManagerContext } from "@/lib/api";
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
  Leaf,
  CheckCircle2,
  CircleAlert,
  Info,
} from "lucide-react";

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
];

const accountNavigation = [
  { label: "Notifications", href: "/manager/notifications", icon: Bell },
  { label: "My Profile", href: "/manager/profile", icon: UserRound },
  { label: "Settings", href: "/manager/settings", icon: Settings },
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
      setToast({
        message,
        type,
        id: Date.now(),
      });
    },
    []
  );

  // Authentication & Role Protection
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

  // Load Manager Store Information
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
          showToast(
            "Unable to load your store information.",
            "error"
          );
        }
      }
    };

    loadContext();

    return () => {
      active = false;
    };
  }, [session?.user, role, showToast]);

  // Auto Dismiss Toast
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
          className={`fixed inset-y-0 left-0 z-50 flex w-[265px] flex-col border-r border-gray-100 bg-white transition-transform duration-300 lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex h-[76px] items-center justify-between border-b border-gray-100 px-6">
            <Link
              href="/"
              className="flex items-center gap-2.5"
            >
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
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 lg:hidden"
            >
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-7">
            <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[1.5px] text-gray-400">
              Workspace
            </p>

            <nav className="space-y-1.5">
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
                const active =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition ${
                      active
                        ? "bg-green-700 text-white"
                        : "text-gray-500 hover:bg-green-50 hover:text-green-800"
                    }`}
                  >
                    <Icon size={19} />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Store Information */}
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

              <p className="mt-1 text-xs capitalize text-gray-500">
                {managerContext?.store?.status || "Waiting for assignment"}
              </p>
            </div>

            <button
              type="button"
              onClick={() => router.push("/")}
              className="mt-4 flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold text-gray-500 transition hover:bg-red-50 hover:text-red-600"
            >
              <LogOut size={19} />
              Back to Website
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <div className="min-h-screen lg:pl-[265px]">
          {/* Topbar */}
          <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-gray-100 bg-white/95 px-4 backdrop-blur-md sm:px-7 lg:px-9">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-xl border border-gray-200 p-2 text-gray-600 lg:hidden"
              >
                <Menu size={21} />
              </button>

              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {navigation.find((item) => item.href === pathname)?.label ||
                    accountNavigation.find(
                      (item) => item.href === pathname
                    )?.label ||
                    (pathname.startsWith("/manager/products/")
                      ? "Product Management"
                      : "Manager Portal")}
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
                type="button"
                aria-label="Notifications"
                onClick={() => router.push("/manager/notifications")}
                className="relative rounded-xl border border-gray-100 p-2.5 text-gray-500 transition hover:bg-green-50 hover:text-green-700"
              >
                <Bell size={19} />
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

                <ChevronDown
                  size={15}
                  className="hidden text-gray-400 sm:block"
                />
              </div>
            </div>
          </header>

          {/* Nested Pages */}
          <main className="min-h-[calc(100vh-76px)]">
            {children}
          </main>
        </div>

        {/* Global Toast */}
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