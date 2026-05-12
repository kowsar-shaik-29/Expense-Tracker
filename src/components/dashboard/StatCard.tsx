import { IconType } from "react-icons";
import { Card } from "@/components/ui/Card";

export function StatCard({ label, value, icon: Icon, helper }: { label: string; value: string; icon: IconType; helper?: string }) {
  return (
    <Card>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-bold text-ink">{value}</p>
          {helper ? <p className="mt-1 text-xs text-slate-500">{helper}</p> : null}
        </div>
        <span className="rounded-md bg-blue-50 p-3 text-campus">
          <Icon size={20} />
        </span>
      </div>
    </Card>
  );
}
