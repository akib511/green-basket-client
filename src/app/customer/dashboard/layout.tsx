import type { ReactNode } from "react";
import CustomerDashboardShell from "@/components/customer/customer-dashboard-shell";

export default function CustomerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <CustomerDashboardShell>{children}</CustomerDashboardShell>;
}
