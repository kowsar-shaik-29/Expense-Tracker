"use client";

import { FiAward } from "react-icons/fi";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useAuth } from "@/context/AuthContext";
import { useStudentFinance } from "@/hooks/useFirestoreData";
import { deriveReward } from "@/lib/utils";

export default function RewardsPage() {
  const { profile } = useAuth();
  const { expenses, budget, rewards } = useStudentFinance(profile?.uid);
  const reward = rewards.points ? rewards : deriveReward(expenses, budget);
  const next = reward.badge === "Bronze" ? 500 : reward.badge === "Silver" ? 1200 : reward.points;

  return (
    <>
      <PageHeader title="Rewards" description="Earn points for under-budget months, timely payments, and consistent usage." />
      <Card className="mb-6">
        <div className="flex items-center gap-4">
          <span className="rounded-md bg-amber-50 p-4 text-saffron"><FiAward size={28} /></span>
          <div className="flex-1">
            <p className="text-sm text-slate-500">Total points</p>
            <p className="text-3xl font-bold">{reward.points} · {reward.badge}</p>
            <div className="mt-4"><ProgressBar value={(reward.points / Math.max(1, next)) * 100} tone="amber" /></div>
          </div>
        </div>
      </Card>
      <div className="grid gap-3">
        {reward.history.map((item) => <Card key={item}><p className="font-semibold">{item}</p></Card>)}
      </div>
    </>
  );
}
