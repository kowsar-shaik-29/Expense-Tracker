import { format, isThisMonth, parseISO } from "date-fns";
import type { BadgeLevel, Budget, Category, Expense } from "@/types";

export const rupee = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function monthSpend(expenses: Expense[]) {
  return expenses
    .filter((expense) => isThisMonth(parseISO(expense.date)))
    .reduce((total, expense) => total + Number(expense.amount || 0), 0);
}

export function categoryTotals(expenses: Expense[]) {
  return expenses.reduce<Record<Category, number>>(
    (totals, expense) => {
      totals[expense.category] += Number(expense.amount || 0);
      return totals;
    },
    { Food: 0, Travel: 0, Books: 0, Fees: 0, Hostel: 0, Other: 0 },
  );
}

export function monthlySeries(expenses: Expense[]) {
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setMonth(date.getMonth() - (5 - index));
    return { key: format(date, "yyyy-MM"), name: format(date, "MMM"), amount: 0 };
  });

  expenses.forEach((expense) => {
    const key = format(parseISO(expense.date), "yyyy-MM");
    const bucket = months.find((month) => month.key === key);
    if (bucket) bucket.amount += Number(expense.amount || 0);
  });

  return months;
}

export function badgeFromPoints(points: number): BadgeLevel {
  if (points >= 1200) return "Gold";
  if (points >= 500) return "Silver";
  return "Bronze";
}

export function deriveReward(expenses: Expense[], budget?: Budget) {
  const monthly = monthSpend(expenses);
  const underBudget = budget ? monthly <= budget.monthly : true;
  const consistency = Math.min(300, expenses.length * 12);
  const points = Math.max(80, consistency + (underBudget ? 250 : 0));
  return {
    points,
    badge: badgeFromPoints(points),
    history: [
      underBudget ? "Stayed within monthly budget" : "Monthly budget needs attention",
      "Logged expenses consistently",
      "Kept spending records transparent",
    ],
  };
}
