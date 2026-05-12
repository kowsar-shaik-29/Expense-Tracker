"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiBarChart2, FiCalendar, FiCheckSquare, FiClock, FiCreditCard, FiGift, FiHome, FiLogOut, FiMic, FiPieChart, FiPlusCircle, FiSettings, FiUser } from "react-icons/fi";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import type { Role } from "@/types";

const studentNav = [
  ["Dashboard", "/student/dashboard", FiHome],
  ["Add Expense", "/student/add-expense", FiPlusCircle],
  ["Budgets", "/student/budgets", FiCreditCard],
  ["Deadlines", "/student/deadlines", FiClock],
  ["History", "/student/history", FiCalendar],
  ["Reports", "/student/reports", FiBarChart2],
  ["Rewards", "/student/rewards", FiGift],
  ["Auto Detect", "/student/auto-detect", FiMic],
  ["Profile", "/student/profile", FiUser],
];

const parentNav = [
  ["Dashboard", "/parent/dashboard", FiHome],
  ["Limits", "/parent/limits", FiSettings],
  ["Approvals", "/parent/approvals", FiCheckSquare],
  ["Reports", "/parent/reports", FiPieChart],
  ["Profile", "/parent/profile", FiUser],
];

export function AppShell({ role, children }: { role: Role; children: React.ReactNode }) {
  const pathname = usePathname();
  const { profile, logout } = useAuth();
  const nav = role === "student" ? studentNav : parentNav;

  return (
    <div className="min-h-screen bg-paper">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r border-slate-200 bg-white p-5 lg:block">
        <Link href={`/${role}/dashboard`} className="block rounded-md bg-ink px-4 py-3 text-white">
          <p className="text-sm font-semibold">TrustLedger AI</p>
          <p className="text-xs text-slate-300">Student finance workspace</p>
        </Link>
        <nav className="mt-6 grid gap-1">
          {nav.map(([label, href, Icon]) => (
            <Link key={href as string} href={href as string} className={cn("flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100", pathname === href && "bg-blue-50 text-campus")}>
              <Icon size={18} />
              {label as string}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur lg:px-8">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-ink">{role === "student" ? "Student" : "Parent"} Portal</p>
              <p className="text-xs text-slate-500">{profile?.email}</p>
            </div>
            <button onClick={logout} className="inline-flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              <FiLogOut size={16} />
              Logout
            </button>
          </div>
          <nav className="mt-3 flex gap-2 overflow-x-auto lg:hidden">
            {nav.map(([label, href, Icon]) => (
              <Link key={href as string} href={href as string} className={cn("inline-flex shrink-0 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600", pathname === href && "border-campus text-campus")}>
                <Icon size={15} />
                {label as string}
              </Link>
            ))}
          </nav>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
