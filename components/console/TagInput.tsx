import { useId, useState, type ClipboardEvent, type KeyboardEvent } from "react";
import { errorClass, hintClass, labelClass } from "@/components/ui/styles";

/**
 * A list typed one item at a time: Enter or a comma adds it, Backspace on an empty box removes the last.
 * The form receives the items under `name`, one per line, including text not yet added.
 */
export function TagInput({ label, name, initial = [], value, onChange, maxLength, required, hint, error }: {
  label: string;
  name: string;
  initial?: string[];
  /** With `onChange`, the caller owns the list instead. */
  value?: string[];
  onChange?: (tags: string[]) => void;
  maxLength?: number;
  required?: boolean;
  hint?: string;
  error?: string;
}) {
  const id = useId();
  const [own, setOwn] = useState(initial);
  const tags = value ?? own;
  const setTags = (next: string[]) => (onChange ? onChange(next) : setOwn(next));
  const [text, setText] = useState("");

  function add(raw: string[]) {
    const next = [...tags];
    for (const item of raw.map((r) => r.trim().slice(0, maxLength))) {
      if (item && !next.some((t) => t.toLowerCase() === item.toLowerCase())) next.push(item);
    }
    if (next.length !== tags.length) setTags(next);
    setText("");
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    // Enter on an empty box is left alone, so it still moves the form on.
    if ((e.key === "Enter" && text.trim()) || e.key === ",") {
      e.preventDefault();
      add([text]);
    } else if (e.key === "Backspace" && !text) {
      setTags(tags.slice(0, -1));
    }
  }

  function onPaste(e: ClipboardEvent<HTMLInputElement>) {
    const pasted = e.clipboardData.getData("text");
    if (!/[,\n]/.test(pasted)) return;
    e.preventDefault();
    add((text + pasted).split(/[,\n]/));
  }

  return (
    <div>
      <label htmlFor={id} className={labelClass}>{label}</label>
      <div
        className={`mt-1.5 flex cursor-text flex-wrap items-center gap-1.5 rounded-lg border bg-white px-2 py-1.5 shadow-sm focus-within:ring-2 ${error ? "border-red-500 focus-within:ring-red-500/20" : "border-slate-300 focus-within:border-indigo-500 focus-within:ring-indigo-500/25"}`}
        onClick={(e) => {
          if (e.target === e.currentTarget) document.getElementById(id)?.focus();
        }}
      >
        <ul className="contents">
          {tags.map((tag) => (
            <li key={tag} className="flex items-center gap-1 rounded-md bg-indigo-50 py-0.5 pl-2 pr-1 text-sm font-medium text-indigo-800 ring-1 ring-inset ring-indigo-200">
              {tag}
              <button
                type="button"
                aria-label={`Hapus ${tag}`}
                onClick={() => setTags(tags.filter((t) => t !== tag))}
                className="grid size-5 place-items-center rounded text-indigo-500 hover:bg-indigo-100 hover:text-indigo-800 focus-visible:outline-2 focus-visible:outline-indigo-600"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
        <input
          id={id}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          onBlur={() => add([text])}
          maxLength={maxLength}
          required={required && tags.length === 0}
          aria-invalid={error ? true : undefined}
          placeholder={tags.length ? "Tambah lagi…" : "Ketik lalu Enter"}
          className="min-w-32 flex-1 bg-transparent py-0.5 text-sm outline-none placeholder:text-slate-400"
        />
      </div>
      {error ? <p role="alert" className={errorClass}>{error}</p> : hint && <p className={hintClass}>{hint}</p>}
      <input type="hidden" name={name} value={[...tags, text].join("\n")} />
    </div>
  );
}
