"use client";

import Link from "next/link";
import { Package, Plus } from "lucide-react";

export default function ManagerProductsPage() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-7 sm:px-7 lg:px-9">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[1.5px] text-green-700">Inventory</p>
          <h1 className="mt-2 text-2xl font-extrabold text-gray-900">Products</h1>
          <p className="mt-1 text-sm text-gray-500">View and manage products in your store.</p>
        </div>
        <Link href="/manager/products/add" className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-green-800">
          <Plus size={18} />
          Add Product
        </Link>
      </div>
      <div className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white p-8 text-center shadow-sm">
        <div className="mb-4 rounded-2xl bg-green-50 p-4 text-green-700"><Package size={28} /></div>
        <h2 className="text-lg font-bold text-gray-800">Products list</h2>
        <p className="mt-2 max-w-md text-sm leading-6 text-gray-500">Your product list will appear here. For now, you can add a new product from the button above.</p>
      </div>
    </div>
  );
}
