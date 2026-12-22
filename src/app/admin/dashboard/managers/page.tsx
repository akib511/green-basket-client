"use client";

import { apiFetch } from "@/lib/api-fetch";
import { showToast } from "@/lib/toast";

import { useCallback, useEffect, useState } from "react";
import {
  Search,
  Eye,
  Users,
  ShoppingBag,
  UserPlus,
  UserCheck,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  Loader2,
  X,
  AlertCircle,
  Wallet,
  UserRound,
  Shield,
  Store,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type Manager = {
  id: string;
  name: string;
  email: string;
  phone: string;
  image: string;
  location: string;
  storeName: string;
  storeStatus: string;
  orders: number;
  spent: number;
  joined: string | null;
  status: "Has Store" | "No Store";
  role?: "customer" | "manager";
};

type Summary = {
  totalManagers: number;
  managersWithStore: number;
  managersWithoutStore: number;
  newManagers: number;
};

type Pagination = {
  currentPage: number;
  limit: number;
  totalManagers: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

const emptySummary: Summary = {
  totalManagers: 0,
  managersWithStore: 0,
  managersWithoutStore: 0,
  newManagers: 0,
};

const avatarColors = [
  "bg-green-100 text-green-700",
  "bg-blue-100 text-blue-700",
  "bg-purple-100 text-purple-700",
  "bg-orange-100 text-orange-700",
  "bg-pink-100 text-pink-700",
];

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

function formatDate(date: string | null) {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "N/A";

  return parsedDate.toLocaleDateString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatStoreStatus(status: string) {
  return status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function ManagersPage() {
  const [managers, setManagers] = useState<Manager[]>([]);
  const [summary, setSummary] = useState<Summary>(emptySummary);

  const [pagination, setPagination] = useState<Pagination>({
    currentPage: 1,
    limit: 10,
    totalManagers: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedManager, setSelectedManager] = useState<Manager | null>(null);
  const [roleTarget, setRoleTarget] = useState<Manager | null>(null);
  const [roleUpdatingId, setRoleUpdatingId] = useState("");

  const fetchManagers = useCallback(
    async (showLoading = true) => {
      try {
        if (showLoading) setLoading(true);
        setError("");

        const params = new URLSearchParams({
          page: String(currentPage),
          limit: "10",
          search,
        });

        const response = await apiFetch(
          `${API_URL}/api/admin/managers?${params.toString()}`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load managers.");
        }

        const payload = result.data || result;

        setManagers(payload.managers || []);
        setSummary(payload.summary || emptySummary);

        if (payload.pagination) {
          setPagination(payload.pagination);
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading managers."
        );
      } finally {
        if (showLoading) setLoading(false);
      }
    },
    [currentPage, search]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchManagers();
    }, 300);

    return () => clearTimeout(timer);
  }, [fetchManagers]);

  const handleRoleChange = async () => {
    if (!roleTarget) return;

    const targetManager = roleTarget;

    try {
      setRoleUpdatingId(targetManager.id);

      const response = await apiFetch(
        `${API_URL}/api/admin/users/${targetManager.id}/role`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ role: "customer" }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to change role.");
      }

      setRoleTarget(null);

      showToast.success(
        "Role updated successfully",
        `${targetManager.name} is now a Customer.`
      );

      await fetchManagers(false);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to change role.";

      showToast.error("Role update failed", message);
    } finally {
      setRoleUpdatingId("");
    }
  };

  const handleExport = () => {
    if (!managers.length) return;

    const headers = [
      "Manager ID",
      "Name",
      "Email",
      "Phone",
      "Store",
      "Store Status",
      "Total Orders",
      "Total Revenue",
      "Joined Date",
    ];

    const rows = managers.map((manager) => [
      manager.id,
      manager.name,
      manager.email,
      manager.phone,
      manager.storeName,
      manager.storeStatus,
      manager.orders,
      manager.spent,
      formatDate(manager.joined),
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "greenbasket-managers.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const summaryCards = [
    {
      title: "Total Managers",
      value: summary.totalManagers,
      icon: Users,
      color: "bg-green-50 text-green-600",
      description: "Registered managers",
    },
    {
      title: "Managers with Store",
      value: summary.managersWithStore,
      icon: UserCheck,
      color: "bg-blue-50 text-blue-600",
      description: "Store profile created",
    },
    {
      title: "Without Store",
      value: summary.managersWithoutStore,
      icon: ShoppingBag,
      color: "bg-orange-50 text-orange-600",
      description: "No store yet",
    },
    {
      title: "New Managers",
      value: summary.newManagers,
      icon: UserPlus,
      color: "bg-purple-50 text-purple-600",
      description: "Joined this month",
    },
  ];

  return (
    <div className="space-y-7">
      {/* Summary Cards */}
      <section className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-4">
        {summaryCards.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-gray-100 bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex items-center justify-between">
                <div className={`rounded-xl p-3 ${item.color}`}>
                  <Icon size={21} />
                </div>
              </div>

              <p className="mt-5 text-sm text-gray-500">{item.title}</p>

              <h2 className="mt-1 text-2xl font-bold text-[#19372B]">
                {item.value.toLocaleString()}
              </h2>

              <p className="mt-1 text-xs text-gray-400">
                {item.description}
              </p>
            </div>
          );
        })}
      </section>

      {/* Managers Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 p-5 sm:p-6">
          <div>
            <h2 className="text-lg font-bold text-[#19372B]">All Managers</h2>

            <p className="mt-1 text-xs text-gray-400">
              View registered managers and their store information.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2.5">
            <Search size={16} className="text-gray-400" />

            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search managers..."
              className="w-36 text-xs outline-none sm:w-48"
            />
          </div>
        </div>

        {error && (
          <div className="m-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} />

            <span>{error}</span>

            <button
              onClick={() => fetchManagers()}
              className="ml-auto font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex min-h-72 flex-col items-center justify-center gap-3">
            <Loader2 size={32} className="animate-spin text-green-600" />

            <p className="text-sm text-gray-500">Loading managers...</p>
          </div>
        ) : !error && managers.length === 0 ? (
          <div className="flex min-h-72 flex-col items-center justify-center px-4 text-center">
            <Users size={35} className="text-gray-300" />

            <h3 className="mt-4 text-sm font-bold text-gray-700">
              No Managers Found
            </h3>

            <p className="mt-1 text-xs text-gray-400">
              Try another search.
            </p>
          </div>
        ) : !error ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1100px] text-left">
                <thead className="bg-gray-50">
                  <tr className="text-[11px] font-semibold text-gray-400">
                    <th className="px-6 py-4">MANAGER</th>
                    <th className="px-4 py-4">CONTACT</th>
                    <th className="px-4 py-4">STORE</th>
                    <th className="px-4 py-4">ORDERS</th>
                    <th className="px-4 py-4">REVENUE</th>
                    <th className="px-4 py-4">JOINED DATE</th>
                    <th className="px-4 py-4">STATUS</th>
                    <th className="px-6 py-4">ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {managers.map((manager, index) => (
                    <tr
                      key={manager.id}
                      className="border-t border-gray-50 transition hover:bg-green-50/30"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          {manager.image ? (
                            <img
                              src={manager.image}
                              alt={manager.name}
                              className="h-10 w-10 rounded-full object-cover"
                            />
                          ) : (
                            <div
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                                avatarColors[index % avatarColors.length]
                              }`}
                            >
                              {manager.name.charAt(0).toUpperCase()}
                            </div>
                          )}

                          <div>
                            <p className="text-xs font-semibold text-gray-800">
                              {manager.name}
                            </p>

                            <p className="mt-1 max-w-32 truncate text-[10px] text-gray-400">
                              {manager.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-5">
                        <p className="flex items-center gap-1.5 text-xs text-gray-600">
                          <Mail size={12} className="text-gray-400" />
                          {manager.email || "N/A"}
                        </p>

                        <p className="mt-2 flex items-center gap-1.5 text-[10px] text-gray-400">
                          <Phone size={12} />
                          {manager.phone || "N/A"}
                        </p>
                      </td>

                      <td className="px-4 py-5">
                        <p className="flex items-start gap-1.5 text-xs font-medium text-gray-700">
                          <Store
                            size={13}
                            className="mt-0.5 shrink-0 text-green-600"
                          />

                          <span className="max-w-44 truncate">
                            {manager.storeName}
                          </span>
                        </p>

                        <p className="mt-2 text-[10px] text-gray-400">
                          {formatStoreStatus(manager.storeStatus)}
                        </p>
                      </td>

                      <td className="px-4 py-5">
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                          <ShoppingBag
                            size={14}
                            className="text-green-600"
                          />
                          {manager.orders}
                        </span>
                      </td>

                      <td className="px-4 py-5 text-xs font-bold text-gray-800">
                        {formatCurrency(manager.spent)}
                      </td>

                      <td className="px-4 py-5 text-xs text-gray-500">
                        {formatDate(manager.joined)}
                      </td>

                      <td className="px-4 py-5">
                        <span
                          className={`rounded-full px-3 py-1.5 text-[10px] font-semibold ${
                            manager.status === "Has Store"
                              ? "bg-green-50 text-green-700"
                              : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          {manager.status}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setSelectedManager(manager)}
                            aria-label={`View ${manager.name}`}
                            className="rounded-lg border border-gray-100 p-2 text-gray-500 transition hover:border-green-200 hover:bg-green-50 hover:text-green-600"
                          >
                            <Eye size={16} />
                          </button>

                          <button
                            onClick={() => setRoleTarget(manager)}
                            disabled={roleUpdatingId === manager.id}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-100 bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-700 transition hover:bg-amber-100 disabled:opacity-50"
                          >
                            {roleUpdatingId === manager.id ? (
                              <Loader2 size={14} className="animate-spin" />
                            ) : (
                              <Shield size={14} />
                            )}

                            Make Customer
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-5 py-4">
              <p className="text-xs text-gray-400">
                Showing {managers.length} of {pagination.totalManagers} managers
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    setCurrentPage((previous) => Math.max(1, previous - 1))
                  }
                  disabled={!pagination.hasPreviousPage || loading}
                  className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-500 transition hover:bg-gray-50 disabled:opacity-40"
                >
                  <ChevronLeft size={15} />
                  Previous
                </button>

                <span className="rounded-lg bg-[#269B61] px-3.5 py-2 text-xs font-semibold text-white">
                  {pagination.currentPage} / {pagination.totalPages || 1}
                </span>

                <button
                  onClick={() => setCurrentPage((previous) => previous + 1)}
                  disabled={!pagination.hasNextPage || loading}
                  className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-500 transition hover:bg-gray-50 disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          </>
        ) : null}
      </section>

      {/* Manager Details Modal */}
      {selectedManager && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => setSelectedManager(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-[#19372B]">
                  Manager Details
                </h2>

                <p className="mt-1 text-xs text-gray-400">
                  Complete manager information
                </p>
              </div>

              <button
                onClick={() => setSelectedManager(null)}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex flex-col items-center border-b border-gray-100 p-6">
              {selectedManager.image ? (
                <img
                  src={selectedManager.image}
                  alt={selectedManager.name}
                  className="h-20 w-20 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-2xl font-bold text-green-700">
                  {selectedManager.name.charAt(0).toUpperCase()}
                </div>
              )}

              <h3 className="mt-3 text-lg font-bold text-gray-800">
                {selectedManager.name}
              </h3>

              <p className="mt-1 text-xs text-gray-400">
                {selectedManager.email}
              </p>

              <span className="mt-3 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                {selectedManager.status}
              </span>
            </div>

            <div className="space-y-5 p-5">
              <DetailRow
                icon={UserRound}
                label="Manager ID"
                value={selectedManager.id}
              />
              <DetailRow
                icon={Mail}
                label="Email"
                value={selectedManager.email}
              />
              <DetailRow
                icon={Phone}
                label="Phone"
                value={selectedManager.phone}
              />
              <DetailRow
                icon={Store}
                label="Store"
                value={selectedManager.storeName}
              />
              <DetailRow
                icon={MapPin}
                label="Location"
                value={selectedManager.location}
              />
              <DetailRow
                icon={CalendarDays}
                label="Joined Date"
                value={formatDate(selectedManager.joined)}
              />
              <DetailRow
                icon={ShoppingBag}
                label="Total Orders"
                value={selectedManager.orders}
              />
              <DetailRow
                icon={Wallet}
                label="Total Revenue"
                value={formatCurrency(selectedManager.spent)}
              />
              <DetailRow
                icon={Shield}
                label="Store Status"
                value={formatStoreStatus(selectedManager.storeStatus)}
              />
            </div>

            <div className="flex gap-3 border-t border-gray-100 p-5">
              <button
                onClick={() => {
                  setRoleTarget(selectedManager);
                  setSelectedManager(null);
                }}
                className="flex-1 rounded-xl border border-amber-200 bg-amber-50 py-3 text-sm font-semibold text-amber-700 transition hover:bg-amber-100"
              >
                Make Customer
              </button>

              <button
                onClick={() => setSelectedManager(null)}
                className="flex-1 rounded-xl bg-[#269B61] py-3 text-sm font-semibold text-white transition hover:bg-[#208653]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Role Change Confirmation Modal */}
      {roleTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => !roleUpdatingId && setRoleTarget(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="role-modal-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-amber-50 p-3 text-amber-700">
                <Shield size={22} />
              </div>

              <div>
                <h3
                  id="role-modal-title"
                  className="text-lg font-bold text-[#19372B]"
                >
                  Change role to Customer?
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  <span className="font-semibold text-gray-700">
                    {roleTarget.name}
                  </span>{" "}
                  ({roleTarget.email}) will be changed from{" "}
                  <span className="font-semibold">Manager</span> to{" "}
                  <span className="font-semibold">Customer</span>.
                </p>

                <p className="mt-2 text-xs text-amber-700">
                  Note: existing store data will remain, but manager access
                  will be removed.
                </p>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setRoleTarget(null)}
                disabled={!!roleUpdatingId}
                className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={handleRoleChange}
                disabled={!!roleUpdatingId}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:opacity-50"
              >
                {roleUpdatingId ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Updating...
                  </>
                ) : (
                  "Confirm Change"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DetailRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof UserRound;
  label: string;
  value: string | number;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="rounded-lg bg-green-50 p-2 text-green-600">
        <Icon size={16} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-xs text-gray-400">{label}</p>

        <p className="mt-1 break-words text-sm font-semibold text-gray-800">
          {value || "N/A"}
        </p>
      </div>
    </div>
  );
}