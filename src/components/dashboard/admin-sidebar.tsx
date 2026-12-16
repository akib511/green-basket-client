"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ChartNoAxesCombined,
  Users,
  Store,
  Tags,
  Package,
  ShoppingCart,
  CreditCard,
  Bell,
  Settings,
  Headset,
  Leaf,
  ChevronLeft,
  LogOut,
  ShieldCheck,
  X,
} from "lucide-react";

const navigation = [
  {
    title: "OVERVIEW",
    items: [
      {
        name: "Dashboard",
        href: "/admin/dashboard",
        icon: LayoutDashboard,
      },
      {
        name: "Analytics",
        href: "/admin/dashboard/analytics",
        icon: ChartNoAxesCombined,
      },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      {
        name: "Users",
        href: "/admin/dashboard/users",
        icon: Users,
      },
      {
        name: "Stores",
        href: "/admin/dashboard/stores",
        icon: Store,
      },
      {
        name: "Categories",
        href: "/admin/dashboard/categories",
        icon: Tags,
      },
      {
        name: "Products",
        href: "/admin/dashboard/products",
        icon: Package,
      },
      {
        name: "Orders",
        href: "/admin/dashboard/orders",
        icon: ShoppingCart,
      },
      {
        name: "Transactions",
        href: "/admin/dashboard/transactions",
        icon: CreditCard,
      },
    ],
  },
  {
    title: "SYSTEM",
    items: [
      {
        name: "Notifications",
        href: "/admin/dashboard/notifications",
        icon: Bell,
      },
      {
        name: "Settings",
        href: "/admin/dashboard/settings",
        icon: Settings,
      },
    ],
  },
];

interface AdminSidebarProps {
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export default function AdminSidebar({
  mobileOpen,
  setMobileOpen,
}: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {mobileOpen && (
        <button
          aria-label="Close sidebar"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col bg-[#103D2A] text-white transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-[82px] items-center justify-between border-b border-white/10 px-6">
          <Link href="/admin/dashboard" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B7F36B] text-[#103D2A]">
              <Leaf size={23} strokeWidth={2.5} />
            </div>

            <div>
              <h2 className="text-xl font-bold tracking-tight">
                GreenBasket
              </h2>
              <p className="text-[10px] font-semibold uppercase tracking-[2px] text-emerald-300">
                Admin Console
              </p>
            </div>
          </Link>

          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-2 hover:bg-white/10 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mx-5 mt-6 rounded-2xl border border-white/10 bg-white/[0.07] p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B7F36B] text-[#103D2A]">
              <ShieldCheck size={21} />
            </div>

            <div>
              <p className="text-sm font-semibold">Administrator</p>
              <p className="text-xs text-emerald-200/70">
                Full system access
              </p>
            </div>
          </div>
        </div>

        <nav className="mt-7 flex-1 space-y-7 overflow-y-auto px-5 pb-6">
          {navigation.map((group) => (
            <div key={group.title}>
              <p className="mb-3 px-3 text-[10px] font-bold tracking-[2px] text-emerald-300/60">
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
                      className={`group relative flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-medium transition-all ${
                        active
                          ? "bg-[#B7F36B] text-[#103D2A] shadow-lg shadow-black/10"
                          : "text-emerald-50/70 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <Icon size={18} strokeWidth={2} />

                      <span>{item.name}</span>

                      {active && (
                        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#103D2A]" />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 p-5">
          <div className="mb-4 rounded-xl bg-white/[0.07] p-3">
            <div className="flex items-center gap-2">
              <Headset size={17} className="text-[#B7F36B]" />
              <span className="text-xs font-semibold">
                Need assistance?
              </span>
            </div>

            <p className="mt-2 text-[11px] leading-5 text-emerald-100/60">
              Contact the GreenBasket support team.
            </p>
          </div>

          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-emerald-100/70 transition hover:bg-white/10 hover:text-white"
          >
            <LogOut size={17} />
            Back to Website
          </Link>
        </div>
      </aside>
    </>
  );
}