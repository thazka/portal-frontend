"use client";

import { useActionState } from "react";
import { consoleLoginAction, type LoginState } from "@/app/console/actions";

const initial: LoginState = {};

export function ConsoleLogin() {
  const [state, action, pending] = useActionState(consoleLoginAction, initial);
  return (
    <form action={action} className="mt-6 space-y-4" noValidate>
      {state.error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
          {state.error}
        </p>
      )}
      <div>
        <label htmlFor="email" className="block text-sm font-medium">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required maxLength={254} defaultValue={state.email}
          className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2" />
      </div>
      <div>
        <label htmlFor="password" className="block text-sm font-medium">Kata sandi</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required maxLength={1024}
          className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2" />
      </div>
      <button type="submit" disabled={pending}
        className="w-full rounded-md bg-slate-900 px-4 py-2 font-medium text-white hover:bg-slate-700 disabled:opacity-60">
        {pending ? "Memeriksa…" : "Masuk"}
      </button>
    </form>
  );
}
