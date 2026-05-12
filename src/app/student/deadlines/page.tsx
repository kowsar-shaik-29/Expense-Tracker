"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { isPast, parseISO } from "date-fns";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { useAuth } from "@/context/AuthContext";
import { markDeadlinePaid, saveDeadline, useStudentFinance } from "@/hooks/useFirestoreData";
import { deadlineSchema } from "@/lib/validators";
import { rupee } from "@/lib/utils";

type DeadlineInput = z.input<typeof deadlineSchema>;
type DeadlineValues = z.output<typeof deadlineSchema>;

export default function DeadlinesPage() {
  const { profile } = useAuth();
  const { deadlines } = useStudentFinance(profile?.uid);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<DeadlineInput, unknown, DeadlineValues>({
    resolver: zodResolver(deadlineSchema),
    defaultValues: { title: "Exam fees", dueDate: new Date().toISOString().slice(0, 10) },
  });

  return (
    <>
      <PageHeader title="Deadlines" description="Track exam, hostel, admission, and book fee deadlines." />
      <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <Card>
          <form onSubmit={handleSubmit(async (values) => {
            if (!profile) return;
            await saveDeadline(profile.uid, { ...values, paid: false });
            reset();
          })} className="grid gap-4">
            <Field label="Title" error={errors.title?.message}><Input {...register("title")} /></Field>
            <Field label="Amount ₹" error={errors.amount?.message}><Input type="number" {...register("amount")} /></Field>
            <Field label="Due date" error={errors.dueDate?.message}><Input type="date" {...register("dueDate")} /></Field>
            <Field label="Description"><Textarea {...register("description")} /></Field>
            <Button disabled={isSubmitting}>Add deadline</Button>
          </form>
        </Card>
        <div className="grid gap-3">
          {deadlines.map((deadline) => {
            const overdue = !deadline.paid && isPast(parseISO(deadline.dueDate));
            return (
              <Card key={deadline.id} className={overdue ? "border-red-200" : ""}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold text-ink">{deadline.title}</p>
                    <p className="text-sm text-slate-500">{deadline.dueDate} · {rupee.format(deadline.amount)}</p>
                    {overdue ? <p className="mt-1 text-sm font-semibold text-red-600">Overdue</p> : null}
                  </div>
                  <Button variant={deadline.paid ? "ghost" : "secondary"} onClick={() => profile && markDeadlinePaid(profile.uid, deadline.id, !deadline.paid)}>
                    {deadline.paid ? "Mark due" : "Mark paid"}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </>
  );
}
