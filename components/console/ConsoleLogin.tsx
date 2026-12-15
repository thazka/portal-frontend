"use client";

import { useActionState } from "react";
import { consoleLoginAction, type LoginState } from "@/app/console/actions";
import { buttonClass, fieldClass, labelClass } from "@/components/ui/styles";
import { Notice } from "@/components/ui/ui";

const initial: LoginState = {};

export function ConsoleLogin() {
  const [state, action, pending] = useActionState(consoleLoginAction, initial);
  return (
    <form action={action} className="space-y-4" noValidate>
      {state.error && <Notice tone="danger">{state.error}</Notice>}
      <div>
        <label htmlFor="email" className={labelClass}>Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required maxLength={254} defaultValue={state.email} className={fieldClass} />
      </div>
      <div>
        <label htmlFor="password" className={labelClass}>Kata sandi</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required maxLength={1024} className={fieldClass} />
      </div>
      <button type="submit" disabled={pending} className={`${buttonClass("primary")} w-full`}>
        {pending ? "Memeriksa…" : "Masuk"}
      </button>
    </form>
  );
}
