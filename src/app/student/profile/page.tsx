"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { useAuth } from "@/context/AuthContext";
import { useStudentFinance } from "@/hooks/useFirestoreData";
import { exportExcel, exportPdf } from "@/lib/exports";

export default function StudentProfilePage() {
  const { profile, logout } = useAuth();
  const { expenses } = useStudentFinance(profile?.uid);

  return (
    <>
      <PageHeader title="Profile" description="Manage account identity, linked parent visibility, and data exports." />
      <Card className="max-w-2xl">
        <dl className="grid gap-4 text-sm">
          <div><dt className="text-slate-500">Email</dt><dd className="font-semibold">{profile?.email}</dd></div>
          <div><dt className="text-slate-500">UID</dt><dd className="break-all font-semibold">{profile?.uid}</dd></div>
          <div><dt className="text-slate-500">Linked parent</dt><dd className="font-semibold">Configured through parent linkedChildUID</dd></div>
        </dl>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button variant="ghost" onClick={() => exportPdf("Student Expense Report", expenses)}>Export PDF</Button>
          <Button variant="ghost" onClick={() => exportExcel("Student Expense Report", expenses)}>Export Excel</Button>
          <Button variant="danger" onClick={logout}>Logout</Button>
        </div>
      </Card>
    </>
  );
}
