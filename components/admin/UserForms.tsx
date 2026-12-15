"use client";

import { useActionState } from "react";
import {
  changePasswordAction,
  createUserAction,
  resetUserPasswordAction,
  updateUserAction,
  type FormState,
} from "@/app/manage/[site]/actions";
import { buttonClass, errorClass, fieldClass, hintClass, labelClass } from "@/components/ui/styles";
import { Notice } from "@/components/ui/ui";
import { ROLE_LABEL, type Member } from "@/types/admin.types";

const initial: FormState = {};
const input = fieldClass;
const primary = buttonClass("primary");
const ASSIGNABLE = ["BRAND_ADMIN", "EDITOR", "AUTHOR"] as const;

function Err({ id, message }: { id: string; message?: string }) {
  return message ? <p id={id} className={errorClass}>{message}</p> : null;
}

function Banner({ state }: { state: FormState }) {
  if (state.error) return <Notice tone="danger">{state.error}</Notice>;
  if (state.ok) return <Notice tone="success">{state.ok}</Notice>;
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
          <label htmlFor="cu-name" className={labelClass}>Nama</label>
          <input id="cu-name" name="name" defaultValue={state.values?.name} maxLength={100} required aria-invalid={!!f.name} aria-describedby="cu-name-err" className={input} />
          <Err id="cu-name-err" message={f.name} />
        </div>
        <div>
          <label htmlFor="cu-email" className={labelClass}>E-mail</label>
          <input id="cu-email" name="email" type="email" defaultValue={state.values?.email} autoComplete="off" required aria-invalid={!!f.email} aria-describedby="cu-email-err" className={input} />
          <Err id="cu-email-err" message={f.email} />
        </div>
        <div>
          <label htmlFor="cu-role" className={labelClass}>Peran</label>
          <select key={state.values?.role ?? "init"} id="cu-role" name="role" defaultValue={state.values?.role ?? "AUTHOR"} aria-invalid={!!f.role} aria-describedby="cu-role-err" className={input}>
            {ASSIGNABLE.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
          </select>
          <Err id="cu-role-err" message={f.role} />
        </div>
        <div>
          <label htmlFor="cu-pass" className={labelClass}>Kata sandi awal</label>
          <input id="cu-pass" name="password" type="password" autoComplete="new-password" minLength={10} required aria-invalid={!!f.password} aria-describedby="cu-pass-hint cu-pass-err" className={input} />
          <p id="cu-pass-hint" className={hintClass}>Minimal 10 karakter. Sampaikan ke yang bersangkutan lewat jalur aman; ia bisa menggantinya di menu Akun.</p>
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
        <label htmlFor={`n-${user.id}`} className={`${labelClass} !text-xs !text-slate-600`}>Nama</label>
        <input id={`n-${user.id}`} name="name" defaultValue={state.values?.name ?? user.name} maxLength={100} className={input} aria-invalid={!!f.name} />
      </div>
      {!self && (
        <div>
          <label htmlFor={`r-${user.id}`} className={`${labelClass} !text-xs !text-slate-600`}>Peran</label>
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
        <label htmlFor={`p-${user.id}`} className={`${labelClass} !text-xs !text-slate-600`}>Kata sandi baru</label>
        <input id={`p-${user.id}`} name="password" type="password" autoComplete="new-password" minLength={10} className={input} aria-describedby={`pe-${user.id}`} />
      </div>
      <button type="submit" disabled={pending} className={buttonClass("secondary")}>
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
        <label htmlFor="cp-cur" className={labelClass}>Kata sandi saat ini</label>
        <input id="cp-cur" name="currentPassword" type="password" autoComplete="current-password" required aria-invalid={!!f.currentPassword} aria-describedby="cp-cur-err" className={input} />
        <Err id="cp-cur-err" message={f.currentPassword} />
      </div>
      <div>
        <label htmlFor="cp-new" className={labelClass}>Kata sandi baru</label>
        <input id="cp-new" name="newPassword" type="password" autoComplete="new-password" minLength={10} required aria-invalid={!!f.newPassword} aria-describedby="cp-new-hint cp-new-err" className={input} />
        <p id="cp-new-hint" className={hintClass}>Minimal 10 karakter.</p>
        <Err id="cp-new-err" message={f.newPassword} />
      </div>
      <div>
        <label htmlFor="cp-conf" className={labelClass}>Ulangi kata sandi baru</label>
        <input id="cp-conf" name="confirmPassword" type="password" autoComplete="new-password" required aria-invalid={!!f.confirmPassword} aria-describedby="cp-conf-err" className={input} />
        <Err id="cp-conf-err" message={f.confirmPassword} />
      </div>
      <button type="submit" disabled={pending} className={primary}>{pending ? "Menyimpan…" : "Ganti kata sandi"}</button>
    </form>
  );
}
