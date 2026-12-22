"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { MotionConfig } from "framer-motion";

import NavbarClient from "@/components/shared/navbar-client";
import Footer from "@/components/shared/footer";
import AIAssistant from "@/components/ai/ai-assistant";
import { Toaster } from "@/components/ui/toast";

export default function AppShell({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();

  const isDashboard =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/manager") ||
    pathname.startsWith("/customer");

  return (
    <div className="flex min-h-screen flex-col">
      {!isDashboard && <NavbarClient />}

      <main className="flex-1">{children}</main>

      {!isDashboard && <Footer />}

      <AIAssistant />
      <Toaster />
    </div>
  );
}

