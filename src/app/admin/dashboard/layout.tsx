"use client";

import { ReactNode, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingCart,
  Truck,
  Users,
  ChartNoAxesCombined,
  Settings,
  UserRound,
  Headphones,
  Mail,
  Bell,
  Search,
  ChevronDown,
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

const menuGroups = [
  {
    title: "MENU",
    items: [
      { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
      { name: "Orders", href: "/admin/dashboard/orders", icon: ShoppingCart },
      { name: "Deliveries", href: "/admin/dashboard/deliveries", icon: Truck },
      { name: "Customers", href: "/admin/dashboard/users", icon: Users },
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
    title: "SUPPORT",
    items: [
      { name: "Help & Support", href: "/admin/dashboard/support", icon: Headphones },
      { name: "Notifications", href: "/admin/dashboard/notifications", icon: Bell },
    ],
  },
];

export default function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F3F7F3] lg:flex">

      {/* Mobile Overlay */}
      {mobileOpen && (
        <button
          aria-label="Close sidebar"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[255px] flex-col border-r border-gray-100 bg-white transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex h-[76px] items-center justify-between border-b border-gray-100 px-6">
          <Link href="/admin/dashboard" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E8F6EC] text-[#269B61]">
              <Leaf size={25} />
            </div>

            <span className="text-xl font-bold tracking-tight text-[#70C66A]">
              GreenBasket
            </span>
          </Link>

          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-7 overflow-y-auto px-5 py-6">
          {menuGroups.map((group) => (
            <div key={group.title}>
              <p className="mb-3 px-1 text-[11px] font-semibold text-gray-500">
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
                      className={`flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-medium transition-all ${
                        active
                          ? "bg-gradient-to-r from-[#2AA88A] to-[#76D75F] text-white shadow-md shadow-green-100"
                          : "text-gray-600 hover:bg-[#F0F8F1] hover:text-[#23945C]"
                      }`}
                    >
                      <Icon size={18} />
                      {item.name}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Profile */}
        <div className="border-t border-gray-100 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E7F4EA] text-[#29985D]">
              <ShieldCheck size={21} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-gray-800">
                Administrator
              </p>
              <p className="text-[11px] text-gray-400">
                Super Admin
              </p>
            </div>

            <Link href="/" aria-label="Back to website">
              <LogOut size={17} className="text-gray-400 hover:text-red-500" />
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Area */}
      <div className="min-w-0 flex-1">

        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-gray-100 bg-white/95 px-4 backdrop-blur-xl sm:px-7 lg:px-9">

          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-gray-200 p-2 text-gray-600 lg:hidden"
            >
              <Menu size={20} />
            </button>

            <div className="hidden w-[300px] items-center gap-3 rounded-xl bg-[#F3F6F4] px-4 py-3 sm:flex">
              <Search size={18} className="text-gray-400" />

              <input
                type="text"
                placeholder="Search something here..."
                className="w-full bg-transparent text-xs outline-none placeholder:text-gray-400"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <button
              aria-label="Messages"
              className="relative rounded-xl bg-gray-50 p-2.5 text-gray-600 hover:bg-green-50"
            >
              <Mail size={19} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
            </button>

            <button
              aria-label="Notifications"
              className="relative rounded-xl bg-gray-50 p-2.5 text-gray-600 hover:bg-green-50"
            >
              <Bell size={19} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-green-500" />
            </button>

            <div className="relative border-l border-gray-100 pl-3 sm:pl-5">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2.5"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E8F6EC] text-sm font-bold text-[#29985D]">
                  A
                </div>

                <div className="hidden text-left sm:block">
                  <p className="text-sm font-semibold text-gray-800">
                    Admin
                  </p>
                  <p className="text-[10px] text-gray-400">
                    admin@greenbasket.com
                  </p>
                </div>

                <ChevronDown size={16} className="text-gray-500" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-14 w-48 rounded-xl border border-gray-100 bg-white p-2 shadow-xl">
                  <Link
                    href="/admin/dashboard/profile"
                    className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-gray-600 hover:bg-gray-50"
                  >
                    <UserRound size={16} />
                    My Account
                  </Link>

                  <Link
                    href="/"
                    className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-red-500 hover:bg-red-50"
                  >
                    <LogOut size={16} />
                    Logout
                  </Link>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="mx-auto w-full max-w-[1700px] p-4 sm:p-7 lg:p-9">
          {children}
        </main>
      </div>
    </div>
  );
}