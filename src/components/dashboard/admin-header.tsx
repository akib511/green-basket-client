"use client";

import { useState } from "react";
import {
  Search,
  Bell,
  Menu,
  ChevronDown,
  UserRound,
  Settings,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";

interface AdminHeaderProps {
  onMenuClick: () => void;
}

export default function AdminHeader({
  onMenuClick,
}: AdminHeaderProps) {
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 flex h-[82px] items-center justify-between border-b border-gray-100 bg-white/90 px-4 backdrop-blur-xl sm:px-7 lg:px-10">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="rounded-xl border border-gray-200 p-2.5 text-gray-600 hover:bg-gray-50 lg:hidden"
        >
          <Menu size={20} />
        </button>

        <div>
          <p className="text-xs text-gray-400">
            GreenBasket / Administration
          </p>
          <h2 className="mt-1 text-sm font-bold text-[#183C2C] sm:text-base">
            Admin Workspace
          </h2>
        </div>
      </div>

      <div className="hidden w-full max-w-[320px] items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 md:flex">
        <Search size={18} className="text-gray-400" />

        <input
          type="text"
          placeholder="Search anything..."
          className="w-full bg-transparent text-sm outline-none placeholder:text-gray-400"
        />

        <span className="rounded-md border bg-white px-1.5 py-0.5 text-[10px] text-gray-400">
          /
        </span>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        <button
          aria-label="Notifications"
          className="relative rounded-xl border border-gray-200 p-2.5 text-gray-600 transition hover:bg-gray-50"
        >
          <Bell size={19} />

          <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-orange-500" />
        </button>

        <div className="hidden h-9 w-px bg-gray-200 sm:block" />

        <div className="relative">
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2.5 rounded-xl p-1.5 transition hover:bg-gray-50"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E5F3E8] font-bold text-[#17633C]">
              A
            </div>

            <div className="hidden text-left sm:block">
              <p className="text-sm font-bold text-gray-800">
                Admin
              </p>
              <p className="text-[11px] text-gray-400">
                Super Administrator
              </p>
            </div>

            <ChevronDown size={15} className="hidden text-gray-400 sm:block" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-14 w-52 rounded-xl border border-gray-100 bg-white p-2 shadow-xl">
              <Link
                href="/admin/dashboard/settings"
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-600 hover:bg-gray-50"
              >
                <UserRound size={16} />
                My Profile
              </Link>

              <Link
                href="/admin/dashboard/settings"
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-600 hover:bg-gray-50"
              >
                <Settings size={16} />
                Settings
              </Link>

              <div className="my-1 border-t" />

              <Link
                href="/"
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-500 hover:bg-red-50"
              >
                <LogOut size={16} />
                Back to Website
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}