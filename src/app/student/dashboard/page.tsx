"use client";

import { compareAsc, parseISO } from "date-fns";
import { FiAward, FiCreditCard, FiDollarSign, FiTrendingDown } from "react-icons/fi";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { StatCard } from "@/components/dashboard/StatCard";
import { ExpenseTable } from "@/components/tables/ExpenseTable";
import { useAuth } from "@/context/AuthContext";
import { useStudentFinance } from "@/hooks/useFirestoreData";
import { deriveReward, monthSpend, rupee } from "@/lib/utils";

export default function StudentDashboardPage() {
  const { profile } = useAuth();
  const { expenses, deadlines, budget, rewards } = useStudentFinance(profile?.uid);
  const monthly = monthSpend(expenses);
  const remaining = Math.max(0, budget.monthly - monthly);
  const reward = rewards.points ? rewards : deriveReward(expenses, budget);
  const upcoming = deadlines.filter((deadline) => !deadline.paid).sort((a, b) => compareAsc(parseISO(a.dueDate), parseISO(b.dueDate))).slice(0, 4);

  return (
    <>
      <PageHeader title="Dashboard" description="A real-time view of your spending discipline, budgets, rewards, and upcoming academic payments." />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="This month" value={rupee.format(monthly)} icon={FiDollarSign} />
        <StatCard label="Remaining budget" value={rupee.format(remaining)} icon={FiCreditCard} />
        <StatCard label="Reward points" value={`${reward.points}`} icon={FiAward} helper={reward.badge} />
        <StatCard label="AI detected pending" value={`${expenses.filter((item) => item.source === "ai" && item.status === "pending_approval").length}`} icon={FiTrendingDown} />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-ink">Monthly budget</h2>
            <span className="text-sm font-semibold text-slate-600">{Math.round((monthly / Math.max(1, budget.monthly)) * 100)}%</span>
          </div>
          <ProgressBar value={(monthly / Math.max(1, budget.monthly)) * 100} tone={monthly > budget.monthly ? "red" : "green"} />
          <ExpenseTable expenses={expenses.slice(0, 5)} />
        </Card>
        <Card>
          <h2 className="mb-4 font-semibold text-ink">Upcoming deadlines</h2>
          <div className="grid gap-3">
            {upcoming.map((deadline) => (
              <div key={deadline.id} className="rounded-md border border-slate-200 p-3">
                <p className="font-semibold">{deadline.title}</p>
                <p className="text-sm text-slate-500">{deadline.dueDate} · {rupee.format(deadline.amount)}</p>
              </div>
            ))}
            {!upcoming.length ? <p className="text-sm text-slate-500">No upcoming deadlines.</p> : null}
          </div>
        </Card>
      </div>
    </>
  );
}
