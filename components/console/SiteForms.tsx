"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useActionState, useEffect, useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import {
  addCategoryAction,
  addDomainAction,
  createSiteAction,
  deleteCategoryAction,
  moveCategoryAction,
  primaryDomainAction,
  removeDomainAction,
  renameCategoryAction,
  setStatusAction,
  updateSiteAction,
  type SiteState,
} from "@/app/console/(auth)/portal/actions";
import { TagInput } from "@/components/console/TagInput";
import { fullHomeTitle, homeTitle, TITLE_MAX, TITLE_MIN } from "@/lib/homeTitle";
import { Icon } from "@/components/ui/icons";
import { buttonClass, errorClass, fieldClass, hintClass, labelClass } from "@/components/ui/styles";
import { Stepper } from "@/components/ui/Stepper";
import { Notice, Panel } from "@/components/ui/ui";
import type { Site, SiteCategory } from "@/lib/console/sites";
import { THEME_CATALOG } from "@/themes/catalog";

/** A form that keeps what was typed when the answer is a refusal (a plain form action would clear it). */
function useSiteForm(action: (prev: SiteState, form: FormData) => Promise<SiteState>, { clear = false } = {}) {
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

function Field({ label, name, error, hint, ...props }: { label: string; name: string; error?: string; hint?: ReactNode } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={labelClass}>
      {label}
      <input name={name} className={fieldClass} aria-invalid={error ? true : undefined} {...props} />
      {error ? <span role="alert" className={`block font-normal ${errorClass}`}>{error}</span> : hint && <span className={`block font-normal ${hintClass}`}>{hint}</span>}
    </label>
  );
}

/** The home page title as search results will show it, with a verdict on its length. */
function TitlePreview({ name, tagline }: { name: string; tagline: string }) {
  if (!name.trim()) return null;
  const length = fullHomeTitle(name, tagline).length;
  const [tone, verdict] =
    length < TITLE_MIN ? ["text-amber-700", "masih pendek, tambahkan kata yang dicari orang"]
    : length > TITLE_MAX ? ["text-amber-700", "kepanjangan, akan terpotong"]
    : ["text-emerald-700", "pas"];
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
      <p className="text-xs text-slate-500">Judul beranda di Google</p>
      <p className="text-sm font-medium text-slate-800">{homeTitle(name, tagline)}</p>
      <p aria-live="polite" className={`text-xs ${tone}`}>{length} karakter, {verdict}. Idealnya {TITLE_MIN}–{TITLE_MAX}.</p>
    </div>
  );
}

/** Each theme shown as a picture of its home page: a letter alone says nothing about the look. */
function Themes({ current }: { current: string }) {
  return (
    <fieldset>
      <legend className={labelClass}>Tema tampilan</legend>
      <div className="mt-1.5 grid grid-cols-3 gap-3">
        {Object.entries(THEME_CATALOG).map(([value, { label, note, preview }]) => (
          <label key={value} className="cursor-pointer overflow-hidden rounded-lg border border-slate-200 hover:border-slate-400 has-checked:border-indigo-600 has-checked:ring-2 has-checked:ring-indigo-600 has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-indigo-600">
            <input type="radio" name="theme" value={value} defaultChecked={value === current} className="sr-only" />
            <Image src={preview} alt="" sizes="220px" className="w-full border-b border-slate-100" />
            <span className="block px-2.5 py-2">
              <span className="block text-sm font-medium">{label}</span>
              <span className="block text-xs leading-5 text-slate-500">{note}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Cards side by side share a height; the last block of each sits on the same bottom line. */
const stretchPanel = "flex h-full flex-col [&>div]:flex [&>div]:flex-1 [&>div]:flex-col";

const slugOf = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);

/** "Tambah portal": a native dialog, so focus is trapped and Escape closes it. */
export function NewSiteButton() {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);

  return (
    <>
      <button type="button" className={buttonClass("primary")} onClick={() => setOpen(true)}>
        <Icon name="plus" />
        Tambah portal
      </button>
      {/* Mounted only while open, so every opening starts from an empty form. A click outside does not
          close it: that would throw away what was typed, or a password shown only once. */}
      {open && (
        <dialog
          ref={dialog}
          aria-labelledby="new-site"
          onClose={() => {
            setOpen(false);
            router.refresh();
          }}
          className="m-auto w-[min(40rem,calc(100vw-2rem))] overflow-hidden rounded-xl bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-900/50"
        >
          <NewSiteForm close={() => dialog.current?.close()} />
        </dialog>
      )}
    </>
  );
}

/** The steps of the dialog, with the fields each one holds. */
const STEPS = [
  { id: "identity", label: "Identitas", fields: ["name", "slug", "tagline", "theme"] },
  { id: "domain", label: "Domain & kategori", fields: ["host", "categories"] },
  { id: "admin", label: "Akun admin", fields: ["adminName", "adminEmail"] },
];

function NewSiteForm({ close }: { close: () => void }) {
  const { state, pending, form } = useSiteForm(createSiteAction);
  // The slug follows the name until it is typed by hand.
  const [name, setName] = useState("");
  const [slug, setSlug] = useState<string | null>(null);
  const [tagline, setTagline] = useState("");
  const errors = state.fields ?? {};
  const [step, setStep] = useState(0);
  // A refusal from the server opens the step that holds the first refused field.
  const [answered, setAnswered] = useState(state);
  if (answered !== state) {
    setAnswered(state);
    const at = STEPS.findIndex((s) => s.fields.some((f) => state.fields?.[f]));
    if (at >= 0) setStep(at);
  }
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  useEffect(() => {
    panels.current[step]?.querySelector("input")?.focus();
  }, [step]);

  // Every step stays in the form, so it is checked one step at a time (the form itself has noValidate).
  function next(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const wrong = panels.current[step]?.querySelector<HTMLInputElement>("input:invalid");
    if (wrong) wrong.reportValidity();
    else if (step < STEPS.length - 1) setStep(step + 1);
    else form.onSubmit(e);
  }
  const header = (title: string) => (
    <header className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
      <h2 id="new-site" className="text-base font-semibold">{title}</h2>
      <button type="button" onClick={close} aria-label="Tutup" className={buttonClass("ghost", "sm")}>✕</button>
    </header>
  );
  const footer = "flex justify-end gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3";

  if (state.created) {
    const { created } = state;
    return (
      <>
        {header("Portal sudah dibuat")}
        <div className="space-y-4 p-5">
          {created.password ? (
            <>
              <p className="text-sm leading-6 text-slate-700">Catat kata sandi ini sekarang. Kata sandi hanya ditampilkan sekali.</p>
              <dl className="rounded-lg bg-slate-50 p-4 text-sm">
                <dt className="text-slate-500">Email admin</dt>
                <dd className="mb-2 font-medium">{created.email}</dd>
                <dt className="text-slate-500">Kata sandi</dt>
                <dd className="select-all break-all font-mono font-medium">{created.password}</dd>
              </dl>
            </>
          ) : (
            <Notice tone="warning">Portal ini belum punya akun admin. Operator server bisa membuatnya dengan portalctl.</Notice>
          )}
        </div>
        <div className={footer}>
          <button type="button" onClick={close} className={buttonClass("secondary")}>Selesai</button>
          <Link href={`/portal/${created.slug}`} className={buttonClass("primary")}>Buka portal</Link>
        </div>
      </>
    );
  }

  return (
    <form ref={form.ref} onSubmit={next} noValidate className="flex max-h-[90dvh] flex-col">
      {header("Tambah portal")}
      <div className="px-5 pt-4">
        {/* Only the steps already passed can be reopened. */}
        <Stepper
          steps={STEPS}
          current={STEPS[step].id}
          reachable={Object.fromEntries(STEPS.map((s, i) => [s.id, i <= step]))}
          onSelect={(id) => setStep(STEPS.findIndex((s) => s.id === id))}
        />
      </div>

      {/* A fixed floor, so the dialog does not jump between steps. */}
      <div className="min-h-80 overflow-y-auto p-5">
        {state.error && <Notice tone="danger" className="mb-4">{state.error}</Notice>}

        <div ref={(el) => { panels.current[0] = el; }} hidden={step !== 0} className="space-y-4">
          <div className="grid items-start gap-4 sm:grid-cols-2">
            <Field label="Nama portal" name="name" required autoFocus maxLength={100} value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
            <Field label="Slug" name="slug" required maxLength={60} value={slug ?? slugOf(name)} onChange={(e) => setSlug(e.target.value)} error={errors.slug} hint="Tidak bisa diubah nanti." />
          </div>
          <Field label="Tagline (opsional)" name="tagline" maxLength={200} value={tagline} onChange={(e) => setTagline(e.target.value)} error={errors.tagline} />
          <TitlePreview name={name} tagline={tagline} />
          <Themes current="theme-a" />
        </div>

        <div ref={(el) => { panels.current[1] = el; }} hidden={step !== 1} className="space-y-4">
          <Field label="Domain utama" name="host" required placeholder="radargunbat.com" autoCapitalize="none" spellCheck={false} error={errors.host} hint="Arahkan DNS domain ini ke server." />
          <TagInput label="Kategori" name="categories" required maxLength={60} initial={["Nasional", "Daerah", "Ekonomi", "Olahraga"]} error={errors.categories} hint="Urutannya jadi urutan menu." />
        </div>

        <div ref={(el) => { panels.current[2] = el; }} hidden={step !== 2} className="space-y-4">
          <Field label="Nama admin" name="adminName" required error={errors.adminName} />
          <Field label="Email admin" name="adminEmail" type="email" required error={errors.adminEmail} hint="Kata sandi dibuat otomatis dan bisa diganti admin di menu Akun." />
        </div>
      </div>

      <div className={footer}>
        {step === 0 ? (
          <button type="button" onClick={close} className={buttonClass("secondary")}>Batal</button>
        ) : (
          <button key="back" type="button" onClick={() => setStep(step - 1)} className={buttonClass("secondary")}>Kembali</button>
        )}
        <button type="submit" disabled={pending} className={buttonClass("primary")}>
          {pending ? "Menyimpan…" : step < STEPS.length - 1 ? "Lanjut" : "Buat portal"}
        </button>
      </div>
    </form>
  );
}

export function ProfileForm({ site }: { site: Site }) {
  const { state, pending, form } = useSiteForm(updateSiteAction.bind(null, site.slug));
  const [name, setName] = useState(site.name);
  const [tagline, setTagline] = useState(site.tagline);
  return (
    <form {...form}>
      <Panel title="Profil" description="Nama dan tampilan situs publik." className={stretchPanel}>
        {state.error && <Notice tone="danger">{state.error}</Notice>}
        {state.ok && <Notice tone="success">Tersimpan.</Notice>}
        <Field label="Nama portal" name="name" required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} error={state.fields?.name} />
        <Field label="Tagline" name="tagline" maxLength={200} value={tagline} onChange={(e) => setTagline(e.target.value)} error={state.fields?.tagline} />
        <TitlePreview name={name} tagline={tagline} />
        <Themes current={site.theme} />
        <button type="submit" disabled={pending} className={`${buttonClass("primary")} mt-auto self-start`}>{pending ? "Menyimpan…" : "Simpan"}</button>
      </Panel>
    </form>
  );
}

/** A button that runs one change and reports a refusal next to itself. */
function Act({ run, confirm: question, label, children, variant = "secondary", disabled }: {
  run: () => Promise<SiteState>;
  confirm?: string;
  label?: string;
  children: ReactNode;
  variant?: "secondary" | "danger";
  disabled?: boolean;
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();
  return (
    <>
      <button
        type="button"
        aria-label={label}
        title={label}
        disabled={disabled || pending}
        className={buttonClass(variant, "sm")}
        onClick={() => {
          if (question && !confirm(question)) return;
          start(async () => setError((await run()).error));
        }}
      >
        {children}
      </button>
      {error && <span role="alert" className="basis-full text-sm text-red-700">{error}</span>}
    </>
  );
}

export function StatusButton({ site }: { site: Site }) {
  return site.status === "ACTIVE" ? (
    <Act run={() => setStatusAction(site.slug, "SUSPENDED")} variant="danger" confirm={`Nonaktifkan ${site.name}? Situsnya tidak bisa dibuka sampai diaktifkan lagi. Artikel tidak dihapus.`}>
      Nonaktifkan portal
    </Act>
  ) : (
    <Act run={() => setStatusAction(site.slug, "ACTIVE")}>Aktifkan portal</Act>
  );
}

export function DomainActions({ slug, host }: { slug: string; host: string }) {
  return (
    <>
      <Act run={() => primaryDomainAction(slug, host)} confirm={`Jadikan ${host} domain utama? Alamat kanonis artikel ikut pindah ke domain ini.`}>Jadikan utama</Act>
      <Act run={() => removeDomainAction(slug, host)} variant="danger" confirm={`Hapus ${host}? Domain ini tidak lagi membuka portal.`}>Hapus</Act>
    </>
  );
}

export function AddDomainForm({ slug }: { slug: string }) {
  const { state, pending, form } = useSiteForm(addDomainAction.bind(null, slug), { clear: true });
  return (
    <form {...form} className="mt-auto">
      <div className="flex flex-wrap items-end gap-2">
        <label className={`${labelClass} min-w-52 flex-1`}>
          Tambah domain
          <input name="host" required placeholder="www.radargunbat.com" autoCapitalize="none" spellCheck={false} className={fieldClass} />
        </label>
        <button type="submit" disabled={pending} className={buttonClass("secondary")}>Tambah</button>
      </div>
      {state.error && <p role="alert" className={errorClass}>{state.error}</p>}
    </form>
  );
}

export function CategoryRow({ slug, category, first, last, only }: { slug: string; category: SiteCategory; first: boolean; last: boolean; only: boolean }) {
  const { state, pending, form } = useSiteForm(renameCategoryAction.bind(null, slug, category.slug));
  const [name, setName] = useState(category.name);
  const used = category.articles > 0;
  return (
    <li className="flex flex-wrap items-center gap-2 py-2">
      <form {...form} className="flex min-w-52 flex-1 items-center gap-2">
        <input name="name" required maxLength={60} value={name} onChange={(e) => setName(e.target.value)} aria-label={`Nama kategori ${category.name}`} className={`${fieldClass} mt-0!`} />
        {name.trim() !== category.name && <button type="submit" disabled={pending} className={buttonClass("primary", "sm")}>Simpan</button>}
      </form>
      <span className="w-20 text-right text-xs tabular-nums text-slate-500">{category.articles} artikel</span>
      <Act run={() => moveCategoryAction(slug, category.slug, "up")} disabled={first} label={`Naikkan ${category.name}`}>↑</Act>
      <Act run={() => moveCategoryAction(slug, category.slug, "down")} disabled={last} label={`Turunkan ${category.name}`}>↓</Act>
      <Act
        run={() => deleteCategoryAction(slug, category.slug)}
        variant="danger"
        disabled={used || only}
        label={used ? "Masih dipakai artikel" : only ? "Portal harus punya satu kategori" : `Hapus ${category.name}`}
        confirm={`Hapus kategori ${category.name}?`}
      >
        Hapus
      </Act>
      {state.error && <span role="alert" className="basis-full text-sm text-red-700">{state.error}</span>}
    </li>
  );
}

export function AddCategoryForm({ slug }: { slug: string }) {
  const { state, pending, form } = useSiteForm(addCategoryAction.bind(null, slug), { clear: true });
  return (
    <form {...form}>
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
