"use client";

import { ShoppingBag } from "lucide-react";

export default function ManagerOrdersPage() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-7 sm:px-7 lg:px-9">
      <div className="mb-6">
        <p className="text-[11px] font-bold uppercase tracking-[1.5px] text-green-700">Orders</p>
        <h1 className="mt-2 text-2xl font-extrabold text-gray-900">Manage Orders</h1>
        <p className="mt-1 text-sm text-gray-500">Track and manage customer orders for your store.</p>
      </div>
      <div className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white p-8 text-center shadow-sm">
        <div className="mb-4 rounded-2xl bg-green-50 p-4 text-green-700"><ShoppingBag size={28} /></div>
        <h2 className="text-lg font-bold text-gray-800">Orders will appear here</h2>
        <p className="mt-2 max-w-md text-sm leading-6 text-gray-500">When the orders feature is connected, you&apos;ll see and manage store orders from this page.</p>
      </div>
    </div>
  );
}
