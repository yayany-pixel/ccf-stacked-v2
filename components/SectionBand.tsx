import type { SectionConfig } from "@/lib/config";

export default function SectionBand({
  section,
  children
}: {
  section: SectionConfig;
  children: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 parallax-float">
        <div className={`absolute inset-0 ${section.overlayClass}`} />
        <div className="ccf-grain absolute inset-0" />
        <div className="absolute inset-x-0 top-0 h-16 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-20 to-transparent" />
      </div>

      <div className="relative">{children}</div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-surface-secondary shimmer-drift" />
    </section>
  );
}
