import { AppShell } from "@/components/layouts/AppShell";
import { ProtectedRoute } from "@/components/layouts/ProtectedRoute";

export default function ParentLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute role="parent">
      <AppShell role="parent">{children}</AppShell>
    </ProtectedRoute>
  );
}
