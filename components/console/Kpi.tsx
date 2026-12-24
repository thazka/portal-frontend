import { config, type IconDefinition } from "@fortawesome/fontawesome-svg-core";
import "@fortawesome/fontawesome-svg-core/styles.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { cardClass } from "@/components/ui/styles";

// The stylesheet is imported above; without this Font Awesome also injects it at runtime.
config.autoAddCss = false;

/** One headline number. Put these inside a <dl>. */
export function Kpi({ icon, tint, label, value, note }: { icon: IconDefinition; tint: string; label: string; value: number; note: string }) {
  return (
    <div className={`${cardClass} flex items-start gap-3.5 p-4`}>
      <span aria-hidden="true" className={`grid size-11 shrink-0 place-items-center rounded-xl text-lg max-sm:hidden ${tint}`}>
        <FontAwesomeIcon icon={icon} />
      </span>
      <div className="min-w-0">
        <dt className="text-sm text-slate-600">{label}</dt>
        <dd className="text-3xl font-semibold leading-tight tracking-tight tabular-nums">{value.toLocaleString("id-ID")}</dd>
        <dd className="text-xs text-slate-500">{note}</dd>
      </div>
    </div>
  );
}
