import { cn } from "@/lib/utils";

export default function TagPill({
  children,
  subtle
}: {
  children: React.ReactNode;
  subtle?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-semibold tracking-wide transition-all",
        subtle
          ? "border-border bg-surface-secondary text-accent hover:bg-surface-secondary"
          : "border-border bg-surface-secondary text-accent hover:bg-surface-secondary shadow-sm shadow-soft"
      )}
    >
      {children}
    </span>
  );
}
