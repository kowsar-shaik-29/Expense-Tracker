"use client";

import { useEffect, useState } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { categories, paymentMethods } from "@/lib/constants";
import { expenseSchema } from "@/lib/validators";

type ExpenseFormInput = z.input<typeof expenseSchema>;
type ExpenseFormValues = z.output<typeof expenseSchema>;

type ExpenseFormProps = {
  defaultValues?: Partial<ExpenseFormValues>;
  loading?: boolean;
  onSubmit: (values: ExpenseFormValues) => Promise<void>;
};

function getInitialValues(defaultValues?: Partial<ExpenseFormValues>): ExpenseFormInput {
  return {
    amount: defaultValues?.amount ?? 0,
    category: defaultValues?.category ?? "Food",
    paymentMethod: defaultValues?.paymentMethod ?? "UPI",
    date: defaultValues?.date ?? new Date().toISOString().slice(0, 10),
    notes: defaultValues?.notes ?? "",
    merchant: defaultValues?.merchant ?? "",
  };
}

export function ExpenseForm({ defaultValues, onSubmit, loading }: ExpenseFormProps) {
  const [values, setValues] = useState<ExpenseFormInput>(() => getInitialValues(defaultValues));
  const [error, setError] = useState("");

  useEffect(() => {
    setValues(getInitialValues(defaultValues));
  }, [defaultValues]);

  function updateValue(name: keyof ExpenseFormInput, value: string) {
    setError("");
    setValues((current) => ({
      ...current,
      [name]: name === "amount" ? Number(value) : value,
    }));
  }

  async function submitExpense(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = expenseSchema.safeParse(values);
    if (!parsed.success) {
      setError("Enter a valid amount, category, payment method, and date.");
      return;
    }
    await onSubmit(parsed.data);
  }

  return (
    <form onSubmit={submitExpense} className="grid gap-4">
      <Field label="Amount (₹)">
        <Input
          type="number"
          min="0"
          step="1"
          value={String(values.amount)}
          onChange={(event) => updateValue("amount", event.target.value)}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Category">
          <Select value={values.category} onChange={(event) => updateValue("category", event.target.value)}>
            {categories.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </Select>
        </Field>
        <Field label="Payment method">
          <Select value={values.paymentMethod} onChange={(event) => updateValue("paymentMethod", event.target.value)}>
            {paymentMethods.map((method) => (
              <option key={method}>{method}</option>
            ))}
          </Select>
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Date">
          <Input type="date" value={values.date} onChange={(event) => updateValue("date", event.target.value)} />
        </Field>
        <Field label="Merchant">
          <Input
            placeholder="Canteen, metro, book store"
            value={values.merchant}
            onChange={(event) => updateValue("merchant", event.target.value)}
          />
        </Field>
      </div>
      <Field label="Notes">
        <Textarea
          placeholder="Short spending note"
          value={values.notes}
          onChange={(event) => updateValue("notes", event.target.value)}
        />
      </Field>
      {error ? <p className="rounded-md bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p> : null}
      <Button disabled={loading}>{loading ? "Saving..." : "Save expense"}</Button>
    </form>
  );
}
