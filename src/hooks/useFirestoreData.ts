"use client";

import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { useEffect, useMemo, useRef, useState } from "react";
import { db, isFirebaseConfigured, storage } from "@/lib/firebase";
import { defaultBudgets } from "@/lib/constants";
import { deriveReward } from "@/lib/utils";
import type { Approval, Budget, Deadline, Expense, Limit, Reward } from "@/types";

type DemoStore = Record<string, unknown>;

const demoStoreKey = "trustledger-demo-store";
const demoStoreEvent = "trustledger-demo-store-update";

function now() {
  return new Date().toISOString();
}

function sampleDate(daysAgo: number) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().slice(0, 10);
}

function createSeedStore(): DemoStore {
  const expenses: Expense[] = [
    { id: "demo-expense-1", amount: 180, category: "Food", paymentMethod: "UPI", date: sampleDate(1), notes: "Campus canteen lunch", merchant: "Campus Canteen", source: "manual", status: "normal", createdAt: now() },
    { id: "demo-expense-2", amount: 70, category: "Travel", paymentMethod: "UPI", date: sampleDate(2), notes: "Metro recharge", merchant: "Metro", source: "manual", status: "normal", createdAt: now() },
    { id: "demo-expense-3", amount: 950, category: "Books", paymentMethod: "Card", date: sampleDate(4), notes: "Semester reference book", merchant: "Book Store", source: "manual", status: "normal", createdAt: now() },
    { id: "demo-expense-4", amount: 3400, category: "Hostel", paymentMethod: "UPI", date: sampleDate(8), notes: "Monthly mess advance", merchant: "Hostel Office", source: "manual", status: "normal", createdAt: now() },
  ];
  const deadlines: Deadline[] = [
    { id: "demo-deadline-1", title: "Exam fees", amount: 1800, dueDate: sampleDate(-7), description: "End semester registration", paid: false, createdAt: now() },
    { id: "demo-deadline-2", title: "Book fees", amount: 650, dueDate: sampleDate(-14), description: "Lab manual bundle", paid: false, createdAt: now() },
  ];
  const approvals: Approval[] = [
    { id: "demo-approval-1", expenseId: "demo-expense-4", amount: 3400, category: "Hostel", reason: "Hostel mess advance exceeded the normal monthly limit.", receiptUrl: "", status: "pending", createdAt: now() },
  ];

  return {
    "expenses/demo-student/items": expenses,
    "deadlines/demo-student/items": deadlines,
    "approvals/demo-student/items": approvals,
    "budgets/demo-student": defaultBudgets,
    "limits/demo-student": { monthlyLimit: 9000 },
    "rewards/demo-student": deriveReward(expenses, defaultBudgets),
  };
}

function readDemoStore(): DemoStore {
  if (typeof window === "undefined") return createSeedStore();
  const raw = window.localStorage.getItem(demoStoreKey);
  if (raw) return JSON.parse(raw) as DemoStore;
  const seed = createSeedStore();
  window.localStorage.setItem(demoStoreKey, JSON.stringify(seed));
  return seed;
}

function writeDemoStore(store: DemoStore) {
  window.localStorage.setItem(demoStoreKey, JSON.stringify(store));
  window.dispatchEvent(new Event(demoStoreEvent));
}

function readDemoPath<T>(pathKey: string, fallback: T): T {
  const store = readDemoStore();
  return (store[pathKey] ?? fallback) as T;
}

function writeDemoPath<T>(pathKey: string, value: T) {
  const store = readDemoStore();
  store[pathKey] = value;
  writeDemoStore(store);
}

function createDemoId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function useSubcollection<T>(path: string[], enabled = true) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const pathKey = path.join("/");

  useEffect(() => {
    if (!enabled) {
      setItems([]);
      setLoading(false);
      return;
    }

    if (!isFirebaseConfigured) {
      const sync = () => {
        const nextItems = readDemoPath<T[]>(pathKey, []);
        setItems([...nextItems].sort((a, b) => String((b as { createdAt?: unknown }).createdAt ?? "").localeCompare(String((a as { createdAt?: unknown }).createdAt ?? ""))));
        setLoading(false);
      };
      sync();
      window.addEventListener(demoStoreEvent, sync);
      return () => window.removeEventListener(demoStoreEvent, sync);
    }

    const q = query(collection(db, pathKey), orderBy("createdAt", "desc"));
    return onSnapshot(
      q,
      (snapshot) => {
        setItems(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }) as T));
        setLoading(false);
      },
      () => setLoading(false),
    );
  }, [enabled, pathKey]);

  return { items, loading };
}

function useDocument<T>(path: string[], fallback: T, enabled = true) {
  const [data, setData] = useState<T>(fallback);
  const [loading, setLoading] = useState(true);
  const pathKey = path.join("/");
  const fallbackRef = useRef(fallback);

  useEffect(() => {
    fallbackRef.current = fallback;
  }, [fallback]);

  // The fallback can be derived on each render; the listener should only restart when the document path changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!enabled) {
      setData(fallbackRef.current);
      setLoading(false);
      return;
    }

    if (!isFirebaseConfigured) {
      const sync = () => {
        setData(readDemoPath<T>(pathKey, fallbackRef.current));
        setLoading(false);
      };
      sync();
      window.addEventListener(demoStoreEvent, sync);
      return () => window.removeEventListener(demoStoreEvent, sync);
    }

    return onSnapshot(
      doc(db, pathKey),
      (snapshot) => {
        setData(snapshot.exists() ? ({ ...fallbackRef.current, ...snapshot.data() } as T) : fallbackRef.current);
        setLoading(false);
      },
      () => setLoading(false),
    );
  }, [enabled, pathKey]);

  return { data, loading };
}

export function useStudentFinance(studentUID?: string) {
  const enabled = Boolean(studentUID);
  const expenses = useSubcollection<Expense>(["expenses", studentUID ?? "missing", "items"], enabled);
  const deadlines = useSubcollection<Deadline>(["deadlines", studentUID ?? "missing", "items"], enabled);
  const approvals = useSubcollection<Approval>(["approvals", studentUID ?? "missing", "items"], enabled);
  const budget = useDocument<Budget>(["budgets", studentUID ?? "missing"], defaultBudgets, enabled);
  const limits = useDocument<Limit>(["limits", studentUID ?? "missing"], { monthlyLimit: 0 }, enabled);
  const rewards = useDocument<Reward>(
    ["rewards", studentUID ?? "missing"],
    deriveReward(expenses.items, budget.data),
    enabled,
  );

  return useMemo(
    () => ({
      expenses: expenses.items,
      deadlines: deadlines.items,
      approvals: approvals.items,
      budget: budget.data,
      limits: limits.data,
      rewards: rewards.data,
      loading: expenses.loading || deadlines.loading || budget.loading || rewards.loading || limits.loading,
    }),
    [approvals.items, budget.data, budget.loading, deadlines.items, deadlines.loading, expenses.items, expenses.loading, limits.data, limits.loading, rewards.data, rewards.loading],
  );
}

export async function saveExpense(studentUID: string, payload: Omit<Expense, "id">) {
  if (!isFirebaseConfigured) {
    const pathKey = `expenses/${studentUID}/items`;
    const items = readDemoPath<Expense[]>(pathKey, []);
    const id = createDemoId("expense");
    writeDemoPath(pathKey, [{ id, ...payload, createdAt: now() }, ...items]);
    return id;
  }
  const itemRef = doc(collection(db, "expenses", studentUID, "items"));
  await setDoc(itemRef, { ...payload, createdAt: serverTimestamp() });
  return itemRef.id;
}

export async function updateExpense(studentUID: string, id: string, payload: Partial<Expense>) {
  if (!isFirebaseConfigured) {
    const pathKey = `expenses/${studentUID}/items`;
    writeDemoPath(
      pathKey,
      readDemoPath<Expense[]>(pathKey, []).map((expense) => (expense.id === id ? { ...expense, ...payload } : expense)),
    );
    return;
  }
  await updateDoc(doc(db, "expenses", studentUID, "items", id), payload);
}

export async function deleteExpense(studentUID: string, id: string) {
  if (!isFirebaseConfigured) {
    const pathKey = `expenses/${studentUID}/items`;
    writeDemoPath(
      pathKey,
      readDemoPath<Expense[]>(pathKey, []).filter((expense) => expense.id !== id),
    );
    return;
  }
  await deleteDoc(doc(db, "expenses", studentUID, "items", id));
}

export async function saveBudget(studentUID: string, payload: Budget) {
  if (!isFirebaseConfigured) {
    writeDemoPath(`budgets/${studentUID}`, payload);
    return;
  }
  await setDoc(doc(db, "budgets", studentUID), payload, { merge: true });
}

export async function saveDeadline(studentUID: string, payload: Omit<Deadline, "id">) {
  if (!isFirebaseConfigured) {
    const pathKey = `deadlines/${studentUID}/items`;
    const items = readDemoPath<Deadline[]>(pathKey, []);
    writeDemoPath(pathKey, [{ id: createDemoId("deadline"), ...payload, createdAt: now() }, ...items]);
    return;
  }
  await setDoc(doc(collection(db, "deadlines", studentUID, "items")), { ...payload, createdAt: serverTimestamp() });
}

export async function markDeadlinePaid(studentUID: string, id: string, paid: boolean) {
  if (!isFirebaseConfigured) {
    const pathKey = `deadlines/${studentUID}/items`;
    writeDemoPath(
      pathKey,
      readDemoPath<Deadline[]>(pathKey, []).map((deadline) => (deadline.id === id ? { ...deadline, paid } : deadline)),
    );
    return;
  }
  await updateDoc(doc(db, "deadlines", studentUID, "items", id), { paid });
}

export async function saveLimit(studentUID: string, payload: Limit) {
  if (!isFirebaseConfigured) {
    writeDemoPath(`limits/${studentUID}`, payload);
    return;
  }
  await setDoc(doc(db, "limits", studentUID), payload, { merge: true });
}

export async function saveApproval(studentUID: string, payload: Omit<Approval, "id" | "status">, receipt?: File) {
  if (!isFirebaseConfigured) {
    const pathKey = `approvals/${studentUID}/items`;
    const items = readDemoPath<Approval[]>(pathKey, []);
    writeDemoPath(pathKey, [
      {
        id: createDemoId("approval"),
        ...payload,
        receiptUrl: receipt ? `Local receipt: ${receipt.name}` : payload.receiptUrl ?? "",
        status: "pending",
        createdAt: now(),
      },
      ...items,
    ]);
    return;
  }
  let receiptUrl = payload.receiptUrl;
  if (receipt) {
    const receiptRef = ref(storage, `receipts/${studentUID}/${Date.now()}-${receipt.name}`);
    await uploadBytes(receiptRef, receipt);
    receiptUrl = await getDownloadURL(receiptRef);
  }
  await setDoc(doc(collection(db, "approvals", studentUID, "items")), {
    ...payload,
    receiptUrl: receiptUrl ?? "",
    status: "pending",
    createdAt: serverTimestamp(),
  });
}

export async function resolveApproval(studentUID: string, approvalId: string, status: "approved" | "rejected") {
  if (!isFirebaseConfigured) {
    const pathKey = `approvals/${studentUID}/items`;
    writeDemoPath(
      pathKey,
      readDemoPath<Approval[]>(pathKey, []).map((approval) => (approval.id === approvalId ? { ...approval, status } : approval)),
    );
    return;
  }
  await updateDoc(doc(db, "approvals", studentUID, "items", approvalId), { status });
}
