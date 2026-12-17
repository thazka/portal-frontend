import { Icon } from "@/components/ui/icons";
import type { Step } from "./model";

const STEPS: { id: Step; label: string }[] = [
  { id: "compose", label: "Tulis" },
  { id: "review", label: "Periksa" },
  { id: "publish", label: "Terbit" },
];

/** Where the story is in the flow. A step can be opened once there is something to show in it. */
export function Stepper({ current, reachable, onSelect }: { current: Step; reachable: Record<Step, boolean>; onSelect: (step: Step) => void }) {
  const at = STEPS.findIndex((s) => s.id === current);
  return (
    <nav aria-label="Langkah">
      <ol className="flex items-center gap-2 sm:gap-3">
        {STEPS.map((s, i) => {
          const active = s.id === current;
          const done = i < at;
          const last = i === STEPS.length - 1;
          return (
            <li key={s.id} className={`flex items-center gap-2 sm:gap-3 ${last ? "" : "flex-1"}`}>
              <button
                type="button"
                onClick={() => onSelect(s.id)}
                disabled={!reachable[s.id]}
                aria-current={active ? "step" : undefined}
                className="flex items-center gap-2 rounded-lg py-1 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600 disabled:cursor-default"
              >
                <span className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold tabular-nums ${active ? "bg-indigo-600 text-white" : done ? "bg-indigo-100 text-indigo-700" : "bg-slate-200 text-slate-600"}`}>
                  {done ? <Icon name="check" className="size-4" /> : i + 1}
                </span>
                <span className={active ? "text-slate-900" : "text-slate-500"}>{s.label}</span>
              </button>
              {!last && <span aria-hidden="true" className={`h-px flex-1 ${done ? "bg-indigo-300" : "bg-slate-200"}`} />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
