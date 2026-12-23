"use client";

import { Suspense, type ReactNode, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingCart,
  Truck,
  Users,
  ChartNoAxesCombined,
  Settings,
  UserRound,
  Headphones,
  Bell,
  Menu,
  X,
  Leaf,
  Store,
  Package,
  Tags,
  CreditCard,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getDashboardPathForRole, normalizeRole } from "@/lib/auth-utils";
import DashboardUserActions from "@/components/shared/dashboard-user-actions";

const menuGroups = [
  {
    title: "MENU",
    items: [
      { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
      { name: "Orders", href: "/admin/dashboard/orders", icon: ShoppingCart },
      { name: "Deliveries", href: "/admin/dashboard/deliveries", icon: Truck },
      { name: "Customers", href: "/admin/dashboard/users", icon: Users },
      { name: "Managers", href: "/admin/dashboard/managers", icon: UserRound },
      { name: "Stores", href: "/admin/dashboard/stores", icon: Store },
      { name: "Products", href: "/admin/dashboard/products", icon: Package },
      { name: "Categories", href: "/admin/dashboard/categories", icon: Tags },
      { name: "Transactions", href: "/admin/dashboard/transactions", icon: CreditCard },
      { name: "Reports & Analytics", href: "/admin/dashboard/analytics", icon: ChartNoAxesCombined },
      { name: "Settings", href: "/admin/dashboard/settings", icon: Settings },
      { name: "My Account", href: "/admin/dashboard/profile", icon: UserRound },
    ],
  },
  {
    
    items: [
      
      { name: "Notifications", href: "/admin/dashboard/notifications", icon: Bell },
    ],
  },
];

function AdminDashboardLayoutInner({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  const role = normalizeRole((session?.user as { role?: string } | undefined)?.role);
  const user = session?.user as
    | { name?: string | null; email?: string | null; image?: string | null; photoURL?: string | null }
    | undefined;

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace("/login");
      return;
    }
    if (role !== "admin") {
      router.replace(getDashboardPathForRole(role));
    }
  }, [isPending, session, role, router]);

  const pageTitle =
    menuGroups.flatMap((group) => group.items).find((item) => item.href === pathname)?.name ||
    "Admin Dashboard";

  const handleLogout = async () => {
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  };

  if (isPending || !session?.user || role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F3F7F3]">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-green-100 border-t-green-700" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F3F7F3] lg:flex">
      {mobileOpen && (
        <button
          aria-label="Close sidebar"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[210px] flex-col border-r border-gray-100 bg-white transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-[76px] items-center justify-between border-b border-gray-100 px-6">
          <Link href="/admin/dashboard" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E8F6EC] text-[#269B61]">
              <Leaf size={24} />
            </div>
            <div>
              <span className="block text-xl font-bold tracking-tight text-[#1F8F57]">
                GreenBasket
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[1.6px] text-gray-400">
                Admin Panel
              </span>
            </div>
          </Link>

          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-5">
          {menuGroups.map((group) => (
            <div key={group.title}>
              <p className="mb-3 px-2 text-[11px] font-semibold tracking-[0.5px] text-gray-400">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;

                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-[13px] font-medium transition-all ${
                        active
                          ? "bg-gradient-to-r from-[#2AA88A] to-[#76D75F] text-white shadow-md shadow-green-100"
                          : "text-gray-600 hover:bg-[#F0F8F1] hover:text-[#23945C]"
                      }`}
                    >
                      <Icon size={18} />
                      <span className="truncate">{item.name}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-gray-100 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-[#F6FAF6] px-3 py-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E7F4EA] text-[#29985D]">
              <ShieldCheck size={20} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-gray-800">
                Administrator
              </p>
              <p className="text-[11px] text-gray-400">Super Admin</p>
            </div>

            <Link
              href="/"
              aria-label="Back to website"
              className="rounded-lg p-2 text-gray-400 transition hover:bg-white hover:text-red-500"
              title="Back to website"
            >
              <LogOut size={17} />
            </Link>
          </div>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 border-b border-gray-100 bg-white/90 backdrop-blur-md">
          <div className="flex h-[64px] items-center justify-between gap-3 px-4 sm:px-5 lg:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                aria-label="Open sidebar"
                onClick={() => setMobileOpen(true)}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 shadow-sm hover:bg-gray-50 lg:hidden"
              >
                <Menu size={20} />
              </button>

              <div className="min-w-0">
                <p className="text-[11px] font-medium text-gray-400">GreenBasket / Admin</p>
                <h1 className="truncate text-base font-bold text-gray-900 sm:text-lg">{pageTitle}</h1>
              </div>
            </div>

            <DashboardUserActions
              user={{
                name: user?.name?.trim() || "Administrator",
                email: user?.email || "",
                role: "admin",
                photoURL: user?.image || user?.photoURL || "",
              }}
              onLogout={handleLogout}
            />
          </div>
        </header>

        <main className="min-h-[calc(100vh-64px)] w-full px-3 py-4 sm:px-4 sm:py-5 lg:px-5 lg:py-6">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function AdminDashboardLayout({ children }: { children: ReactNode }) {
  return (<Suspense fallback={<div className="min-h-screen bg-[#F6F8F3]">{children}</div>}>{<AdminDashboardLayoutInner>{children}</AdminDashboardLayoutInner>}</Suspense>);
}


