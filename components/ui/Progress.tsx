/** How far an article is on the way to the site: draft, review, approved, live. */
export function Progress({ step, label }: { step: 1 | 2 | 3 | 4; label: string }) {
  return (
    <span role="img" aria-label={`Progres: ${label}, tahap ${step} dari 4`} title={`Tahap ${step} dari 4`} className="mt-1.5 flex w-20 gap-0.5">
      {[1, 2, 3, 4].map((n) => (
        <span key={n} className={`h-1 flex-1 rounded-full ${n > step ? "bg-slate-200" : step === 4 ? "bg-emerald-500" : "bg-indigo-500"}`} />
      ))}
    </span>
  );
}
