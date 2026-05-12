"use client";

import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { BudgetVsSpendChart, CategoryPieChart, MonthlySpendingChart } from "@/components/charts/FinanceCharts";
import { useAuth } from "@/context/AuthContext";
import { useStudentFinance } from "@/hooks/useFirestoreData";
import { categoryTotals, deriveReward, rupee } from "@/lib/utils";

export default function ReportsPage() {
  const { profile } = useAuth();
  const { expenses, budget, rewards } = useStudentFinance(profile?.uid);
  const totals = categoryTotals(expenses);
  const highest = Object.entries(totals).sort((a, b) => b[1] - a[1])[0];
  const reward = rewards.points ? rewards : deriveReward(expenses, budget);

  return (
    <>
      <PageHeader title="Reports & Analytics" description="Charts for monthly spend, categories, and budget health." />
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <Card><p className="text-sm text-slate-500">Highest category</p><p className="mt-2 text-xl font-bold">{highest?.[0]} · {rupee.format(highest?.[1] ?? 0)}</p></Card>
        <Card><p className="text-sm text-slate-500">Reward points</p><p className="mt-2 text-xl font-bold">{reward.points}</p></Card>
        <Card><p className="text-sm text-slate-500">Badge</p><p className="mt-2 text-xl font-bold">{reward.badge}</p></Card>
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <Card><h2 className="mb-4 font-semibold">Monthly spending</h2><MonthlySpendingChart expenses={expenses} /></Card>
        <Card><h2 className="mb-4 font-semibold">Category breakdown</h2><CategoryPieChart expenses={expenses} /></Card>
        <Card className="xl:col-span-2"><h2 className="mb-4 font-semibold">Budget vs spending</h2><BudgetVsSpendChart expenses={expenses} budget={budget} /></Card>
      </div>
    </>
  );
}
