import { Icon } from "@/components/ui/icons";

/** Numbered steps of a flow. A step can be opened once there is something to show in it. */
export function Stepper<T extends string>({ steps, current, reachable, onSelect }: {
  steps: readonly { id: T; label: string }[];
  current: T;
  reachable: Record<T, boolean>;
  onSelect: (step: T) => void;
}) {
  const at = steps.findIndex((s) => s.id === current);
  return (
    <nav aria-label="Langkah">
      <ol className="flex items-center gap-2 sm:gap-3">
        {steps.map((s, i) => {
          const active = s.id === current;
          const done = i < at;
          const last = i === steps.length - 1;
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
                <span className={`whitespace-nowrap ${active ? "text-slate-900" : "text-slate-500 max-sm:sr-only"}`}>{s.label}</span>
              </button>
              {!last && <span aria-hidden="true" className={`h-px flex-1 ${done ? "bg-indigo-300" : "bg-slate-200"}`} />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
