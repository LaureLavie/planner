"use client";
import { useId, useState, type ReactNode } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";

export function Field({ label, children, hint }: { label: string; children: (id: string) => ReactNode; hint?: string }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-gutter-xs">
      <label htmlFor={id} className="font-sans text-label-lg text-on-surface">
        {label}
      </label>
      {children(id)}
      {hint && <span className="font-sans text-body-sm text-on-surface-variant">{hint}</span>}
    </div>
  );
}

export function PasswordInput({ id, value, onChange, autoComplete, placeholder }: { id: string; value: string; onChange: (v: string) => void; autoComplete: string; placeholder?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input id={id} type={show ? "text" : "password"} required minLength={8} autoComplete={autoComplete} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} className="!pr-10" />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Masquer le mot de passe" : "Afficher le mot de passe"}
        aria-pressed={show}
        className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-on-surface-variant hover:text-on-surface"
      >
        {show ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
}

export function SubmitButton({ loading, children }: { loading: boolean; children: ReactNode }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="inline-flex items-center justify-center gap-gutter-xs rounded-cell bg-primary px-gutter-md py-gutter-sm font-sans text-label-lg text-on-primary transition-colors duration-150 hover:bg-primary-container disabled:opacity-60"
    >
      {loading && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

export function Notice({ tone, children }: { tone: "error" | "success"; children: ReactNode }) {
  const cls = tone === "error" ? "bg-error-container text-error" : "bg-sage-soft text-primary";
  return (
    <p role={tone === "error" ? "alert" : "status"} className={`rounded-cell px-gutter-md py-gutter-sm font-sans text-body-sm ${cls}`}>
      {children}
    </p>
  );
}
