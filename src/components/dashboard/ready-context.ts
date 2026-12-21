"use client";

/**
 * True once DashboardShell has verified the session AND the role gate
 * allows the current path. The shell keeps children in the render tree
 * (hidden) for instant-navigation validation, so data hooks must not
 * fire requests from a hidden, not-allowed subtree — a buyer sitting on
 * /dashboard/admin would otherwise get a legitimate 403 from the API.
 *
 * Defaults to true so any page rendered outside the shell (none today)
 * keeps the plain authenticated behaviour.
 */
import { createContext, useContext } from "react";

export const DashboardReadyContext = createContext(true);

export function useDashboardReady(): boolean {
  return useContext(DashboardReadyContext);
}
