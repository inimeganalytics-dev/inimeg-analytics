import { useCallback, useState } from "react";
import type { Flow, Run, StepLog } from "../data/seed";
import { runFlow, type RunInput } from "./engine";
import { useStore } from "./store";

export type Live = { flowId: string; current: number; logs: (StepLog | null)[]; done?: Run };
/** Ejecuta un flujo mostrando el avance paso a paso y guarda el resultado al terminar. */
export function useRunner(delay = 380) {
  const { state, dispatch } = useStore();
  const [live, setLive] = useState<Live | null>(null);
  const run = useCallback(async (flow: Flow, input: RunInput) => {
    setLive({ flowId: flow.id, current: 0, logs: flow.steps.map(() => null) });
    const res = await runFlow(flow, state, input, (i, log) => setLive((p) => p && { ...p, current: log ? i + 1 : i, logs: p.logs.map((l, j) => (j === i ? log : l)) }), delay);
    dispatch({ type: "runDone", run: res.run, effects: res.effects });
    setLive((p) => p && { ...p, current: flow.steps.length, done: res.run });
    return res.run;
  }, [state, dispatch, delay]);
  return { live, run, clear: () => setLive(null), busy: !!live && !live.done };
}
