"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Leaf,
  ShoppingCart,
  Menu,
  UserRound,
  LogOut,
  LayoutDashboard,
  UserCircle,
  ChevronDown,
  Store,
  ShieldCheck,
  Home,
  ShoppingBag,
  Bell,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

type UserRole = "admin" | "store_manager" | "customer";

type NavbarUser = {
  name: string;
  email: string;
  role: UserRole;
};

type NavbarProps = {
  user?: NavbarUser | null;
  cartCount?: number;
  notificationCount?: number;
  onLogout?: () => void;
};

const navigationLinks = [
  { label: "Home", href: "/", icon: Home },
  { label: "Shop", href: "/shop", icon: ShoppingBag },
];

const dashboardRoutes: Record<UserRole, string> = {
  admin: "/admin/dashboard",
  store_manager: "/manager/dashboard",
  customer: "/customer/dashboard",
};

const profileRoutes: Record<UserRole, string> = {
  admin: "/admin/dashboard",
  store_manager: "/manager/profile",
  customer: "/customer/profile",
};

const notificationsRoutes: Record<UserRole, string> = {
  admin: "/admin/dashboard",
  store_manager: "/manager/notifications",
  customer: "/customer/dashboard",
};

const roleLabels: Record<UserRole, string> = {
  admin: "Administrator",
  store_manager: "Store Manager",
  customer: "Customer",
};

export default function Navbar({
  user = null,
  cartCount = 0,
  notificationCount = 0,
  onLogout,
}: NavbarProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const dashboardHref = user ? dashboardRoutes[user.role] : "/login";
  const profileHref = user ? profileRoutes[user.role] : "/login";
  const notificationsHref = user ? notificationsRoutes[user.role] : "/login";

  const closeMobileMenu = () => setMobileMenuOpen(false);
  const isActive = (href: string) => pathname === href;
  const avatarLetter = user?.name?.charAt(0).toUpperCase() || "U";

  return (
    <header className="sticky top-0 z-50 w-full border-b border-green-100 bg-white/95 shadow-sm shadow-green-900/[0.03] backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

        {/* Logo */}
        <Link href="/" className="group flex shrink-0 items-center gap-2.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-green-500 to-green-700 text-white shadow-lg shadow-green-600/20 transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-105">
            <Leaf size={25} strokeWidth={2.2} />
          </div>
          <div className="flex flex-col">
            <span className="text-[22px] font-extrabold tracking-tight text-green-950 sm:text-2xl">
              Green<span className="text-green-600">Basket</span>
            </span>
            <span className="-mt-1 text-[9px] font-semibold uppercase tracking-[2px] text-gray-400">
              Freshness Delivered
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-2 md:flex">
          {navigationLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`relative rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-200 ${
                isActive(link.href)
                  ? "bg-green-50 text-green-700"
                  : "text-gray-600 hover:bg-green-50 hover:text-green-700"
              }`}
            >
              {link.label}
              {isActive(link.href) && (
                <span className="absolute bottom-0 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-green-600" />
              )}
            </Link>
          ))}

          {user && (
            <Link
              href={dashboardHref}
              className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-200 ${
                pathname.startsWith(dashboardHref)
                  ? "bg-green-50 text-green-700"
                  : "text-gray-600 hover:bg-green-50 hover:text-green-700"
              }`}
            >
              Dashboard
            </Link>
          )}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {/* Notifications */}
          <Link
            href={notificationsHref}
            aria-label="Notifications"
            className="group relative flex h-11 w-11 items-center justify-center rounded-full border border-green-100 bg-green-50/70 text-green-700 transition-all duration-200 hover:border-green-200 hover:bg-green-100"
          >
            <Bell size={20} strokeWidth={2} className="transition-transform duration-200 group-hover:scale-110" />
            {notificationCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-red-500 px-1 text-[10px] font-bold text-white">
                {notificationCount > 99 ? "99+" : notificationCount}
              </span>
            )}
          </Link>

          {/* Cart */}
          <Link
            href="/cart"
            aria-label={`Shopping cart with ${cartCount} items`}
            className="group relative flex h-11 w-11 items-center justify-center rounded-full border border-green-100 bg-green-50/70 text-green-700 transition-all duration-200 hover:border-green-200 hover:bg-green-100"
          >
            <ShoppingCart size={21} strokeWidth={2} className="transition-transform duration-200 group-hover:scale-110" />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-orange-500 px-1 text-[10px] font-bold text-white">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </Link>

          {!user ? (
            <>
              <Link href="/login">
                <Button variant="ghost" className="h-11 rounded-full px-5 font-semibold text-green-700 hover:bg-green-50 hover:text-green-800">
                  Login
                </Button>
              </Link>
              <Link href="/register">
                <Button className="h-11 rounded-full bg-green-600 px-6 font-semibold text-white shadow-md shadow-green-600/20 transition-all hover:-translate-y-0.5 hover:bg-green-700 hover:shadow-lg hover:shadow-green-600/25">
                  Get Started
                </Button>
              </Link>
            </>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger className="group flex h-12 items-center gap-2 rounded-full border border-transparent px-2.5 transition-all hover:border-green-100 hover:bg-green-50 outline-none">
                <Avatar className="h-9 w-9 border-2 border-green-100">
                  <AvatarFallback className="bg-green-100 font-bold text-green-700">{avatarLetter}</AvatarFallback>
                </Avatar>
                <span className="max-w-28 truncate text-sm font-semibold text-gray-700">{user.name}</span>
                <ChevronDown size={15} className="text-gray-400 transition-transform group-data-[state=open]:rotate-180" />
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" sideOffset={12} className="w-64 rounded-2xl border border-green-100 p-2 shadow-xl shadow-green-950/10">
                <DropdownMenuLabel className="px-3 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-green-100 font-bold text-green-700">{avatarLetter}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-gray-900">{user.name}</p>
                      <p className="truncate text-xs font-normal text-gray-500">{user.email}</p>
                      <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-green-600">{roleLabels[user.role]}</p>
                    </div>
                  </div>
                </DropdownMenuLabel>

                <DropdownMenuSeparator />

                <DropdownMenuItem className="cursor-pointer rounded-lg px-3 py-2.5">
                  <Link href={profileHref} className="flex w-full items-center gap-3">
                    <UserCircle size={17} className="text-green-600" />
                    <span>My Profile</span>
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem className="cursor-pointer rounded-lg px-3 py-2.5">
                  <Link href={dashboardHref} className="flex w-full items-center gap-3">
                    <LayoutDashboard size={17} className="text-green-600" />
                    <span>Dashboard</span>
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem className="cursor-pointer rounded-lg px-3 py-2.5">
                  <Link href={notificationsHref} className="flex w-full items-center gap-3">
                    <Bell size={17} className="text-green-600" />
                    <span>Notifications</span>
                  </Link>
                </DropdownMenuItem>

                {user.role === "store_manager" && (
                  <DropdownMenuItem className="cursor-pointer rounded-lg px-3 py-2.5">
                    <Link href="/manager/store" className="flex w-full items-center gap-3">
                      <Store size={17} className="text-green-600" />
                      <span>Store Settings</span>
                    </Link>
                  </DropdownMenuItem>
                )}

                {user.role === "admin" && (
                  <DropdownMenuItem className="cursor-pointer rounded-lg px-3 py-2.5">
                    <Link href="/admin/dashboard" className="flex w-full items-center gap-3">
                      <ShieldCheck size={17} className="text-green-600" />
                      <span>Admin Panel</span>
                    </Link>
                  </DropdownMenuItem>
                )}

                <DropdownMenuSeparator />

                <DropdownMenuItem onClick={onLogout} className="cursor-pointer rounded-lg px-3 py-2.5 text-red-600 focus:bg-red-50 focus:text-red-600">
                  <LogOut size={17} className="mr-2" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 md:hidden">
          <Link href={notificationsHref} aria-label="Notifications" className="relative flex h-10 w-10 items-center justify-center rounded-full bg-green-50 text-green-700 transition-colors hover:bg-green-100">
            <Bell size={20} />
            {notificationCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-red-500 px-1 text-[10px] font-bold text-white">
                {notificationCount > 99 ? "99+" : notificationCount}
              </span>
            )}
          </Link>

          <Link href="/cart" aria-label={`Shopping cart with ${cartCount} items`} className="relative flex h-10 w-10 items-center justify-center rounded-full bg-green-50 text-green-700 transition-colors hover:bg-green-100">
            <ShoppingCart size={21} />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-orange-500 px-1 text-[10px] font-bold text-white">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </Link>

          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger
              aria-label="Open navigation menu"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-green-100 bg-white text-green-800 transition-colors hover:bg-green-50"
            >
              <Menu size={22} />
            </SheetTrigger>

            <SheetContent side="right" className="w-[300px] border-l border-green-100 bg-white p-0 sm:w-[360px]">
              <div className="flex items-center gap-2.5 border-b border-green-100 bg-green-50/50 px-5 py-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-600 text-white">
                  <Leaf size={23} />
                </div>
                <div>
                  <p className="text-xl font-extrabold text-green-950">
                    Green<span className="text-green-600">Basket</span>
                  </p>
                  <p className="text-[9px] font-semibold uppercase tracking-[2px] text-gray-400">Freshness Delivered</p>
                </div>
              </div>

              <div className="flex h-[calc(100%-89px)] flex-col overflow-y-auto px-5 py-6">
                {user && (
                  <div className="mb-6 flex items-center gap-3 rounded-2xl border border-green-100 bg-green-50/60 p-4">
                    <Avatar className="h-11 w-11 border-2 border-white">
                      <AvatarFallback className="bg-green-100 font-bold text-green-700">{avatarLetter}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate font-bold text-gray-900">{user.name}</p>
                      <p className="truncate text-xs text-gray-500">{user.email}</p>
                      <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-green-600">{roleLabels[user.role]}</p>
                    </div>
                  </div>
                )}

                <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[2px] text-gray-400">Navigation</p>
                <nav className="flex flex-col gap-2">
                  {navigationLinks.map((link) => {
                    const Icon = link.icon;
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={closeMobileMenu}
                        className={`flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-semibold transition-all ${
                          isActive(link.href) ? "bg-green-50 text-green-700" : "text-gray-600 hover:bg-green-50 hover:text-green-700"
                        }`}
                      >
                        <Icon size={19} />
                        {link.label}
                      </Link>
                    );
                  })}
                  {user && (
                    <Link
                      href={dashboardHref}
                      onClick={closeMobileMenu}
                      className={`flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-semibold transition-all ${
                        pathname.startsWith(dashboardHref) ? "bg-green-50 text-green-700" : "text-gray-600 hover:bg-green-50 hover:text-green-700"
                      }`}
                    >
                      <LayoutDashboard size={19} />
                      Dashboard
                    </Link>
                  )}
                </nav>

                <div className="my-6 border-t border-gray-100" />

                {user ? (
                  <>
                    <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[2px] text-gray-400">Account</p>
                    <Link href={profileHref} onClick={closeMobileMenu} className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-semibold text-gray-600 transition-colors hover:bg-green-50 hover:text-green-700">
                      <UserRound size={19} />
                      My Profile
                    </Link>
                    <Link href={notificationsHref} onClick={closeMobileMenu} className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-semibold text-gray-600 transition-colors hover:bg-green-50 hover:text-green-700">
                      <Bell size={19} />
                      Notifications
                    </Link>

                    <div className="mt-auto pt-6">
                      <Button
                        variant="outline"
                        className="h-12 w-full justify-start rounded-xl border-red-100 text-red-600 hover:bg-red-50 hover:text-red-600"
                        onClick={() => {
                          closeMobileMenu();
                          onLogout?.();
                        }}
                      >
                        <LogOut size={18} className="mr-2" />
                        Logout
                      </Button>
                    </div>
                  </>
                ) : (
                  <div className="mt-auto flex flex-col gap-3">
                    <Link href="/login" onClick={closeMobileMenu} className="w-full">
                      <Button variant="outline" className="h-12 w-full rounded-xl border-green-200 font-semibold text-green-700 hover:bg-green-50">
                        Login
                      </Button>
                    </Link>
                    <Link href="/register" onClick={closeMobileMenu} className="w-full">
                      <Button className="h-12 w-full rounded-xl bg-green-600 font-semibold text-white shadow-md shadow-green-600/20 hover:bg-green-700">
                        Get Started
                      </Button>
                    </Link>
                  </div>
                )}

                <div className="mt-6 rounded-xl bg-green-50 p-4 text-center">
                  <p className="text-xs font-semibold text-green-800">Fresh groceries, delivered with care.</p>
                  <p className="mt-1 text-[10px] text-green-600">© 2026 GreenBasket</p>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
