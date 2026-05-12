"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Field, Input } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useAuth } from "@/context/AuthContext";
import { saveBudget, useStudentFinance } from "@/hooks/useFirestoreData";
import { categories } from "@/lib/constants";
import { budgetSchema } from "@/lib/validators";
import { categoryTotals, monthSpend, rupee } from "@/lib/utils";

type BudgetInput = z.input<typeof budgetSchema>;
type BudgetValues = z.output<typeof budgetSchema>;

export default function BudgetsPage() {
  const { profile } = useAuth();
  const { budget, expenses } = useStudentFinance(profile?.uid);
  const totals = categoryTotals(expenses);
  const monthly = monthSpend(expenses);
  const { register, handleSubmit, formState: { isSubmitting } } = useForm<BudgetInput, unknown, BudgetValues>({
    resolver: zodResolver(budgetSchema),
    values: { daily: budget.daily, weekly: budget.weekly, monthly: budget.monthly, ...budget.categories },
  });

  return (
    <>
      <PageHeader title="Budgets" description="Set daily, weekly, monthly, and category-wise guardrails." />
      <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <Card>
          <form
            onSubmit={handleSubmit(async (values) => {
              if (!profile) return;
              await saveBudget(profile.uid, {
                daily: values.daily,
                weekly: values.weekly,
                monthly: values.monthly,
                categories: Object.fromEntries(categories.map((category) => [category, values[category]])) as typeof budget.categories,
              });
            })}
            className="grid gap-4"
          >
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Daily ₹"><Input type="number" {...register("daily")} /></Field>
              <Field label="Weekly ₹"><Input type="number" {...register("weekly")} /></Field>
              <Field label="Monthly ₹"><Input type="number" {...register("monthly")} /></Field>
            </div>
            {categories.map((category) => (
              <Field key={category} label={`${category} budget ₹`}>
                <Input type="number" {...register(category)} />
              </Field>
            ))}
            <Button disabled={isSubmitting}>Save budgets</Button>
          </form>
        </Card>
        <Card>
          <h2 className="mb-4 font-semibold text-ink">Usage</h2>
          <div className="grid gap-5">
            <div>
              <div className="mb-2 flex justify-between text-sm"><span>Monthly</span><span>{rupee.format(monthly)} / {rupee.format(budget.monthly)}</span></div>
              <ProgressBar value={(monthly / Math.max(1, budget.monthly)) * 100} tone={monthly > budget.monthly ? "red" : "blue"} />
            </div>
            {categories.map((category) => {
              const planned = budget.categories[category] || 0;
              const used = totals[category] || 0;
              return (
                <div key={category}>
                  <div className="mb-2 flex justify-between text-sm"><span>{category}</span><span>{rupee.format(used)} / {rupee.format(planned)}</span></div>
                  <ProgressBar value={(used / Math.max(1, planned)) * 100} tone={used > planned ? "red" : "green"} />
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </>
  );
}
