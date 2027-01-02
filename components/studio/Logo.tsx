import { ICONS, LOGO, type IconName } from "@/lib/studio/pixels";

/** Yellow and blue make green. These are the only colours the logo may take. */
export const INK = { yellow: "#ffc629", blue: "#2f6be6", green: "#2f5325", ink: "#15141a", paper: "#ffffff" } as const;

/** Two dinosaurs sharing one wheel. `square` is the size of one logo square in CSS pixels; whole numbers stay crisp. */
export function Logo({ square = 1, left = INK.yellow, right = INK.blue, pot = INK.green, line = INK.ink, wheel = INK.paper, className, title }: {
  square?: number; left?: string; right?: string; pot?: string; line?: string; wheel?: string; className?: string; title?: string;
}) {
  return (
    <svg className={className} viewBox={`0 0 ${LOGO.width} ${LOGO.height}`} width={LOGO.width * square} height={LOGO.height * square}
      shapeRendering="crispEdges" role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <path fill={left} d={LOGO.left} /><path fill={right} d={LOGO.right} />
      <path fill={pot} d={LOGO.pot} data-part="pot" /><path fill={wheel} d={LOGO.wheel} />
      <path fill={line} d={LOGO.line} />
    </svg>
  );
}

export function Icon({ name, size = 32, line = "currentColor", className }: { name: IconName; size?: number; line?: string; className?: string }) {
  const [ink, yellow, blue] = ICONS[name];
  return (
    <svg className={className} viewBox="0 0 16 16" width={size} height={size} shapeRendering="crispEdges" aria-hidden="true">
      {yellow && <path fill={INK.yellow} d={yellow} />}{blue && <path fill={INK.blue} d={blue} />}<path fill={line} d={ink} />
    </svg>
  );
}
