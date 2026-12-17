"use client";

import { useActionState, useState, type KeyboardEvent } from "react";
import { consoleLoginAction, type LoginState } from "@/app/console/actions";
import { buttonClass, fieldClass, labelClass } from "@/components/ui/styles";
import { Notice } from "@/components/ui/ui";

const initial: LoginState = {};

export function ConsoleLogin() {
  const [state, action, pending] = useActionState(consoleLoginAction, initial);
  const [visible, setVisible] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const checkCaps = (e: KeyboardEvent<HTMLInputElement>) => setCapsLock(e.getModifierState("CapsLock"));

  return (
    <form action={action} className="space-y-4" noValidate>
      {state.error && <Notice tone="danger">{state.error}</Notice>}
      <div>
        <label htmlFor="email" className={labelClass}>Email</label>
        <input id="email" name="email" type="email" autoComplete="username" autoFocus={!state.email} required maxLength={254} defaultValue={state.email} className={`${fieldClass} py-2.5`} />
      </div>
      <div>
        <label htmlFor="password" className={labelClass}>Kata sandi</label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={visible ? "text" : "password"}
            autoComplete="current-password"
            required
            maxLength={1024}
            onKeyDown={checkCaps}
            onKeyUp={checkCaps}
            onBlur={() => setCapsLock(false)}
            aria-describedby={capsLock ? "caps-hint" : undefined}
            className={`${fieldClass} py-2.5 pr-28`}
          />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-pressed={visible}
            aria-controls="password"
            className="absolute inset-y-1 right-1 rounded-md px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-indigo-600"
          >
            {visible ? "Sembunyikan" : "Tampilkan"}
          </button>
        </div>
        {capsLock && <p id="caps-hint" className="mt-1.5 text-xs text-amber-800">Caps Lock aktif.</p>}
      </div>
      <button type="submit" disabled={pending} className={`${buttonClass("primary")} w-full py-2.5`}>
        {pending ? "Memeriksa…" : "Masuk"}
      </button>
    </form>
  );
}
