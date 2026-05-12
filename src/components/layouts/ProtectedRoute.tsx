"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import type { Role } from "@/types";

export function ProtectedRoute({ role, children }: { role: Role; children: React.ReactNode }) {
  const router = useRouter();
  const { loading, profile } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!profile) router.replace("/login");
    else if (profile.role !== role) router.replace(`/${profile.role}/dashboard`);
  }, [loading, profile, role, router]);

  if (loading || !profile || profile.role !== role) {
    return <div className="grid min-h-screen place-items-center bg-paper text-sm font-semibold text-slate-600">Loading secure workspace...</div>;
  }

  return children;
}
