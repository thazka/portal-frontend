/**
 * The look of the brand admin and the platform console, as plain Tailwind class strings.
 * No component library: these pages are noindex, and the public sites share the global stylesheet,
 * so every utility used here is a few bytes and nothing else is added to them.
 */

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600";

const buttonBase = `inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`;

const buttonVariants = {
  primary: "bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 active:bg-indigo-800",
  secondary: "border border-slate-300 bg-white text-slate-800 shadow-sm hover:bg-slate-50 active:bg-slate-100",
  ghost: "text-slate-700 hover:bg-slate-100 active:bg-slate-200",
  danger: "border border-red-200 bg-white text-red-700 hover:bg-red-50 active:bg-red-100",
} as const;

const buttonSizes = { md: "px-4 py-2 text-sm", sm: "px-3 py-1.5 text-sm" } as const;

export function buttonClass(variant: keyof typeof buttonVariants = "primary", size: keyof typeof buttonSizes = "md"): string {
  return `${buttonBase} ${buttonVariants[variant]} ${buttonSizes[size]}`;
}

/** Text field, select and textarea. `aria-invalid` turns the border red. */
export const fieldClass =
  "mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition-colors placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 aria-[invalid=true]:border-red-500 aria-[invalid=true]:ring-red-500/20 disabled:bg-slate-50 disabled:text-slate-500";

export const labelClass = "block text-sm font-medium text-slate-800";
export const hintClass = "mt-1.5 text-xs leading-5 text-slate-500";
export const errorClass = "mt-1.5 text-sm text-red-700";

export const cardClass = "rounded-xl border border-slate-200 bg-white shadow-sm";

export type Tone = "neutral" | "success" | "warning" | "info" | "danger";

export const badgeTones: Record<Tone, string> = {
  neutral: "bg-slate-100 text-slate-700 ring-slate-200",
  success: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  warning: "bg-amber-50 text-amber-900 ring-amber-200",
  info: "bg-indigo-50 text-indigo-800 ring-indigo-200",
  danger: "bg-red-50 text-red-800 ring-red-200",
};

export const noticeTones: Record<Tone, string> = {
  neutral: "border-slate-200 bg-slate-50 text-slate-800",
  success: "border-emerald-200 bg-emerald-50 text-emerald-900",
  warning: "border-amber-200 bg-amber-50 text-amber-900",
  info: "border-indigo-200 bg-indigo-50 text-indigo-900",
  danger: "border-red-200 bg-red-50 text-red-900",
};

export const linkClass = `rounded text-indigo-700 underline-offset-2 hover:underline ${focusRing}`;
