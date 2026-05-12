"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Field, Input } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { BudgetVsSpendChart, CategoryPieChart, MonthlySpendingChart } from "@/components/charts/FinanceCharts";
import { useAuth } from "@/context/AuthContext";
import { useStudentFinance } from "@/hooks/useFirestoreData";
import { exportExcel, exportPdf } from "@/lib/exports";

export default function ParentReportsPage() {
  const { profile } = useAuth();
  const { expenses, budget } = useStudentFinance(profile?.linkedChildUID);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const filtered = useMemo(() => expenses.filter((expense) => (!from || expense.date >= from) && (!to || expense.date <= to)), [expenses, from, to]);

  return (
    <>
      <PageHeader title="Parent Reports" description="Download PDF or Excel reports for selected dates." />
      <Card className="mb-6">
        <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto_auto] md:items-end">
          <Field label="From"><Input type="date" value={from} onChange={(event) => setFrom(event.target.value)} /></Field>
          <Field label="To"><Input type="date" value={to} onChange={(event) => setTo(event.target.value)} /></Field>
          <Button variant="ghost" onClick={() => exportPdf("Parent Expense Report", filtered)}>PDF</Button>
          <Button variant="ghost" onClick={() => exportExcel("Parent Expense Report", filtered)}>Excel</Button>
        </div>
      </Card>
      <div className="grid gap-6 xl:grid-cols-2">
        <Card><h2 className="mb-4 font-semibold">Monthly spending</h2><MonthlySpendingChart expenses={filtered} /></Card>
        <Card><h2 className="mb-4 font-semibold">Category breakdown</h2><CategoryPieChart expenses={filtered} /></Card>
        <Card className="xl:col-span-2"><h2 className="mb-4 font-semibold">Budget comparison</h2><BudgetVsSpendChart expenses={filtered} budget={budget} /></Card>
      </div>
    </>
  );
}
