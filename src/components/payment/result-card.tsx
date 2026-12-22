
import { Button } from "@/components/ui/button";

interface ResultAction {
  label: string;
  href: string;
}

interface ResultCardProps {
  emoji: string;
  title: string;
  description: string;
  primary: ResultAction;
  secondary?: ResultAction;
  note?: string;
}

export function ResultCard({
  emoji,
  title,
  description,
  primary,
  secondary,
  note,
}: ResultCardProps) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 rounded-2xl border border-border bg-surface px-6 py-12 text-center shadow-sm">
      <span
        aria-hidden="true"
        className="grid size-16 place-items-center rounded-2xl bg-muted text-3xl"
      >
        {emoji}
      </span>

      <h1 className="text-2xl font-semibold tracking-tight text-heading">
        {title}
      </h1>

      <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>

      <div className="flex w-full flex-col justify-center gap-2.5 pt-2 sm:flex-row">
        <Button href={primary.href} variant="primary" size="md">
          {primary.label}
        </Button>

        {secondary && (
          <Button href={secondary.href} variant="outline" size="md">
            {secondary.label}
          </Button>
        )}
      </div>

      {note && (
        <p className="mt-2 max-w-md rounded-xl border border-border bg-background px-4 py-3 text-xs leading-relaxed text-muted-foreground">
          {note}
        </p>
      )}
    </div>
  );
}
