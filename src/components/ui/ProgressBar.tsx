import { cn } from "@/lib/utils";

export function ProgressBar({ value, tone = "blue" }: { value: number; tone?: "blue" | "green" | "amber" | "red" }) {
  const colors = {
    blue: "bg-campus",
    green: "bg-mint",
    amber: "bg-saffron",
    red: "bg-red-500",
  };
  return (
    <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
      <div className={cn("h-full rounded-full transition-all", colors[tone])} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}
