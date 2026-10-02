"use client";

import { QueryProvider } from "@/components/providers/query-provider";
import { AuthProvider } from "@/lib/state/AuthContext";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <QueryProvider>
      <AuthProvider>{children}</AuthProvider>
    </QueryProvider>
  );
}

