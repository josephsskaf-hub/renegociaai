"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-lg py-12">
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <AlertTriangle className="h-6 w-6" />
          </span>
          <div className="space-y-1">
            <h2 className="text-lg font-semibold">Algo deu errado</h2>
            <p className="max-w-sm text-sm text-muted-foreground">
              Não foi possível carregar esta página. Tente novamente — se
              persistir, verifique a configuração do Supabase.
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={reset}>
              <RotateCw className="h-4 w-4" />
              Tentar novamente
            </Button>
            <Button asChild variant="outline">
              <Link href="/dashboard">Voltar ao dashboard</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
