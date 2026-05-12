"use client";

import { format, parseISO } from "date-fns";
import { FiEdit2, FiTrash2 } from "react-icons/fi";
import type { Expense } from "@/types";
import { Button } from "@/components/ui/Button";
import { rupee } from "@/lib/utils";

export function ExpenseTable({ expenses, onDelete }: { expenses: Expense[]; onDelete?: (id: string) => void }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-3">Title</th>
            <th className="px-4 py-3">Category</th>
            <th className="px-4 py-3">Date</th>
            <th className="px-4 py-3">Amount</th>
            {onDelete ? <th className="px-4 py-3">Actions</th> : null}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {expenses.map((expense) => (
            <tr key={expense.id}>
              <td className="px-4 py-3 font-medium text-ink">{expense.merchant || expense.notes || "Expense"}</td>
              <td className="px-4 py-3">{expense.category}</td>
              <td className="px-4 py-3">{format(parseISO(expense.date), "dd MMM yyyy")}</td>
              <td className="px-4 py-3 font-semibold">{rupee.format(expense.amount)}</td>
              {onDelete ? (
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <Button type="button" variant="ghost" className="h-9 w-9 p-0" title="Edit">
                      <FiEdit2 />
                    </Button>
                    <Button type="button" variant="danger" className="h-9 w-9 p-0" title="Delete" onClick={() => onDelete(expense.id)}>
                      <FiTrash2 />
                    </Button>
                  </div>
                </td>
              ) : null}
            </tr>
          ))}
          {!expenses.length ? (
            <tr>
              <td className="px-4 py-8 text-center text-slate-500" colSpan={onDelete ? 5 : 4}>
                No expenses yet.
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}
