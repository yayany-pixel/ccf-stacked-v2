import CeramicIllustration, { type CeramicIllustrationKind } from "@/components/homepage/CeramicIllustration";

const symbols: Record<string, CeramicIllustrationKind> = {
  "🏺": "wheel", "🎨": "paint", "🕯️": "candle", "🌱": "plant", "🌿": "plant", "💡": "lamp", "🪴": "plant",
  "🥂": "date-night", "🍷": "date-night", "💕": "date-night", "💖": "date-night", "👥": "community", "🎉": "community",
  "🎂": "gift", "🎁": "gift", "📝": "calendar", "📬": "calendar", "📅": "calendar", "📱": "calendar", "📸": "studio",
  "🪟": "glass", "🧩": "glass", "👰": "community", "🎈": "gift", "🎶": "community", "🔒": "studio", "🎯": "sprig",
};
export default function StudioSymbol({ symbol }: { symbol: string }) {
  return <span className="studio-symbol"><CeramicIllustration kind={symbols[symbol] ?? "sprig"} /></span>;
}
