"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Calculator,
  History,
  LayoutDashboard,
  MessagesSquare,
  Wallet,
} from "lucide-react";
import { Logo } from "@/components/common/Logo";
import { cn } from "@/lib/utils";

export const NAV_ITEMS = [
  { label: "Visão geral", href: "/dashboard", icon: LayoutDashboard },
  { label: "Chat CFO", href: "/dashboard/chat", icon: MessagesSquare },
  { label: "Dívidas", href: "/dashboard/debts", icon: Wallet },
  { label: "Simulador", href: "/dashboard/simulator", icon: Calculator },
  { label: "Histórico", href: "/dashboard/history", icon: History },
];

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1 px-3">
      {NAV_ITEMS.map((item) => {
        const active =
          item.href === "/dashboard"
            ? pathname === "/dashboard"
            : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function Sidebar() {
  return (
    <aside className="hidden w-64 shrink-0 border-r border-border bg-card lg:flex lg:flex-col">
      <div className="flex h-16 items-center border-b border-border px-6">
        <Logo />
      </div>
      <div className="flex-1 overflow-y-auto py-4">
        <SidebarNav />
      </div>
      <div className="border-t border-border p-4">
        <div className="rounded-xl bg-accent p-4 text-xs text-accent-foreground">
          <p className="font-semibold">Plano Free</p>
          <p className="mt-1 text-accent-foreground/80">
            1 diagnóstico de IA. Faça upgrade para análises ilimitadas.
          </p>
          <Link
            href="/pricing"
            className="mt-2 inline-block font-medium underline"
          >
            Ver planos
          </Link>
        </div>
      </div>
    </aside>
  );
}
