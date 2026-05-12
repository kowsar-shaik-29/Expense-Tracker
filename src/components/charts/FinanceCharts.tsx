"use client";

import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Budget, Expense } from "@/types";
import { categoryTotals, monthlySeries } from "@/lib/utils";

const colors = ["#2563eb", "#0f9f8f", "#f59e0b", "#7c3aed", "#ef4444", "#64748b"];

export function MonthlySpendingChart({ expenses }: { expenses: Expense[] }) {
  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={monthlySeries(expenses)}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip formatter={(value) => `₹${value}`} />
          <Bar dataKey="amount" radius={[6, 6, 0, 0]} fill="#2563eb" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CategoryPieChart({ expenses }: { expenses: Expense[] }) {
  const data = Object.entries(categoryTotals(expenses)).map(([name, value]) => ({ name, value }));
  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" outerRadius={90} label>
            {data.map((entry, index) => (
              <Cell key={entry.name} fill={colors[index % colors.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => `₹${value}`} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function BudgetVsSpendChart({ expenses, budget }: { expenses: Expense[]; budget: Budget }) {
  const totals = categoryTotals(expenses);
  const data = Object.entries(budget.categories).map(([category, planned]) => ({
    category,
    planned,
    spent: totals[category as keyof typeof totals],
  }));
  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="category" />
          <YAxis />
          <Tooltip formatter={(value) => `₹${value}`} />
          <Legend />
          <Bar dataKey="planned" fill="#94a3b8" radius={[6, 6, 0, 0]} />
          <Bar dataKey="spent" fill="#0f9f8f" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
