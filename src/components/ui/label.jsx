import { cn } from "@/lib/utils";

export function Label({ className, htmlFor, children, ...props }) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn(
        "text-xs font-medium text-foreground/90 select-none",
        className,
      )}
      {...props}
    >
      {children}
    </label>
  );
}
