"use client";

import { Settings } from "lucide-react";

export default function ManagerSettingsPage() {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-7 sm:px-7 lg:px-9">
      <div className="mb-6">
        <p className="text-[11px] font-bold uppercase tracking-[1.5px] text-green-700">Account</p>
        <h1 className="mt-2 text-2xl font-extrabold text-gray-900">Settings</h1>
        <p className="mt-1 text-sm text-gray-500">Manage your dashboard preferences.</p>
      </div>
      <div className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white p-8 text-center shadow-sm">
        <div className="mb-4 rounded-2xl bg-green-50 p-4 text-green-700"><Settings size={28} /></div>
        <h2 className="text-lg font-bold text-gray-800">Settings page</h2>
        <p className="mt-2 max-w-md text-sm leading-6 text-gray-500">Store and account settings can be added here later.</p>
      </div>
    </div>
  );
}
