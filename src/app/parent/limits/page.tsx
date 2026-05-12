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
import { saveLimit, useStudentFinance } from "@/hooks/useFirestoreData";
import { limitSchema } from "@/lib/validators";
import { monthSpend, rupee } from "@/lib/utils";

type LimitInput = z.input<typeof limitSchema>;
type LimitValues = z.output<typeof limitSchema>;

export default function ParentLimitsPage() {
  const { profile } = useAuth();
  const childUID = profile?.linkedChildUID;
  const { limits, expenses } = useStudentFinance(childUID);
  const monthly = monthSpend(expenses);
  const { register, handleSubmit, formState: { isSubmitting } } = useForm<LimitInput, unknown, LimitValues>({
    resolver: zodResolver(limitSchema),
    values: { monthlyLimit: limits.monthlyLimit },
  });

  return (
    <>
      <PageHeader title="Spending Limits" description="Set the monthly spending limit that drives approval workflows." />
      <Card className="max-w-xl">
        <form onSubmit={handleSubmit(async (values) => childUID && saveLimit(childUID, values))} className="grid gap-4">
          <Field label="Monthly spending limit ₹"><Input type="number" {...register("monthlyLimit")} /></Field>
          <div>
            <div className="mb-2 flex justify-between text-sm"><span>Current month</span><span>{rupee.format(monthly)} / {rupee.format(limits.monthlyLimit)}</span></div>
            <ProgressBar value={(monthly / Math.max(1, limits.monthlyLimit)) * 100} tone={monthly > limits.monthlyLimit ? "red" : "green"} />
          </div>
          {monthly > limits.monthlyLimit && limits.monthlyLimit > 0 ? <p className="rounded-md bg-red-50 p-3 text-sm font-semibold text-red-700">Limit exceeded. New high-value expenses should go through approval.</p> : null}
          <Button disabled={isSubmitting || !childUID}>Save limit</Button>
        </form>
      </Card>
    </>
  );
}
