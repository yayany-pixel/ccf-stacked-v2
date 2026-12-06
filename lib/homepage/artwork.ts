import type { HomepageActivity } from "./types";

/** Homepage-specific imagery, separate from the workshop's main photograph. */
export type WorkshopArtwork = {
  path: string;
  alt: string;
  width: number;
  height: number;
  disclosure?: { label: string; details: string };
};

const art = (name: string, subject: string): WorkshopArtwork => ({
  path: `/images/cobalt-clay/${name}.webp`,
  width: 1000,
  height: 750,
  alt: `Creative inspiration: ${subject}. AI-created concept image.`,
});

export function workshopArtwork(activity: HomepageActivity): WorkshopArtwork | null {
  const key = activity.key.replace(/^(chicago|eugene|online)-/, "");
  if (key === "kids-wheel-throwing" && activity.image) return {
    ...activity.image,
    disclosure: { label: "Class illustration", details: "AI-generated illustration of a child shaping clay on a pottery wheel." },
  };
  if (/turkish-lamp/.test(key)) return art("mosaic-lamp", "a blue and white glass mosaic lamp");
  if (/cat-vase/.test(key)) return art("cat-vase", "a handbuilt cat vase with cobalt details");
  if (/cauldron/.test(key)) return art("cauldron", "a white ceramic cauldron with blue botanical brushwork");
  if (/matcha/.test(key)) return art("matcha", "a handmade matcha bowl with a pouring spout");
  if (/mug-and-bowl/.test(key)) return art("mug-bowl", "a handmade mug and bowl with cobalt leaves");
  if (/date-night-wheel|date-night-handbuilding/.test(key)) return art("date-night", "two handmade blue and white cups");
  if (key === "wheel-vase") return art("wheel-vase-in-progress", "a potter shaping the neck of an unfinished clay vase on a spinning pottery wheel");
  if (key === "make-and-paint-wheel") return art("make-and-paint-wheel-inverted", "a brush applying cobalt slip to an upside-down porcelain bowl spinning on a pottery wheel");
  if (/beginner-wheel|^open-studio$/.test(key)) return art("wheel", "a handmade bowl on a pottery wheel");
  if (/cup-creations/.test(key)) return art("cup-wheel", "an unglazed clay cup on a pottery wheel");
  if (/glass-fusion/.test(key)) return art("glass", "a translucent glass panel with blue botanical shapes");
  if (/wine-glass/.test(key)) return art("wine-glass", "a clear wine glass painted with cobalt leaves");
  if (/^mosaic$/.test(key)) return art("mosaic", "small blue and white mosaic tiles");
  if (key === "date-night-candle") return {
    path: "/images/classes/date-night-candle-acuity-refined.webp",
    alt: "Two guests sitting together behind handmade candles at a workshop table",
    width: 1120,
    height: 700,
    disclosure: {
      label: "Acuity photo",
      details: "Acuity booking photo, reframed with AI for this card.",
    },
  };
  if (key === "candle") return art("candle", "a candle in a blue and white ceramic vessel");
  if (key === "ghost") return art("ghost-pottery", "three handbuilt clay ghosts with carved faces and tiny hats");
  if (/bonsai/.test(key)) return art("bonsai", "a small green bonsai in a blue and white pot");
  if (key === "terrarium" || key === "date-night-terrarium") return {
    path: "/images/classes/date-night-terrarium-acuity-refined.webp",
    alt: key === "terrarium"
      ? "Hands arranging plants and moss in glass terrariums on a workshop table"
      : "Workshop guests arranging plants and moss in glass terrariums at a shared table",
    width: 1120,
    height: 700,
    disclosure: {
      label: "Acuity photo",
      details: "Acuity booking photo, reframed and refined with AI for this card.",
    },
  };
  if (/paint-pottery/.test(key)) return art("painting", "a white ceramic plate painted with cobalt leaves");
  if (/watercolor/.test(key)) return art("watercolor", "a cobalt botanical watercolor on paper");
  if (/mushroom/.test(key)) return art("mushroom", "handbuilt ceramic mushrooms with blue botanical details");
  if (key === "clay-pumpkin") return art("pumpkin", "a white ceramic pumpkin lantern with cobalt decoration");
  if (key === "charcuterie-board") return art("charcuterie-divided-platter", "a divided handbuilt clay platter with a small dip bowl and cobalt brush marks");
  if (/^soap$/.test(key)) return art("soap", "handmade soap bars on a blue and white dish");
  return null;
}

/** A varied opening shelf; catalog priorities still order the rest of the list. */
const featuredSlugs = ["mug-and-bowl", "date-night-wheel", "turkish-lamp", "glass-fusion", "beginner-wheel", "kids-wheel-throwing", "cup-creations", "cat-vase", "candle", "bonsai", "cauldron", "matcha-bowl", "terrarium", "date-night-terrarium"];
export function studioPickRank(activity: HomepageActivity): number {
  const index = featuredSlugs.indexOf(activity.key.replace(/^(chicago|eugene)-/, ""));
  return index < 0 ? 1000 + activity.priority : index;
}

export function workshopCategory(activity: HomepageActivity): string {
  if (activity.mode === "online") return "Live online";
  if (/date night/i.test(activity.title)) return "Time for two";
  if (/lamp|mosaic/i.test(activity.title)) return "Mosaics";
  if (/glass/i.test(activity.title)) return "Glass art";
  if (/bonsai|terrarium/i.test(activity.title)) return "A little green";
  if (/candle making/i.test(activity.title)) return "Candle making";
  if (/painting|watercolor|paint your/i.test(activity.title)) return "Paint & play";
  if (/wheel/i.test(activity.title)) return "On the wheel";
  if (/soap/i.test(activity.title)) return "Handmade essentials";
  return "Handbuilding";
}
