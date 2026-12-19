import { failingPasswordRules, passwordIsValid } from "@/lib/password";

interface PasswordFeedbackProps {
  value: string;
}

/**
 * Inline password feedback rendered directly under the input (sibling of
 * FormField, so it owns its own icons/colors):
 *
 * - non-empty value failing a rule → the failing rules listed as errors
 * - value satisfying every rule    → a single green confirmation line
 * - empty value                    → nothing (empty-state errors still
 *   come from FormField's error slot)
 *
 * Theme tokens only — no hardcoded colors.
 */
export function PasswordFeedback({ value }: PasswordFeedbackProps) {
  if (!value) return null;

  if (!passwordIsValid(value)) {
    const failing = failingPasswordRules(value);
    return (
      <ul
        aria-live="polite"
        className="flex flex-col gap-1 text-xs font-medium text-danger"
      >
        {failing.map((rule) => (
          <li key={rule.label} className="flex items-start gap-1.5">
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
              <path d="M15 9l-6 6M9 9l6 6" />
            </svg>
            {rule.label}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <p className="flex items-center gap-1.5 text-xs font-medium text-primary">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-3.5 shrink-0"
        aria-hidden
      >
        <circle cx="12" cy="12" r="9" />
        <path d="m8.4 12.3 2.4 2.4 4.8-5.1" />
      </svg>
      Password meets all requirements.
    </p>
  );
}
