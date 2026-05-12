"use client";

import { FiAward, FiClock, FiCreditCard, FiDollarSign } from "react-icons/fi";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/dashboard/StatCard";
import { VoiceInsight } from "@/components/dashboard/VoiceInsight";
import { CategoryPieChart } from "@/components/charts/FinanceCharts";
import { useAuth } from "@/context/AuthContext";
import { useStudentFinance } from "@/hooks/useFirestoreData";
import { deriveReward, monthSpend, rupee } from "@/lib/utils";

export default function ParentDashboardPage() {
  const { profile } = useAuth();
  const childUID = profile?.linkedChildUID;
  const { expenses, budget, deadlines, rewards } = useStudentFinance(childUID);
  const monthly = monthSpend(expenses);
  const reward = rewards.points ? rewards : deriveReward(expenses, budget);

  return (
    <>
      <PageHeader title="Parent Dashboard" description={childUID ? "Live financial transparency for the linked student account." : "Link a child UID in your parent account profile to view data."} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Child spending" value={rupee.format(monthly)} icon={FiDollarSign} />
        <StatCard label="Remaining budget" value={rupee.format(Math.max(0, budget.monthly - monthly))} icon={FiCreditCard} />
        <StatCard label="Upcoming deadlines" value={`${deadlines.filter((item) => !item.paid).length}`} icon={FiClock} />
        <StatCard label="Reward badge" value={reward.badge} icon={FiAward} helper={`${reward.points} points`} />
      </div>
      <Card className="mt-6">
        <h2 className="mb-4 font-semibold">Category breakdown</h2>
        <CategoryPieChart expenses={expenses} />
      </Card>
      <div className="mt-6">
        <VoiceInsight expenses={expenses} />
      </div>
    </>
  );
}
