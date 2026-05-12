"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { useAuth } from "@/context/AuthContext";
import { resolveApproval, saveApproval, useStudentFinance } from "@/hooks/useFirestoreData";
import { categories } from "@/lib/constants";
import { approvalSchema } from "@/lib/validators";
import { rupee } from "@/lib/utils";

type ApprovalInput = z.input<typeof approvalSchema>;
type ApprovalValues = z.output<typeof approvalSchema>;

export default function ApprovalsPage() {
  const { profile } = useAuth();
  const childUID = profile?.linkedChildUID;
  const { approvals, expenses } = useStudentFinance(childUID);
  const [file, setFile] = useState<File | undefined>();
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ApprovalInput, unknown, ApprovalValues>({
    resolver: zodResolver(approvalSchema),
    defaultValues: { category: "Other" },
  });

  return (
    <>
      <PageHeader title="Expense Approvals" description="Review spending exceptions and receipt-backed explanations." />
      <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <Card>
          <h2 className="mb-4 font-semibold">Create approval request</h2>
          <form onSubmit={handleSubmit(async (values) => {
            if (!childUID) return;
            await saveApproval(childUID, values, file);
            reset();
            setFile(undefined);
          })} className="grid gap-4">
            <Field label="Expense">
              <Select {...register("expenseId")}>
                <option value="">Select expense</option>
                {expenses.map((expense) => <option key={expense.id} value={expense.id}>{expense.merchant || expense.notes} · {rupee.format(expense.amount)}</option>)}
              </Select>
            </Field>
            <Field label="Amount ₹" error={errors.amount?.message}><Input type="number" {...register("amount")} /></Field>
            <Field label="Category"><Select {...register("category")}>{categories.map((category) => <option key={category}>{category}</option>)}</Select></Field>
            <Field label="Reason" error={errors.reason?.message}><Textarea {...register("reason")} /></Field>
            <Field label="Receipt/photo"><Input type="file" accept="image/*,.pdf" onChange={(event) => setFile(event.target.files?.[0])} /></Field>
            <Button disabled={isSubmitting || !childUID}>Submit request</Button>
          </form>
        </Card>
        <div className="grid gap-3">
          {approvals.map((approval) => (
            <Card key={approval.id}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="font-semibold">{approval.category} · {rupee.format(approval.amount)}</p>
                  <p className="text-sm text-slate-500">{approval.reason}</p>
                  <p className="mt-1 text-xs font-semibold uppercase text-slate-500">{approval.status}</p>
                  {approval.receiptUrl ? <a className="mt-2 inline-block text-sm font-semibold text-campus" href={approval.receiptUrl} target="_blank">View receipt</a> : null}
                </div>
                {approval.status === "pending" ? (
                  <div className="flex gap-2">
                    <Button onClick={() => childUID && resolveApproval(childUID, approval.id, "approved")}>Approve</Button>
                    <Button variant="danger" onClick={() => childUID && resolveApproval(childUID, approval.id, "rejected")}>Reject</Button>
                  </div>
                ) : null}
              </div>
            </Card>
          ))}
          {!approvals.length ? <Card><p className="text-sm text-slate-500">No approval requests yet.</p></Card> : null}
        </div>
      </div>
    </>
  );
}
