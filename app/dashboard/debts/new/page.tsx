import { DebtForm } from "@/components/debt/DebtForm";
import { DisclaimerBox } from "@/components/common/DisclaimerBox";

export default function NewDebtPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Cadastrar nova dívida</h2>
        <p className="text-sm text-muted-foreground">
          Quanto mais completo o cadastro, melhor o diagnóstico do CFO de IA.
          Você pode preencher só o essencial e completar depois.
        </p>
      </div>
      <DebtForm />
      <DisclaimerBox />
    </div>
  );
}
