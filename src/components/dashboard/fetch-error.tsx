import { Button } from "@/components/ui/button";

interface FetchErrorProps {
  error: unknown;
  retry: () => void;
}

function messageOf(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return "Something went wrong while loading this data.";
}

/**
 * Compact inline failure state for dashboard data panels (session-level
 * 401s never reach this — useProtectedFetch ends the session first).
 */
export function FetchError({ error, retry }: FetchErrorProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-3 rounded-2xl border border-danger/40 bg-danger/5 p-5"
    >
      <div>
        <p className="text-sm font-semibold text-danger">Couldn’t load this data</p>
        <p className="mt-1 text-sm text-muted-foreground">{messageOf(error)}</p>
      </div>
      <Button variant="outline" size="sm" onClick={retry}>
        Try again
      </Button>
    </div>
  );
}
