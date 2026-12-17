
"use client";

import {
  ShoppingCart,
  Clock3,
  TrendingUp,
  TrendingDown,
  MoreVertical,
  CalendarDays,
  Download,
  ArrowRight,
  Truck,
  AlertTriangle,
  Store,
  CheckCircle2,
  Package,
  Users,
  UserCog,
  Wallet,
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

// Dashboard Statistics
const stats = [
  {
    title: "Total Customers",
    value: "8,450",
    change: "+12.8%",
    positive: true,
    icon: Users,
  },
  {
    title: "Total Store Managers",
    value: "125",
    change: "+8.4%",
    positive: true,
    icon: UserCog,
  },
  {
    title: "Total Stores",
    value: "180",
    change: "+6.2%",
    positive: true,
    icon: Store,
  },
  {
    title: "Total Products",
    value: "2,450",
    change: "+12.8%",
    positive: true,
    icon: Package,
  },
  {
    title: "Total Orders",
    value: "12,450",
    change: "+15.6%",
    positive: true,
    icon: ShoppingCart,
  },
  {
    title: "Pending Orders",
    value: "487",
    change: "-7.12%",
    positive: true,
    icon: Clock3,
  },
  {
    title: "Delivered Orders",
    value: "11,765",
    change: "+18.5%",
    positive: true,
    icon: CheckCircle2,
  },
  {
    title: "Total Revenue",
    value: "৳8,45,600",
    change: "+14.2%",
    positive: true,
    icon: Wallet,
  },
];

// Revenue Chart Data
const revenueData = [
  { month: "Jan", income: 32000, expense: 44000 },
  { month: "Feb", income: 23000, expense: 39000 },
  { month: "Mar", income: 35000, expense: 45000 },
  { month: "Apr", income: 24000, expense: 18000 },
  { month: "May", income: 42000, expense: 15000 },
  { month: "Jun", income: 48000, expense: 22000 },
  { month: "Jul", income: 30000, expense: 17000 },
];

// Category Distribution
const categories = [
  { name: "Grocery", value: 40, color: "#EEF2FF" },
  { name: "Bakery", value: 25, color: "#75D45E" },
  { name: "Dairy", value: 15, color: "#F6C928" },
  { name: "Products", value: 20, color: "#11966B" },
];

// Supplier Information
const suppliers = [
  {
    name: "Fresh Farms",
    product: "Fruits",
    shipment: "Oct 12, 2026",
    contact: "+880 1712-345678",
    rating: 5,
  },
  {
    name: "Green Valley",
    product: "Vegetables",
    shipment: "Oct 15, 2026",
    contact: "+880 1812-987654",
    rating: 5,
  },
  {
    name: "Daily Dairy",
    product: "Dairy",
    shipment: "Oct 18, 2026",
    contact: "+880 1912-456789",
    rating: 4,
  },
];

// Popular Products
const products = [
  {
    name: "Apple",
    category: "Fruit",
    price: "৳125 / kg",
    stock: "Available",
  },
  {
    name: "Carrot",
    category: "Vegetable",
    price: "৳80 / kg",
    stock: "Available",
  },
  {
    name: "Organic Milk",
    category: "Dairy",
    price: "৳100 / unit",
    stock: "Low Stock",
  },
  {
    name: "Brown Bread",
    category: "Bakery",
    price: "৳90 / unit",
    stock: "Available",
  },
];

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">

      {/* Page Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#19372B] sm:text-2xl">
            Grocery Inventory Dashboard
          </h1>

          <p className="mt-1 text-xs text-gray-400">
            Welcome back! Here's your marketplace overview.
          </p>
        </div>

        <div className="flex gap-2">
          <button className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-xs font-medium text-gray-600 hover:bg-gray-50">
            <CalendarDays size={16} />
            This Month
          </button>

          <button className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2AA88A] to-[#70D65F] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:opacity-90">
            Export
            <Download size={15} />
          </button>
        </div>
      </div>

      {/* Sample Data Notice */}
      <div className="flex items-center gap-2 rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-xs text-amber-800">
        <AlertTriangle size={16} className="shrink-0" />

        <span>
          This dashboard currently uses sample data. Live MongoDB data will be connected later.
        </span>
      </div>

      {/* Statistics Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="overflow-hidden rounded-2xl border border-gray-100 bg-white transition hover:shadow-lg hover:shadow-green-900/[0.04]"
            >
              <div className="flex items-center justify-between p-5">
                <p className="text-xs font-semibold text-gray-600">
                  {stat.title}
                </p>

                <button aria-label={`More options for ${stat.title}`}>
                  <MoreVertical size={18} className="text-gray-400" />
                </button>
              </div>

              <div className="flex items-center justify-between px-5 pb-5">
                <h2 className="text-2xl font-bold tracking-tight text-[#19372B]">
                  {stat.value}
                </h2>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-600">
                  <Icon size={21} />
                </div>
              </div>

              <div className="flex items-center gap-2 border-t border-gray-50 bg-gray-50/70 px-5 py-3">
                <div
                  className={`rounded-md p-1 ${
                    stat.positive
                      ? "bg-green-50 text-green-600"
                      : "bg-red-50 text-red-500"
                  }`}
                >
                  {stat.positive ? (
                    <TrendingUp size={14} />
                  ) : (
                    <TrendingDown size={14} />
                  )}
                </div>

                <span className="text-[11px] font-semibold text-gray-500">
                  {stat.change}
                </span>

                <span className="text-[11px] text-gray-400">
                  vs last month
                </span>
              </div>
            </div>
          );
        })}
      </section>

      {/* Charts */}
      <section className="grid gap-5 xl:grid-cols-[1.8fr_1fr]">

        {/* Revenue Chart */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#19372B]">
                Revenue Performance
              </h2>

              <div className="mt-2 flex items-center gap-4">
                <span className="flex items-center gap-2 text-xs text-gray-500">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#79D65F]" />
                  Income
                </span>

                <span className="flex items-center gap-2 text-xs text-gray-500">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#F2C72B]" />
                  Expense
                </span>
              </div>
            </div>

            <select className="rounded-xl border border-gray-100 bg-white px-3 py-2 text-xs outline-none">
              <option>Monthly</option>
              <option>Weekly</option>
              <option>Yearly</option>
            </select>
          </div>

          <div className="mt-7 h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient
                    id="incomeFill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#79D65F"
                      stopOpacity={0.25}
                    />
                    <stop
                      offset="100%"
                      stopColor="#79D65F"
                      stopOpacity={0}
                    />
                  </linearGradient>

                  <linearGradient
                    id="expenseFill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#F2C72B"
                      stopOpacity={0.2}
                    />
                    <stop
                      offset="100%"
                      stopColor="#F2C72B"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  vertical={false}
                  strokeDasharray="3 3"
                  stroke="#F0F2F0"
                />

                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "#929B96" }}
                  dy={10}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "#929B96" }}
                  tickFormatter={(value) => `${value / 1000}k`}
                />

                <Tooltip
                  formatter={(value) => [
                    `৳${Number(value).toLocaleString()}`,
                  ]}
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #eee",
                    fontSize: 12,
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="expense"
                  stroke="#E7C52D"
                  strokeWidth={2}
                  fill="url(#expenseFill)"
                />

                <Area
                  type="monotone"
                  dataKey="income"
                  stroke="#79D65F"
                  strokeWidth={2.5}
                  fill="url(#incomeFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Chart */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#19372B]">
                Grocery Categories
              </h2>

              <p className="mt-1 text-xs text-gray-400">
                Category distribution
              </p>
            </div>

            <MoreVertical size={19} className="text-gray-400" />
          </div>

          <div className="relative mt-4 h-[230px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categories}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={58}
                  outerRadius={88}
                  paddingAngle={3}
                  stroke="none"
                >
                  {categories.map((item) => (
                    <Cell key={item.name} fill={item.color} />
                  ))}
                </Pie>

                <Tooltip />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <p className="text-2xl font-bold text-[#19372B]">100%</p>
              <p className="text-[10px] text-gray-400">Categories</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {categories.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between gap-2"
              >
                <span className="flex items-center gap-2 text-[11px] text-gray-500">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.name}
                </span>

                <span className="text-[11px] font-semibold text-gray-700">
                  {item.value}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Supplier and Products */}
      <section className="grid gap-5 xl:grid-cols-[1.8fr_1fr]">

        {/* Supplier Table */}
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-green-50 p-3 text-green-600">
                <Truck size={20} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-[#19372B]">
                  Supplier Information
                </h2>

                <p className="text-xs text-gray-400">
                  Manage your grocery suppliers
                </p>
              </div>
            </div>

            <button className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50">
              Filter
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-gray-50">
                <tr className="text-[11px] text-gray-400">
                  <th className="px-5 py-4">Supplier Name</th>
                  <th className="px-4 py-4">Products</th>
                  <th className="px-4 py-4">Next Shipment</th>
                  <th className="px-4 py-4">Contact</th>
                  <th className="px-5 py-4">Rating</th>
                </tr>
              </thead>

              <tbody>
                {suppliers.map((supplier) => (
                  <tr
                    key={supplier.name}
                    className="border-t border-gray-50 hover:bg-gray-50/50"
                  >
                    <td className="px-5 py-4 text-xs font-semibold text-gray-800">
                      {supplier.name}
                    </td>

                    <td className="px-4 py-4 text-xs text-gray-500">
                      {supplier.product}
                    </td>

                    <td className="px-4 py-4 text-xs text-gray-500">
                      {supplier.shipment}
                    </td>

                    <td className="px-4 py-4 text-xs text-gray-500">
                      {supplier.contact}
                    </td>

                    <td className="px-5 py-4 text-xs text-yellow-500">
                      {"★".repeat(supplier.rating)}
                      <span className="text-gray-200">
                        {"★".repeat(5 - supplier.rating)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border-t border-gray-100 p-4 text-center">
            <button className="text-xs font-semibold text-green-600 hover:text-green-800">
              View All Suppliers
              <ArrowRight size={13} className="ml-1 inline" />
            </button>
          </div>
        </div>

        {/* Products */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#19372B]">
                Grocery Products
              </h2>

              <p className="mt-1 text-xs text-gray-400">
                Popular marketplace products
              </p>
            </div>

            <button className="text-xs font-semibold text-green-600">
              See all
            </button>
          </div>

          <div className="mt-6 space-y-5">
            {products.map((product) => (
              <div
                key={product.name}
                className="flex items-center justify-between gap-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-600">
                    <Package size={19} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-gray-800">
                      {product.name}
                    </p>

                    <p className="mt-1 text-[10px] text-gray-400">
                      {product.category}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-xs font-semibold text-gray-800">
                    {product.price}
                  </p>

                  <p
                    className={`mt-1 text-[10px] ${
                      product.stock === "Low Stock"
                        ? "text-red-500"
                        : "text-green-600"
                    }`}
                  >
                    {product.stock}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <button className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-[#F0F8F1] py-3 text-xs font-semibold text-green-700 hover:bg-[#E4F3E6]">
            Manage Products
            <ArrowRight size={15} />
          </button>
        </div>
      </section>

      {/* Additional Admin Section */}
      <section className="grid gap-5 lg:grid-cols-3">

        {/* Store Approvals */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Store size={20} />
            </div>

            <div>
              <h3 className="text-sm font-bold text-[#19372B]">
                Store Approvals
              </h3>

              <p className="text-xs text-gray-400">
                Pending store applications
              </p>
            </div>
          </div>

          <h2 className="mt-5 text-3xl font-bold text-[#19372B]">
            08
          </h2>

          <p className="mt-2 text-xs text-gray-400">
            Stores waiting for admin review.
          </p>

          <button className="mt-5 flex items-center gap-2 text-xs font-semibold text-green-600">
            Review Applications <ArrowRight size={14} />
          </button>
        </div>

        {/* Low Stock */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
              <AlertTriangle size={20} />
            </div>

            <div>
              <h3 className="text-sm font-bold text-[#19372B]">
                Inventory Alerts
              </h3>

              <p className="text-xs text-gray-400">
                Products running low
              </p>
            </div>
          </div>

          <h2 className="mt-5 text-3xl font-bold text-[#19372B]">
            12
          </h2>

          <p className="mt-2 text-xs text-gray-400">
            Products need stock replenishment.
          </p>

          <button className="mt-5 flex items-center gap-2 text-xs font-semibold text-green-600">
            Check Inventory <ArrowRight size={14} />
          </button>
        </div>

        {/* Activity */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <CheckCircle2 size={20} />
            </div>

            <div>
              <h3 className="text-sm font-bold text-[#19372B]">
                Recent Activities
              </h3>

              <p className="text-xs text-gray-400">
                Marketplace updates
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <p className="text-xs font-medium text-gray-700">
                New store application received
              </p>

              <p className="mt-1 text-[10px] text-gray-400">
                Sample activity
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-gray-700">
                New customer registered
              </p>

              <p className="mt-1 text-[10px] text-gray-400">
                Sample activity
              </p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}