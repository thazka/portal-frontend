"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "@/components/ui/icons";

export type Option = readonly [value: string, label: string];

/** From this many choices the list gets its own search box. */
const SEARCHABLE = 10;

/**
 * A drop-down that looks like the rest of the console; the browser's own list cannot be styled.
 * Focus stays on one element (the search box, or the list) and the highlighted option is named with
 * aria-activedescendant.
 */
export function Select({ label, value, options, onChange, hideLabel = false, highlight = false, className = "" }: {
  label: string;
  value: string;
  options: readonly Option[];
  onChange: (value: string) => void;
  hideLabel?: boolean;
  /** Tint the button while the choice narrows something. */
  highlight?: boolean;
  className?: string;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [at, setAt] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const search = useRef<HTMLInputElement>(null);

  const searchable = options.length >= SEARCHABLE;
  const q = query.trim().toLowerCase();
  const shown = q ? options.filter(([, text]) => text.toLowerCase().includes(q)) : options;
  const current = options.find(([v]) => v === value)?.[1] ?? value;
  const optionId = (i: number) => `${id}-option-${i}`;

  function show() {
    setQuery("");
    setAt(Math.max(0, options.findIndex(([v]) => v === value)));
    setOpen(true);
  }
  function close() {
    setOpen(false);
    button.current?.focus();
  }
  function pick(next: string) {
    close();
    if (next !== value) onChange(next);
  }

  useEffect(() => {
    if (open) (search.current ?? list.current)?.focus({ preventScroll: true });
  }, [open]);
  useEffect(() => {
    if (open) document.getElementById(optionId(at))?.scrollIntoView({ block: "nearest" });
  });

  function onKey(e: KeyboardEvent) {
    const last = shown.length - 1;
    const move = { ArrowDown: Math.min(at + 1, last), ArrowUp: Math.max(at - 1, 0), Home: 0, End: last }[e.key];
    if (move !== undefined) {
      e.preventDefault();
      setAt(move);
    } else if (e.key === "Enter" || (e.key === " " && !searchable)) {
      e.preventDefault();
      if (shown[at]) pick(shown[at][0]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
  }

  return (
    <div
      ref={root}
      className={`relative ${className}`}
      // Leaving the control by Tab or by clicking elsewhere closes the list.
      onBlur={(e) => !root.current?.contains(e.relatedTarget) && setOpen(false)}
    >
      <span id={`${id}-label`} className={hideLabel ? "sr-only" : "block text-xs font-medium text-slate-500"}>{label}</span>
      <button
        ref={button}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={`${id}-label ${id}-value`}
        onClick={() => (open ? close() : show())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            show();
          }
        }}
        className={`flex h-10 w-full items-center justify-between gap-2 rounded-lg border px-3 text-left text-sm shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${hideLabel ? "" : "mt-1"} ${highlight ? "border-indigo-300 bg-indigo-50 font-medium text-indigo-800" : "border-slate-300 bg-white text-slate-800 hover:border-slate-400"}`}
      >
        <span id={`${id}-value`} className="truncate">{current}</span>
        <Icon name="chevron" className={`size-4 shrink-0 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute inset-x-0 top-full z-30 mt-1 min-w-48 rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
          {searchable && (
            <input
              ref={search}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setAt(0);
              }}
              onKeyDown={onKey}
              role="combobox"
              aria-expanded="true"
              aria-controls={`${id}-list`}
              aria-activedescendant={shown[at] ? optionId(at) : undefined}
              aria-label={`Cari ${label.toLowerCase()}`}
              placeholder="Cari…"
              className="mb-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/25"
            />
          )}
          <ul
            ref={list}
            id={`${id}-list`}
            role="listbox"
            aria-labelledby={`${id}-label`}
            aria-activedescendant={!searchable && shown[at] ? optionId(at) : undefined}
            tabIndex={-1}
            onKeyDown={searchable ? undefined : onKey}
            className="max-h-60 overflow-y-auto outline-none"
          >
            {shown.map(([v, text], i) => (
              <li
                key={v}
                id={optionId(i)}
                role="option"
                aria-selected={v === value}
                // Keeps focus where it is, so the list is still open when the click arrives.
                onMouseDown={(e) => e.preventDefault()}
                onMouseMove={() => setAt(i)}
                onClick={() => pick(v)}
                className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-sm ${i === at ? "bg-slate-100" : ""} ${v === value ? "font-medium text-indigo-700" : "text-slate-700"}`}
              >
                <span className="min-w-0 break-words">{text}</span>
                {v === value && <Icon name="check" className="size-4 shrink-0" />}
              </li>
            ))}
          </ul>
          {shown.length === 0 && <p role="status" className="px-2.5 py-2 text-sm text-slate-500">Tidak ada yang cocok.</p>}
        </div>
      )}
    </div>
  );
}
