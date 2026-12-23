"use client";
import { deferInEffect } from "@/lib/defer-effect";

import { apiFetch } from "@/lib/api-fetch";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  CheckCheck,
  ChevronDown,
  Clock,
  CreditCard,
  Home,
  LayoutDashboard,
  Loader2,
  LogOut,
  Package,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  Tag,
  User,
  UserRound,
  AlertCircle,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { API_BASE_URL } from "@/lib/api";
import { showToast } from "@/lib/toast";

type UserRole = "admin" | "store_manager" | "customer";

export type DashboardTopbarUser = {
  name: string;
  email: string;
  role: UserRole;
  photoURL?: string;
};

type Notification = {
  _id: string;
  title: string;
  message: string;
  type:
    | "order"
    | "payment"
    | "product"
    | "promotion"
    | "account"
    | "store"
    | "review"
    | "stock"
    | "system";
  category?: string;
  relatedId?: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
};

type NotificationResponse = {
  success: boolean;
  data?: {
    notifications: Notification[];
    pagination: {
      total: number;
      page: number;
      limit: number;
    };
  };
};

let cachedNow = Date.now();

function subscribeToClock(onStoreChange: () => void) {
  const id = setInterval(() => {
    cachedNow = Date.now();
    onStoreChange();
  }, 60000);
  return () => clearInterval(id);
}

function getClientNow() {
  return cachedNow;
}

function getServerNow() {
  return 0;
}

function getTimeAgo(date: string, now: number) {
  const diff = Math.max(0, now - new Date(date).getTime());
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return new Date(date).toLocaleDateString();
}

function ProfileAvatar({
  name,
  photoURL,
  size = "h-9 w-9",
}: {
  name: string;
  photoURL?: string;
  size?: string;
}) {
  return (
    <Avatar className={`${size} border border-green-100`}>
      <AvatarImage src={photoURL || ""} alt={name || "User"} className="object-cover" />
      <AvatarFallback className="bg-green-100 font-bold text-green-800">
        {name?.charAt(0)?.toUpperCase() || "U"}
      </AvatarFallback>
    </Avatar>
  );
}

export default function DashboardUserActions({
  user,
  onLogout,
}: {
  user: DashboardTopbarUser;
  onLogout?: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [localNotificationCount, setLocalNotificationCount] = useState(0);
  const [notificationLoading, setNotificationLoading] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);

  const profileRef = useRef<HTMLDivElement | null>(null);
  const notificationRef = useRef<HTMLDivElement | null>(null);
  const mobileNotificationRef = useRef<HTMLDivElement | null>(null);

  const dashboardPath =
    user.role === "admin"
      ? "/admin/dashboard"
      : user.role === "store_manager"
        ? "/manager/dashboard"
        : "/customer/dashboard";

  const profilePath =
    user.role === "admin"
      ? "/admin/dashboard/profile"
      : user.role === "store_manager"
        ? "/manager/profile"
        : "/customer/profile";

  const notificationPath =
    user.role === "admin"
      ? "/admin/dashboard/notifications"
      : user.role === "store_manager"
        ? "/manager/notifications"
        : "/customer/notifications";

  const notificationRole =
    user.role === "customer"
      ? "customer"
      : user.role === "store_manager"
        ? "manager"
        : "admin";

  const notificationsApiBase = `${API_BASE_URL}/api/${notificationRole}/notifications`;
  const notificationDefaultLink = dashboardPath;

  const roleLabel =
    user.role === "admin"
      ? "Administrator"
      : user.role === "store_manager"
        ? "Store Manager"
        : "Customer";

  useEffect(() => deferInEffect(() => {
    setProfileOpen(false);
    setNotificationOpen(false);
  }), [pathname]);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
      const clickedDesktop = notificationRef.current?.contains(target);
      const clickedMobile = mobileNotificationRef.current?.contains(target);
      if (!clickedDesktop && !clickedMobile) {
        setNotificationOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setProfileOpen(false);
        setNotificationOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const fetchUnreadCount = async () => {
    try {
      const res = await apiFetch(`${notificationsApiBase}/unread-count`, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });
      const result = (await res.json()) as {
        success: boolean;
        data?: { count: number };
      };
      if (res.ok && result.success && result.data) {
        setLocalNotificationCount(result.data.count || 0);
      }
    } catch (error) {
      console.error("Notification Count Error:", error);
    }
  };

  useEffect(() => deferInEffect(() => {
    fetchUnreadCount();
    const id = window.setInterval(fetchUnreadCount, 3000);
    return () => window.clearInterval(id);
  }), [notificationsApiBase]);

  const fetchNotifications = async () => {
    try {
      if (notifications.length === 0) setNotificationLoading(true);
      const limit = 50;
      const firstResponse = await apiFetch(
        `${notificationsApiBase}?page=1&limit=${limit}`,
        { method: "GET", credentials: "include", cache: "no-store" },
      );
      const firstResult = (await firstResponse.json()) as NotificationResponse;
      if (!firstResponse.ok || !firstResult.success || !firstResult.data) {
        throw new Error("Failed to fetch notifications");
      }

      const firstNotifications = firstResult.data.notifications || [];
      const total = firstResult.data.pagination?.total || 0;
      const actualLimit = firstResult.data.pagination?.limit || limit;
      const totalPages = Math.ceil(total / actualLimit);
      let allNotifications = [...firstNotifications];

      if (totalPages > 1) {
        const remainingRequests = Array.from({ length: totalPages - 1 }, (_, i) => i + 2);
        const remainingResults = await Promise.all(
          remainingRequests.map(async (page) => {
            const response = await apiFetch(
              `${notificationsApiBase}?page=${page}&limit=${limit}`,
              { method: "GET", credentials: "include", cache: "no-store" },
            );
            const result = (await response.json()) as NotificationResponse;
            if (!response.ok || !result.success || !result.data) {
              throw new Error("Failed to fetch notification page");
            }
            return result.data.notifications || [];
          }),
        );
        allNotifications = [...allNotifications, ...remainingResults.flat()];
      }

      setNotifications(allNotifications);
    } catch (error) {
      console.error("Notification Dropdown Error:", error);
    } finally {
      setNotificationLoading(false);
    }
  };

  useEffect(() => deferInEffect(() => {
    if (!notificationOpen) return;
    fetchNotifications();
    const intervalId = window.setInterval(fetchNotifications, 3000);
    return () => window.clearInterval(intervalId);
  }), [notificationOpen, notificationsApiBase]);

  const handleNotificationClick = async (notification: Notification) => {
    try {
      if (!notification.isRead) {
        const response = await apiFetch(`${notificationsApiBase}/${notification._id}/read`, {
          method: "PATCH",
          credentials: "include",
        });
        const result = (await response.json()) as { success?: boolean };
        if (response.ok && result.success) {
          setNotifications((prev) =>
            prev.map((item) =>
              item._id === notification._id ? { ...item, isRead: true } : item,
            ),
          );
          setLocalNotificationCount((prev) => Math.max(0, prev - 1));
        }
      }
      setNotificationOpen(false);
      const rawLink = (notification.link || notificationDefaultLink).trim();
      const targetLink = rawLink.replace(/^\/customer\/dashboard\/orders(?=\/|$)/, "/customer/orders");
      router.push(targetLink);
    } catch (error) {
      console.error("Mark Notification Read Error:", error);
      showToast.error("Could not update notification", "Please try again.");
    }
  };

  const handleMarkAllRead = async () => {
    if (markingAll || localNotificationCount === 0) return;
    try {
      setMarkingAll(true);
      const response = await apiFetch(`${notificationsApiBase}/read-all`, {
        method: "PATCH",
        credentials: "include",
      });
      const result = (await response.json()) as { success?: boolean };
      if (response.ok && result.success) {
        setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
        setLocalNotificationCount(0);
        showToast.success("Notifications updated", "All notifications marked as read.");
      } else {
        showToast.error("Could not update notifications", "Please try again.");
      }
    } catch (error) {
      console.error("Mark All Notifications Error:", error);
      showToast.error("Could not update notifications", "Please try again.");
    } finally {
      setMarkingAll(false);
    }
  };

  const go = (path: string) => {
    setProfileOpen(false);
    setNotificationOpen(false);
    router.push(path);
  };

  const handleLogout = () => {
    setProfileOpen(false);
    setNotificationOpen(false);
    onLogout?.();
  };

  const getNotificationIcon = (type: Notification["type"]) => {
    switch (type) {
      case "order":
        return <Package className="h-5 w-5" />;
      case "payment":
        return <CreditCard className="h-5 w-5" />;
      case "account":
        return <User className="h-5 w-5" />;
      case "promotion":
        return <Tag className="h-5 w-5" />;
      case "product":
        return <ShoppingBag className="h-5 w-5" />;
      case "review":
        return <Star className="h-5 w-5" />;
      case "stock":
        return <AlertCircle className="h-5 w-5" />;
      case "store":
        return <Store className="h-5 w-5" />;
      default:
        return <Bell className="h-5 w-5" />;
    }
  };

  const getNotificationColor = (type: Notification["type"]) => {
    switch (type) {
      case "order":
        return "bg-emerald-100 text-emerald-700";
      case "payment":
        return "bg-blue-100 text-blue-700";
      case "account":
        return "bg-violet-100 text-violet-700";
      case "promotion":
        return "bg-orange-100 text-orange-700";
      case "product":
        return "bg-cyan-100 text-cyan-700";
      case "review":
        return "bg-amber-100 text-amber-700";
      case "stock":
        return "bg-red-100 text-red-700";
      case "store":
        return "bg-teal-100 text-teal-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const now = useSyncExternalStore(
    subscribeToClock,
    getClientNow,
    getServerNow,
  );

  const notificationPanel = (mobile = false) => (
    <div
      className={
        mobile
          ? "fixed left-3 right-3 top-[76px] z-[100] mx-auto max-h-[calc(100dvh-92px)] overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl sm:left-auto sm:right-4 sm:w-[420px]"
          : "absolute right-0 top-[calc(100%+12px)] z-[100] w-[400px] overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl shadow-gray-300/30"
      }
    >
      <div className="relative overflow-hidden bg-gradient-to-r from-emerald-950 via-green-900 to-emerald-800 px-5 py-4 text-white">
        <div className="absolute -right-5 -top-8 h-28 w-28 rounded-full bg-white/5" />
        <div className="relative flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              <h3 className="text-base font-extrabold">Notifications</h3>
            </div>
            <p className="mt-1 text-xs text-emerald-100">Stay updated with GreenBasket</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10">
            <Sparkles className="h-5 w-5 text-emerald-100" />
          </div>
        </div>
        <div className="relative mt-3 flex items-center justify-between gap-2">
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white">
            {notifications.length} Total
          </span>
          {localNotificationCount > 0 && (
            <span className="rounded-full bg-orange-400 px-3 py-1 text-xs font-bold text-white">
              {localNotificationCount} Unread
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50 px-4 py-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-gray-500">Recent Activity</p>
          <p className="mt-0.5 text-[11px] text-gray-400">Newest notifications first</p>
        </div>
        <button
          type="button"
          onClick={handleMarkAllRead}
          disabled={markingAll || localNotificationCount === 0}
          className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {markingAll ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCheck className="h-3.5 w-3.5" />}
          Mark all read
        </button>
      </div>

      <div className={mobile ? "max-h-[calc(100dvh-250px)] overflow-y-auto bg-gray-50/50" : "max-h-[420px] overflow-y-auto bg-gray-50/50"}>
        {notificationLoading && notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
            <p className="mt-3 text-xs font-medium text-gray-500">Loading notifications...</p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <Bell className="h-7 w-7" />
            </div>
            <h4 className="mt-4 text-sm font-extrabold text-gray-800">No notifications yet</h4>
            <p className="mt-1 max-w-[230px] text-xs leading-5 text-gray-500">
              We&apos;ll notify you when something important happens.
            </p>
          </div>
        ) : (
          <div className="space-y-2 p-3">
            {notifications.map((notification) => (
              <button
                key={notification._id}
                type="button"
                onClick={() => handleNotificationClick(notification)}
                className={`group relative flex w-full gap-3 overflow-hidden rounded-xl border p-3 text-left transition-all duration-200 ${
                  !notification.isRead
                    ? "border-orange-200 bg-orange-50 shadow-sm hover:border-orange-300 hover:bg-orange-100/70"
                    : "border-gray-100 bg-white hover:border-emerald-200 hover:bg-emerald-50/50"
                }`}
              >
                {!notification.isRead && <span className="absolute bottom-0 left-0 top-0 w-1 bg-orange-500" />}
                <div className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${getNotificationColor(notification.type)}`}>
                  {getNotificationIcon(notification.type)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className={`text-sm ${notification.isRead ? "font-semibold text-gray-700" : "font-extrabold text-gray-900"}`}>
                      {notification.title}
                    </h4>
                    {!notification.isRead && (
                      <span className="shrink-0 rounded-full bg-orange-500 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-white">
                        New
                      </span>
                    )}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs leading-5 text-gray-600">{notification.message}</p>
                  <span className="mt-2 flex items-center gap-1 text-[10px] font-medium text-gray-400">
                    <Clock className="h-3 w-3" />
                    {getTimeAgo(notification.createdAt, now)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {notifications.length > 0 && (
        <div className="border-t border-gray-200 bg-white px-4 py-3 text-center">
          <p className="text-[11px] font-medium text-gray-400">You&apos;re viewing all your notifications</p>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex items-center gap-2 sm:gap-3">
      <div className="relative sm:hidden" ref={mobileNotificationRef}>
        <button
          type="button"
          onClick={() => {
            setProfileOpen(false);
            setNotificationOpen((v) => !v);
          }}
          className={`relative flex h-10 w-10 items-center justify-center rounded-xl transition ${
            notificationOpen ? "bg-emerald-100 text-emerald-800" : "text-gray-600 hover:bg-emerald-50"
          }`}
          aria-label="Notifications"
          aria-expanded={notificationOpen}
        >
          <Bell className="h-5 w-5" />
          {localNotificationCount > 0 && (
            <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white">
              {localNotificationCount > 9 ? "9+" : localNotificationCount}
            </span>
          )}
        </button>
        {notificationOpen && notificationPanel(true)}
      </div>

      <div className="relative hidden sm:block" ref={notificationRef}>
        <button
          type="button"
          onClick={() => {
            setProfileOpen(false);
            setNotificationOpen((v) => !v);
          }}
          className={`relative flex h-10 w-10 items-center justify-center rounded-xl transition ${
            notificationOpen ? "bg-emerald-100 text-emerald-800" : "text-gray-600 hover:bg-emerald-50"
          }`}
          aria-label="Notifications"
          aria-expanded={notificationOpen}
        >
          <Bell className="h-5 w-5" />
          {localNotificationCount > 0 && (
            <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white">
              {localNotificationCount > 9 ? "9+" : localNotificationCount}
            </span>
          )}
        </button>
        {notificationOpen && notificationPanel(false)}
      </div>

      <div className="relative" ref={profileRef}>
        <button
          type="button"
          onClick={() => {
            setNotificationOpen(false);
            setProfileOpen((v) => !v);
          }}
          className="flex items-center gap-2 rounded-xl border border-gray-100 bg-white py-1.5 pl-1.5 pr-2.5 transition hover:border-green-200 hover:bg-green-50 sm:pl-2 sm:pr-3"
          aria-haspopup="menu"
          aria-expanded={profileOpen}
        >
          <ProfileAvatar name={user.name} photoURL={user.photoURL} />
          <div className="hidden text-left md:block">
            <p className="max-w-[120px] truncate text-sm font-bold text-gray-800">{user.name}</p>
            <p className="text-[11px] font-medium text-gray-400">{roleLabel}</p>
          </div>
          <ChevronDown className={`h-4 w-4 text-gray-400 transition ${profileOpen ? "rotate-180" : ""}`} />
        </button>

        {profileOpen && (
          <div className="absolute right-0 top-[calc(100%+10px)] z-50 w-72 rounded-2xl border border-gray-100 bg-white p-2 shadow-xl shadow-gray-200/50">
            <div className="rounded-xl bg-gradient-to-br from-green-50 to-white p-3">
              <div className="flex items-center gap-3">
                <ProfileAvatar
                  name={user.name}
                  photoURL={user.photoURL}
                  size="h-11 w-11"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-gray-900">{user.name}</p>
                  <p className="truncate text-xs text-gray-500">{user.email}</p>
                  <span className="mt-1 inline-block rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-green-700 ring-1 ring-green-100">
                    {roleLabel}
                  </span>
                </div>
              </div>
            </div>

            <div className="my-2 h-px bg-gray-100" />

            <button type="button" onClick={() => go("/")} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-green-50 hover:text-green-800">
              <Home className="h-4 w-4" />
              Home
            </button>
            <button type="button" onClick={() => go(profilePath)} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-green-50 hover:text-green-800">
              <UserRound className="h-4 w-4" />
              My Profile
            </button>
            <button type="button" onClick={() => go(dashboardPath)} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-green-50 hover:text-green-800">
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </button>
            <button type="button" onClick={() => go(notificationPath)} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-green-50 hover:text-green-800">
              <Bell className="h-4 w-4" />
              Notifications
            </button>

            {user.role === "store_manager" && (
              <button type="button" onClick={() => go("/manager/store")} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-green-50 hover:text-green-800">
                <Store className="h-4 w-4" />
                Store Settings
              </button>
            )}

            {user.role === "admin" && (
              <button type="button" onClick={() => go("/admin/dashboard/settings")} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-green-50 hover:text-green-800">
                <Settings className="h-4 w-4" />
                Settings
              </button>
            )}

            <div className="my-2 h-px bg-gray-100" />

            <button type="button" onClick={handleLogout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50">
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

