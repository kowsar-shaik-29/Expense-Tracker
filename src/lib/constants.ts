import type { Category, PaymentMethod } from "@/types";

export const categories: Category[] = ["Food", "Travel", "Books", "Fees", "Hostel", "Other"];
export const paymentMethods: PaymentMethod[] = ["Cash", "UPI", "Card"];

export const defaultBudgets = {
  daily: 500,
  weekly: 3000,
  monthly: 12000,
  categories: {
    Food: 4000,
    Travel: 1800,
    Books: 2000,
    Fees: 5000,
    Hostel: 4500,
    Other: 1200,
  },
};
