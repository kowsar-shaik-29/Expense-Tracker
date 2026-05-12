"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { ExpenseForm } from "@/components/forms/ExpenseForm";
import { useAuth } from "@/context/AuthContext";
import { saveExpense } from "@/hooks/useFirestoreData";

export default function AddExpensePage() {
  const router = useRouter();
  const { profile } = useAuth();
  const [loading, setLoading] = useState(false);

  return (
    <>
      <PageHeader title="Add Expense" description="Record daily spending with validation and instant Firestore sync." />
      <Card className="max-w-2xl">
        <ExpenseForm
          loading={loading}
          onSubmit={async (values) => {
            if (!profile) return;
            setLoading(true);
            await saveExpense(profile.uid, { ...values, source: "manual", status: "normal" });
            router.push("/student/history");
          }}
        />
      </Card>
    </>
  );
}
