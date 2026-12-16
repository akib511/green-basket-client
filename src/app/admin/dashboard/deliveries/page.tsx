"use client";

import { useState } from "react";
import {
  Search,
  Truck,
  Package,
  Clock3,
  CheckCircle2,
  MapPin,
  Phone,
  Eye,
  Filter,
  ChevronDown,
  AlertCircle,
} from "lucide-react";

const deliveries = [
  {
    id: "DL-1001",
    orderId: "GB-10284",
    customer: "Sarah Johnson",
    address: "Dhanmondi, Dhaka",
    rider: "Rahim Ahmed",
    phone: "+880 1712-345678",
    date: "Dec 17, 2026",
    status: "Delivered",
  },
  {
    id: "DL-1002",
    orderId: "GB-10283",
    customer: "Michael Smith",
    address: "Mirpur, Dhaka",
    rider: "Karim Hasan",
    phone: "+880 1812-456789",
    date: "Dec 17, 2026",
    status: "On the Way",
  },
  {
    id: "DL-1003",
    orderId: "GB-10282",
    customer: "Emily Davis",
    address: "Uttara, Dhaka",
    rider: "Not Assigned",
    phone: "—",
    date: "Dec 16, 2026",
    status: "Pending",
  },
  {
    id: "DL-1004",
    orderId: "GB-10281",
    customer: "David Wilson",
    address: "Banani, Dhaka",
    rider: "Sabbir Hossain",
    phone: "+880 1912-456789",
    date: "Dec 16, 2026",
    status: "Delivered",
  },
  {
    id: "DL-1005",
    orderId: "GB-10280",
    customer: "Olivia Brown",
    address: "Mohammadpur, Dhaka",
    rider: "Not Assigned",
    phone: "—",
    date: "Dec 15, 2026",
    status: "Failed",
  },
];

const statusStyles: Record<string, string> = {
  Delivered: "bg-green-50 text-green-700",
  "On the Way": "bg-blue-50 text-blue-700",
  Pending: "bg-orange-50 text-orange-700",
  Failed: "bg-red-50 text-red-600",
};

export default function DeliveriesPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredDeliveries = deliveries.filter((delivery) => {
    const matchesSearch =
      delivery.id.toLowerCase().includes(search.toLowerCase()) ||
      delivery.orderId.toLowerCase().includes(search.toLowerCase()) ||
      delivery.customer.toLowerCase().includes(search.toLowerCase()) ||
      delivery.rider.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || delivery.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const summary = [
    {
      title: "Total Deliveries",
      value: "1,284",
      icon: Truck,
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Pending",
      value: "124",
      icon: Clock3,
      color: "bg-orange-50 text-orange-500",
    },
    {
      title: "On the Way",
      value: "86",
      icon: Package,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Successfully Delivered",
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
            Delivery Management
          </h1>
          <p className="mt-1 text-sm text-gray-400">
            Monitor deliveries, manage riders and track shipments.
          </p>
        </div>

        <button className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2AA88A] to-[#70D65F] px-5 py-3 text-xs font-semibold text-white shadow-sm hover:opacity-90">
          <Truck size={16} />
          Manage Deliveries
        </button>
      </div>

      {/* Notice */}
      <div className="flex items-center gap-2 rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-xs text-amber-800">
        <AlertCircle size={16} />
        Sample delivery information. Live delivery data will be connected later.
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

              <p className="mt-5 text-sm text-gray-500">{item.title}</p>
              <h2 className="mt-1 text-2xl font-bold text-[#19372B]">
                {item.value}
              </h2>
            </div>
          );
        })}
      </section>

      {/* Delivery Performance */}
      <section className="grid gap-5 lg:grid-cols-2">

        <div className="rounded-2xl border border-gray-100 bg-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#19372B]">
                Delivery Performance
              </h2>
              <p className="mt-1 text-xs text-gray-400">
                Monthly delivery success rate
              </p>
            </div>

            <div className="rounded-xl bg-green-50 p-3 text-green-600">
              <Truck size={21} />
            </div>
          </div>

          <div className="mt-7 flex items-center gap-6">
            <div className="relative flex h-32 w-32 shrink-0 items-center justify-center rounded-full"
              style={{
                background: "conic-gradient(#39B77D 0% 85%, #E5F1E8 85% 100%)",
              }}
            >
              <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full bg-white">
                <span className="text-2xl font-bold text-[#19372B]">85%</span>
                <span className="text-[10px] text-gray-400">Success</span>
              </div>
            </div>

            <div className="flex-1 space-y-4">
              <div>
                <p className="text-xs text-gray-400">Delivered Successfully</p>
                <p className="mt-1 text-lg font-bold text-[#19372B]">1,074</p>
              </div>

              <div>
                <p className="text-xs text-gray-400">Remaining Deliveries</p>
                <p className="mt-1 text-lg font-bold text-[#19372B]">210</p>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6">
          <h2 className="text-base font-bold text-[#19372B]">
            Delivery Status
          </h2>
          <p className="mt-1 text-xs text-gray-400">
            Current delivery distribution
          </p>

          <div className="mt-7 space-y-5">
            {[
              { name: "Delivered", value: 85, color: "bg-green-500" },
              { name: "On the Way", value: 10, color: "bg-blue-500" },
              { name: "Pending", value: 4, color: "bg-orange-400" },
              { name: "Failed", value: 1, color: "bg-red-500" },
            ].map((item) => (
              <div key={item.name}>
                <div className="mb-2 flex justify-between text-xs">
                  <span className="font-medium text-gray-600">{item.name}</span>
                  <span className="font-semibold text-gray-800">{item.value}%</span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{ width: `${item.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Delivery Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white">

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 p-5 sm:p-6">
          <div>
            <h2 className="text-lg font-bold text-[#19372B]">
              All Deliveries
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              Track and manage customer shipments.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2.5">
              <Search size={16} className="text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search deliveries..."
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
                <option value="On the Way">On the Way</option>
                <option value="Delivered">Delivered</option>
                <option value="Failed">Failed</option>
              </select>

              <ChevronDown
                size={13}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">
            <thead className="bg-gray-50">
              <tr className="text-[11px] font-semibold text-gray-400">
                <th className="px-6 py-4">DELIVERY ID</th>
                <th className="px-4 py-4">CUSTOMER</th>
                <th className="px-4 py-4">LOCATION</th>
                <th className="px-4 py-4">DELIVERY PERSON</th>
                <th className="px-4 py-4">DATE</th>
                <th className="px-4 py-4">STATUS</th>
                <th className="px-6 py-4">ACTION</th>
              </tr>
            </thead>

            <tbody>
              {filteredDeliveries.map((delivery) => (
                <tr
                  key={delivery.id}
                  className="border-t border-gray-50 transition hover:bg-green-50/30"
                >
                  <td className="px-6 py-5">
                    <p className="text-xs font-bold text-[#269B61]">
                      {delivery.id}
                    </p>
                    <p className="mt-1 text-[10px] text-gray-400">
                      #{delivery.orderId}
                    </p>
                  </td>

                  <td className="px-4 py-5 text-xs font-semibold text-gray-700">
                    {delivery.customer}
                  </td>

                  <td className="px-4 py-5">
                    <p className="flex items-center gap-1.5 text-xs text-gray-600">
                      <MapPin size={13} className="text-green-600" />
                      {delivery.address}
                    </p>
                  </td>

                  <td className="px-4 py-5">
                    <p className="text-xs font-semibold text-gray-700">
                      {delivery.rider}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-[10px] text-gray-400">
                      {delivery.phone !== "—" && <Phone size={11} />}
                      {delivery.phone}
                    </p>
                  </td>

                  <td className="px-4 py-5 text-xs text-gray-500">
                    {delivery.date}
                  </td>

                  <td className="px-4 py-5">
                    <span className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[10px] font-semibold ${statusStyles[delivery.status]}`}>
                      {delivery.status}
                    </span>
                  </td>

                  <td className="px-6 py-5">
                    <button
                      aria-label={`View delivery ${delivery.id}`}
                      className="rounded-lg border border-gray-100 p-2 text-gray-500 transition hover:border-green-200 hover:bg-green-50 hover:text-green-600"
                    >
                      <Eye size={16} />
                    </button>
                  </td>
                </tr>
              ))}

              {filteredDeliveries.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center">
                      <Truck size={28} className="text-gray-300" />
                      <p className="mt-3 text-sm font-semibold text-gray-700">
                        No deliveries found
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        Try another search or status filter.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-gray-100 px-5 py-4">
          <p className="text-xs text-gray-400">
            Showing {filteredDeliveries.length} of {deliveries.length} sample deliveries
          </p>
        </div>
      </section>
    </div>
  );
}