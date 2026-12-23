"use client";

import { Suspense, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { MotionConfig } from "framer-motion";

import NavbarClient from "@/components/shared/navbar-client";
import Footer from "@/components/shared/footer";
import AIAssistant from "@/components/ai/ai-assistant";
import { Toaster } from "@/components/ui/toast";

function AppShellInner({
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

export default function AppShell({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen flex-col">
          <main className="flex-1">{children}</main>
        </div>
      }
    >
      <AppShellInner>{children}</AppShellInner>
    </Suspense>
  );
}

