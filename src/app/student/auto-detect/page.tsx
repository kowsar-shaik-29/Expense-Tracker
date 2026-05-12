"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Textarea } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { ExpenseForm } from "@/components/forms/ExpenseForm";
import { useAuth } from "@/context/AuthContext";
import { saveExpense } from "@/hooks/useFirestoreData";
import type { ParsedExpense } from "@/types";

export default function AutoDetectPage() {
  const { profile } = useAuth();
  const [text, setText] = useState("");
  const [parsed, setParsed] = useState<ParsedExpense | null>(null);
  const [loading, setLoading] = useState(false);

  async function parseExpense() {
    setLoading(true);
    const response = await fetch("/api/ai/parse", { method: "POST", body: JSON.stringify({ text }) });
    setParsed(await response.json());
    setLoading(false);
  }

  return (
    <>
      <PageHeader title="AI Auto-Detect Expense" description="Paste bank, UPI, or SMS text and confirm the parsed expense before saving." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <Textarea value={text} onChange={(event) => setText(event.target.value)} placeholder="Example: Paid Rs. 240 to Swiggy using UPI on 10 May" />
          <Button className="mt-4" disabled={!text || loading} onClick={parseExpense}>{loading ? "Parsing..." : "Parse with AI"}</Button>
        </Card>
        {parsed ? (
          <Card>
            <ExpenseForm
              defaultValues={{ ...parsed, notes: parsed.notes || `AI detected from ${parsed.merchant}`, paymentMethod: parsed.paymentMethod || "UPI" }}
              onSubmit={async (values) => {
                if (!profile) return;
                await saveExpense(profile.uid, { ...values, source: "ai", status: "pending_approval" });
                setText("");
                setParsed(null);
              }}
            />
          </Card>
        ) : null}
      </div>
    </>
  );
}
