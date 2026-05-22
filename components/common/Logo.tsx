import Link from "next/link";
import { Landmark } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  href = "/",
  compact = false,
}: {
  className?: string;
  href?: string;
  compact?: boolean;
}) {
  return (
    <Link href={href} className={cn("flex items-center gap-2", className)}>
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
        <Landmark className="h-5 w-5" />
      </span>
      {!compact && (
        <span className="text-lg font-bold tracking-tight">
          RenegociaAI <span className="text-primary">CFO</span>
        </span>
      )}
    </Link>
  );
}
