import { z } from "zod";
import { categories, paymentMethods } from "@/lib/constants";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["student", "parent"]),
  linkedChildUID: z.string().optional(),
});

export const expenseSchema = z.object({
  amount: z.coerce.number().positive("Amount must be greater than 0"),
  category: z.enum(categories),
  paymentMethod: z.enum(paymentMethods),
  date: z.string().min(1, "Date is required"),
  notes: z.string().max(180).optional().default(""),
  merchant: z.string().optional().default(""),
});

export const budgetSchema = z.object({
  daily: z.coerce.number().nonnegative(),
  weekly: z.coerce.number().nonnegative(),
  monthly: z.coerce.number().nonnegative(),
  Food: z.coerce.number().nonnegative(),
  Travel: z.coerce.number().nonnegative(),
  Books: z.coerce.number().nonnegative(),
  Fees: z.coerce.number().nonnegative(),
  Hostel: z.coerce.number().nonnegative(),
  Other: z.coerce.number().nonnegative(),
});

export const deadlineSchema = z.object({
  title: z.string().min(2, "Title is required"),
  amount: z.coerce.number().positive("Amount must be greater than 0"),
  dueDate: z.string().min(1, "Due date is required"),
  description: z.string().max(240).optional().default(""),
});

export const approvalSchema = z.object({
  expenseId: z.string().min(1, "Expense is required"),
  amount: z.coerce.number().positive(),
  category: z.enum(categories),
  reason: z.string().min(8, "Add a short explanation"),
});

export const limitSchema = z.object({
  monthlyLimit: z.coerce.number().nonnegative(),
});
