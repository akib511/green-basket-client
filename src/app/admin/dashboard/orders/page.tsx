"use client";

import { useState } from "react";
import {
  Search,
  Filter,
  Download,
  Eye,
  ShoppingBag,
  Clock3,
  CheckCircle2,
  XCircle,
  Truck,
  ChevronDown,
} from "lucide-react";

const orders = [
  {
    id: "GB-10284",
    customer: "Sarah Johnson",
    email: "sarah@gmail.com",
    date: "Dec 17, 2026",
    items: 4,
    amount: "$85.50",
    payment: "Paid",
    status: "Delivered",
  },
  {
    id: "GB-10283",
    customer: "Michael Smith",
    email: "michael@gmail.com",
    date: "Dec 17, 2026",
    items: 3,
    amount: "$42.00",
    payment: "Paid",
    status: "Processing",
  },
  {
    id: "GB-10282",
    customer: "Emily Davis",
    email: "emily@gmail.com",
    date: "Dec 16, 2026",
    items: 6,
    amount: "$64.25",
    payment: "Pending",
    status: "Pending",
  },
  {
    id: "GB-10281",
    customer: "David Wilson",
    email: "david@gmail.com",
    date: "Dec 16, 2026",
    items: 2,
    amount: "$120.00",
    payment: "Paid",
    status: "Delivered",
  },
  {
    id: "GB-10280",
    customer: "Olivia Brown",
    email: "olivia@gmail.com",
    date: "Dec 15, 2026",
    items: 5,
    amount: "$96.75",
    payment: "Paid",
    status: "Cancelled",
  },
  {
    id: "GB-10279",
    customer: "James Miller",
    email: "james@gmail.com",
    date: "Dec 15, 2026",
    items: 3,
    amount: "$54.00",
    payment: "Paid",
    status: "Processing",
  },
];

const statusStyles: Record<string, string> = {
  Delivered: "bg-green-50 text-green-700",
  Processing: "bg-blue-50 text-blue-700",
  Pending: "bg-orange-50 text-orange-700",
  Cancelled: "bg-red-50 text-red-600",
};

export default function OrdersPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.id.toLowerCase().includes(search.toLowerCase()) ||
      order.customer.toLowerCase().includes(search.toLowerCase()) ||
      order.email.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const summary = [
    {
      title: "Total Orders",
      value: "1,284",
      icon: ShoppingBag,
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Pending Orders",
      value: "124",
      icon: Clock3,
      color: "bg-orange-50 text-orange-500",
    },
    {
      title: "Processing",
      value: "86",
      icon: Truck,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Completed",
      value: "1,074",
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <div className="space-y-7">

      {/* Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#19372B]">
            Order Management
          </h1>
          <p className="mt-1 text-sm text-gray-400">
            Monitor, manage and track all marketplace orders.
          </p>
        </div>

        <button className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2AA88A] to-[#70D65F] px-5 py-3 text-xs font-semibold text-white shadow-sm hover:opacity-90">
          <Download size={16} />
          Export Orders
        </button>
      </div>

      {/* Demo Notice */}
      <div className="rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-xs text-amber-800">
        Sample order information. Real orders will be loaded from MongoDB later.
      </div>

      {/* Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summary.map((item) => {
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
                <span className="text-xs text-gray-400">This month</span>
              </div>

              <p className="mt-5 text-sm text-gray-500">
                {item.title}
              </p>

              <h2 className="mt-1 text-2xl font-bold text-[#19372B]">
                {item.value}
              </h2>
            </div>
          );
        })}
      </section>

      {/* Orders Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white">

        {/* Table Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 p-5 sm:p-6">
          <div>
            <h2 className="text-lg font-bold text-[#19372B]">
              All Orders
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              Manage and review customer orders.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2.5">
              <Search size={16} className="text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search orders..."
                className="w-36 text-xs outline-none sm:w-48"
              />
            </div>

            <div className="relative">
              <Filter
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="appearance-none rounded-xl border border-gray-200 py-2.5 pl-9 pr-8 text-xs text-gray-600 outline-none"
              >
                <option value="All">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Processing">Processing</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>

              <ChevronDown
                size={13}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-gray-50">
              <tr className="text-[11px] font-semibold text-gray-400">
                <th className="px-6 py-4">ORDER ID</th>
                <th className="px-4 py-4">CUSTOMER</th>
                <th className="px-4 py-4">DATE</th>
                <th className="px-4 py-4">ITEMS</th>
                <th className="px-4 py-4">AMOUNT</th>
                <th className="px-4 py-4">PAYMENT</th>
                <th className="px-4 py-4">STATUS</th>
                <th className="px-6 py-4">ACTION</th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.map((order) => (
                <tr
                  key={order.id}
                  className="border-t border-gray-50 transition hover:bg-green-50/30"
                >
                  <td className="px-6 py-5 text-xs font-bold text-[#269B61]">
                    #{order.id}
                  </td>

                  <td className="px-4 py-5">
                    <p className="text-xs font-semibold text-gray-800">
                      {order.customer}
                    </p>
                    <p className="mt-1 text-[10px] text-gray-400">
                      {order.email}
                    </p>
                  </td>

                  <td className="px-4 py-5 text-xs text-gray-500">
                    {order.date}
                  </td>

                  <td className="px-4 py-5 text-xs text-gray-600">
                    {order.items} Items
                  </td>

                  <td className="px-4 py-5 text-xs font-bold text-gray-800">
                    {order.amount}
                  </td>

                  <td className="px-4 py-5">
                    <span className={`text-xs font-medium ${
                      order.payment === "Paid"
                        ? "text-green-600"
                        : "text-orange-500"
                    }`}>
                      {order.payment}
                    </span>
                  </td>

                  <td className="px-4 py-5">
                    <span className={`rounded-full px-3 py-1.5 text-[10px] font-semibold ${statusStyles[order.status]}`}>
                      {order.status}
                    </span>
                  </td>

                  <td className="px-6 py-5">
                    <button
                      aria-label={`View order ${order.id}`}
                      className="rounded-lg border border-gray-100 p-2 text-gray-500 transition hover:border-green-200 hover:bg-green-50 hover:text-green-600"
                    >
                      <Eye size={16} />
                    </button>
                  </td>
                </tr>
              ))}

              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center">
                      <div className="rounded-full bg-gray-50 p-4">
                        <ShoppingBag size={25} className="text-gray-400" />
                      </div>
                      <p className="mt-3 text-sm font-semibold text-gray-700">
                        No orders found
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        Try changing your search or filter.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-5 py-4">
          <p className="text-xs text-gray-400">
            Showing {filteredOrders.length} of {orders.length} sample orders
          </p>

          <div className="flex items-center gap-2">
            <button
              disabled
              className="rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-400 disabled:opacity-50"
            >
              Previous
            </button>

            <button className="rounded-lg bg-[#269B61] px-3.5 py-2 text-xs font-semibold text-white">
              1
            </button>

            <button
              disabled
              className="rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-400 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}