"use client";

import { useActionState } from "react";
import {
  changePasswordAction,
  createUserAction,
  resetUserPasswordAction,
  updateUserAction,
  type FormState,
} from "@/app/manage/[site]/actions";
import { ROLE_LABEL, type Member } from "@/types/admin.types";

const initial: FormState = {};
const input = "mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2";
const primary = "rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-60";
const ASSIGNABLE = ["BRAND_ADMIN", "EDITOR", "AUTHOR"] as const;

function Err({ id, message }: { id: string; message?: string }) {
  return message ? <p id={id} className="mt-1 text-sm text-red-700">{message}</p> : null;
}

function Banner({ state }: { state: FormState }) {
  if (state.error) return <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">{state.error}</p>;
  if (state.ok) return <p role="status" className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-900">{state.ok}</p>;
  return null;
}

export function CreateUserForm() {
  const [state, action, pending] = useActionState(createUserAction, initial);
  const f = state.fields ?? {};
  return (
    <form action={action} className="space-y-4" noValidate>
      <Banner state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="cu-name" className="block text-sm font-medium">Nama</label>
          <input id="cu-name" name="name" defaultValue={state.values?.name} maxLength={100} required aria-invalid={!!f.name} aria-describedby="cu-name-err" className={input} />
          <Err id="cu-name-err" message={f.name} />
        </div>
        <div>
          <label htmlFor="cu-email" className="block text-sm font-medium">E-mail</label>
          <input id="cu-email" name="email" type="email" defaultValue={state.values?.email} autoComplete="off" required aria-invalid={!!f.email} aria-describedby="cu-email-err" className={input} />
          <Err id="cu-email-err" message={f.email} />
        </div>
        <div>
          <label htmlFor="cu-role" className="block text-sm font-medium">Peran</label>
          <select key={state.values?.role ?? "init"} id="cu-role" name="role" defaultValue={state.values?.role ?? "AUTHOR"} aria-invalid={!!f.role} aria-describedby="cu-role-err" className={input}>
            {ASSIGNABLE.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
          </select>
          <Err id="cu-role-err" message={f.role} />
        </div>
        <div>
          <label htmlFor="cu-pass" className="block text-sm font-medium">Kata sandi awal</label>
          <input id="cu-pass" name="password" type="password" autoComplete="new-password" minLength={10} required aria-invalid={!!f.password} aria-describedby="cu-pass-hint cu-pass-err" className={input} />
          <p id="cu-pass-hint" className="mt-1 text-xs text-slate-500">Minimal 10 karakter. Sampaikan ke yang bersangkutan lewat jalur aman; ia bisa menggantinya di menu Akun.</p>
          <Err id="cu-pass-err" message={f.password} />
        </div>
      </div>
      <button type="submit" disabled={pending} className={primary}>{pending ? "Menyimpan…" : "Tambah pengguna"}</button>
    </form>
  );
}

export function EditUserForm({ user, self }: { user: Member; self: boolean }) {
  const [state, action, pending] = useActionState(updateUserAction, initial);
  const f = state.fields ?? {};
  return (
    <form action={action} className="flex flex-wrap items-end gap-3" noValidate>
      <input type="hidden" name="id" value={user.id} />
      <div className="min-w-48 flex-1">
        <label htmlFor={`n-${user.id}`} className="block text-xs font-medium text-slate-600">Nama</label>
        <input id={`n-${user.id}`} name="name" defaultValue={state.values?.name ?? user.name} maxLength={100} className={input} aria-invalid={!!f.name} />
      </div>
      {!self && (
        <div>
          <label htmlFor={`r-${user.id}`} className="block text-xs font-medium text-slate-600">Peran</label>
          <select key={state.values?.role ?? "init"} id={`r-${user.id}`} name="role" defaultValue={state.values?.role ?? user.role} className={input}>
            {ASSIGNABLE.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
          </select>
        </div>
      )}
      <button type="submit" disabled={pending} className={primary}>{pending ? "Menyimpan…" : "Simpan"}</button>
      <div className="basis-full"><Banner state={state} />{f.name && <Err id={`ne-${user.id}`} message={f.name} />}</div>
    </form>
  );
}

export function ResetPasswordForm({ user }: { user: Member }) {
  const [state, action, pending] = useActionState(resetUserPasswordAction, initial);
  return (
    <form action={action} className="flex flex-wrap items-end gap-3" noValidate>
      <input type="hidden" name="id" value={user.id} />
      <div className="min-w-48 flex-1">
        <label htmlFor={`p-${user.id}`} className="block text-xs font-medium text-slate-600">Kata sandi baru</label>
        <input id={`p-${user.id}`} name="password" type="password" autoComplete="new-password" minLength={10} className={input} aria-describedby={`pe-${user.id}`} />
      </div>
      <button type="submit" disabled={pending} className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-100 disabled:opacity-60">
        {pending ? "Menyimpan…" : "Atur ulang kata sandi"}
      </button>
      <div className="basis-full" id={`pe-${user.id}`}><Banner state={state} />{state.fields?.password && <Err id={`pf-${user.id}`} message={state.fields.password} />}</div>
    </form>
  );
}

export function ChangePasswordForm() {
  const [state, action, pending] = useActionState(changePasswordAction, initial);
  const f = state.fields ?? {};
  return (
    <form action={action} className="max-w-md space-y-4" noValidate>
      <Banner state={state} />
      <div>
        <label htmlFor="cp-cur" className="block text-sm font-medium">Kata sandi saat ini</label>
        <input id="cp-cur" name="currentPassword" type="password" autoComplete="current-password" required aria-invalid={!!f.currentPassword} aria-describedby="cp-cur-err" className={input} />
        <Err id="cp-cur-err" message={f.currentPassword} />
      </div>
      <div>
        <label htmlFor="cp-new" className="block text-sm font-medium">Kata sandi baru</label>
        <input id="cp-new" name="newPassword" type="password" autoComplete="new-password" minLength={10} required aria-invalid={!!f.newPassword} aria-describedby="cp-new-hint cp-new-err" className={input} />
        <p id="cp-new-hint" className="mt-1 text-xs text-slate-500">Minimal 10 karakter.</p>
        <Err id="cp-new-err" message={f.newPassword} />
      </div>
      <div>
        <label htmlFor="cp-conf" className="block text-sm font-medium">Ulangi kata sandi baru</label>
        <input id="cp-conf" name="confirmPassword" type="password" autoComplete="new-password" required aria-invalid={!!f.confirmPassword} aria-describedby="cp-conf-err" className={input} />
        <Err id="cp-conf-err" message={f.confirmPassword} />
      </div>
      <button type="submit" disabled={pending} className={primary}>{pending ? "Menyimpan…" : "Ganti kata sandi"}</button>
    </form>
  );
}
