"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LogOut, Menu, Plus, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

export function Header({
  title,
  email,
  onOpenSidebar,
}: {
  title: string;
  email?: string | null;
  onOpenSidebar: () => void;
}) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-border bg-background/80 px-4 backdrop-blur sm:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={onOpenSidebar}
        aria-label="Abrir menu"
      >
        <Menu className="h-5 w-5" />
      </Button>
      <h1 className="flex-1 truncate text-lg font-semibold">{title}</h1>
      <Button asChild size="sm" className="hidden sm:inline-flex">
        <Link href="/dashboard/debts/new">
          <Plus className="h-4 w-4" />
          Nova dívida
        </Link>
      </Button>
      <div className="flex items-center gap-2">
        <div className="hidden items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-sm sm:flex">
          <User className="h-4 w-4 text-muted-foreground" />
          <span className="max-w-[160px] truncate text-muted-foreground">
            {email ?? "Conta"}
          </span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleLogout}
          disabled={loggingOut}
          aria-label="Sair"
        >
          <LogOut className="h-5 w-5" />
        </Button>
      </div>
    </header>
  );
}
