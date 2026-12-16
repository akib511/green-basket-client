"use client";

import { useMemo, useState } from "react";
import {
  Store,
  CheckCircle2,
  Clock3,
  Ban,
  Search,
  Plus,
  SlidersHorizontal,
  MoreHorizontal,
  MapPin,
  Package,
  Eye,
  Check,
  X,
  ArrowUpRight,
  Building2,
} from "lucide-react";

const stores = [
  {
    id: "STR-001",
    name: "Fresh Mart",
    manager: "Rahim Ahmed",
    email: "rahim@example.com",
    category: "Supermarket",
    location: "Satkhira, Bangladesh",
    products: 124,
    joined: "Dec 12, 2026",
    status: "Active",
  },
  {
    id: "STR-002",
    name: "Green Grocery",
    manager: "Karim Hasan",
    email: "karim@example.com",
    category: "Organic Store",
    location: "Khulna, Bangladesh",
    products: 86,
    joined: "Dec 14, 2026",
    status: "Pending",
  },
  {
    id: "STR-003",
    name: "Daily Needs",
    manager: "Sabbir Hossain",
    email: "sabbir@example.com",
    category: "Grocery",
    location: "Dhaka, Bangladesh",
    products: 210,
    joined: "Dec 10, 2026",
    status: "Active",
  },
  {
    id: "STR-004",
    name: "Nature Basket",
    manager: "Nusrat Jahan",
    email: "nusrat@example.com",
    category: "Organic Store",
    location: "Chattogram, Bangladesh",
    products: 65,
    joined: "Dec 08, 2026",
    status: "Suspended",
  },
  {
    id: "STR-005",
    name: "Daily Fresh",
    manager: "Tanvir Islam",
    email: "tanvir@example.com",
    category: "Supermarket",
    location: "Jessore, Bangladesh",
    products: 145,
    joined: "Dec 15, 2026",
    status: "Pending",
  },
];

const summaryCards = [
  {
    title: "Total Stores",
    value: "128",
    change: "+12.5%",
    icon: Store,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Active Stores",
    value: "96",
    change: "+8.2%",
    icon: CheckCircle2,
    color: "bg-green-50 text-green-600",
  },
  {
    title: "Pending Approval",
    value: "18",
    change: "Needs attention",
    icon: Clock3,
    color: "bg-amber-50 text-amber-600",
  },
  {
    title: "Suspended Stores",
    value: "14",
    change: "2 this month",
    icon: Ban,
    color: "bg-red-50 text-red-500",
  },
];

type StoreStatus = "Active" | "Pending" | "Suspended";

export default function StoresPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [storeList, setStoreList] = useState(stores);

  const filteredStores = useMemo(() => {
    return storeList.filter((store) => {
      const matchesSearch =
        store.name.toLowerCase().includes(search.toLowerCase()) ||
        store.manager.toLowerCase().includes(search.toLowerCase()) ||
        store.email.toLowerCase().includes(search.toLowerCase()) ||
        store.id.toLowerCase().includes(search.toLowerCase());

      const matchesFilter = filter === "All" || store.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [search, filter, storeList]);

  const updateStatus = (id: string, status: StoreStatus) => {
    setStoreList((previous) =>
      previous.map((store) =>
        store.id === id ? { ...store, status } : store
      )
    );
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "Active":
        return "bg-green-50 text-green-700";
      case "Pending":
        return "bg-amber-50 text-amber-700";
      case "Suspended":
        return "bg-red-50 text-red-600";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  return (
    <div className="space-y-7">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-gray-400">
            <span>Dashboard</span>
            <span>/</span>
            <span className="text-green-700">Stores</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Store Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage grocery stores, review applications and monitor store
            performance.
          </p>
        </div>

        <button className="flex items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800">
          <Plus size={18} />
          Add New Store
        </button>
      </div>

      {/* Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.color}`}
                >
                  <Icon size={21} />
                </div>

                <ArrowUpRight size={18} className="text-gray-300" />
              </div>

              <p className="mt-5 text-sm font-medium text-gray-500">
                {card.title}
              </p>

              <div className="mt-1 flex items-end justify-between gap-2">
                <h2 className="text-2xl font-bold text-gray-900">
                  {card.value}
                </h2>

                <span className="text-xs font-medium text-green-600">
                  {card.change}
                </span>
              </div>
            </div>
          );
        })}
      </section>

      {/* Pending Approval Banner */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-100 bg-amber-50/70 p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
            <Clock3 size={22} />
          </div>

          <div>
            <h3 className="font-semibold text-gray-900">
              Store applications need your attention
            </h3>
            <p className="mt-1 text-sm text-gray-600">
              Review pending store applications before they become available
              on GreenBasket.
            </p>
          </div>
        </div>

        <button
          onClick={() => setFilter("Pending")}
          className="shrink-0 rounded-xl border border-amber-200 bg-white px-4 py-2.5 text-sm font-semibold text-amber-700 transition hover:bg-amber-100"
        >
          Review Applications
        </button>
      </section>

      {/* Store Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              All Stores
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Manage and monitor registered grocery stores.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                placeholder="Search stores..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-green-600 sm:w-64"
              />
            </div>

            <div className="relative">
              <SlidersHorizontal
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
              />

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-full appearance-none rounded-xl border border-gray-200 bg-white py-2.5 pl-9 pr-8 text-sm outline-none focus:border-green-600 sm:w-40"
              >
                <option value="All">All Stores</option>
                <option value="Active">Active</option>
                <option value="Pending">Pending</option>
                <option value="Suspended">Suspended</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left">
            <thead className="bg-gray-50/80">
              <tr className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                <th className="px-5 py-4">Store Information</th>
                <th className="px-5 py-4">Manager</th>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Products</th>
                <th className="px-5 py-4">Joined Date</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredStores.map((store) => (
                <tr
                  key={store.id}
                  className="transition hover:bg-gray-50/70"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700">
                        <Building2 size={21} />
                      </div>

                      <div>
                        <p className="font-semibold text-gray-900">
                          {store.name}
                        </p>
                        <p className="mt-0.5 text-xs text-gray-400">
                          {store.id}
                        </p>
                        <p className="mt-1 flex items-center gap-1 text-xs text-gray-400">
                          <MapPin size={12} />
                          {store.location}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <p className="text-sm font-medium text-gray-800">
                      {store.manager}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      {store.email}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <span className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-600">
                      {store.category}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <Package size={15} className="text-gray-400" />
                      {store.products}
                    </div>
                  </td>

                  <td className="px-5 py-4 text-sm text-gray-500">
                    {store.joined}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(
                        store.status
                      )}`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {store.status}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-2">
                      {store.status === "Pending" && (
                        <>
                          <button
                            onClick={() =>
                              updateStatus(store.id, "Active")
                            }
                            title="Approve Store"
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-50 text-green-700 transition hover:bg-green-100"
                          >
                            <Check size={16} />
                          </button>

                          <button
                            onClick={() =>
                              updateStatus(store.id, "Suspended")
                            }
                            title="Reject Store"
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-600 transition hover:bg-red-100"
                          >
                            <X size={16} />
                          </button>
                        </>
                      )}

                      {store.status === "Active" && (
                        <button
                          onClick={() =>
                            updateStatus(store.id, "Suspended")
                          }
                          title="Suspend Store"
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 transition hover:bg-amber-100"
                        >
                          <Ban size={15} />
                        </button>
                      )}

                      {store.status === "Suspended" && (
                        <button
                          onClick={() =>
                            updateStatus(store.id, "Active")
                          }
                          title="Activate Store"
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-50 text-green-700 transition hover:bg-green-100"
                        >
                          <CheckCircle2 size={16} />
                        </button>
                      )}

                      <button
                        title="View Store"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:bg-gray-100"
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        title="More Options"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:bg-gray-100"
                      >
                        <MoreHorizontal size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredStores.length === 0 && (
            <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
              <Store size={35} className="text-gray-300" />
              <h3 className="mt-3 font-semibold text-gray-800">
                No stores found
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Try changing your search or filter.
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-sm text-gray-500">
            Showing {filteredStores.length} of {storeList.length} stores
          </p>

          <button
            onClick={() => {
              setSearch("");
              setFilter("All");
            }}
            className="text-sm font-semibold text-green-700 hover:text-green-800"
          >
            Reset Filters
          </button>
        </div>
      </section>

      <p className="text-xs text-gray-400">
        Demo data is currently being used. Store information will be loaded
        from MongoDB when the backend integration is completed.
      </p>
    </div>
  );
}