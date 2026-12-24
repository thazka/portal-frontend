"use client";

import { startTransition, useActionState, useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { Icon, type IconName } from "@/components/ui/icons";
import { buttonClass, errorClass, fieldClass, labelClass } from "@/components/ui/styles";

export interface CategoryState {
  ok?: boolean;
  error?: string;
}

export interface CategoryItem {
  slug: string;
  name: string;
  articles: number;
}

/** Server actions, already tied to their portal. The console and a portal's admin pass their own. */
export interface CategoryActions {
  add: (prev: CategoryState, form: FormData) => Promise<CategoryState>;
  rename: (category: string, prev: CategoryState, form: FormData) => Promise<CategoryState>;
  move: (category: string, move: "up" | "down") => Promise<CategoryState>;
  remove: (category: string) => Promise<CategoryState>;
}

/** Keeps what was typed when the answer is a refusal (a plain form action would clear it). */
function useKeptForm(action: (prev: CategoryState, form: FormData) => Promise<CategoryState>, { clear = false } = {}) {
  const [state, run, pending] = useActionState(action, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (clear && state.ok) ref.current?.reset();
  }, [clear, state]);
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    startTransition(() => run(form));
  };
  return { state, pending, form: { ref, onSubmit } };
}

export function CategoryManager({ categories, actions }: { categories: CategoryItem[]; actions: CategoryActions }) {
  return (
    <>
      <ul className="divide-y divide-slate-100">
        {categories.map((c, i) => (
          <Row key={c.slug} category={c} actions={actions} first={i === 0} last={i === categories.length - 1} only={categories.length === 1} />
        ))}
      </ul>
      <AddForm add={actions.add} />
    </>
  );
}

function IconButton({ icon, label, disabled, danger, onClick }: { icon: IconName; label: string; disabled: boolean; danger?: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} title={label} disabled={disabled} onClick={onClick}
      className={`${buttonClass(danger ? "danger" : "secondary", "sm")} size-9 px-0`}>
      <Icon name={icon} />
    </button>
  );
}

function Row({ category, actions, first, last, only }: { category: CategoryItem; actions: CategoryActions; first: boolean; last: boolean; only: boolean }) {
  const { state, pending, form } = useKeptForm(actions.rename.bind(null, category.slug));
  const [name, setName] = useState(category.name);
  const [busy, start] = useTransition();
  const [refusal, setRefusal] = useState<string>();
  const used = category.articles > 0;
  const run = (change: () => Promise<CategoryState>) => start(async () => setRefusal((await change()).error));
  const error = state.error ?? refusal;

  return (
    <li className="flex flex-wrap items-center gap-2 py-2">
      <form {...form} className="flex min-w-52 flex-1 items-center gap-2">
        <input name="name" required maxLength={60} value={name} onChange={(e) => setName(e.target.value)} aria-label={`Nama kategori ${category.name}`} className={`${fieldClass} mt-0!`} />
        {name.trim() !== category.name && <button type="submit" disabled={pending} className={buttonClass("primary", "sm")}>Simpan</button>}
      </form>
      <span className="w-20 text-right text-xs tabular-nums text-slate-500">{category.articles} artikel</span>
      <IconButton icon="up" label={`Naikkan ${category.name}`} disabled={first || busy} onClick={() => run(() => actions.move(category.slug, "up"))} />
      <IconButton icon="down" label={`Turunkan ${category.name}`} disabled={last || busy} onClick={() => run(() => actions.move(category.slug, "down"))} />
      <IconButton icon="trash" danger disabled={used || only || busy}
        label={used ? "Masih dipakai artikel" : only ? "Portal harus punya satu kategori" : `Hapus ${category.name}`}
        onClick={() => {
          if (confirm(`Hapus kategori ${category.name}?`)) run(() => actions.remove(category.slug));
        }} />
      {error && <span role="alert" className="basis-full text-sm text-red-700">{error}</span>}
    </li>
  );
}

function AddForm({ add }: { add: CategoryActions["add"] }) {
  const { state, pending, form } = useKeptForm(add, { clear: true });
  return (
    <form {...form} className="mt-3 border-t border-slate-100 pt-3">
      <div className="flex flex-wrap items-end gap-2">
        <label className={`${labelClass} min-w-52 flex-1`}>
          Tambah kategori
          <input name="name" required maxLength={60} className={fieldClass} />
        </label>
        <button type="submit" disabled={pending} className={buttonClass("secondary")}>Tambah</button>
      </div>
      {state.error && <p role="alert" className={errorClass}>{state.error}</p>}
    </form>
  );
}
