"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { useAuth } from "@/context/AuthContext";

export default function ParentProfilePage() {
  const { profile, logout } = useAuth();
  return (
    <>
      <PageHeader title="Profile" description="Parent account and linked-child access details." />
      <Card className="max-w-2xl">
        <dl className="grid gap-4 text-sm">
          <div><dt className="text-slate-500">Email</dt><dd className="font-semibold">{profile?.email}</dd></div>
          <div><dt className="text-slate-500">UID</dt><dd className="break-all font-semibold">{profile?.uid}</dd></div>
          <div><dt className="text-slate-500">Linked child UID</dt><dd className="break-all font-semibold">{profile?.linkedChildUID || "Not linked"}</dd></div>
        </dl>
        <Button className="mt-6" variant="danger" onClick={logout}>Logout</Button>
      </Card>
    </>
  );
}
