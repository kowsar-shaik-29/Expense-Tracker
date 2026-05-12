export type Role = "student" | "parent";

export type Category = "Food" | "Travel" | "Books" | "Fees" | "Hostel" | "Other";
export type PaymentMethod = "Cash" | "UPI" | "Card";
export type BadgeLevel = "Bronze" | "Silver" | "Gold";

export type UserProfile = {
  uid: string;
  email: string;
  role: Role;
  linkedChildUID?: string;
};

export type Expense = {
  id: string;
  amount: number;
  category: Category;
  paymentMethod: PaymentMethod;
  date: string;
  notes: string;
  merchant?: string;
  source?: "manual" | "ai";
  status?: "normal" | "pending_approval" | "approved" | "rejected";
  createdAt?: unknown;
};

export type Budget = {
  daily: number;
  weekly: number;
  monthly: number;
  categories: Record<Category, number>;
};

export type Deadline = {
  id: string;
  title: string;
  amount: number;
  dueDate: string;
  description: string;
  paid: boolean;
  createdAt?: unknown;
};

export type Reward = {
  points: number;
  badge: BadgeLevel;
  history: string[];
};

export type Limit = {
  monthlyLimit: number;
};

export type Approval = {
  id: string;
  expenseId: string;
  amount: number;
  category: Category;
  reason: string;
  receiptUrl?: string;
  status: "pending" | "approved" | "rejected";
  createdAt?: unknown;
};

export type ParsedExpense = {
  amount: number;
  merchant: string;
  date: string;
  category: Category;
  paymentMethod?: PaymentMethod;
  notes?: string;
};
