import { cn } from "@/lib/utils";

const BADGE_VARIANTS = {
  default: "bg-primary text-primary-foreground border-transparent",
  secondary: "bg-muted text-muted-foreground border-border/70",
  success: "bg-[#e7f6e9] text-[#1d6b34] border-[#cbead0]",
  warning: "bg-[#fff1e6] text-[#b44c16] border-[#f9d5bc]",
  danger: "bg-[#fdecea] text-[#b42318] border-[#f7cbc5]",
  info: "bg-[#f3f0ea] text-[#181411] border-[#e2dbd0]",
  ember: "bg-accent/15 text-[#c23a22] border-accent/25",
};

export function Badge({ className, variant = "default", ...props }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.default,
        className,
      )}
      {...props}
    />
  );
}
