"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

/** Shared input styling — one look for every form on the site. */
export const inputClasses =
  "h-11 w-full rounded-lg border border-border bg-surface px-3.5 text-sm text-heading " +
  "placeholder:text-muted-foreground transition-colors " +
  "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-1 focus:ring-offset-background " +
  "disabled:opacity-60";

interface FormFieldProps {
  label: string;
  /** Rendered under the input when validation fails (inline error). */
  error?: string;
  /** Extra hint shown when there is no error. */
  hint?: string;
  required?: boolean;
  className?: string;
  children: (id: string) => React.ReactNode;
}

/**
 * Label + control + inline error wrapper. The control is a render prop so
 * the same shell works for input, select and textarea.
 */
export function FormField({
  label,
  error,
  hint,
  required,
  className,
  children,
}: FormFieldProps) {
  const id = useId();

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label
        htmlFor={id}
        className="text-sm font-semibold text-heading"
      >
        {label}
        {required && (
          <span aria-hidden className="ml-0.5 text-danger">
            *
          </span>
        )}
      </label>
      {children(id)}
      {error ? (
        <p role="alert" className="flex items-start gap-1.5 text-xs font-medium text-danger">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            className="mt-px size-3.5 shrink-0"
            aria-hidden
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7.5v5M12 16h.01" />
          </svg>
          {error}
        </p>
      ) : (
        hint && <p className="text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}
