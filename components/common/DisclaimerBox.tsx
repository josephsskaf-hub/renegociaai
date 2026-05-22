import { ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { DISCLAIMER } from "@/lib/constants";

export function DisclaimerBox({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-xl border border-border bg-muted/50 p-4 text-xs leading-relaxed text-muted-foreground",
        className
      )}
    >
      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
      <p>{DISCLAIMER}</p>
    </div>
  );
}
