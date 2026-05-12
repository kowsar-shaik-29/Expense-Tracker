"use client";

import { useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Field, Input, Select } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { ExpenseTable } from "@/components/tables/ExpenseTable";
import { useAuth } from "@/context/AuthContext";
import { deleteExpense, useStudentFinance } from "@/hooks/useFirestoreData";
import { categories } from "@/lib/constants";

export default function HistoryPage() {
  const { profile } = useAuth();
  const { expenses } = useStudentFinance(profile?.uid);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [date, setDate] = useState("");
  const filtered = useMemo(
    () =>
      expenses.filter((expense) => {
        const haystack = `${expense.notes} ${expense.merchant} ${expense.category}`.toLowerCase();
        return haystack.includes(search.toLowerCase()) && (category === "All" || expense.category === category) && (!date || expense.date === date);
      }),
    [category, date, expenses, search],
  );

  return (
    <>
      <PageHeader title="Expense History" description="Search, filter, edit, and delete expense records in real time." />
      <Card className="mb-4">
        <div className="grid gap-4 md:grid-cols-3">
          <Field label="Search"><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="merchant, notes, category" /></Field>
          <Field label="Category">
            <Select value={category} onChange={(event) => setCategory(event.target.value)}>
              <option>All</option>
              {categories.map((item) => <option key={item}>{item}</option>)}
            </Select>
          </Field>
          <Field label="Date"><Input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></Field>
        </div>
      </Card>
      <ExpenseTable expenses={filtered} onDelete={(id) => profile && deleteExpense(profile.uid, id)} />
    </>
  );
}
