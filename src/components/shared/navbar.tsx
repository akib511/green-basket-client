"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  Home,
  ShoppingBag,
  ShoppingCart,
  LayoutDashboard,
  UserRound,
  Bell,
  Settings,
  LogOut,
  Store,
  ShieldCheck,
  ChevronDown,
  Leaf,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";

type UserRole = "admin" | "store_manager" | "customer";

type NavbarUser = {
  name: string;
  email: string;
  role: UserRole;
  photoURL?: string;
};

type NavbarProps = {
  user?: NavbarUser | null;
  cartCount?: number;
  notificationCount?: number;
  onLogout?: () => void;
};

export default function Navbar({
  user,
  cartCount = 0,
  notificationCount = 0,
  onLogout,
}: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement | null>(null);

  const dashboardPath =
    user?.role === "admin"
      ? "/admin/dashboard"
      : user?.role === "store_manager"
        ? "/manager/dashboard"
        : "/customer/dashboard";

  const cartPath =
    user?.role === "customer"
      ? "/customer/cart"
      : "/cart";
  const showCart = user?.role !== "store_manager" && user?.role !== "admin";

const profilePath =
  user?.role === "admin"
    ? "/admin/dashboard/profile"
    : user?.role === "store_manager"
      ? "/manager/profile"
      : "/customer/profile";

  const notificationPath =
    user?.role === "admin"
      ? "/admin/notifications"
      : user?.role === "store_manager"
        ? "/manager/notifications"
        : "/customer/notifications";

  const roleLabel =
    user?.role === "admin"
      ? "Administrator"
      : user?.role === "store_manager"
        ? "Store Manager"
        : "Customer";

  const isActive = (path: string) => pathname === path;

  useEffect(() => {
    setProfileOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (!profileRef.current) return;
      if (!profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setProfileOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const navLinkClass = (path: string) =>
    `relative flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-all ${
      isActive(path)
        ? "bg-green-50 text-green-800"
        : "text-gray-600 hover:bg-green-50 hover:text-green-800"
    }`;

  const closeMobile = () => setMobileOpen(false);

  const go = (path: string) => {
    setProfileOpen(false);
    setMobileOpen(false);
    router.push(path);
  };

  const handleLogout = () => {
    setProfileOpen(false);
    setMobileOpen(false);
    onLogout?.();
  };

  const ProfileAvatar = ({ size = "h-10 w-10" }: { size?: string }) => (
    <Avatar className={`${size} border border-green-100`}>
      <AvatarImage
        src={user?.photoURL || ""}
        alt={user?.name || "User"}
        className="object-cover"
      />
      <AvatarFallback className="bg-green-100 font-bold text-green-800">
        {user?.name?.charAt(0)?.toUpperCase() || "U"}
      </AvatarFallback>
    </Avatar>
  );

  const CartButton = ({ mobile = false }: { mobile?: boolean }) => (
    <Link
      href={cartPath}
      onClick={mobile ? closeMobile : undefined}
      className={`relative flex items-center justify-center rounded-xl transition hover:bg-green-50 ${
        mobile ? "h-11 w-full justify-start gap-3 px-3" : "h-10 w-10"
      }`}
    >
      <ShoppingCart className="h-5 w-5 text-gray-700" />

      {mobile && (
        <span className="text-sm font-semibold text-gray-700">Cart</span>
      )}

      {cartCount > 0 && (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-green-700 px-1 text-[10px] font-bold text-white">
          {cartCount > 99 ? "99+" : cartCount}
        </span>
      )}
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-100 bg-white/95 shadow-sm backdrop-blur-md">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-700 text-white shadow-sm">
            <Leaf className="h-6 w-6" />
          </div>

          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-green-900">
              Green<span className="text-green-600">Basket</span>
            </h1>
            <p className="-mt-0.5 text-[10px] font-medium tracking-wider text-gray-400">
              FRESHNESS DELIVERED
            </p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1 lg:flex">
          <Link href="/" className={navLinkClass("/")}>
            <Home className="h-4 w-4" />
            Home
          </Link>

          <Link href="/shop" className={navLinkClass("/shop")}>
            <ShoppingBag className="h-4 w-4" />
            Shop
          </Link>

          {user && (
            <Link
              href={dashboardPath}
              className={navLinkClass(dashboardPath)}
            >
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </Link>
          )}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          {showCart && <CartButton />}

          {user ? (
            <>
              <Link
                href={notificationPath}
                className="relative flex h-10 w-10 items-center justify-center rounded-xl transition hover:bg-green-50"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5 text-gray-600" />

                {notificationCount > 0 && (
                  <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white">
                    {notificationCount > 9 ? "9+" : notificationCount}
                  </span>
                )}
              </Link>

              {/* Profile Dropdown */}
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-xl border border-gray-100 py-1.5 pl-2 pr-3 transition hover:border-green-200 hover:bg-green-50"
                  aria-haspopup="menu"
                  aria-expanded={profileOpen}
                >
                  <ProfileAvatar />

                  <div className="hidden text-left xl:block">
                    <p className="max-w-[125px] truncate text-sm font-bold text-gray-800">
                      {user.name}
                    </p>
                    <p className="text-[11px] font-medium text-gray-400">
                      {roleLabel}
                    </p>
                  </div>

                  <ChevronDown
                    className={`h-4 w-4 text-gray-400 transition ${profileOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 top-[calc(100%+10px)] z-50 w-72 rounded-2xl border border-gray-100 bg-white p-2 shadow-xl shadow-gray-200/50">
                    <div className="rounded-xl bg-gradient-to-br from-green-50 to-white p-3">
                      <div className="flex items-center gap-3">
                        <ProfileAvatar size="h-11 w-11" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-gray-900">
                            {user.name}
                          </p>
                          <p className="truncate text-xs text-gray-500">
                            {user.email}
                          </p>
                          <span className="mt-1 inline-block rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-green-700 ring-1 ring-green-100">
                            {roleLabel}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="my-2 h-px bg-gray-100" />

                    <button
                      type="button"
                      onClick={() => go(profilePath)}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-green-50 hover:text-green-800"
                    >
                      <UserRound className="h-4 w-4" />
                      My Profile
                    </button>

                    <button
                      type="button"
                      onClick={() => go(dashboardPath)}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-green-50 hover:text-green-800"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      Dashboard
                    </button>

                    <button
                      type="button"
                      onClick={() => go(notificationPath)}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-green-50 hover:text-green-800"
                    >
                      <Bell className="h-4 w-4" />
                      Notifications
                    </button>

                    {user.role === "store_manager" && (
                      <button
                        type="button"
                        onClick={() => go("/manager/store")}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-green-50 hover:text-green-800"
                      >
                        <Store className="h-4 w-4" />
                        Store Settings
                      </button>
                    )}

                    {user.role === "admin" && (
                      <button
                        type="button"
                        onClick={() => go("/admin/dashboard")}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-green-50 hover:text-green-800"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        Admin Panel
                      </button>
                    )}

                    <div className="my-2 h-px bg-gray-100" />

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="inline-flex h-10 items-center justify-center rounded-xl px-4 text-sm font-semibold text-gray-700 transition hover:bg-green-50 hover:text-green-800"
              >
                Login
              </Link>

              <Link
                href="/register"
                className="inline-flex h-10 items-center justify-center rounded-xl bg-green-700 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-800"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Navigation */}
        <div className="flex items-center gap-2 lg:hidden">
          {showCart && (
            <Link
              href={cartPath}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl hover:bg-green-50"
              aria-label="Cart"
            >
              <ShoppingCart className="h-5 w-5 text-gray-700" />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-green-700 px-1 text-[10px] font-bold text-white">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>
          )}

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              aria-label="Open navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-700 transition hover:bg-green-50 hover:text-green-800"
            >
              <Menu className="h-5 w-5" />
            </SheetTrigger>

            <SheetContent
              side="right"
              className="w-[300px] overflow-y-auto border-gray-100 p-0 sm:w-[350px]"
            >
              <div className="flex h-full flex-col">
                <div className="border-b border-gray-100 p-5">
                  <Link
                    href="/"
                    onClick={closeMobile}
                    className="flex items-center gap-2"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-700 text-white">
                      <Leaf className="h-6 w-6" />
                    </div>

                    <span className="text-xl font-extrabold text-green-900">
                      Green<span className="text-green-600">Basket</span>
                    </span>
                  </Link>
                </div>

                {user && (
                  <div className="border-b border-gray-100 bg-green-50/70 p-5">
                    <div className="flex items-center gap-3">
                      <ProfileAvatar size="h-12 w-12" />

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-gray-900">
                          {user.name}
                        </p>
                        <p className="truncate text-xs text-gray-500">
                          {user.email}
                        </p>
                        <p className="mt-1 text-[11px] font-semibold text-green-700">
                          {roleLabel}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <nav className="flex-1 space-y-1 p-4">
                  <Link
                    href="/"
                    onClick={closeMobile}
                    className={navLinkClass("/")}
                  >
                    <Home className="h-5 w-5" />
                    Home
                  </Link>

                  <Link
                    href="/shop"
                    onClick={closeMobile}
                    className={navLinkClass("/shop")}
                  >
                    <ShoppingBag className="h-5 w-5" />
                    Shop
                  </Link>

                  {user && (
                    <>
                      <Link
                        href={dashboardPath}
                        onClick={closeMobile}
                        className={navLinkClass(dashboardPath)}
                      >
                        <LayoutDashboard className="h-5 w-5" />
                        Dashboard
                      </Link>

                      <Link
                        href={profilePath}
                        onClick={closeMobile}
                        className={navLinkClass(profilePath)}
                      >
                        <UserRound className="h-5 w-5" />
                        My Profile
                      </Link>

                      <Link
                        href={notificationPath}
                        onClick={closeMobile}
                        className={navLinkClass(notificationPath)}
                      >
                        <Bell className="h-5 w-5" />
                        Notifications
                        {notificationCount > 0 && (
                          <span className="ml-auto rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-bold text-white">
                            {notificationCount}
                          </span>
                        )}
                      </Link>

                      {user.role === "store_manager" && (
                        <Link
                          href="/manager/store"
                          onClick={closeMobile}
                          className={navLinkClass("/manager/store")}
                        >
                          <Settings className="h-5 w-5" />
                          Store Settings
                        </Link>
                      )}

                      {user.role === "admin" && (
                        <Link
                          href="/admin/dashboard"
                          onClick={closeMobile}
                          className={navLinkClass("/admin/dashboard")}
                        >
                          <ShieldCheck className="h-5 w-5" />
                          Admin Panel
                        </Link>
                      )}
                    </>
                  )}

                  {showCart && <CartButton mobile />}
                </nav>

                <div className="border-t border-gray-100 p-4">
                  {user ? (
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        href="/login"
                        onClick={closeMobile}
                        className="inline-flex h-10 items-center justify-center rounded-xl border border-gray-200 px-4 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                      >
                        Login
                      </Link>

                      <Link
                        href="/register"
                        onClick={closeMobile}
                        className="inline-flex h-10 items-center justify-center rounded-xl bg-green-700 px-4 text-sm font-semibold text-white transition hover:bg-green-800"
                      >
                        Register
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}



