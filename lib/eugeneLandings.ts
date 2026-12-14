import type { Metadata } from "next";
import { EUGENE_WORKSHOPS } from "./eugeneWorkshopRoutes";
import { EUGENE_SPECIALTY_LANDINGS } from "./eugeneSpecialtyLandings";
import { EUGENE_STUDIO_LANDINGS } from "./eugeneStudioLandings";
import { DATE_NIGHT_PHOTOS, FACE_MUGS_COVER, FIRST_POTTERY_PHOTOS, WHEEL_VASE_PHOTOS } from "./workshopPhotos";

type Card = { title: string; description: string; slug: string };
type Photo = { path: string; alt: string; focalPosition?: string };
export type EugeneLanding = {
  heading: string;
  title: string;
  description: string;
  photo: Photo;
  section: string;
  details: string[];
  appointment?: number;
  action?: { href: string; label: string };
  admission?: string;
  inquiry?: string;
  cards?: Card[];
};

const wheelPhoto = FIRST_POTTERY_PHOTOS.eugene;
const handbuildingPhoto = {
  path: "/images/classes/approved-23-oFSphW-833640afcace.webp",
  alt: "A participant handbuilding pottery at a clay-covered studio table",
};
const handbuiltVasePhoto = {
  path: "/images/classes/handbuilt-vase-making-eugene-cover.webp",
  alt: "Handbuilt clay vases with sculpted surfaces",
};
const mugAndBowl = { title: "Ceramic Mug and a Bowl", description: "Shape a mug and bowl by hand. An instructor guides you through forming each piece and adding your own details.", slug: "mug-and-bowl" };
const cup = { title: "Cup Creations", description: "Start with a simple cup and practice keeping its walls even as the wheel turns.", slug: "cup-creations" };
const matcha = { title: "Make a Matcha Bowl", description: "Try shaping a broad bowl with a curve that leaves room for a whisk.", slug: "matcha-bowl" };
const groupOptions = [
  { title: "Handbuilding pottery", description: "Work around a table shaping mugs, bowls, or small sculptures. Ask which projects fit your group and the length of your event.", slug: "handbuilding" },
  { title: "Pottery wheel throwing", description: "Give first-time potters a guided introduction. Ask how many wheels are available and whether your group will need rotations.", slug: "beginner-wheel" },
];

export const EUGENE_LANDINGS: Readonly<Record<string, EugeneLanding>> = {
  ...EUGENE_SPECIALTY_LANDINGS,
  ...EUGENE_STUDIO_LANDINGS,
  "beginner-wheel": {
    heading: "Beginner Wheel Throwing in Eugene",
    title: "Beginner Wheel Throwing Classes in Eugene, OR",
    description: "Try the pottery wheel at Color Cocktail Factory in Eugene. Choose Cup Creations, a matcha bowl, or a small vase and check dates in Pacific Time.",
    photo: wheelPhoto,
    section: "Choose your first wheel project",
    details: [
      "Start by learning how to center the clay, open it, and bring up the walls while the wheel turns. Your instructor demonstrates the steps and helps you adjust your hands and speed as you practice.",
      "A cup is a way to practice lifting straight walls, a matcha bowl lets you practice a wider curve, and the vase workshop introduces shaping a narrower opening. All three classes welcome first-timers.",
      "Wear clothes you can get clay on and tie back long hair. Check the individual listing for finishing options and pickup. A first class is time to practice, and a finished piece depends on what you make.",
    ],
    cards: [cup, matcha, { title: "Vase Making on the Wheel", description: "Try throwing a small vase and shaping its opening.", slug: "wheel-vase" }],
  },
  handbuilding: {
    heading: "Handbuilding Pottery Classes in Eugene",
    title: "Handbuilding Pottery Classes in Eugene, OR",
    description: "Make mugs, vases, planters, or birdhouses by hand at Color Cocktail Factory in Eugene. Browse beginner pottery classes and local booking times.",
    photo: handbuildingPhoto,
    section: "Pick a project to build at the table",
    details: [
      "Handbuilding starts with clay on a worktable. Depending on your project, your instructor can show you how to pinch an opening, join pieces, or build a shape using flattened clay.",
      "Choose a project based on what you want to make. A mug and bowl give you practice with everyday shapes. A planter or birdhouse gives you more room to experiment with texture and sculpture.",
      "Each listing explains which materials and finishing options apply. For pieces left at the studio, confirm pickup timing before you leave.",
    ],
    cards: [
      mugAndBowl,
      { title: "Handbuilt Vase Making", description: "Shape a small vase by hand and bring an idea for its outline or texture.", slug: "handbuilt-vase" },
      { title: "Ceramic Hanging Planter", description: "Sculpt a horse, another animal, or an original character from clay.", slug: "ceramic-horse-planter" },
      { title: "Clay Birdhouse", description: "Build and paint a ceramic birdhouse in the same workshop.", slug: "clay-birdhouse" },
      { title: "Cat Vase", description: "Shape a clay vase with a cat face and ears.", slug: "cat-vase" },
      { title: "Duck Soap Holder", description: "Sculpt a duck that doubles as a soap dish.", slug: "duck-soap-holder" },
      { title: "Mushroom Pottery", description: "Shape a clay piece with mushroom details using pinch, coil, and sculpting techniques.", slug: "mushroom-pottery" },
      { title: "Charcuterie Board", description: "Shape and paint a ceramic serving board.", slug: "charcuterie-board" },
      { title: "Clay Cauldron", description: "Make a small porcelain cauldron and leave it with the studio for clear glazing.", slug: "cauldron-pottery" },
    ],
  },
  "face-mugs": {
    heading: "Date Night Face Mugs in Eugene",
    title: "Date Night Face Mug Pottery Class in Eugene, OR",
    description: "Sculpt a clay face mug together in a guided two-hour pottery date night at Color Cocktail Factory in Eugene. Check availability in Pacific Time.",
    photo: FACE_MUGS_COVER,
    appointment: EUGENE_WORKSHOPS["face-mugs"].id,
    section: "Make one mug together",
    details: [
      "You and your partner share a clay project for this two-hour workshop. Build the mug by hand, then give it a face with expressive eyebrows, exaggerated features, or a character you invent together.",
      "Your instructor helps with shaping and attaching the details, so you can focus on making a face you both like. Previous pottery experience is unnecessary.",
      "Check the booking listing for ticket and finishing details. If you want to use the mug for drinks, ask the studio about food-safe finishing and when you can pick it up.",
    ],
    cards: [{ title: "More Eugene date nights", description: "Compare handbuilding for two with wheel throwing, watercolor, and plant workshops.", slug: "date-night" }],
  },
  "ceramic-horse-planter": {
    heading: "Ceramic Hanging Planter Workshop in Eugene",
    title: "Ceramic Horse & Hanging Planter Class in Eugene, OR",
    description: "Handbuild a ceramic hanging planter in Eugene, Oregon. Sculpt a horse or another character with step-by-step guidance in this beginner pottery class.",
    photo: { path: "/images/classes/ceramic-horse-planter-f4a57bca384b.webp", alt: "A hand-sculpted ceramic horse planter" },
    appointment: EUGENE_WORKSHOPS["ceramic-horse-planter"].id,
    section: "Give a hanging planter a personality",
    details: [
      "Shape a clay container and turn it into a horse, another animal, or a character of your own. Add features or texture while leaving room for the plant.",
      "The instructor guides you through handbuilding and helps with joining the sculpted details. The session runs about 90 minutes and welcomes beginners.",
      "Tell your instructor how you plan to hang or use your planter. Ask about firing, glazing, and pickup so you know when it will be ready.",
    ],
    cards: [{ title: "More Eugene handbuilding classes", description: "Explore ceramic mugs, mini vases, and birdhouses.", slug: "handbuilding" }],
  },
  "saturday-watercolor-club": {
    heading: "Saturday Watercolor Club in Eugene",
    title: "Saturday Watercolor Club in Eugene, OR",
    description: "Join Yahya and Feeroozeh for beginner-friendly Saturday watercolor classes in Eugene. Practice color mixing, washes, and layering with a new painting.",
    photo: { path: "/images/classes/eugene-watercolor-club-74a3306e083a.webp", alt: "Artwork for the Eugene Saturday Watercolor Club" },
    appointment: EUGENE_WORKSHOPS["saturday-watercolor-club"].id,
    section: "Paint alongside two instructors",
    details: [
      "Join the group at the Eugene studio for a 90-minute watercolor session. Feeroozeh demonstrates live on screen, while Yahya works with painters in person.",
      "The club paints a new subject every other Saturday. Practice mixing color, laying down a wash, and building up layers as you work toward a painting to take home.",
      "Beginners can start with the session that fits their schedule. Open the Eugene booking calendar for the next dates and the current class listing.",
    ],
    cards: [{ title: "Watercolor Date Night for Two", description: "Paint side by side with guided instruction in a separate Eugene workshop.", slug: "date-night-watercolor" }],
  },
  "handbuilt-vase": {
    heading: "Handbuilt Vase Making in Eugene",
    title: "Handbuilt Vase Pottery Class in Eugene, OR",
    description: "Build a mini ceramic vase without a wheel at Color Cocktail Factory in Eugene. Bring an idea for your shape and learn beginner handbuilding techniques.",
    photo: handbuiltVasePhoto,
    appointment: EUGENE_WORKSHOPS["handbuilt-vase"].id,
    section: "Build the vase from clay at the table",
    details: [
      "Bring an idea for a flat-sided vase, a rounded belly, or another small shape. Your instructor will help you decide how to build it by hand and join the pieces.",
      "The 90-minute beginner workshop includes up to two pounds of clay. The class uses handbuilding, so you can shape the outside and opening directly at the table.",
      "Glazing is separate. The current class listing gives a pickup estimate of about 30 days. Confirm the pickup window and finishing options with your instructor.",
    ],
    cards: [{ title: "Vase Making on the Wheel", description: "Try a different technique for making a vase in Eugene.", slug: "wheel-vase" }],
  },
  "wheel-vase": {
    heading: "Vase Making on the Pottery Wheel in Eugene",
    title: "Wheel-Thrown Vase Making Class in Eugene, OR",
    description: "Learn how to center clay and try throwing a small vase at our Eugene pottery studio. This guided 90-minute wheel class welcomes beginners.",
    photo: WHEEL_VASE_PHOTOS.primary,
    appointment: EUGENE_WORKSHOPS["wheel-vase"].id,
    section: "Practice throwing a small vase",
    details: [
      "Watch how your instructor centers the clay, opens it, and lifts the walls as the wheel turns. Then try the motions yourself and experiment with shaping a small opening.",
      "The 90-minute session focuses on learning the basics. You can expect time to practice, and what you take home depends on what you make.",
      "Glazing is separate. Any piece you take home unfired is fragile and decorative. Ask at the studio about kiln finishing and pickup if you want to keep a piece.",
    ],
    cards: [{ title: "Cup Creations and Matcha Bowls", description: "Compare other first-time wheel projects available at the Eugene studio.", slug: "beginner-wheel" }],
  },
  "clay-birdhouse": {
    heading: "Make a Clay Birdhouse in Eugene",
    title: "Clay Birdhouse Pottery Workshop in Eugene, OR",
    description: "Build and paint a ceramic birdhouse in one beginner-friendly pottery workshop at Color Cocktail Factory in Eugene, Oregon.",
    photo: { path: "https://cdn-s.acuityscheduling.com/appointmentType-thumb-101444273.jpg?1797010357", alt: "Ceramic birdhouse from the workshop listing" },
    appointment: EUGENE_WORKSHOPS["clay-birdhouse"].id,
    section: "Build and paint your birdhouse",
    details: [
      "Start with the shape you want to build, from a short clay cottage to a taller birdhouse. An instructor will guide you as you form the walls and work on the opening.",
      "Add color and details after shaping. You’ll build and paint in the same two-and-a-half-hour workshop, and beginners are welcome.",
      "If you plan to display it outdoors, ask which finishes and mounting options suit your piece. Check the class listing or ask the instructor about firing and pickup.",
    ],
    cards: [{ title: "Handbuilding Pottery in Eugene", description: "See more ways to make something from clay without a wheel.", slug: "handbuilding" }],
  },
  "date-night": {
    heading: "Creative Date Night Classes in Eugene",
    title: "Creative Date Night Ideas & Classes in Eugene, OR",
    description: "Book a creative date night in Eugene. Share a pottery wheel, sculpt a face mug, make a ceramic chess set, paint watercolors, or build a terrarium.",
    photo: DATE_NIGHT_PHOTOS.eugene,
    section: "Choose what to make together",
    details: [
      "Pick a project to work on together or an activity where you can make something side by side. The Eugene studio offers clay, painting, and plant workshops with guided instruction.",
      "Check what each ticket covers before you book. For example, one pottery wheel date-night ticket covers two people sharing a wheel. Other workshops have their own ticket and finishing details.",
    ],
    cards: [
      { title: "Pottery Wheel Date Night", description: "Take turns on one wheel, with one ticket covering both of you.", slug: "date-night-wheel" },
      { title: "Date Night Face Mugs", description: "Sculpt one expressive mug together at the worktable.", slug: "face-mugs" },
      { title: "Ceramic Chess Set", description: "Design and make a ceramic chess set together.", slug: "ceramic-chess" },
      { title: "Watercolor for Two", description: "Paint side by side and experiment with washes and color mixing.", slug: "date-night-watercolor" },
      { title: "VIP Paint Night", description: "Choose a picture to paint together with step-by-step instruction.", slug: "vip-date-night-painting" },
      { title: "Terrarium Workshop", description: "Build miniature living gardens using plants, moss, and decorative stones.", slug: "terrarium" },
      { title: "Bonsai Date Night", description: "Learn how to shape bonsai together in a guided plant workshop.", slug: "bonsai" },
    ],
  },
  "private-parties": {
    heading: "Private Art Parties in Eugene",
    title: "Private Pottery Parties & Art Events in Eugene, OR",
    description: "Plan a private pottery party or creative group workshop at Color Cocktail Factory in Eugene. Ask about projects, group size, and available dates.",
    photo: handbuildingPhoto,
    inquiry: "Eugene private art party",
    section: "Plan a project for your group",
    details: [
      "Bring friends, family, or coworkers together for a guided art workshop at the Eugene studio. Tell us whether you want to work with clay at a shared table or give guests time on the pottery wheel.",
      "Send your preferred date, expected head count, and the type of event you’re planning. We’ll confirm the projects, group size, timing, and pricing that fit the Eugene space.",
      "Ask about accessibility, food arrangements, and what guests can take home. If you choose a clay project, we can explain the finishing costs and pickup arrangements with your quote.",
    ],
    cards: [
      { title: "Adult Pottery Birthdays", description: "Plan a hands-on birthday with project options for your guests.", slug: "birthday-parties" },
      { title: "Creative Team Building", description: "Plan a pottery workshop for your workplace or group.", slug: "team-building" },
      { title: "Bachelorette Pottery Parties", description: "Plan a private creative workshop for your bachelorette group.", slug: "bachelorette-parties" },
      { title: "Kids Pottery Birthdays", description: "See Eugene’s pottery party options for children.", slug: "kids-birthday-parties" },
      { title: "Eugene Private Party Pricing", description: "Compare example totals for ten and twenty adults, then ask about your event.", slug: "group-pricing" },
    ],
  },
  "birthday-parties": {
    heading: "Adult Pottery Birthday Parties in Eugene",
    title: "Adult Pottery Birthday Parties in Eugene, OR",
    description: "Celebrate an adult birthday with a private pottery workshop in Eugene. Ask about handbuilding, wheel throwing, group sizes, and dates for your party.",
    photo: handbuiltVasePhoto,
    inquiry: "Eugene adult pottery birthday",
    section: "Pick an activity your guests can do together",
    details: [
      "Give your birthday guests a project they can start from scratch. With handbuilding, everyone can work around the table and put their own spin on a mug, bowl, or sculpture. Ask about the wheel if your group wants to try throwing clay.",
      "When you email, include the date, group size, and whether you’re interested in cake or refreshments. The studio will confirm the available space, timing, and any food arrangements with your quote.",
      "Ask about finishing and pickup for guests who are visiting Eugene. If you’re planning for children, the Eugene kids birthday page has information about those packages.",
    ],
    cards: [...groupOptions, { title: "Kids Pottery Birthday Parties", description: "Find clay party options for younger makers and their caregivers.", slug: "kids-birthday-parties" }],
  },
  "team-building": {
    heading: "Pottery Team Building in Eugene",
    title: "Creative Team Building & Pottery in Eugene, OR",
    description: "Plan a local team-building pottery workshop in Eugene. Ask about guided handbuilding and wheel throwing for your office, department, or group.",
    photo: handbuildingPhoto,
    inquiry: "Eugene pottery team-building workshop",
    section: "Choose a format that fits your team",
    details: [
      "Try a guided clay project for a staff outing, retreat, or team celebration. Handbuilding lets colleagues work and talk around the table as they shape their own pieces. A wheel session gives people time to practice a new technique with help.",
      "Share your head count, preferred weekday or date, available time, and any access needs. We’ll confirm which projects and setups fit the Eugene studio before you book.",
      "If your group is traveling, ask about finishing and pickup early. We can explain what can leave with guests and what would need to stay for the kiln.",
    ],
    cards: groupOptions,
  },
};

export function eugeneLandingMetadata(slug: string, page: EugeneLanding): Metadata {
  const title = `${page.title} | Color Cocktail Factory`;
  const url = `https://colorcocktailfactory.com/eugene/${slug}`;
  return {
    title: { absolute: title },
    description: page.description,
    alternates: { canonical: url },
    openGraph: { title, description: page.description, url, type: "website", images: [{ url: page.photo.path, alt: page.photo.alt }] },
    twitter: { card: "summary_large_image", title, description: page.description, images: [page.photo.path] },
  };
}

export function getEugeneLanding(slug: string) {
  return Object.hasOwn(EUGENE_LANDINGS, slug) ? EUGENE_LANDINGS[slug] : undefined;
}
