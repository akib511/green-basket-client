"use client";
import { deferInEffect } from "@/lib/defer-effect";

import { apiFetch } from "@/lib/api-fetch";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  CheckCheck,
  Trash2,
  ShoppingBag,
  CreditCard,
  UserRound,
  Package,
  Megaphone,
  RefreshCw,
  Inbox,
  ChevronLeft,
  ChevronRight,
  Clock,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { showToast } from "@/lib/toast";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type Notification = {
  _id: string;
  title: string;
  message: string;
  type: "order" | "payment" | "product" | "promotion" | "account";
  category?: string;
  relatedId?: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
};

type NotificationResponse = {
  notifications: Notification[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    unreadCount: number;
  };
};

const getNotificationIcon = (type: Notification["type"]) => {
  switch (type) {
    case "order":
      return ShoppingBag;
    case "payment":
      return CreditCard;
    case "product":
      return Package;
    case "promotion":
      return Megaphone;
    case "account":
      return UserRound;
    default:
      return Bell;
  }
};

const getNotificationColor = (type: Notification["type"]) => {
  switch (type) {
    case "order":
      return "bg-green-100 text-green-700";
    case "payment":
      return "bg-blue-100 text-blue-700";
    case "product":
      return "bg-orange-100 text-orange-700";
    case "promotion":
      return "bg-purple-100 text-purple-700";
    case "account":
      return "bg-gray-100 text-gray-700";
    default:
      return "bg-green-100 text-green-700";
  }
};

const formatDate = (date: string) => {
  const notificationDate = new Date(date);

  if (Number.isNaN(notificationDate.getTime())) {
    return "Recently";
  }

  return notificationDate.toLocaleString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

export default function CustomerNotificationsPage() {
  const router = useRouter();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [filter, setFilter] = useState<"all" | "unread">("all");

  const limit = 10;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  // Fetch notifications
  const fetchNotifications = useCallback(
    async (showLoader = false) => {
      if (showLoader) {
        setRefreshing(true);
      }

      try {
        const response = await apiFetch(
          `${API_BASE_URL}/api/customer/notifications?page=${page}&limit=${limit}${
            filter === "unread" ? "&unread=true" : ""
          }`,
          {
            credentials: "include",
            cache: "no-store",
          },
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to load notifications",
          );
        }

        const data = result.data as NotificationResponse;

        setNotifications(data.notifications || []);
        setUnreadCount(data.pagination?.unreadCount || 0);
        setTotal(data.pagination?.total || 0);
        setError("");
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Something went wrong";
        setError(message);
        showToast.error("Could not load notifications", message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, filter],
  );

  // Initial fetch and 3-second polling
  useEffect(() => deferInEffect(() => {
    fetchNotifications();

    const intervalId = window.setInterval(() => {
      fetchNotifications();
    }, 3000);

    return () => {
      window.clearInterval(intervalId);
    };
  }), [fetchNotifications]);

  // Mark one notification as read
  const handleMarkAsRead = async (id: string) => {
    try {
      const response = await apiFetch(
        `${API_BASE_URL}/api/customer/notifications/${id}/read`,
        {
          method: "PATCH",
          credentials: "include",
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to mark as read");
      }

      await fetchNotifications();
      showToast.success("Notification marked as read");
    } catch (err) {
      showToast.error(
        "Could not update notification",
        err instanceof Error ? err.message : "Something went wrong",
      );
    }
  };

  // Open notification
  const handleNotificationClick = async (
    notification: Notification,
  ) => {
    if (!notification.isRead) {
      await handleMarkAsRead(notification._id);
    }

    const rawLink = (notification.link || "/customer/dashboard").trim();
    const targetLink = rawLink.replace(
      /^\/customer\/dashboard\/orders(?=\/|$)/,
      "/customer/orders"
    );

    router.push(targetLink);
  };

  // Mark all as read
  const handleMarkAllAsRead = async () => {
    if (unreadCount === 0) return;

    try {
      const response = await apiFetch(
        `${API_BASE_URL}/api/customer/notifications/read-all`,
        {
          method: "PATCH",
          credentials: "include",
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to mark all as read");
      }

      await fetchNotifications();
      showToast.success("All notifications marked as read");
    } catch (err) {
      showToast.error(
        "Could not mark notifications as read",
        err instanceof Error ? err.message : "Something went wrong",
      );
    }
  };

  // Delete one notification
  const handleDelete = async (id: string) => {
    try {
      const response = await apiFetch(
        `${API_BASE_URL}/api/customer/notifications/${id}`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to delete notification");
      }

      await fetchNotifications();
      showToast.success("Notification deleted");
    } catch (err) {
      showToast.error(
        "Could not delete notification",
        err instanceof Error ? err.message : "Something went wrong",
      );
    }
  };

  // Delete all notifications
  const handleDeleteAll = async () => {
    if (notifications.length === 0) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete all your notifications?",
    );

    if (!confirmed) return;

    try {
      const response = await apiFetch(
        `${API_BASE_URL}/api/customer/notifications`,
        {
          method: "DELETE",
          credentials: "include",
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to delete notifications");
      }

      setPage(1);
      await fetchNotifications();
      showToast.success("All notifications deleted");
    } catch (err) {
      showToast.error(
        "Could not delete notifications",
        err instanceof Error ? err.message : "Something went wrong",
      );
    }
  };

  return (
    <main className="min-h-screen bg-green-50/40 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-green-700">
              <Bell className="h-5 w-5" />
              <span className="text-sm font-bold uppercase tracking-wider">
                GreenBasket Updates
              </span>
            </div>

            <h1 className="text-3xl font-extrabold text-gray-900">
              Notifications
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Stay updated with your orders, payments and account activities.
            </p>
          </div>

          <Button
            variant="outline"
            onClick={() => fetchNotifications(true)}
            disabled={refreshing}
            className="w-fit gap-2 border-green-200 text-green-700 hover:bg-green-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
        </div>

        {/* Statistics */}
        <div className="mb-6 grid grid-cols-2 gap-4">
          <div className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-gray-500">
              Total Notifications
            </p>
            <h2 className="mt-2 text-3xl font-extrabold text-gray-900">
              {total}
            </h2>
          </div>

          <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-gray-500">
              Unread Notifications
            </p>
            <h2 className="mt-2 text-3xl font-extrabold text-orange-600">
              {unreadCount}
            </h2>
          </div>
        </div>

        {/* Notification Actions */}
        <div className="mb-5 flex flex-col justify-between gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setPage(1);
                setFilter("all");
              }}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                filter === "all"
                  ? "bg-green-700 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-green-50"
              }`}
            >
              All
            </button>

            <button
              onClick={() => {
                setPage(1);
                setFilter("unread");
              }}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                filter === "unread"
                  ? "bg-green-700 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-green-50"
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleMarkAllAsRead}
              disabled={unreadCount === 0}
              className="gap-2"
            >
              <CheckCheck className="h-4 w-4" />
              Mark All Read
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleDeleteAll}
              disabled={notifications.length === 0}
              className="gap-2 border-red-100 text-red-600 hover:bg-red-50 hover:text-red-700"
            >
              <Trash2 className="h-4 w-4" />
              Delete All
            </Button>
          </div>
        </div>

        {/* Notification List */}
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

          {loading ? (
            <div className="flex flex-col items-center justify-center py-24">
              <RefreshCw className="h-8 w-8 animate-spin text-green-700" />
              <p className="mt-4 text-sm text-gray-500">
                Loading notifications...
              </p>
            </div>
          ) : error ? (
            <div className="py-20 text-center">
              <Bell className="mx-auto h-12 w-12 text-red-300" />
              <h3 className="mt-4 text-lg font-bold text-gray-800">
                Failed to load notifications
              </h3>
              <p className="mt-2 text-sm text-gray-500">{error}</p>

              <Button
                onClick={() => fetchNotifications(true)}
                className="mt-5 bg-green-700 hover:bg-green-800"
              >
                Try Again
              </Button>
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-24 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-50">
                <Inbox className="h-10 w-10 text-green-600" />
              </div>

              <h3 className="mt-5 text-xl font-bold text-gray-900">
                {filter === "unread"
                  ? "No Unread Notifications"
                  : "No Notifications Yet"}
              </h3>

              <p className="mt-2 max-w-sm text-sm text-gray-500">
                {filter === "unread"
                  ? "You're all caught up! You have no unread notifications."
                  : "When you place an order or receive an update, your notifications will appear here."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {notifications.map((notification) => {
                const Icon = getNotificationIcon(notification.type);

                return (
                  <div
                    key={notification._id}
                    className={`group flex gap-3 p-4 transition hover:bg-green-50/50 sm:gap-4 sm:p-5 ${
                      !notification.isRead ? "bg-green-50/40" : "bg-white"
                    }`}
                  >
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 ${getNotificationColor(notification.type)}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        handleNotificationClick(notification)
                      }
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-gray-900 sm:text-base">
                          {notification.title}
                        </h3>

                        {!notification.isRead && (
                          <span className="h-2 w-2 rounded-full bg-green-600" />
                        )}

                        {!notification.isRead && (
                          <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-bold text-green-700">
                            NEW
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-sm leading-relaxed text-gray-600">
                        {notification.message}
                      </p>

                      <div className="mt-2 flex items-center gap-1.5 text-xs text-gray-400">
                        <Clock className="h-3.5 w-3.5" />
                        {formatDate(notification.createdAt)}
                      </div>
                    </button>

                    <div className="flex shrink-0 items-start">
                      <button
                        type="button"
                        onClick={() => handleDelete(notification._id)}
                        className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600"
                        aria-label="Delete notification"
                        title="Delete notification"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>

        {/* Pagination */}
        {!loading && !error && total > 0 && (
          <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
            <p className="text-sm text-gray-500">
              Page <span className="font-bold text-gray-900">{page}</span> of{" "}
              <span className="font-bold text-gray-900">{totalPages}</span>
            </p>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
              >
                <ChevronLeft className="mr-1 h-4 w-4" />
                Previous
              </Button>

              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((current) => current + 1)}
              >
                Next
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        <p className="mt-6 text-center text-xs text-gray-400">
          GreenBasket keeps you informed with real-time updates.
        </p>

      </div>
    </main>
  );
}