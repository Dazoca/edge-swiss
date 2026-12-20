import type { InputHTMLAttributes, SelectHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

const controlCls =
  "mt-0 flex h-12 w-full border border-ink bg-paper-raised px-3 text-[16px] text-ink outline-none focus-visible:outline-2 focus-visible:outline-offset-[2px] focus-visible:outline-signal-ink aria-invalid:border-signal-ink";

export function Field({
  label,
  id,
  error,
  hint,
  children,
}: {
  label: string;
  id: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="label text-[11px] text-ink">
        {label}
      </label>
      {children}
      {error ? (
        <p className="text-[13px] leading-[18px] font-medium text-signal-ink" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-[13px] leading-[18px] text-ink-muted">{hint}</p>
      ) : null}
    </div>
  );
}

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(controlCls, props.className)} />;
}

export function SelectInput(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cn(controlCls, props.className)} />;
}

export function Checkbox({
  id,
  label,
  defaultChecked,
  name,
  value,
}: {
  id: string;
  label: string;
  defaultChecked?: boolean;
  name?: string;
  value?: string;
}) {
  return (
    <label htmlFor={id} className="flex items-start gap-3 text-[15px] leading-[20px]">
      <input
        id={id}
        name={name}
        value={value}
        type="checkbox"
        defaultChecked={defaultChecked}
        className="mt-0.5 h-5 w-5 shrink-0 accent-ink"
      />
      <span>{label}</span>
    </label>
  );
}
