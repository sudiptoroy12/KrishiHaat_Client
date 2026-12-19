import Link from "next/link";
import { cn } from "@/lib/utils";

type ButtonVariant =
  | "primary"
  | "secondary"
  | "accent"
  | "outline"
  | "ghost"
  | "contrast"
  | "danger";
type ButtonSize = "sm" | "md" | "lg";

/* All colors come from the centralized theme tokens (globals.css).
   Filled light-mode buttons use --primary-hover (#64734B): white on the
   mid-tone olive #75845B is only 4.03:1 (approved a11y decision). */
const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-primary-hover text-primary-foreground hover:opacity-90 focus-visible:ring-primary " +
    "dark:bg-primary dark:text-primary-foreground",
  secondary:
    "bg-secondary text-secondary-foreground hover:opacity-90 focus-visible:ring-primary " +
    "dark:bg-primary/15 dark:text-primary-ink",
  accent:
    "bg-accent text-accent-foreground hover:opacity-90 focus-visible:ring-accent",
  outline:
    "border border-primary text-primary-ink hover:bg-primary-hover hover:text-primary-foreground " +
    "dark:hover:bg-primary focus-visible:ring-primary",
  ghost: "text-heading hover:bg-muted focus-visible:ring-primary",
  /* For use on pistachio (--secondary/--primary) bands: uses the band's own
     foreground token so contrast holds in both themes. */
  contrast:
    "border border-secondary-foreground/40 text-secondary-foreground hover:bg-secondary-foreground/10 focus-visible:ring-secondary-foreground",
  danger:
    "bg-danger text-danger-foreground hover:opacity-90 focus-visible:ring-danger",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-base",
};

const baseClasses =
  "inline-flex items-center justify-center gap-2 rounded-lg font-semibold " +
  "transition-[opacity,background-color,color,border-color] duration-200 " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background " +
  "disabled:pointer-events-none disabled:opacity-50";

interface ButtonOwnProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children?: React.ReactNode;
}

/** Renders a real <button>. */
type NativeButtonProps = ButtonOwnProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof ButtonOwnProps>;

/** Renders a client-side <Link> with identical styling. */
type LinkButtonProps = ButtonOwnProps & {
  href: string;
};

type ButtonProps = NativeButtonProps | LinkButtonProps;

/**
 * The single button style used across the site (consistent look everywhere).
 * Pass `href` to get a link that looks and behaves like a button.
 */
export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonProps) {
  const classes = cn(
    baseClasses,
    variantClasses[variant],
    sizeClasses[size],
    className
  );

  if ("href" in props && props.href !== undefined) {
    const { href, ...linkProps } = props as LinkButtonProps;
    return (
      <Link href={href} className={classes} {...linkProps}>
        {children}
      </Link>
    );
  }

  const { type = "button", ...buttonProps } =
    props as Omit<NativeButtonProps, "href">;

  return (
    <button type={type} className={classes} {...buttonProps}>
      {children}
    </button>
  );
}
