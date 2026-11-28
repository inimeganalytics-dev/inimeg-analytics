import type { Run } from "../data/seed";
import { STEP_INFO } from "../lib/engine";
import { dt, dur } from "../lib/format";
import { useStore } from "../lib/store";
import { Badge, StepDot } from "./ui";

export function RunDetail({ run }: { run: Run }) {
  const { state } = useStore();
  const flow = state.flows.find((f) => f.id === run.flowId);
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2"><Badge status={run.status} /><span className="text-sm text-muted">{dt(run.at)} · {run.trigger} · {dur(run.ms)}</span></div>
      <p className="mt-2 text-sm"><a className="font-semibold text-teal hover:underline" href={`#/flujos/${run.flowId}`}>{flow?.name ?? "Flujo eliminado"}</a> · {run.items} {run.items === 1 ? "caso" : "casos"}{run.errItems ? `, ${run.errItems} con error` : ""}</p>
      <ol className="mt-5 space-y-0">
        {run.steps.map((s, i) => (
          <li key={s.stepId + i} className="relative flex gap-3 pb-5 last:pb-0">
            {i < run.steps.length - 1 && <span className="absolute top-7 bottom-0 left-3 w-px bg-line" aria-hidden />}
            <StepDot status={s.status} />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2"><p className="text-sm font-semibold"><span aria-hidden>{STEP_INFO[s.kind].icon}</span> {s.label}</p><span className="tabular shrink-0 text-xs text-muted">{s.status === "skipped" ? "—" : dur(s.ms)}</span></div>
              {s.lines.length > 0 && <pre className={`mt-1.5 overflow-x-auto rounded-lg px-3 py-2 font-mono text-[11.5px] leading-relaxed whitespace-pre-wrap ${s.status === "error" ? "bg-red-50 text-red-900" : s.status === "skipped" ? "bg-slate-50 text-slate-500" : "bg-slate-50 text-slate-700"}`}>{s.lines.join("\n")}</pre>}
            </div>
          </li>
        ))}
      </ol>
      {run.sample && (
        <div className="mt-6">
          <p className="text-xs font-semibold tracking-wide text-muted uppercase">Ejemplo de mensaje enviado (simulado)</p>
          <div className="mt-2 rounded-xl border border-line bg-bg p-4 text-sm">
            <p className="text-xs text-muted">Para: {run.sample.to}</p>
            {run.sample.subject && <p className="mt-1 font-semibold">{run.sample.subject}</p>}
            <p className="mt-2 leading-relaxed whitespace-pre-wrap">{run.sample.body}</p>
          </div>
        </div>
      )}
    </div>
  );
}
