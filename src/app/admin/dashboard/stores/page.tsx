"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Store, CheckCircle2, Clock3, Ban, Search, RefreshCw, Check, X, Building2, MapPin } from "lucide-react";

type StoreRow = {
  _id: string;
  name: string;
  managerName?: string;
  managerEmail?: string;
  category?: string;
  address?: string;
  contactNumber?: string;
  status?: string;
  registrationStatus?: string;
  createdAt?: string;
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function StoresPage() {
  const searchParams = useSearchParams();
  const highlightId = (searchParams.get("highlight") || "").trim();
  const [highlightedId, setHighlightedId] = useState("");
  const [stores, setStores] = useState<StoreRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);

  const loadStores = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await fetch(`${API_BASE_URL}/api/admin/stores`, { credentials: "include", cache: "no-store" });
      const result = await res.json();
      if (!res.ok || !result.success) throw new Error(result.message || "Failed to load stores");
      setStores(result.data?.stores || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load stores");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadStores(); }, []);

  useEffect(() => {
    if (!highlightId || loading || stores.length === 0) return;
    const found = stores.find((s) => s._id === highlightId);
    if (!found) return;
    setHighlightedId(highlightId);
    const timer = window.setTimeout(() => {
      document.getElementById(`store-${highlightId}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 150);
    const clear = window.setTimeout(() => setHighlightedId(''), 5000);
    return () => { window.clearTimeout(timer); window.clearTimeout(clear); };
  }, [highlightId, loading, stores]);

  const updateStatus = async (id: string, status: "active" | "pending" | "rejected" | "suspended") => {
    try {
      setSavingId(id);
      const res = await fetch(`${API_BASE_URL}/api/admin/stores/${id}/status`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const result = await res.json();
      if (!res.ok || !result.success) throw new Error(result.message || "Failed to update status");
      setStores((prev) => prev.map((s) => (s._id === id ? { ...s, ...result.data.store } : s)));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to update status");
    } finally {
      setSavingId(null);
    }
  };

  const normalized = (s: StoreRow) => {
    const st = (s.status || "pending").toLowerCase();
    if (st === "active" || st === "approved") return "Active";
    if (st === "pending") return "Pending";
    return "Suspended";
  };

  const filtered = useMemo(() => {
    return stores.filter((s) => {
      const q = search.toLowerCase();
      const matches = (s.name || "").toLowerCase().includes(q) || (s.managerName || "").toLowerCase().includes(q) || (s.managerEmail || "").toLowerCase().includes(q);
      const st = normalized(s);
      return matches && (filter === "All" || st === filter);
    });
  }, [stores, search, filter]);

  const counts = {
    total: stores.length,
    active: stores.filter((s) => normalized(s) === "Active").length,
    pending: stores.filter((s) => normalized(s) === "Pending").length,
    suspended: stores.filter((s) => normalized(s) === "Suspended").length,
  };

  const badge = (status: string) => {
    if (status === "Active") return "bg-green-50 text-green-700";
    if (status === "Pending") return "bg-amber-50 text-amber-700";
    return "bg-red-50 text-red-600";
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-gray-400"><span>Dashboard</span><span>/</span><span className="text-green-700">Stores</span></div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Store Management</h1>
          <p className="mt-1 text-sm text-gray-500">Review manager store applications and approve them.</p>
        </div>
        <button onClick={loadStores} className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50">
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refresh
        </button>
      </div>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { title: "Total Stores", value: counts.total, icon: Store, color: "bg-blue-50 text-blue-600" },
          { title: "Active Stores", value: counts.active, icon: CheckCircle2, color: "bg-green-50 text-green-600" },
          { title: "Pending Approval", value: counts.pending, icon: Clock3, color: "bg-amber-50 text-amber-600" },
          { title: "Suspended/Rejected", value: counts.suspended, icon: Ban, color: "bg-red-50 text-red-500" },
        ].map((card) => { const Icon = card.icon; return (
          <div key={card.title} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.color}`}><Icon size={21} /></div>
            <p className="mt-5 text-sm font-medium text-gray-500">{card.title}</p>
            <h2 className="mt-1 text-2xl font-bold text-gray-900">{card.value}</h2>
          </div>
        );})}
      </section>

      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900">All Stores</h2>
            <p className="mt-1 text-sm text-gray-500">Approve pending applications so managers can manage their stores.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search stores..." className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-green-600 sm:w-64" />
            </div>
            <select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-green-600">
              <option value="All">All Stores</option>
              <option value="Active">Active</option>
              <option value="Pending">Pending</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">
            <thead className="bg-gray-50/80">
              <tr className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                <th className="px-5 py-4">Store</th>
                <th className="px-5 py-4">Manager</th>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan={5} className="px-5 py-14 text-center text-sm text-gray-500">Loading stores...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={5} className="px-5 py-14 text-center text-sm text-gray-500">No stores found.</td></tr>
              ) : filtered.map((store) => {
                const st = normalized(store);
                return (
                  <tr id={`store-${store._id}`} key={store._id} className={`hover:bg-gray-50/70 ${highlightedId===store._id ? "bg-orange-50 ring-1 ring-orange-300" : ""}`}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-700"><Building2 size={21} /></div>
                        <div>
                          <p className="font-semibold text-gray-900">{store.name || "Unnamed Store"}</p>
                          <p className="mt-1 flex items-center gap-1 text-xs text-gray-400"><MapPin size={12} />{store.address || "No address"}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-gray-800">{store.managerName || "Manager"}</p>
                      <p className="mt-1 text-xs text-gray-400">{store.managerEmail || "—"}</p>
                    </td>
                    <td className="px-5 py-4"><span className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-600">{store.category || "—"}</span></td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${badge(st)}`}>
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />{st}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {st !== "Active" && (
                          <button disabled={savingId === store._id} onClick={() => updateStatus(store._id, "active")} title="Approve" className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-50 text-green-700 hover:bg-green-100 disabled:opacity-50"><Check size={16} /></button>
                        )}
                        {st !== "Pending" && (
                          <button disabled={savingId === store._id} onClick={() => updateStatus(store._id, "pending")} title="Mark Pending" className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100 disabled:opacity-50"><Clock3 size={15} /></button>
                        )}
                        {st !== "Suspended" && (
                          <button disabled={savingId === store._id} onClick={() => updateStatus(store._id, "suspended")} title="Reject/Suspend" className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-600 hover:bg-red-100 disabled:opacity-50"><X size={16} /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
