import { POSITIONS, type Position } from "@/lib/position";

type Props = { name: string; note?: string } & (
  | { value: Position; onChange: (p: Position) => void; defaultValue?: never }
  | { defaultValue: Position; value?: never; onChange?: never }
);

/** The "where on the home page" choice, shared by the article form and the multi-brand review. */
export function PositionField({ name, note, value, defaultValue, onChange }: Props) {
  return (
    <fieldset>
      <legend className="text-sm font-medium text-slate-900">Posisi di beranda</legend>
      <div className="mt-1.5 space-y-2">
        {POSITIONS.map((p) => (
          <label key={p.value} className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 p-3 hover:bg-slate-50 has-checked:border-indigo-300 has-checked:bg-indigo-50/60">
            <input
              type="radio"
              name={name}
              value={p.value}
              className="mt-0.5 size-4 accent-indigo-600"
              {...(onChange ? { checked: value === p.value, onChange: () => onChange(p.value) } : { defaultChecked: defaultValue === p.value })}
            />
            <span className="text-sm font-medium text-slate-900">
              {p.label}
              <span className="mt-0.5 block text-xs font-normal leading-5 text-slate-500">{p.hint}</span>
            </span>
          </label>
        ))}
      </div>
      {note && <p className="mt-1.5 text-xs text-slate-500">{note}</p>}
    </fieldset>
  );
}
