"use client";

/**
 * /dashboard entry point: dispatch to the home of the role the BACKEND
 * reports (never a client-side guess). Unverified operators go to the
 * pending page; admin to the admin overview; buyers to their overview.
 */
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { dashboardPathFor } from "@/lib/auth";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

export default function DashboardIndexPage() {
  const router = useRouter();
  const { status, user } = useAuth();

  useEffect(() => {
    if (status === "authenticated" && user) {
      router.replace(dashboardPathFor(user));
    }
  }, [status, user, router]);

  return (
    <div className="flex flex-col items-center gap-4 py-16">
      <LoadingSpinner className="size-8 text-primary" />
      <p className="text-sm text-muted-foreground">Opening your dashboard…</p>
    </div>
  );
}
