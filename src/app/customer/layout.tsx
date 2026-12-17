"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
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
  Tag,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getDashboardPathForRole, normalizeRole } from "@/lib/auth-utils";

const navigation = [
  { title: "Overview", href: "/customer/dashboard", icon: LayoutDashboard },
  { title: "My Orders", href: "/customer/orders", icon: ShoppingBag },
  { title: "Track Orders", href: "/customer/tracking", icon: Package },
  { title: "Offers", href: "/customer/dashboard/offers", icon: Tag },
  { title: "My Wishlist", href: "/customer/wishlist", icon: Heart },
  { title: "My Cart", href: "/cart", icon: ShoppingCart },
  { title: "My Reviews", href: "/customer/reviews", icon: Star },
];

const accountNavigation = [
  { title: "My Profile", href: "/customer/profile", icon: UserRound },
  { title: "Settings", href: "/customer/settings", icon: Settings },
];

export default function CustomerLayout({ children }: { children: ReactNode }) {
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
      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout Error:", error);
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
    <div className="space-y-1">
      {items.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setSidebarOpen(false)}
            className={`group flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-all ${
              active
                ? "bg-[#E8F3E8] text-[#247A35]"
                : "text-gray-500 hover:bg-[#F3F7F1] hover:text-[#247A35]"
            }`}
          >
            <span className="flex items-center gap-3">
              <Icon size={19} />
              {item.title}
            </span>
            {active && <ChevronRight size={16} />}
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
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-gray-100 bg-white transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-[76px] items-center justify-between border-b border-gray-100 px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#247A35] text-white">
              <Leaf size={23} />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-[#174D27]">GreenBasket</h1>
              <p className="text-[10px] font-semibold uppercase tracking-[2px] text-gray-400">Customer Portal</p>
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

        <div className="flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-3 px-4 text-[10px] font-bold uppercase tracking-[1.8px] text-gray-400">Menu</p>
          {renderNavigation(navigation)}
          <p className="mb-3 mt-8 px-4 text-[10px] font-bold uppercase tracking-[1.8px] text-gray-400">Account</p>
          {renderNavigation(accountNavigation)}
        </div>

        <div className="space-y-2 border-t border-gray-100 p-4">
          <div className="mb-2 rounded-xl bg-[#F3F7F1] px-4 py-3">
            <p className="truncate text-sm font-semibold text-gray-800">{user.name || "Customer"}</p>
            <p className="truncate text-[11px] text-gray-500">{user.email || ""}</p>
          </div>
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-gray-500 transition hover:bg-[#F3F7F1] hover:text-[#247A35]"
          >
            <Store size={19} />
            Back to Website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-500 transition hover:bg-red-50 disabled:opacity-50"
          >
            <LogOut size={19} />
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-[270px]">
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-gray-100 bg-white/95 px-4 backdrop-blur-md sm:px-7 lg:px-9">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 lg:hidden"
            >
              <Menu size={21} />
            </button>
            <div>
              <h2 className="text-lg font-bold text-gray-800">{pageTitle}</h2>
              <p className="hidden text-xs text-gray-400 sm:block">Manage your shopping experience</p>
            </div>
          </div>

          <Link
            href="/shop"
            className="flex items-center gap-2 rounded-xl bg-[#247A35] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#195D29] sm:text-sm"
          >
            <Store size={16} />
            <span>Shop Now</span>
          </Link>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
