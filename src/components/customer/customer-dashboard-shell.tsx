"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useState } from "react";
import {
  LayoutDashboard,
  Tag,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Heart,
  PackageCheck,
  MapPin,
  Headset,
  Leaf,
  Menu,
  X,
  Bell,
  Search,
  ChevronDown,
  LogOut,
  UserRound,
  Crown,
  ArrowUpRight,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

type NavItem = {
  name: string;
  href: string;
  icon: typeof LayoutDashboard;
  badge?: string;
  soon?: boolean;
};

const navGroups: { title: string; items: NavItem[] }[] = [
  {
    title: "DISCOVER",
    items: [
      {
        name: "Overview",
        href: "/customer/dashboard",
        icon: LayoutDashboard,
      },
      {
        name: "Special Offers",
        href: "/customer/dashboard/offers",
        icon: Tag,
        badge: "8 New",
      },
      {
        name: "Browse Shop",
        href: "/shop",
        icon: ShoppingBag,
      },
    ],
  },
  {
    title: "SHOPPING",
    items: [
      {
        name: "My Cart",
        href: "/cart",
        icon: ShoppingCart,
      },
      {
        name: "My Orders",
        href: "/customer/dashboard/orders",
        icon: PackageCheck,
        soon: true,
      },
      {
        name: "Saved Wishlist",
        href: "/customer/dashboard/wishlist",
        icon: Heart,
        soon: true,
      },
    ],
  },
  {
    title: "REWARDS & ACCOUNT",
    items: [
      {
        name: "GreenClub Perks",
        href: "/customer/dashboard/offers#loyalty-perks",
        icon: Sparkles,
      },
      {
        name: "Delivery Addresses",
        href: "/customer/dashboard/addresses",
        icon: MapPin,
        soon: true,
      },
    ],
  },
];

const notifications = [
  {
    id: "n1",
    title: "Flash Deal: 35% Off Organic Harvest",
    time: "12m ago",
    unread: true,
  },
  {
    id: "n2",
    title: "Code FRESH25 expires in 6 hours",
    time: "2h ago",
    unread: true,
  },
  {
    id: "n3",
    title: "You unlocked Free Express Delivery",
    time: "Yesterday",
    unread: false,
  },
];

export default function CustomerDashboardShell({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = authClient.useSession();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState("");

  const sessionUser = session?.user as
    | { name?: string | null; email?: string | null }
    | undefined;

  const displayName = sessionUser?.name?.trim() || "Sarah Johnson";
  const displayEmail = sessionUser?.email || "sarah.j@greenbasket.com";
  const avatarInitial = displayName.charAt(0).toUpperCase();

  const handleSignOut = async () => {
    setProfileOpen(false);
    if (sessionUser) {
      await authClient.signOut();
      router.push("/login");
      router.refresh();
    } else {
      router.push("/login");
    }
  };

  const pageTitle = pathname.includes("/offers")
    ? "Offers & Member Rewards"
    : "Customer Overview";

  return (
    <div className="min-h-screen bg-[#F4F8F4] lg:flex">
      {/* Mobile Sidebar Backdrop */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-emerald-950/40 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[268px] flex-col border-r border-emerald-100/80 bg-white transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex h-[78px] items-center justify-between border-b border-emerald-100/70 px-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#166534] to-[#2AA88A] text-white shadow-md shadow-emerald-700/20">
              <Leaf size={21} strokeWidth={2.4} />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-[#143524]">
                Green<span className="text-[#2AA88A]">Basket</span>
              </span>
              <p className="text-[10px] font-semibold uppercase tracking-[1.8px] text-emerald-700/70">
                Customer Hub
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-2 text-gray-500 hover:bg-emerald-50 lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        {/* Gold Membership Card */}
        <div className="mx-4 mt-5 rounded-2xl bg-gradient-to-br from-[#103D2A] via-[#17543A] to-[#1E6E4B] p-4 text-white shadow-lg shadow-emerald-950/15">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B7F36B]/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#B7F36B]">
              <Crown size={12} />
              GreenClub Gold
            </span>
            <span className="text-xs font-bold text-[#D5F2B9]">1,420 pts</span>
          </div>
          <p className="mt-3 text-sm font-semibold">Free Express Delivery</p>
          <p className="mt-0.5 text-[11px] text-emerald-100/75">
            580 pts away from Emerald VIP
          </p>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
            <div className="h-full w-[71%] rounded-full bg-gradient-to-r from-[#B7F36B] to-[#76D75F]" />
          </div>
        </div>

        {/* Navigation */}
        <nav className="mt-5 flex-1 space-y-6 overflow-y-auto px-4 pb-6">
          {navGroups.map((group) => (
            <div key={group.title}>
              <p className="mb-2.5 px-3 text-[10px] font-bold tracking-[1.8px] text-gray-400">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const cleanHref = item.href.split("#")[0];
                  const active =
                    !item.soon &&
                    (pathname === cleanHref ||
                      (cleanHref !== "/customer/dashboard" &&
                        pathname.startsWith(cleanHref)));

                  if (item.soon) {
                    return (
                      <div
                        key={item.name}
                        className="flex cursor-not-allowed items-center justify-between rounded-xl px-3 py-2.5 text-[13px] font-medium text-gray-400"
                      >
                        <span className="flex items-center gap-3">
                          <Icon size={18} />
                          {item.name}
                        </span>
                        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-500">
                          Soon
                        </span>
                      </div>
                    );
                  }

                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-[13px] font-semibold transition-all ${
                        active
                          ? "bg-gradient-to-r from-[#1D8F6E] to-[#58C456] text-white shadow-md shadow-emerald-600/20"
                          : "text-gray-600 hover:bg-emerald-50/80 hover:text-[#185838]"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon size={18} />
                        {item.name}
                      </span>
                      {item.badge && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            active
                              ? "bg-white/25 text-white"
                              : "bg-emerald-100 text-emerald-800"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Support & Storefront */}
        <div className="border-t border-emerald-100/80 p-4">
          <div className="mb-3 rounded-xl border border-emerald-100 bg-emerald-50/60 p-3">
            <div className="flex items-center gap-2">
              <Headset size={16} className="text-emerald-700" />
              <span className="text-xs font-bold text-[#143524]">
                Concierge Support
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-gray-600">
              Questions about an offer or delivery? We&apos;re here 24/7.
            </p>
          </div>

          <Link
            href="/"
            className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-gray-600 transition hover:bg-emerald-50 hover:text-emerald-800"
          >
            <span>Back to Storefront</span>
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="min-w-0 flex-1">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-[78px] items-center justify-between border-b border-emerald-100/70 bg-white/90 px-4 backdrop-blur-xl sm:px-7 lg:px-9">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="rounded-xl border border-emerald-100 bg-white p-2.5 text-gray-600 transition hover:bg-emerald-50 lg:hidden"
            >
              <Menu size={20} />
            </button>

            <div>
              <p className="text-[11px] font-medium text-gray-400">
                GreenBasket / Customer Hub
              </p>
              <h2 className="text-sm font-bold text-[#143524] sm:text-base">
                {pageTitle}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-4">
            {/* Search Input */}
            <div className="hidden w-64 items-center gap-2.5 rounded-xl border border-emerald-100 bg-[#F7FAF7] px-3.5 py-2 md:flex">
              <Search size={16} className="text-gray-400" />
              <input
                type="text"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && quickSearch.trim()) {
                    router.push(
                      `/shop?q=${encodeURIComponent(quickSearch.trim())}`,
                    );
                  }
                }}
                placeholder="Search groceries..."
                className="w-full bg-transparent text-xs text-gray-700 outline-none placeholder:text-gray-400"
              />
            </div>

            {/* Savings Pill */}
            <div className="hidden items-center gap-1.5 rounded-full border border-emerald-200/70 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 xl:flex">
              <Sparkles size={14} className="text-emerald-600" />
              <span>$148.50 saved this month</span>
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setProfileOpen(false);
                }}
                className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-100 bg-white text-gray-600 transition hover:bg-emerald-50 hover:text-emerald-700"
              >
                <Bell size={18} />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-amber-500 ring-2 ring-white" />
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-12 w-72 rounded-2xl border border-emerald-100 bg-white p-3 shadow-xl shadow-emerald-950/10">
                  <div className="mb-2 flex items-center justify-between px-1">
                    <span className="text-xs font-bold text-gray-900">
                      Offer Alerts
                    </span>
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      2 New
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {notifications.map((item) => (
                      <div
                        key={item.id}
                        className={`rounded-xl p-2.5 text-xs ${
                          item.unread ? "bg-emerald-50/70" : "bg-gray-50/60"
                        }`}
                      >
                        <p className="font-semibold text-gray-800">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-gray-500">
                          {item.time}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative border-l border-emerald-100 pl-2.5 sm:pl-4">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((prev) => !prev);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2.5 rounded-xl p-1 transition hover:bg-emerald-50/70"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#2AA88A] to-[#76D75F] text-sm font-bold text-white shadow-sm">
                  {avatarInitial}
                </div>
                <div className="hidden text-left sm:block">
                  <p className="max-w-[130px] truncate text-xs font-bold text-gray-900">
                    {displayName}
                  </p>
                  <p className="text-[10px] font-medium text-emerald-700">
                    Gold Member
                  </p>
                </div>
                <ChevronDown size={15} className="hidden text-gray-400 sm:block" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-12 w-56 rounded-2xl border border-emerald-100 bg-white p-2 shadow-xl shadow-emerald-950/10">
                  <div className="px-3 py-2">
                    <p className="truncate text-xs font-bold text-gray-900">
                      {displayName}
                    </p>
                    <p className="truncate text-[11px] text-gray-500">
                      {displayEmail}
                    </p>
                  </div>
                  <div className="my-1 border-t border-gray-100" />
                  <Link
                    href="/customer/dashboard"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-gray-700 hover:bg-emerald-50"
                  >
                    <UserRound size={15} className="text-emerald-700" />
                    Dashboard Overview
                  </Link>
                  <Link
                    href="/customer/dashboard/offers"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-gray-700 hover:bg-emerald-50"
                  >
                    <Tag size={15} className="text-emerald-700" />
                    My Offers &amp; Coupons
                  </Link>
                  <div className="my-1 border-t border-gray-100" />
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    <LogOut size={15} />
                    {sessionUser ? "Sign Out" : "Sign In"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="mx-auto w-full max-w-[1480px] p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
