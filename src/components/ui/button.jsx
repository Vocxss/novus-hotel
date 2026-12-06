import { cn } from "@/lib/utils";

const VARIANTS = {
  default: "bg-primary text-primary-foreground hover:bg-black/85",
  outline:
    "border border-border bg-card text-foreground hover:border-foreground/40 hover:bg-muted/50",
  secondary: "bg-muted text-foreground hover:bg-muted/80",
  ghost: "text-foreground hover:bg-muted",
  destructive: "bg-destructive/10 text-destructive hover:bg-destructive/20",
  accent: "bg-accent/15 text-[#b53720] hover:bg-accent/25",
};

const SIZES = {
  default: "h-10 px-5 text-sm",
  sm: "h-8 px-3.5 text-xs",
  lg: "h-11 px-6 text-sm",
  icon: "size-9",
};

export function Button({
  className,
  variant = "default",
  size = "default",
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap transition-all duration-150 outline-none focus-visible:ring-2 focus-visible:ring-foreground/25 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
        VARIANTS[variant] || VARIANTS.default,
        SIZES[size] || SIZES.default,
        className,
      )}
      {...props}
    />
  );
}
