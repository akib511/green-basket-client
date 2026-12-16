"use client";

import { useState } from "react";
import {
  Search,
  Filter,
  Download,
  Eye,
  Users,
  UserCheck,
  UserX,
  UserPlus,
  ChevronDown,
  Mail,
  Phone,
  ShoppingBag,
  MoreVertical,
} from "lucide-react";

const customers = [
  {
    id: "CUS-1001",
    name: "Sarah Johnson",
    email: "sarah@gmail.com",
    phone: "+880 1712-345678",
    location: "Dhanmondi, Dhaka",
    orders: 24,
    spent: "৳12,500",
    joined: "Dec 12, 2026",
    status: "Active",
  },
  {
    id: "CUS-1002",
    name: "Michael Smith",
    email: "michael@gmail.com",
    phone: "+880 1812-456789",
    location: "Mirpur, Dhaka",
    orders: 12,
    spent: "৳8,200",
    joined: "Dec 10, 2026",
    status: "Active",
  },
  {
    id: "CUS-1003",
    name: "Emily Davis",
    email: "emily@gmail.com",
    phone: "+880 1912-456789",
    location: "Uttara, Dhaka",
    orders: 8,
    spent: "৳4,500",
    joined: "Dec 08, 2026",
    status: "Inactive",
  },
  {
    id: "CUS-1004",
    name: "David Wilson",
    email: "david@gmail.com",
    phone: "+880 1612-345678",
    location: "Banani, Dhaka",
    orders: 31,
    spent: "৳18,750",
    joined: "Dec 05, 2026",
    status: "Active",
  },
  {
    id: "CUS-1005",
    name: "Olivia Brown",
    email: "olivia@gmail.com",
    phone: "+880 1512-456789",
    location: "Mohammadpur, Dhaka",
    orders: 0,
    spent: "৳0",
    joined: "Dec 02, 2026",
    status: "Inactive",
  },
  {
    id: "CUS-1006",
    name: "James Miller",
    email: "james@gmail.com",
    phone: "+880 1412-456789",
    location: "Gulshan, Dhaka",
    orders: 19,
    spent: "৳9,800",
    joined: "Nov 28, 2026",
    status: "Active",
  },
];

const statusStyles: Record<string, string> = {
  Active: "bg-green-50 text-green-700",
  Inactive: "bg-gray-100 text-gray-500",
};

const avatarColors = [
  "bg-green-100 text-green-700",
  "bg-blue-100 text-blue-700",
  "bg-purple-100 text-purple-700",
  "bg-orange-100 text-orange-700",
  "bg-pink-100 text-pink-700",
];

export default function CustomersPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filteredCustomers = customers.filter((customer) => {
    const matchesSearch =
      customer.name.toLowerCase().includes(search.toLowerCase()) ||
      customer.email.toLowerCase().includes(search.toLowerCase()) ||
      customer.id.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || customer.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const summary = [
    {
      title: "Total Customers",
      value: "8,450",
      icon: Users,
      color: "bg-green-50 text-green-600",
      change: "+12.5%",
    },
    {
      title: "Active Customers",
      value: "7,820",
      icon: UserCheck,
      color: "bg-blue-50 text-blue-600",
      change: "+8.2%",
    },
    {
      title: "Inactive Customers",
      value: "630",
      icon: UserX,
      color: "bg-orange-50 text-orange-500",
      change: "-2.4%",
    },
    {
      title: "New Customers",
      value: "284",
      icon: UserPlus,
      color: "bg-purple-50 text-purple-600",
      change: "+18.6%",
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

        <button className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2AA88A] to-[#70D65F] px-5 py-3 text-xs font-semibold text-white shadow-sm hover:opacity-90">
          <Download size={16} />
          Export Customers
        </button>
      </div>

      {/* Notice */}
      <div className="rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-xs text-amber-800">
        Sample customer information. Real customer data will be loaded from MongoDB later.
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

                <span className="rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-semibold text-green-600">
                  {item.change}
                </span>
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

      {/* Customer Table */}
      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white">

        {/* Table Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 p-5 sm:p-6">
          <div>
            <h2 className="text-lg font-bold text-[#19372B]">
              All Customers
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              View and manage registered customers.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2.5">
              <Search size={16} className="text-gray-400" />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customers..."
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
                <option value="All">All Customers</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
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
              {filteredCustomers.map((customer, index) => (
                <tr
                  key={customer.id}
                  className="border-t border-gray-50 transition hover:bg-green-50/30"
                >
                  {/* Customer */}
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                          avatarColors[index % avatarColors.length]
                        }`}
                      >
                        {customer.name.charAt(0)}
                      </div>

                      <div>
                        <p className="text-xs font-semibold text-gray-800">
                          {customer.name}
                        </p>
                        <p className="mt-1 text-[10px] text-gray-400">
                          {customer.id}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Contact */}
                  <td className="px-4 py-5">
                    <p className="flex items-center gap-1.5 text-xs text-gray-600">
                      <Mail size={12} className="text-gray-400" />
                      {customer.email}
                    </p>

                    <p className="mt-2 flex items-center gap-1.5 text-[10px] text-gray-400">
                      <Phone size={12} />
                      {customer.phone}
                    </p>
                  </td>

                  {/* Location */}
                  <td className="px-4 py-5 text-xs text-gray-500">
                    {customer.location}
                  </td>

                  {/* Orders */}
                  <td className="px-4 py-5">
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                      <ShoppingBag size={14} className="text-green-600" />
                      {customer.orders}
                    </span>
                  </td>

                  {/* Spent */}
                  <td className="px-4 py-5 text-xs font-bold text-gray-800">
                    {customer.spent}
                  </td>

                  {/* Joined */}
                  <td className="px-4 py-5 text-xs text-gray-500">
                    {customer.joined}
                  </td>

                  {/* Status */}
                  <td className="px-4 py-5">
                    <span
                      className={`rounded-full px-3 py-1.5 text-[10px] font-semibold ${
                        statusStyles[customer.status]
                      }`}
                    >
                      {customer.status}
                    </span>
                  </td>

                  {/* Action */}
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2">
                      <button
                        aria-label={`View ${customer.name}`}
                        className="rounded-lg border border-gray-100 p-2 text-gray-500 transition hover:border-green-200 hover:bg-green-50 hover:text-green-600"
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        aria-label={`More options for ${customer.name}`}
                        className="rounded-lg border border-gray-100 p-2 text-gray-500 transition hover:bg-gray-50"
                      >
                        <MoreVertical size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredCustomers.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center">
                      <Users size={30} className="text-gray-300" />

                      <p className="mt-3 text-sm font-semibold text-gray-700">
                        No customers found
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        Try another search or filter.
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
            Showing {filteredCustomers.length} of {customers.length} sample customers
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