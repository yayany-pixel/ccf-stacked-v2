import type { EugeneLanding } from "./eugeneLandings";
import { STUDIO_LOCATIONS } from "./locations";
import { DATE_NIGHT_PHOTOS, FIRST_POTTERY_PHOTOS } from "./workshopPhotos";

const studio = STUDIO_LOCATIONS.eugene;
const directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(studio.address)}`;

export const EUGENE_STUDIO_LANDINGS: Readonly<Record<string, EugeneLanding>> = {
  "gift-cards": {
    heading: "Eugene Workshop Gift Cards",
    title: "Pottery & Workshop Gift Cards in Eugene, OR",
    description: "Give a workshop gift at Color Cocktail Factory in Eugene, Oregon. Compare gift certificate amounts and see which Eugene classes accept each certificate.",
    photo: DATE_NIGHT_PHOTOS.eugene,
    action: { href: "#buy", label: "Choose a gift amount" },
    section: "How to give and redeem a gift in Eugene",
    details: [
      "Choose a dollar-value certificate and check the eligible workshop list before buying. Acuity emails the gift code to the buyer, who can forward the email or print the certificate for the recipient.",
      "The recipient opens an eligible Eugene workshop, chooses a date on the Eugene Studio calendar, and enters the code in the Package, gift, or coupon code field at checkout. Available dates are shown in Pacific Time.",
      "If a booking costs more than the credit, the recipient pays the difference at checkout. Unused credit stays on the code. Check the workshop listing for any separate firing or glazing charges.",
    ],
  },
  visit: {
    heading: "Visit the Eugene Studio & Pick Up Pottery",
    title: "Pottery Pickup & Studio Directions in Eugene, OR",
    description: `Find Color Cocktail Factory at ${studio.address}. Get directions and learn how to check when your pottery is ready to pick up.`,
    photo: FIRST_POTTERY_PHOTOS.eugene,
    action: { href: directions, label: "Get directions to the Eugene studio" },
    section: "Arrival and pottery pickup",
    details: [
      "Use the address in your Eugene booking confirmation when planning your trip. If you need parking, entrance, or step-free access details, email the studio before your visit with the date and time of your class.",
      "For pieces left to fire or glaze, check your workshop’s pickup instructions before making a trip. The Duck Soap Holder listing estimates roughly three weeks and says the studio will text when pieces are ready. Handbuilt Vase Making lists about 30 days.",
      "If you’re unsure whether your piece is ready, contact the Eugene studio with the name on the booking, the workshop, and the date you attended. Ask about pickup hours and whether someone else can collect it for you.",
      "Unfired pieces taken home on the day are decorative and fragile. If you want to use a finished piece with food or drinks, ask your instructor which finishing options are appropriate for your project.",
    ],
    cards: [
      { title: "Duck Soap Holder", description: "See the workshop and its current finishing details.", slug: "duck-soap-holder" },
      { title: "Handbuilt Vase Making", description: "See the handbuilt vase workshop and its pickup estimate.", slug: "handbuilt-vase" },
    ],
  },
  "group-pricing": {
    heading: "Private Party Pricing in Eugene",
    title: "Private Pottery Party & Group Pricing in Eugene, OR",
    description: "Compare sample Eugene group totals for adult pottery parties, painting, and terrariums. Ask our studio to confirm your project, guest count, and dates.",
    photo: {
      path: "/images/classes/approved-23-oFSphW-833640afcace.webp",
      alt: "A guest shaping clay at a studio worktable",
    },
    action: { href: "#prices", label: "Compare adult group prices" },
    inquiry: "Eugene private workshop pricing",
    section: "Plan a private workshop in Eugene",
    details: [
      "Use the examples below to budget for ten or twenty adults. Studio staff confirm the projects, group size, instructors, and equipment available for your date. For the pottery wheel, ask whether guests will need to rotate.",
      "Share your event date, guest count, preferred project, and finishing choice when you request a quote. The Eugene studio can also answer questions about refreshments, accessibility, and setups for your group.",
    ],
  },
};
