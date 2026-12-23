'use client';
import { deferInEffect } from "@/lib/defer-effect";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api-fetch";
import { showToast } from "@/lib/toast";
import { Bell, Check, CheckCheck, ChevronRight, Clock, Loader2, Package, Shield, ShoppingCart, Star, Store, Trash2, Truck, UserPlus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").trim();

type AdminNotification = { _id: string; type: string; title: string; message: string; isRead: boolean; readAt?: string | null; link?: string | null; metadata?: Record<string, unknown>; createdAt: string };
type Pagination = { currentPage: number; totalPages: number; totalNotifications: number; limit: number; hasNextPage: boolean; hasPrevPage: boolean };
type NotificationsResponse = { success: boolean; message?: string; data: { notifications: AdminNotification[]; unreadCount: number; pagination: Pagination } };

function formatDateTime(date: string) {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "Unknown time";
  return d.toLocaleString("en-BD", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function typeMeta(type: string) {
  switch (type) {
    case "NEW_ORDER": return { Icon: ShoppingCart, iconClass: "text-blue-600", badgeClass: "bg-blue-50 text-blue-700 ring-blue-100" };
    case "ORDER_STATUS_UPDATED": return { Icon: Package, iconClass: "text-indigo-600", badgeClass: "bg-indigo-50 text-indigo-700 ring-indigo-100" };
    case "NEW_STORE": return { Icon: Store, iconClass: "text-amber-600", badgeClass: "bg-amber-50 text-amber-700 ring-amber-100" };
    case "STORE_APPROVED": return { Icon: Store, iconClass: "text-green-600", badgeClass: "bg-green-50 text-green-700 ring-green-100" };
    case "STORE_REJECTED": return { Icon: Store, iconClass: "text-red-600", badgeClass: "bg-red-50 text-red-700 ring-red-100" };
    case "NEW_USER": return { Icon: UserPlus, iconClass: "text-violet-600", badgeClass: "bg-violet-50 text-violet-700 ring-violet-100" };
    case "NEW_DELIVERY_MAN": return { Icon: Truck, iconClass: "text-teal-600", badgeClass: "bg-teal-50 text-teal-700 ring-teal-100" };
    case "NEW_STORE_MANAGER": return { Icon: Users, iconClass: "text-sky-600", badgeClass: "bg-sky-50 text-sky-700 ring-sky-100" };
    case "NEW_REVIEW": return { Icon: Star, iconClass: "text-yellow-600", badgeClass: "bg-yellow-50 text-yellow-700 ring-yellow-100" };
    case "SYSTEM": return { Icon: Shield, iconClass: "text-gray-600", badgeClass: "bg-gray-100 text-gray-700 ring-gray-200" };
    default: return { Icon: Bell, iconClass: "text-green-600", badgeClass: "bg-green-50 text-green-700 ring-green-100" };
  }
}

export default function AdminNotificationsPage() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [pagination, setPagination] = useState<Pagination | null>(null);

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const params = new URLSearchParams({ page: String(page), limit: "20" });
      if (unreadOnly) params.set("unreadOnly", "true");
      const res = await apiFetch(`${API_BASE_URL}/api/admin/notifications?${params.toString()}`, { cache: "no-store", credentials: "include" });
      const json = (await res.json()) as NotificationsResponse;
      if (!res.ok || !json.success) throw new Error(json.message || "Failed to load notifications");
      setNotifications(json.data.notifications || []);
      setUnreadCount(json.data.unreadCount || 0);
      setPagination(json.data.pagination || null);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load notifications";
      setError(message);
      showToast.error("Failed to load notifications", message);
    } finally {
      setLoading(false);
    }
  }, [page, unreadOnly]);

  useEffect(() => deferInEffect(() => { fetchNotifications(); }), [fetchNotifications]);

  const markRead = useCallback(async (id: string) => {
    const r = await apiFetch(`${API_BASE_URL}/api/admin/notifications/${id}/read`, { method: "PATCH", credentials: "include" });
    const j = await r.json();
    if (!r.ok || !j.success) throw new Error(j.message || "Failed to mark notification as read");
  }, []);

  const handleOpen = async (n: AdminNotification) => {
    if (!n.isRead) {
      try {
        await markRead(n._id);
        await fetchNotifications();
      } catch (e: unknown) {
        const message = e instanceof Error ? e.message : "Failed to mark notification as read";
        showToast.error("Failed to mark notification as read", message);
      }
    }
    router.push((n.link || "/admin/dashboard").trim());
  };

  const handleMarkAll = async () => {
    if (!unreadCount) return;
    try {
      const r = await apiFetch(`${API_BASE_URL}/api/admin/notifications/read-all`, { method: "PATCH", credentials: "include" });
      const j = await r.json();
      if (!r.ok || !j.success) throw new Error(j.message || "Failed to mark notifications as read");
      await fetchNotifications();
      showToast.success("All notifications marked as read");
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "Failed to mark notifications as read";
      showToast.error("Failed to mark all as read", message);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const r = await apiFetch(`${API_BASE_URL}/api/admin/notifications/${id}`, { method: "DELETE", credentials: "include" });
      const j = await r.json();
      if (!r.ok || !j.success) throw new Error(j.message || "Failed to delete notification");
      await fetchNotifications();
      showToast.success("Notification deleted");
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "Failed to delete notification";
      showToast.error("Failed to delete notification", message);
    }
  };

  const handleDeleteAll = async () => {
    if (!notifications.length) return;
    if (!window.confirm("Delete all your notifications?")) return;
    try {
      const r = await apiFetch(`${API_BASE_URL}/api/admin/notifications`, { method: "DELETE", credentials: "include" });
      const j = await r.json();
      if (!r.ok || !j.success) throw new Error(j.message || "Failed to delete notifications");
      setPage(1);
      await fetchNotifications();
      showToast.success("All notifications deleted");
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "Failed to delete notifications";
      showToast.error("Failed to delete notifications", message);
    }
  };

  return (
    <main className="min-h-screen bg-green-50/40 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-green-700">Admin Inbox</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900">Notifications</h1>
            <p className="mt-2 text-sm text-gray-500">Orders, stores, users and platform events in one place.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleMarkAll} disabled={unreadCount === 0} className="gap-2"><CheckCheck className="h-4 w-4" /> Mark All Read</Button>
            <Button variant="outline" size="sm" onClick={handleDeleteAll} disabled={notifications.length === 0} className="gap-2 border-red-100 text-red-600 hover:bg-red-50 hover:text-red-700"><Trash2 className="h-4 w-4" /> Delete All</Button>
          </div>
        </div>
        <div className="overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-gray-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-green-50 text-green-700"><Bell className="h-5 w-5" /></div>
              <div><p className="text-sm font-semibold text-gray-900">Activity feed</p><p className="text-xs text-gray-500">{unreadCount > 0 ? `${unreadCount} unread notification` : "You're all caught up"}</p></div>
            </div>
            <div className="inline-flex rounded-xl border border-gray-200 bg-gray-50 p-1 text-sm">
              <button type="button" onClick={() => { setPage(1); setUnreadOnly(false); }} className="rounded-lg px-4 py-2 font-medium transition">All</button>
              <button type="button" onClick={() => { setPage(1); setUnreadOnly(true); }} className="rounded-lg px-4 py-2 font-medium transition">Unread</button>
            </div>
          </div>
          {loading ? (<div className="flex items-center justify-center gap-3 px-6 py-16 text-sm text-gray-500"><Loader2 className="h-5 w-5 animate-spin text-green-600" />Loading notifications...</div>)
          : error ? (<div className="px-6 py-12 text-center"><p className="text-sm font-medium text-red-600">{error}</p><Button variant="outline" size="sm" className="mt-4" onClick={() => void fetchNotifications()}>Try again</Button></div>)
          : notifications.length === 0 ? (<div className="px-6 py-16 text-center"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400"><Bell className="h-7 w-7" /></div><h2 className="mt-4 text-base font-semibold text-gray-900">No notifications</h2><p className="mt-1 text-sm text-gray-500">{unreadOnly ? "No unread notifications right now." : "New platform activity will appear here."}</p></div>)
          : (<div className="divide-y divide-gray-100">{notifications.map((n) => { const { Icon } = typeMeta(n.type); const row = (
            <div className="group relative flex gap-4 px-6 py-5 transition hover:bg-green-50/40">
              <div className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ring-1"><Icon className="h-5 w-5" /></div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm">{n.title}</p>
                      {!n.isRead && <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-green-700">New</span>}
                    </div>
                    <p className="mt-1 text-sm leading-6 text-gray-600">{n.message}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1 text-xs text-gray-400"><Clock className="h-3.5 w-3.5" />{formatDateTime(n.createdAt)}</div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <button type="button" onClick={() => void handleOpen(n)} className="inline-flex items-center gap-1 text-xs font-semibold text-green-700 hover:text-green-800">Open<ChevronRight className="h-3.5 w-3.5" /></button>
                  {!n.isRead && <button type="button" onClick={async () => { try { await markRead(n._id); await fetchNotifications(); showToast.success("Notification marked as read"); } catch (e: unknown) { const message = e instanceof Error ? e.message : "Failed to mark notification as read"; showToast.error("Failed to mark notification as read", message); } }} className="inline-flex items-center gap-1 text-xs font-medium text-gray-500 hover:text-gray-700"><Check className="h-3.5 w-3.5" />Mark read</button>}
                </div>
              </div>
              <div className="flex shrink-0 items-start"><button type="button" onClick={() => void handleDelete(n._id)} className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600" aria-label="Delete notification" title="Delete notification"><Trash2 className="h-4 w-4" /></button></div>
            </div>
          ); return n.link ? <Link key={n._id} href={n.link} className="block" onClick={(e) => { e.preventDefault(); void handleOpen(n); }}>{row}</Link> : <div key={n._id}>{row}</div>; })}</div>)}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between gap-4 border-t border-gray-100 px-6 py-4 text-sm">
              <p className="text-gray-500">Page {pagination.currentPage} of {pagination.totalPages} <span className="text-gray-400">({pagination.totalNotifications} total)</span></p>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" disabled={!pagination.hasPrevPage || loading} onClick={() => setPage((p) => Math.max(1, p - 1))}>Previous</Button>
                <Button variant="outline" size="sm" disabled={!pagination.hasNextPage || loading} onClick={() => setPage((p) => p + 1)}>Next</Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

