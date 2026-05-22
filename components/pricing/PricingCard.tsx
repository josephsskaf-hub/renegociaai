import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface PricingPlan {
  id: string;
  name: string;
  price: string;
  period: string;
  description: string;
  highlighted: boolean;
  cta: string;
  features: readonly string[];
}

export function PricingCard({ plan }: { plan: PricingPlan }) {
  return (
    <Card
      className={cn(
        "relative flex h-full flex-col",
        plan.highlighted &&
          "border-primary shadow-lg ring-1 ring-primary/30"
      )}
    >
      {plan.highlighted && (
        <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground">
          Mais popular
        </Badge>
      )}
      <CardHeader className="space-y-3">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-primary">{plan.name}</p>
          <div className="flex items-end gap-1">
            <span className="text-4xl font-bold tracking-tight">{plan.price}</span>
            <span className="pb-1 text-sm text-muted-foreground">{plan.period}</span>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">{plan.description}</p>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col">
        <ul className="space-y-3">
          {plan.features.map((feature) => (
            <li key={feature} className="flex items-start gap-2 text-sm">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
        <div className="mt-6 pt-2">
          <Button
            asChild
            className="w-full"
            variant={plan.highlighted ? "default" : "outline"}
          >
            <Link href="/signup">{plan.cta}</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
