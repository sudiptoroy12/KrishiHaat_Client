/**
 * Password rules shared by /login and /register (UI-only validation —
 * the real check happens server-side once Better Auth is connected).
 *
 * Requirement: at least 6 characters, at least one uppercase letter and
 * at least one lowercase letter. Failing rules are listed as inline
 * errors directly under the password field.
 */
export interface PasswordRule {
  test: (value: string) => boolean;
  label: string;
}

export const PASSWORD_RULES: readonly PasswordRule[] = [
  { test: (v) => v.length >= 6, label: "At least 6 characters" },
  { test: (v) => /[A-Z]/.test(v), label: "One uppercase letter" },
  { test: (v) => /[a-z]/.test(v), label: "One lowercase letter" },
];

/** The rules a value has not satisfied yet (rendered as inline errors). */
export function failingPasswordRules(value: string): PasswordRule[] {
  return PASSWORD_RULES.filter((rule) => !rule.test(value));
}

/** True when the value satisfies every rule. */
export function passwordIsValid(value: string): boolean {
  return PASSWORD_RULES.every((rule) => rule.test(value));
}
