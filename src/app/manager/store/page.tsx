"use client";

import { Store } from "lucide-react";

export default function ManagerStorePage() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-7 sm:px-7 lg:px-9">
      <div className="mb-6">
        <p className="text-[11px] font-bold uppercase tracking-[1.5px] text-green-700">Store</p>
        <h1 className="mt-2 text-2xl font-extrabold text-gray-900">My Store</h1>
        <p className="mt-1 text-sm text-gray-500">Manage your store details and settings.</p>
      </div>
      <div className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white p-8 text-center shadow-sm">
        <div className="mb-4 rounded-2xl bg-green-50 p-4 text-green-700"><Store size={28} /></div>
        <h2 className="text-lg font-bold text-gray-800">Store management page</h2>
        <p className="mt-2 max-w-md text-sm leading-6 text-gray-500">This section is ready for your store details. Use the sidebar to switch pages without leaving the dashboard layout.</p>
      </div>
    </div>
  );
}
