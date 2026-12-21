import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/shell";

export const metadata: Metadata = {
  title: "Dashboard",
  description:
    "Your KrishiHaat account — orders, batches and verification, straight from the API.",
};

/**
 * Dashboard route group: the server layout only provides metadata and
 * wraps pages in the client shell, which owns session restore, the
 * login/role gates and the themed chrome.
 */
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell>{children}</DashboardShell>;
}
