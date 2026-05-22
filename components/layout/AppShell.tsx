"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { Sidebar, SidebarNav, NAV_ITEMS } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { Logo } from "@/components/common/Logo";
import { Button } from "@/components/ui/button";

function titleForPath(pathname: string): string {
  if (pathname.startsWith("/dashboard/debts/new")) return "Nova dívida";
  if (pathname.startsWith("/dashboard/debts")) return "Dívidas";
  if (pathname.startsWith("/dashboard/chat")) return "Chat CFO";
  if (pathname.startsWith("/dashboard/simulator")) return "Simulador";
  if (pathname.startsWith("/dashboard/history")) return "Histórico";
  if (pathname.startsWith("/dashboard/reports")) return "Relatório";
  const exact = NAV_ITEMS.find((item) => item.href === pathname);
  return exact?.label ?? "Visão geral";
}

export function AppShell({
  email,
  children,
}: {
  email?: string | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const title = titleForPath(pathname);

  return (
    <div className="flex min-h-screen bg-muted/20">
      <Sidebar />

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute left-0 top-0 flex h-full w-64 flex-col bg-card shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-border px-4">
              <Logo />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileOpen(false)}
                aria-label="Fechar menu"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto py-4">
              <SidebarNav onNavigate={() => setMobileOpen(false)} />
            </div>
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          title={title}
          email={email}
          onOpenSidebar={() => setMobileOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
