import type { ReactNode } from "react";

/** Original ink drawings for the Cobalt & Clay homepage. */
export type CeramicIllustrationKind =
  | "mug"
  | "wheel"
  | "handbuilding"
  | "date-night"
  | "lamp"
  | "glass"
  | "candle"
  | "paint"
  | "plant"
  | "kids"
  | "gift"
  | "studio"
  | "sprig"
  | "calendar"
  | "community";

type CeramicIllustrationProps = {
  kind: CeramicIllustrationKind;
  className?: string;
  decorative?: boolean;
  label?: string;
};

function Sprig({ transform = "" }: { transform?: string } = {}) {
  return (
    <g transform={transform}>
      <path d="M31 79C39 67 43 53 47 39C50 28 55 20 61 14" strokeWidth="1.65" />
      <g fill="currentColor" strokeWidth=".6">
        <path d="M38 66C27 65 25 57 25 51C34 53 39 58 38 66Z" />
        <path d="M42 55C47 46 55 44 61 45C58 53 51 57 42 55Z" />
        <path d="M46 43C37 42 34 35 35 28C43 31 47 36 46 43Z" />
        <path d="M50 32C55 24 62 23 68 24C65 31 58 35 50 32Z" />
        <path d="M55 22C50 16 52 10 56 6C60 12 60 17 55 22Z" />
        <path d="M34 73C41 65 48 65 54 67C49 74 42 76 34 73Z" />
      </g>
      <g strokeWidth=".7" opacity=".65">
        <path d="M28 55L36 63M45 53L56 48M39 33L45 40M54 30L63 26M38 72L48 69" stroke="var(--ceramic-paper, #fffdf7)" />
      </g>
    </g>
  );
}

function Mug() {
  return (
    <>
      <path d="M21 29C24 25 57 24 66 29L63 70C62 79 31 82 25 71L21 29Z" strokeWidth="2.1" />
      <path d="M22 29C28 34 58 35 65 29M24 34L27 69C29 77 54 78 61 72" strokeWidth="1" />
      <path d="M66 35C81 29 89 41 83 53C79 61 71 64 64 64M66 41C77 36 82 41 77 49C74 54 69 56 65 57" strokeWidth="2.15" />
      <Sprig transform="translate(20 35) scale(.42)" />
      <path d="M28 38L28 45M29 49L30 58M33 74C39 77 49 76 55 75M30 82C42 84 55 83 65 80" strokeWidth=".8" opacity=".65" />
      <path d="M35 19C31 15 39 12 36 8M49 18C44 13 52 10 49 5" strokeWidth="1.1" />
    </>
  );
}

function Wheel() {
  return (
    <>
      <path d="M29 35C28 42 31 49 35 54C38 58 61 59 66 53C70 48 72 41 71 35" strokeWidth="2.1" />
      <path d="M29 35C30 29 66 28 71 35C72 42 33 44 29 35Z" strokeWidth="1.8" />
      <path d="M34 35C41 32 60 32 66 35M32 44C40 48 61 47 69 43M34 49C42 52 58 52 67 49M39 56L37 61C41 65 61 65 64 61L61 57" strokeWidth="1" />
      <path d="M37 57C23 58 17 62 18 67C21 77 79 77 83 67C85 63 76 59 65 58M19 66C29 72 71 73 82 66M20 72C28 81 72 81 81 72" strokeWidth="1.8" />
      <path d="M38 78L36 87M63 78L65 87M30 87C41 89 60 89 71 86M23 57C20 53 24 50 27 48M77 47C82 49 85 52 82 56" strokeWidth="1.2" />
      <path d="M37 16C36 20 33 23 29 25M65 16C68 19 71 21 74 23M48 10L47 20" strokeWidth="1.4" />
      <path d="M33 68C40 70 54 71 65 69M26 73L28 76M31 75L34 78M68 76L70 73M73 76L76 73" strokeWidth=".75" opacity=".65" />
    </>
  );
}

function Handbuilding() {
  return (
    <>
      <path d="M27 57C30 51 69 50 73 57L70 75C67 82 33 82 29 75L27 57Z" strokeWidth="2" />
      <path d="M28 58C35 64 65 64 72 57M30 66C40 71 63 71 71 66M30 73C41 77 61 77 70 73" strokeWidth="1.2" />
      <path d="M15 37L25 34C30 32 35 32 41 35L51 40C55 42 54 46 50 46L36 42M21 46L33 51C37 53 46 54 47 58M14 37L10 47L18 52L24 48M82 22L72 28L65 39L56 44C52 47 54 51 58 50L70 45L77 36M84 30L81 43C80 48 77 52 72 55M82 22L90 29L85 36L79 33" strokeWidth="1.8" />
      <path d="M29 38L38 40M23 45L30 46M67 39L71 39M75 29L77 32M36 86C45 88 60 87 67 84M37 67L41 69M47 69L52 69M57 69L62 68" strokeWidth=".85" opacity=".75" />
      <path d="M46 19C42 15 37 15 33 18M45 25L35 26M53 14L54 23" strokeWidth="1.3" />
    </>
  );
}

function DateNight() {
  return (
    <>
      <path d="M22 25L43 33C42 42 40 51 34 55C28 59 20 55 18 49C15 42 19 32 22 25Z" strokeWidth="1.9" />
      <path d="M23 26C27 29 36 32 42 32M19 43C24 47 33 50 39 48M26 58L19 77M19 77C14 76 10 76 8 79C14 84 25 88 29 84C28 80 24 79 19 77Z" strokeWidth="1.5" />
      <path d="M59 32L79 24C83 31 88 42 84 49C81 56 74 57 68 53C62 49 60 41 59 32Z" strokeWidth="1.9" />
      <path d="M60 33C65 32 74 28 79 25M65 47C71 48 81 44 86 41M77 57L83 76M83 76C78 78 74 80 74 84C80 87 90 82 94 78C92 75 88 75 83 76Z" strokeWidth="1.5" />
      <g strokeWidth=".85" opacity=".8">
        <path d="M21 47L24 53M25 48L28 54M29 50L31 54M68 49L72 52M73 48L77 52M78 46L82 49M14 81L23 84M80 83L89 79" />
      </g>
      <path d="M50 11L50 22M38 16L43 23M63 15L57 22M49 31L48 35" strokeWidth="1.8" />
    </>
  );
}

function Lamp() {
  return (
    <>
      <path d="M44 15C43 10 47 7 51 8C56 9 58 14 54 17M43 18C47 20 54 20 58 18L59 25C56 29 44 29 41 25L43 18Z" strokeWidth="1.7" />
      <path d="M42 27C27 33 21 44 25 58C28 71 42 75 51 75C64 76 78 68 79 54C80 40 69 31 58 27" strokeWidth="2" />
      <path d="M45 29C38 42 38 61 45 74M55 28C63 43 65 60 56 74M26 43C40 48 66 49 77 43M25 58C40 62 66 63 77 57" strokeWidth=".85" />
      <path d="M50 34L55 44L65 49L56 55L51 66L46 55L36 50L45 44Z" strokeWidth="1.7" />
      <path d="M50 42L55 50L51 57L46 50Z" fill="currentColor" strokeWidth=".5" />
      <g strokeWidth=".8" fill="currentColor" fillOpacity=".22">
        <path d="M32 37L35 43L30 47L27 42ZM68 37L73 42L70 47L66 43ZM31 59L38 64L35 69L29 64ZM65 64L72 59L74 63L68 69Z" />
      </g>
      <path d="M41 76L41 81C45 85 58 85 62 81L60 76M44 84L40 88C44 92 62 92 65 88L60 84M17 37L13 34M85 38L90 34M16 59L11 61M86 61L91 63" strokeWidth="1.4" />
    </>
  );
}

function Glass() {
  return (
    <>
      <path d="M29 29C39 25 65 26 74 30L75 79C66 83 39 84 28 80L29 29Z" strokeWidth="2.05" />
      <path d="M33 32C42 30 63 30 70 33L71 76C60 79 43 79 32 77L33 32Z" strokeWidth=".8" />
      <path d="M36 69C44 64 50 55 55 44M42 63C36 64 34 60 34 56C40 56 43 59 42 63ZM48 56C48 49 42 47 38 48C39 54 43 57 48 56ZM52 50C53 43 61 42 65 43C63 50 57 52 52 50ZM46 60C51 55 59 56 62 59C57 64 51 64 46 60Z" strokeWidth="1.1" fill="currentColor" fillOpacity=".8" />
      <path d="M39 28L45 13C46 9 54 9 56 13L64 28M41 26L47 15C48 12 51 12 53 15L60 26" strokeWidth="1.15" />
      <path d="M15 48L20 49M81 47L87 45M16 66L21 64M81 65L85 68M33 35L36 37M64 71L68 73M61 36L66 38M36 71L39 74M61 82L65 85" strokeWidth="1.2" />
    </>
  );
}

function Candle() {
  return (
    <>
      <path d="M29 44C31 38 66 37 71 43L69 78C67 86 34 86 31 78L29 44Z" strokeWidth="2" />
      <path d="M30 43C35 49 64 50 70 43M33 47L35 77C40 82 60 81 65 77M50 41L50 31" strokeWidth="1.05" />
      <path d="M50 32C39 27 44 18 50 10C50 18 59 20 57 27C56 31 53 33 50 32Z" strokeWidth="1.6" />
      <path d="M50 29C46 26 48 22 50 20C53 24 54 27 50 29Z" fill="currentColor" strokeWidth=".6" />
      <Sprig transform="translate(28 50) scale(.35)" />
      <path d="M33 24L28 20M67 22L72 18M31 34L24 33M67 32L75 30M25 85C36 89 64 91 77 85" strokeWidth="1.2" />
      <path d="M34 51L34 61M35 65L36 72M58 80L64 78" strokeWidth=".7" opacity=".65" />
    </>
  );
}

function Paint() {
  return (
    <>
      <path d="M35 38C18 36 12 47 13 60C15 77 29 87 48 85C56 84 60 80 58 75C57 71 51 70 53 66C56 60 68 66 72 58C78 46 58 39 35 38Z" strokeWidth="1.9" />
      <path d="M20 60C23 66 28 67 30 64C32 61 29 57 26 55C22 52 18 55 20 60ZM32 72C34 76 39 77 41 75C44 71 41 67 37 66C33 66 30 68 32 72Z" strokeWidth="1" fill="currentColor" fillOpacity=".75" />
      <path d="M26 44C21 45 19 48 21 51M36 45C31 43 29 47 31 50M46 46C42 44 39 47 41 51M17 67C21 76 31 81 41 81" strokeWidth="1.15" />
      <path d="M80 12C83 10 87 12 84 16L60 48L54 44L80 12Z" strokeWidth="1.75" />
      <path d="M56 43L48 52L54 57L61 48M48 52C40 54 47 61 36 64C47 68 56 65 54 57" strokeWidth="1.6" />
      <path d="M46 61C49 59 48 57 49 55M58 44L81 15M52 49L56 53" strokeWidth=".8" />
    </>
  );
}

function Plant() {
  return (
    <>
      <path d="M43 65C49 59 49 53 44 46C39 38 42 33 48 27M49 64C55 57 52 49 47 43M47 43C55 43 61 39 63 34M44 38C37 42 31 39 28 34" strokeWidth="2" />
      <path d="M26 30C20 29 18 24 23 21C22 16 31 14 35 17C38 10 48 11 51 16C59 12 66 17 64 23C73 23 76 29 71 33C73 39 62 42 57 36C51 41 42 37 42 33C35 37 29 34 26 30Z" strokeWidth="1.6" />
      <path d="M26 24C30 21 34 22 36 25M38 19C42 17 47 18 49 21M55 24C61 22 66 26 66 29M34 30C37 28 41 28 44 30M51 32C54 29 58 30 60 32" strokeWidth="1" />
      <path d="M27 65C31 60 68 60 74 65L70 81C64 87 36 87 31 81L27 65ZM28 65C37 70 65 70 73 65M35 84L34 89M66 84L67 89" strokeWidth="1.8" />
      <path d="M34 74C44 78 59 78 68 74M40 80L43 81M49 81L52 81M58 81L61 80M21 91C34 93 66 93 79 90" strokeWidth=".8" opacity=".7" />
      <path d="M23 19L25 17M28 15L30 14M57 17L60 18M69 27L72 29M23 27L25 29" strokeWidth="2.2" opacity=".65" />
    </>
  );
}

function Kids() {
  return (
    <>
      <path d="M26 47C24 28 37 18 51 19C67 18 78 29 75 48C83 46 84 58 75 59C70 81 35 83 27 60C17 60 19 48 26 47Z" strokeWidth="1.9" />
      <path d="M27 42C34 41 33 31 36 29C38 37 43 36 47 30C50 36 59 36 60 28C63 35 69 40 75 40M34 24C28 19 26 24 27 29M63 22C67 15 75 20 72 27" strokeWidth="1.6" />
      <path d="M36 48L36 51M64 48L64 51" strokeWidth="2.8" />
      <path d="M47 53L45 58L50 59M38 64C43 71 58 71 63 62M33 58L36 59M64 58L68 57" strokeWidth="1.4" />
      <path d="M19 75L23 83M15 81L26 78M81 19L85 27M78 25L88 21M45 10L47 14M8 41L13 43M86 66L91 65" strokeWidth="1.4" />
      <path d="M30 83C39 91 65 90 73 81" strokeWidth="1.1" opacity=".65" />
    </>
  );
}

function Gift() {
  return (
    <>
      <path d="M23 41C36 38 65 38 78 40L78 51C61 54 40 54 22 52L23 41ZM26 53L28 82C41 86 62 85 74 81L75 52" strokeWidth="1.9" />
      <path d="M43 40L45 84M55 40L56 84M22 47C39 49 63 49 78 46" strokeWidth="1.1" />
      <path d="M49 39C39 38 25 36 27 26C29 17 45 23 49 39ZM50 39C50 29 58 18 66 22C77 29 61 37 50 39Z" strokeWidth="1.7" />
      <path d="M32 27C37 27 43 32 46 36M55 35C60 32 64 27 63 25M47 40C42 45 37 48 33 45M52 40C57 46 63 48 66 45" strokeWidth=".9" />
      <Sprig transform="translate(45 59) scale(.25)" />
      <path d="M30 58L31 69M31 73L32 79M17 87C32 90 66 91 81 85M15 31L11 27M82 28L88 24M48 15L47 9" strokeWidth=".95" />
    </>
  );
}

function Studio() {
  return (
    <>
      <path d="M23 48L49 25L75 47M28 45L28 78L72 78L72 45M19 49L49 21L80 48" strokeWidth="1.8" />
      <path d="M38 77L38 57L50 57L50 78M58 53L66 53L66 63L58 63ZM44 38L53 38L53 47L44 47ZM62 31L62 21L70 21L70 38" strokeWidth="1.3" />
      <path d="M44 39L44 46M49 39L49 46M59 58L65 58M61 54L61 62M48 67L48 68M33 49L33 70M55 70L55 76M18 82C35 79 64 82 81 79M10 88C31 83 68 89 91 84" strokeWidth=".8" opacity=".8" />
      <path d="M64 15C59 10 70 9 66 4M72 14C68 10 77 8 75 3" strokeWidth="1.1" />
      <Sprig transform="translate(-2 52) scale(.36)" />
      <Sprig transform="translate(65 52) scale(.35)" />
      <path d="M9 81L8 75M88 78L91 71M37 30L40 28M31 35L34 32M56 29L59 32M62 35L66 38M70 41L74 44" strokeWidth="1" />
    </>
  );
}

function Calendar() {
  return (
    <>
      <path d="M24 27C38 24 67 25 77 28L74 79C60 82 37 81 22 78L24 27Z" strokeWidth="1.9" />
      <path d="M23 38C38 40 61 40 76 39M29 44L68 44L66 70L28 69L29 44ZM41 44L40 69M55 45L54 70M28 56L67 57" strokeWidth="1.05" />
      <path d="M35 17L34 31M64 17L63 32" strokeWidth="2.4" />
      <path d="M44 60L48 64L58 52" strokeWidth="2.4" />
      <path d="M30 75C43 77 60 77 69 75M18 83C33 88 62 88 78 84M83 37L88 34M83 48L90 49M13 24L18 27" strokeWidth="1" />
    </>
  );
}

function Community() {
  return (
    <>
      <path d="M43 27C42 17 57 15 59 26C62 31 56 38 51 38C45 38 40 33 43 27ZM30 71C31 53 37 44 45 42M57 42C67 45 72 55 73 71" strokeWidth="1.7" />
      <path d="M20 40C18 32 29 27 33 35C36 39 33 45 28 47C23 48 19 44 20 40ZM11 74C11 60 16 52 22 50M33 50C36 52 38 56 39 60M70 36C73 27 84 31 83 40C85 44 79 49 74 47C69 46 67 40 70 36ZM65 60C67 54 70 51 73 50M82 50C89 55 92 64 91 75" strokeWidth="1.6" />
      <path d="M40 68C46 65 58 65 63 68L61 82C56 86 45 85 42 81L40 68ZM41 68C47 72 56 72 63 68M47 44L51 49L56 44M17 78L28 79M76 79L86 77" strokeWidth="1.2" />
      <path d="M37 13L34 8M65 13L70 8M50 9L50 4M25 85C37 90 65 91 80 85" strokeWidth="1.1" />
    </>
  );
}

const drawings: Record<CeramicIllustrationKind, () => ReactNode> = {
  mug: Mug,
  wheel: Wheel,
  handbuilding: Handbuilding,
  "date-night": DateNight,
  lamp: Lamp,
  glass: Glass,
  candle: Candle,
  paint: Paint,
  plant: Plant,
  kids: Kids,
  gift: Gift,
  studio: Studio,
  sprig: Sprig,
  calendar: Calendar,
  community: Community,
};

export default function CeramicIllustration({
  kind,
  className,
  decorative = true,
  label,
}: CeramicIllustrationProps) {
  const Drawing = drawings[kind];
  return (
    <svg
      className={className}
      width="100"
      height="100"
      viewBox="0 0 100 100"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : label || kind.replaceAll("-", " ")}
      role={decorative ? undefined : "img"}
      focusable="false"
    >
      <g opacity=".95"><Drawing /></g>
      <g strokeWidth=".55" opacity=".42" transform="translate(.65 -.45)"><Drawing /></g>
    </svg>
  );
}
