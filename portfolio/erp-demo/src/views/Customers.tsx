import { useState } from "react";
import { docTotal } from "../data/seed";
import { account, dmy, money, moneyC } from "../lib/logic";
import { useStore } from "../lib/store";
import { inputCls } from "../lib/styles";
import { Btn, Card } from "../components/ui";

export function Customers({ toast }: { toast: (m: string, k?: "ok" | "error") => void }) {
  const { state, dispatch } = useStore();
  const accounts = state.customers.map((c) => account(state, c)).sort((a, b) => b.balance - a.balance);
  const [id, setId] = useState(accounts[0].customer.id);
  const a = accounts.find((x) => x.customer.id === id)!;
  const [pay, setPay] = useState({ amount: 0, method: "Transferencia" });
  const movements = state.docs.filter((d) => d.customerId === id && (d.type === "factura" || d.type === "cobro")).sort((x, y) => x.date.localeCompare(y.date));
  let running = 0;
  const rows = movements.map((d) => { const debit = d.type === "factura" ? docTotal(d) : 0, credit = d.type === "cobro" ? d.amount ?? 0 : 0; running += debit - credit; return { d, debit, credit, balance: running }; }).reverse();
  const usage = a.customer.creditLimit ? a.balance / a.customer.creditLimit : 0;
  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <Card pad={false} title="Cuentas corrientes" className="lg:col-span-2">
        <ul className="divide-y divide-line">
          {accounts.map((x) => (
            <li key={x.customer.id}>
              <button onClick={() => setId(x.customer.id)} className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-soft sm:px-5 ${id === x.customer.id ? "bg-soft" : ""}`}>
                <span className="min-w-0"><span className="block truncate text-sm font-medium">{x.customer.name}</span><span className="block text-xs text-muted">{x.customer.iva} · {x.customer.terms ? `${x.customer.terms} días` : "contado"}</span></span>
                <span className="tabular shrink-0 text-right font-mono text-sm">{moneyC(x.balance)}{x.overdue > 0 && <span className="block text-xs text-bad">{moneyC(x.overdue)} vencido</span>}</span>
              </button>
            </li>
          ))}
        </ul>
      </Card>
      <div className="space-y-4 lg:col-span-3">
        <Card title={a.customer.name} subtitle={`CUIT ${a.customer.cuit} · ${a.customer.city} · ${a.customer.contact}`}>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg bg-soft p-3"><p className="font-mono text-lg font-semibold">{moneyC(a.balance)}</p><p className="text-xs text-muted">Saldo</p></div>
            <div className={`rounded-lg p-3 ${a.overdue ? "bg-red-50" : "bg-soft"}`}><p className={`font-mono text-lg font-semibold ${a.overdue ? "text-bad" : ""}`}>{moneyC(a.overdue)}</p><p className="text-xs text-muted">{a.overdue ? `Vencido hace ${a.oldestOverdueDays} días` : "Vencido"}</p></div>
            <div className="rounded-lg bg-soft p-3"><p className="font-mono text-lg font-semibold">{a.customer.creditLimit ? `${Math.round(usage * 100)} %` : "—"}</p><p className="text-xs text-muted">Uso del límite {a.customer.creditLimit ? moneyC(a.customer.creditLimit) : "(sin crédito)"}</p></div>
          </div>
          {usage > 0.9 && <p className="mt-3 rounded-lg bg-amber-50 p-2.5 text-sm text-amber-900">Cliente cerca o por encima de su límite de crédito: los pedidos nuevos requieren autorización.</p>}
          <form className="mt-4 flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); if (pay.amount <= 0) return toast("Ingresá un importe", "error"); dispatch({ type: "collect", customerId: id, amount: pay.amount, method: pay.method }); toast(`Cobro de ${money(pay.amount)} registrado`); setPay({ ...pay, amount: 0 }); }}>
            <label className="text-sm"><span className="font-medium">Registrar cobro</span><input type="number" min={0} step="any" className={`${inputCls} mt-1 w-40`} value={pay.amount || ""} onChange={(e) => setPay({ ...pay, amount: Number(e.target.value) })} placeholder="Importe" /></label>
            <select className={`${inputCls} w-auto`} value={pay.method} onChange={(e) => setPay({ ...pay, method: e.target.value })} aria-label="Medio de pago">{["Transferencia", "Cheque", "Efectivo", "E-cheq"].map((m) => <option key={m}>{m}</option>)}</select>
            <Btn type="submit" variant="solid">Registrar</Btn>
            {a.balance > 0 && <Btn onClick={() => setPay({ ...pay, amount: Math.round(a.overdue || a.balance) })}>Completar {a.overdue ? "vencido" : "saldo"}</Btn>}
          </form>
        </Card>
        <Card pad={false} title="Movimientos">
          <div className="max-h-[420px] overflow-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="sticky top-0 border-y border-line bg-soft text-left text-xs text-muted uppercase"><tr><th className="px-4 py-2 sm:px-5">Fecha</th><th className="px-2 py-2">Comprobante</th><th className="px-2 py-2 text-right">Debe</th><th className="px-2 py-2 text-right">Haber</th><th className="px-4 py-2 text-right sm:px-5">Saldo</th></tr></thead>
              <tbody className="divide-y divide-line">
                {rows.map(({ d, debit, credit, balance }) => {
                  const un = a.unpaid.find((u) => u.doc.id === d.id);
                  return (
                    <tr key={d.id}>
                      <td className="tabular px-4 py-2 font-mono text-xs sm:px-5">{dmy(d.date)}</td>
                      <td className="px-2 py-2 font-mono text-xs">{d.number}{d.type === "cobro" && <span className="text-muted"> · {d.method}</span>}{un && <span className={`ml-1 rounded px-1 font-sans font-semibold ${un.overdue ? "bg-red-50 text-bad" : "bg-amber-50 text-warn"}`}>{un.overdue ? "vencida" : "pendiente"}</span>}</td>
                      <td className="tabular px-2 py-2 text-right font-mono">{debit ? money(debit) : ""}</td>
                      <td className="tabular px-2 py-2 text-right font-mono text-good">{credit ? money(credit) : ""}</td>
                      <td className="tabular px-4 py-2 text-right font-mono sm:px-5">{money(balance)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
