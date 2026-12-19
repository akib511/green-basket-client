"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Search,
  Download,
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
  RefreshCw,
  X,
  AlertCircle,
  Wallet,
  UserRound,
  Shield,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  image: string;
  location: string;
  orders: number;
  spent: number;
  joined: string | null;
  status: "With Orders" | "No Orders";
  role?: "customer" | "manager";
};

type Summary = {
  totalCustomers: number;
  customersWithOrders: number;
  customersWithoutOrders: number;
  newCustomers: number;
};

type Pagination = {
  currentPage: number;
  limit: number;
  totalCustomers: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

const emptySummary: Summary = {
  totalCustomers: 0,
  customersWithOrders: 0,
  customersWithoutOrders: 0,
  newCustomers: 0,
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

export default function CustomersPage() {
  const searchParams = useSearchParams();
  const highlightId = (searchParams.get("highlight") || "").trim();
  const [highlightedId, setHighlightedId] = useState("");
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [summary, setSummary] = useState<Summary>(emptySummary);

  const [pagination, setPagination] = useState<Pagination>({
    currentPage: 1,
    limit: 10,
    totalCustomers: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedCustomer, setSelectedCustomer] =
    useState<Customer | null>(null);
  const [roleTarget, setRoleTarget] = useState<Customer | null>(null);
  const [roleUpdatingId, setRoleUpdatingId] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");

  const fetchCustomers = useCallback(async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: String(currentPage),
        limit: "10",
        search,
      });

      const response = await fetch(
        `${API_URL}/api/admin/customers?${params.toString()}`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load customers.");
      }

      const payload = result.data || result;
      const list = (payload.customers || []) as Customer[];
      setCustomers(list);
      setSummary(payload.summary || emptySummary);
      if (payload.pagination) {
        setPagination(payload.pagination);
      }

      // Pagination-safe highlight: locate the target customer even if it's on another page.
      if (highlightId && !list.some((c) => c.id === highlightId)) {
        const totalPages = Number(payload.pagination?.totalPages || 1);
        for (let p = 1; p <= totalPages; p++) {
          if (p === currentPage) continue;
          const probeParams = new URLSearchParams({ page: String(p), limit: "10", search: "" });
          const pRes = await fetch(`${API_URL}/api/admin/customers?${probeParams.toString()}`, {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          });
          const pJson = await pRes.json().catch(() => null);
          const pList = ((pJson?.data?.customers || []) as Customer[]);
          if (pRes.ok && pJson?.success && pList.some((c) => c.id === highlightId)) {
            if (search) setSearch("");
            if (currentPage !== p) {
              setCurrentPage(p);
              return;
            }
          }
        }
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading customers."
      );
    } finally {
      if (showLoading) setLoading(false);
    }
  }, [currentPage, search, highlightId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCustomers();
    }, 300);

    return () => clearTimeout(timer);
  }, [fetchCustomers]);

  useEffect(() => {
    if (!highlightId || loading || customers.length === 0) return;
    const found = customers.find((c) => c.id === highlightId);
    if (!found) return;
    setHighlightedId(highlightId);
    const timer = window.setTimeout(() => {
      const el = document.getElementById(`customer-${highlightId}`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 150);
    const clear = window.setTimeout(() => setHighlightedId(""), 5000);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(clear);
    };
  }, [highlightId, loading, customers]);

  const handleRoleChange = async () => {
    if (!roleTarget) return;

    try {
      setRoleUpdatingId(roleTarget.id);
      setActionError("");
      setActionMessage("");

      const response = await fetch(
        `${API_URL}/api/admin/users/${roleTarget.id}/role`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role: "manager" }),
        }
      );

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to change role.");
      }

      setActionMessage(`${roleTarget.name} is now a manager.`);
      setRoleTarget(null);
      await fetchCustomers(false);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to change role."
      );
    } finally {
      setRoleUpdatingId("");
    }
  };

  const handleExport = () => {
    if (!customers.length) return;

    const headers = [
      "Customer ID",
      "Name",
      "Email",
      "Phone",
      "Location",
      "Total Orders",
      "Total Spent",
      "Joined Date",
    ];

    const rows = customers.map((customer) => [
      customer.id,
      customer.name,
      customer.email,
      customer.phone,
      customer.location,
      customer.orders,
      customer.spent,
      formatDate(customer.joined),
    ]);

    const csvContent = [
      headers,
      ...rows,
    ]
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
    link.download = "greenbasket-customers.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const summaryCards = [
    {
      title: "Total Customers",
      value: summary.totalCustomers,
      icon: Users,
      color: "bg-green-50 text-green-600",
      description: "Registered customers",
    },
    {
      title: "Customers with Orders",
      value: summary.customersWithOrders,
      icon: UserCheck,
      color: "bg-blue-50 text-blue-600",
      description: "Customers who purchased",
    },
    {
      title: "Without Orders",
      value: summary.customersWithoutOrders,
      icon: ShoppingBag,
      color: "bg-orange-50 text-orange-600",
      description: "No purchase history",
    },
    {
      title: "New Customers",
      value: summary.newCustomers,
      icon: UserPlus,
      color: "bg-purple-50 text-purple-600",
      description: "Joined this month",
    },
  ];

  return (
    <div className="space-y-7">
      {/* Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#19372B]">
            Customer Management
          </h1>

          <p className="mt-1 text-sm text-gray-400">
            Manage customers, monitor activity and review purchase history.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => fetchCustomers()}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-xs font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={handleExport}
            disabled={customers.length === 0}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2AA88A] to-[#70D65F] px-5 py-3 text-xs font-semibold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={16} />
            Export Customers
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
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

              <p className="mt-5 text-sm text-gray-500">
                {item.title}
              </p>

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

      {/* Customer Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
        {/* Table Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 p-5 sm:p-6">
          <div>
            <h2 className="text-lg font-bold text-[#19372B]">
              All Customers
            </h2>

            <p className="mt-1 text-xs text-gray-400">
              View registered customers and their purchase history.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2.5">
              <Search size={16} className="text-gray-400" />

              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search customers..."
                className="w-36 text-xs outline-none sm:w-48"
              />
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="m-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} />

            <span>{error}</span>

            <button
              onClick={() => fetchCustomers()}
              className="ml-auto font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {(actionMessage || actionError) && !error && (
          <div
            className={`m-5 flex items-center gap-3 rounded-xl border p-4 text-sm ${
              actionError
                ? "border-red-200 bg-red-50 text-red-700"
                : "border-green-200 bg-green-50 text-green-700"
            }`}
          >
            <AlertCircle size={18} />
            <span>{actionError || actionMessage}</span>
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="flex min-h-72 flex-col items-center justify-center gap-3">
            <Loader2
              size={32}
              className="animate-spin text-green-600"
            />

            <p className="text-sm text-gray-500">
              Loading customers...
            </p>
          </div>
        ) : !error && customers.length === 0 ? (
          <div className="flex min-h-72 flex-col items-center justify-center px-4 text-center">
            <Users size={35} className="text-gray-300" />

            <h3 className="mt-4 text-sm font-bold text-gray-700">
              No Customers Found
            </h3>

            <p className="mt-1 text-xs text-gray-400">
              Try another search.
            </p>
          </div>
        ) : !error ? (
          <>
            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left">
                <thead className="bg-gray-50">
                  <tr className="text-[11px] font-semibold text-gray-400">
                    <th className="px-6 py-4">CUSTOMER</th>
                    <th className="px-4 py-4">CONTACT</th>
                    <th className="px-4 py-4">LOCATION</th>
                    <th className="px-4 py-4">ORDERS</th>
                    <th className="px-4 py-4">TOTAL SPENT</th>
                    <th className="px-4 py-4">JOINED DATE</th>
                    <th className="px-4 py-4">STATUS</th>
                    <th className="px-6 py-4">ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {customers.map((customer, index) => {
                    const isHighlighted = highlightedId === customer.id;
                    return (
                    <tr
                      id={`customer-${customer.id}`}
                      key={customer.id}
                      className={`border-t border-gray-50 transition hover:bg-green-50/30 ${isHighlighted ? "bg-orange-50 ring-1 ring-orange-300" : ""}`}
                    >
                      {/* Customer */}
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          {customer.image ? (
                            <img
                              src={customer.image}
                              alt={customer.name}
                              className="h-10 w-10 rounded-full object-cover"
                            />
                          ) : (
                            <div
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                                avatarColors[index % avatarColors.length]
                              }`}
                            >
                              {customer.name.charAt(0).toUpperCase()}
                            </div>
                          )}

                          <div>
                            <p className="text-xs font-semibold text-gray-800">
                              {customer.name}
                            </p>

                            <p className="mt-1 max-w-32 truncate text-[10px] text-gray-400">
                              {customer.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Contact */}
                      <td className="px-4 py-5">
                        <p className="flex items-center gap-1.5 text-xs text-gray-600">
                          <Mail size={12} className="text-gray-400" />
                          {customer.email || "N/A"}
                        </p>

                        <p className="mt-2 flex items-center gap-1.5 text-[10px] text-gray-400">
                          <Phone size={12} />
                          {customer.phone || "N/A"}
                        </p>
                      </td>

                      {/* Location */}
                      <td className="px-4 py-5">
                        <p className="flex max-w-40 items-start gap-1.5 text-xs text-gray-500">
                          <MapPin
                            size={13}
                            className="mt-0.5 shrink-0 text-green-600"
                          />

                          {customer.location || "Not available"}
                        </p>
                      </td>

                      {/* Orders */}
                      <td className="px-4 py-5">
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                          <ShoppingBag
                            size={14}
                            className="text-green-600"
                          />
                          {customer.orders}
                        </span>
                      </td>

                      {/* Spent */}
                      <td className="px-4 py-5 text-xs font-bold text-gray-800">
                        {formatCurrency(customer.spent)}
                      </td>

                      {/* Joined */}
                      <td className="px-4 py-5 text-xs text-gray-500">
                        {formatDate(customer.joined)}
                      </td>

                      {/* Status */}
                      <td className="px-4 py-5">
                        <span
                          className={`rounded-full px-3 py-1.5 text-[10px] font-semibold ${
                            customer.status === "With Orders"
                              ? "bg-green-50 text-green-700"
                              : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          {customer.status}
                        </span>
                      </td>

                      {/* Action */}
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setSelectedCustomer(customer)}
                            aria-label={`View ${customer.name}`}
                            className="rounded-lg border border-gray-100 p-2 text-gray-500 transition hover:border-green-200 hover:bg-green-50 hover:text-green-600"
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            onClick={() => {
                              setActionError("");
                              setActionMessage("");
                              setRoleTarget(customer);
                            }}
                            disabled={roleUpdatingId === customer.id}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-[11px] font-semibold text-blue-700 transition hover:bg-blue-100 disabled:opacity-50"
                          >
                            {roleUpdatingId === customer.id ? (
                              <Loader2 size={14} className="animate-spin" />
                            ) : (
                              <Shield size={14} />
                            )}
                            Make Manager
                          </button>
                        </div>
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-5 py-4">
              <p className="text-xs text-gray-400">
                Showing {customers.length} of{" "}
                {pagination.totalCustomers} customers
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(1, prev - 1))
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
                  onClick={() => setCurrentPage((prev) => prev + 1)}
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

      {/* Customer Details Modal */}
      {selectedCustomer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => setSelectedCustomer(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-[#19372B]">
                  Customer Details
                </h2>
                <p className="mt-1 text-xs text-gray-400">
                  Complete customer information
                </p>
              </div>
              <button
                onClick={() => setSelectedCustomer(null)}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex flex-col items-center border-b border-gray-100 p-6">
              {selectedCustomer.image ? (
                <img
                  src={selectedCustomer.image}
                  alt={selectedCustomer.name}
                  className="h-20 w-20 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-2xl font-bold text-green-700">
                  {selectedCustomer.name.charAt(0).toUpperCase()}
                </div>
              )}
              <h3 className="mt-3 text-lg font-bold text-gray-800">
                {selectedCustomer.name}
              </h3>
              <p className="mt-1 text-xs text-gray-400">{selectedCustomer.email}</p>
              <span className="mt-3 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                {selectedCustomer.status}
              </span>
            </div>

            <div className="space-y-5 p-5">
              <DetailRow icon={UserRound} label="Customer ID" value={selectedCustomer.id} />
              <DetailRow icon={Mail} label="Email" value={selectedCustomer.email} />
              <DetailRow icon={Phone} label="Phone" value={selectedCustomer.phone} />
              <DetailRow icon={MapPin} label="Location" value={selectedCustomer.location} />
              <DetailRow icon={CalendarDays} label="Joined Date" value={formatDate(selectedCustomer.joined)} />
              <DetailRow icon={ShoppingBag} label="Total Orders" value={selectedCustomer.orders} />
              <DetailRow icon={Wallet} label="Total Spent" value={formatCurrency(selectedCustomer.spent)} />
            </div>

            <div className="flex gap-3 border-t border-gray-100 p-5">
              <button
                onClick={() => {
                  setActionError("");
                  setActionMessage("");
                  setRoleTarget(selectedCustomer);
                  setSelectedCustomer(null);
                }}
                className="flex-1 rounded-xl border border-blue-200 bg-blue-50 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
              >
                Make Manager
              </button>
              <button
                onClick={() => setSelectedCustomer(null)}
                className="flex-1 rounded-xl bg-[#269B61] py-3 text-sm font-semibold text-white transition hover:bg-[#208653]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Role Change Confirm Modal */}
      {roleTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => !roleUpdatingId && setRoleTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                <Shield size={22} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#19372B]">Change role to Manager?</h3>
                <p className="mt-2 text-sm leading-6 text-gray-500">
                  <span className="font-semibold text-gray-700">{roleTarget.name}</span> ({roleTarget.email}) will be changed from <span className="font-semibold">Customer</span> to <span className="font-semibold">Manager</span>.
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
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
              >
                {roleUpdatingId ? <Loader2 size={16} className="animate-spin" /> : null}
                Confirm Change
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