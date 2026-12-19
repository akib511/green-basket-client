"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell, CheckCheck, Trash2, ShoppingBag, CreditCard, UserRound, Package, Megaphone,
  RefreshCw, Inbox, ChevronLeft, ChevronRight, Clock, Star, AlertCircle, Store,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type Notification = {
  _id: string; title: string; message: string;
  type: "order"|"payment"|"product"|"promotion"|"account"|"store"|"review"|"stock"|"system";
  category?: string; relatedId?: string; link?: string; isRead: boolean; createdAt: string;
};
type NotificationResponse = { notifications: Notification[]; pagination: { total:number; page:number; limit:number; unreadCount:number } };

const getNotificationIcon = (type: Notification["type"]) => {
  switch (type) { case "order": return ShoppingBag; case "payment": return CreditCard; case "product": return Package; case "promotion": return Megaphone; case "account": return UserRound; case "review": return Star; case "stock": return AlertCircle; case "store": return Store; default: return Bell; }
};
const getNotificationColor = (type: Notification["type"]) => {
  switch (type) { case "order": return "bg-green-100 text-green-700"; case "payment": return "bg-blue-100 text-blue-700"; case "product": return "bg-orange-100 text-orange-700"; case "promotion": return "bg-purple-100 text-purple-700"; case "account": return "bg-gray-100 text-gray-700"; case "review": return "bg-amber-100 text-amber-700"; case "stock": return "bg-red-100 text-red-700"; case "store": return "bg-teal-100 text-teal-700"; default: return "bg-green-100 text-green-700"; }
};
const formatDate = (date: string) => { const d = new Date(date); if (Number.isNaN(d.getTime())) return "Recently"; return d.toLocaleString("en-BD", { day:"numeric", month:"short", year:"numeric", hour:"numeric", minute:"2-digit" }); };

export default function AdminNotificationsPage() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<"all" | "unread" | "read">("all");
  const limit = 10;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  const fetchNotifications = useCallback(async (showLoader = false) => {
    if (showLoader) setRefreshing(true);
    try {
      const qs = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (filter === "unread") qs.set("unread", "true");
      if (filter === "read") qs.set("read", "true");
      const response = await fetch(`${API_BASE_URL}/api/admin/notifications?${qs.toString()}`, { credentials: "include", cache: "no-store" });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Failed to load notifications");
      const data = result.data as NotificationResponse;
      setNotifications(data.notifications || []); setUnreadCount(data.pagination?.unreadCount || 0); setTotal(data.pagination?.total || 0); setError("");
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong"); }
    finally { setLoading(false); setRefreshing(false); }
  }, [page, filter]);

  useEffect(() => { fetchNotifications(); const t = window.setInterval(() => fetchNotifications(), 3000); return () => window.clearInterval(t); }, [fetchNotifications]);

  const markRead = async (id: string) => { const r = await fetch(`${API_BASE_URL}/api/admin/notifications/${id}/read`, { method:"PATCH", credentials:"include" }); const j = await r.json(); if (!r.ok || !j.success) throw new Error(j.message || "Failed"); };
  const handleClick = async (n: Notification) => { try { if (!n.isRead) await markRead(n._id); } catch {} router.push((n.link || "/admin/dashboard").trim()); };
  const handleMarkAll = async () => { if (!unreadCount) return; try { const r = await fetch(`${API_BASE_URL}/api/admin/notifications/read-all`, { method:"PATCH", credentials:"include" }); const j = await r.json(); if (!r.ok || !j.success) throw new Error(j.message); await fetchNotifications(); } catch (e:any) { alert(e.message || "Failed"); } };
  const handleDelete = async (id: string) => { try { const r = await fetch(`${API_BASE_URL}/api/admin/notifications/${id}`, { method:"DELETE", credentials:"include" }); const j = await r.json(); if (!r.ok || !j.success) throw new Error(j.message); await fetchNotifications(); } catch (e:any) { alert(e.message || "Failed"); } };
  const handleDeleteAll = async () => { if (!notifications.length) return; if (!window.confirm("Delete all your notifications?")) return; try { const r = await fetch(`${API_BASE_URL}/api/admin/notifications`, { method:"DELETE", credentials:"include" }); const j = await r.json(); if (!r.ok || !j.success) throw new Error(j.message); setPage(1); await fetchNotifications(); } catch (e:any) { alert(e.message || "Failed"); } };

  return (
    <main className="min-h-screen bg-green-50/40 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-green-700"><Bell className="h-5 w-5" /><span className="text-sm font-bold uppercase tracking-wider">Admin Updates</span></div>
            <h1 className="text-3xl font-extrabold text-gray-900">Notifications</h1>
            <p className="mt-2 text-sm text-gray-500">Track customers, stores, products, orders, payments and system updates.</p>
          </div>
          <Button variant="outline" onClick={() => fetchNotifications(true)} disabled={refreshing} className="w-fit gap-2 border-green-200 text-green-700 hover:bg-green-50">
            <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} /> Refresh
          </Button>
        </div>
        <div className="mb-6 grid grid-cols-2 gap-4">
          <div className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm"><p className="text-sm font-medium text-gray-500">Total Notifications</p><h2 className="mt-2 text-3xl font-extrabold text-gray-900">{total}</h2></div>
          <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm"><p className="text-sm font-medium text-gray-500">Unread Notifications</p><h2 className="mt-2 text-3xl font-extrabold text-orange-600">{unreadCount}</h2></div>
        </div>
        <div className="mb-5 flex flex-col justify-between gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            {(["all","unread","read"] as const).map((f) => (
              <button key={f} onClick={() => { setPage(1); setFilter(f); }} className={`rounded-xl px-4 py-2 text-sm font-semibold capitalize transition ${filter===f ? "bg-green-700 text-white" : "bg-gray-100 text-gray-600 hover:bg-green-50"}`}>{f}{f==="unread" ? ` (${unreadCount})` : ""}</button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleMarkAll} disabled={unreadCount===0} className="gap-2"><CheckCheck className="h-4 w-4" /> Mark All Read</Button>
            <Button variant="outline" size="sm" onClick={handleDeleteAll} disabled={notifications.length===0} className="gap-2 border-red-100 text-red-600 hover:bg-red-50 hover:text-red-700"><Trash2 className="h-4 w-4" /> Delete All</Button>
          </div>
        </div>
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          {loading ? <div className="flex flex-col items-center justify-center py-24"><RefreshCw className="h-8 w-8 animate-spin text-green-700" /><p className="mt-4 text-sm text-gray-500">Loading notifications...</p></div>
          : error ? <div className="py-20 text-center"><Bell className="mx-auto h-12 w-12 text-red-300" /><h3 className="mt-4 text-lg font-bold text-gray-800">Failed to load notifications</h3><p className="mt-2 text-sm text-gray-500">{error}</p><Button onClick={() => fetchNotifications(true)} className="mt-5 bg-green-700 hover:bg-green-800">Try Again</Button></div>
          : notifications.length === 0 ? <div className="flex flex-col items-center justify-center px-5 py-24 text-center"><div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-50"><Inbox className="h-10 w-10 text-green-600" /></div><h3 className="mt-5 text-xl font-bold text-gray-900">{filter==="unread"?"No Unread Notifications":filter==="read"?"No Read Notifications":"No Notifications Yet"}</h3><p className="mt-2 max-w-sm text-sm text-gray-500">You are all caught up.</p></div>
          : <div className="divide-y divide-gray-100">{notifications.map((n) => { const Icon = getNotificationIcon(n.type); return (
            <div key={n._id} className={`group flex gap-3 p-4 transition hover:bg-green-50/50 sm:gap-4 sm:p-5 ${!n.isRead ? "bg-orange-50/40" : "bg-white"}`}>
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 ${getNotificationColor(n.type)}`}><Icon className="h-5 w-5" /></div>
              <button type="button" onClick={() => handleClick(n)} className="min-w-0 flex-1 text-left">
                <div className="flex flex-wrap items-center gap-2"><h3 className="text-sm font-bold text-gray-900 sm:text-base">{n.title}</h3>{!n.isRead && <span className="h-2 w-2 rounded-full bg-orange-500" />}{!n.isRead && <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-orange-700">NEW</span>}</div>
                <p className="mt-1 text-sm leading-relaxed text-gray-600">{n.message}</p>
                <div className="mt-2 flex items-center gap-1.5 text-xs text-gray-400"><Clock className="h-3.5 w-3.5" />{formatDate(n.createdAt)}</div>
              </button>
              <div className="flex shrink-0 items-start"><button type="button" onClick={() => handleDelete(n._id)} className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600" aria-label="Delete notification" title="Delete notification"><Trash2 className="h-4 w-4" /></button></div>
            </div>
          ); })}</div>}
        </div>
        {!loading && !error && total > 0 && (
          <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
            <p className="text-sm text-gray-500">Page <span className="font-bold text-gray-900">{page}</span> of <span className="font-bold text-gray-900">{totalPages}</span></p>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" disabled={page<=1} onClick={() => setPage((c)=>c-1)}><ChevronLeft className="mr-1 h-4 w-4" />Previous</Button>
              <Button variant="outline" size="sm" disabled={page>=totalPages} onClick={() => setPage((c)=>c+1)}>Next<ChevronRight className="ml-1 h-4 w-4" /></Button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
