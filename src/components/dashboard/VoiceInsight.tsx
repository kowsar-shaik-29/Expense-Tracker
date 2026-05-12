"use client";

import { useState } from "react";
import { FiMic } from "react-icons/fi";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { Expense } from "@/types";
import { categoryTotals, monthSpend, rupee } from "@/lib/utils";

type SpeechRecognitionConstructor = new () => {
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  start: () => void;
};

declare global {
  interface Window {
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
    SpeechRecognition?: SpeechRecognitionConstructor;
  }
}

export function VoiceInsight({ expenses }: { expenses: Expense[] }) {
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState("Ask a spending question or use the microphone.");

  function answerQuery(value: string) {
    const text = value.toLowerCase();
    const totals = categoryTotals(expenses);
    if (text.includes("hostel")) setAnswer(`Hostel expenses are ${rupee.format(totals.Hostel)}.`);
    else if (text.includes("food")) setAnswer(`Food expenses are ${rupee.format(totals.Food)}.`);
    else if (text.includes("month")) setAnswer(`This month spending is ${rupee.format(monthSpend(expenses))}.`);
    else setAnswer(`One-click insight: highest category is ${Object.entries(totals).sort((a, b) => b[1] - a[1])[0][0]}.`);
  }

  function listen() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setAnswer("Voice search is not supported in this browser.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setQuery(transcript);
      answerQuery(transcript);
    };
    recognition.start();
  }

  return (
    <Card>
      <h2 className="mb-3 font-semibold">Voice & quick insights</h2>
      <div className="flex gap-2">
        <input className="h-10 min-w-0 flex-1 rounded-md border border-slate-200 px-3 text-sm" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="How much did my child spend this month?" />
        <Button type="button" variant="ghost" className="h-10 w-10 p-0" onClick={listen} title="Voice search"><FiMic /></Button>
        <Button type="button" onClick={() => answerQuery(query || "month")}>Ask</Button>
      </div>
      <p className="mt-3 rounded-md bg-slate-50 p-3 text-sm font-medium text-slate-700">{answer}</p>
    </Card>
  );
}
