"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Heart,
  ShoppingCart,
  Star,
  UserRound,
  Settings,
  Store,
  LogOut,
  Menu,
  X,
  Leaf,
  ChevronRight,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getDashboardPathForRole, normalizeRole } from "@/lib/auth-utils";
import { showToast } from "@/lib/toast";
import DashboardUserActions from "@/components/shared/dashboard-user-actions";

const navigation = [
  { title: "Overview", href: "/customer/dashboard", icon: LayoutDashboard },
  { title: "My Orders", href: "/customer/orders", icon: ShoppingBag },
  { title: "Track Orders", href: "/customer/tracking", icon: Package },
  { title: "My Wishlist", href: "/customer/wishlist", icon: Heart },
  { title: "My Cart", href: "/customer/cart", icon: ShoppingCart },
  { title: "My Reviews", href: "/customer/reviews", icon: Star },
];

const accountNavigation = [
  { title: "My Profile", href: "/customer/profile", icon: UserRound },
  { title: "Settings", href: "/customer/settings", icon: Settings },
];

function CustomerLayoutInner({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const role = normalizeRole((session?.user as { role?: string } | undefined)?.role);

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace("/login");
      return;
    }
    if (role !== "customer") {
      router.replace(getDashboardPathForRole(role));
    }
  }, [isPending, session, role, router]);

  const isActive = (href: string) => {
    if (href === "/customer/dashboard") return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await authClient.signOut();
      showToast.success("Logged out", "You have been signed out successfully.");
      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout Error:", error);
      showToast.error("Logout failed", "Unable to log out. Please try again.");
      setLoggingOut(false);
    }
  };

  if (isPending || !session?.user || role !== "customer") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F8F3]">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-green-100 border-t-green-700" />
      </div>
    );
  }

  const user = session.user as { name?: string | null; email?: string | null };
  const pageTitle =
    [...navigation, ...accountNavigation].find((item) => isActive(item.href))?.title ||
    (pathname.startsWith("/customer/orders/") ? "Order Details" : "Customer Dashboard");

  const renderNavigation = (items: typeof navigation) => (
    <div className="space-y-0.5">
      {items.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setSidebarOpen(false)}
            className={`group flex items-center justify-between rounded-lg px-3 py-2.5 text-[13px] font-medium transition-all ${
              active
                ? "bg-[#E8F3E8] text-[#247A35]"
                : "text-gray-500 hover:bg-[#F3F7F1] hover:text-[#247A35]"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Icon size={17} />
              {item.title}
            </span>
            {active && <ChevronRight size={14} />}
          </Link>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F8F3] text-gray-800">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[220px] flex-col border-r border-gray-100 bg-white transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-[68px] items-center justify-between border-b border-gray-100 px-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#247A35] text-white">
              <Leaf size={20} />
            </div>
            <div>
              <h1 className="text-[17px] font-extrabold tracking-tight text-[#174D27]">GreenBasket</h1>
              <p className="text-[9px] font-semibold uppercase tracking-[1.6px] text-gray-400">Customer Portal</p>
            </div>
          </Link>
          <button type="button" onClick={() => setSidebarOpen(false)} className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 lg:hidden">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-5">
          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[1.6px] text-gray-400">Menu</p>
          {renderNavigation(navigation)}
          <p className="mb-2 mt-6 px-3 text-[10px] font-bold uppercase tracking-[1.6px] text-gray-400">Account</p>
          {renderNavigation(accountNavigation)}
        </div>

        <div className="space-y-1.5 border-t border-gray-100 p-3">
          <div className="mb-1.5 rounded-lg bg-[#F3F7F1] px-3 py-2.5">
            <p className="truncate text-[13px] font-semibold text-gray-800">{user.name || "Customer"}</p>
            <p className="truncate text-[10px] text-gray-500">{user.email || ""}</p>
          </div>
          <Link href="/" className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[13px] font-medium text-gray-500 transition hover:bg-[#F3F7F1] hover:text-[#247A35]">
            <Store size={17} />
            Back to Website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-[13px] font-semibold text-red-500 transition hover:bg-red-50 disabled:opacity-50"
          >
            <LogOut size={17} />
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </aside>

      <div className="min-w-0 min-h-screen lg:pl-[220px]">
        <header className="sticky top-0 z-30 border-b border-gray-100 bg-white/90 backdrop-blur-md">
          <div className="flex h-[64px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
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
                <p className="text-[11px] font-medium text-gray-400">GreenBasket / Customer</p>
                <h1 className="truncate text-base font-bold text-gray-900 sm:text-lg">{pageTitle}</h1>
                <p className="hidden text-xs text-gray-400 sm:block">Manage your orders, profile, and shopping activity</p>
              </div>
            </div>

            <DashboardUserActions
              user={{
                name: user.name?.trim() || "Customer",
                email: user.email || "",
                role: "customer",
                photoURL:
                  ((session?.user as { image?: string | null; photoURL?: string | null } | undefined)?.image ||
                    (session?.user as { image?: string | null; photoURL?: string | null } | undefined)?.photoURL ||
                    "") as string,
              }}
              onLogout={handleLogout}
            />
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

export default function CustomerLayout({ children }: { children: ReactNode }) {
  return (<Suspense fallback={<div className="min-h-screen bg-[#F6F8F3]">{children}</div>}>{<CustomerLayoutInner>{children}</CustomerLayoutInner>}</Suspense>);
}

