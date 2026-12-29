export const workshopPath = "/online-mosaic-workshop";
export const support = "support@colorcocktailfactory.com";
export const zone = "America/Chicago";

// The private group class shares a single design dropdown and seat count.
export const settings = {
  appointmentId: 102197670,
  calendarId: 14910487,
  designParameter: "field:19646446[]",
  ticketCents: 10500,
  deliveryZip: "60608",
  durationMinutes: 90,
  leadHours: 336,
  // Use "confirmed" only for a private class with dates entered below.
  source: "confirmed" as "public" | "confirmed",
  confirmedStarts: [] as string[], // Chicago ISO dates with time, or ISO with explicit offset
  confirmedWeekly: [
    { start_date: "2027-01-12", last_date: "2027-09-28", time: "17:00" },
    { start_date: "2027-01-12", last_date: "2027-09-28", time: "19:00" },
    { start_date: "2027-01-13", last_date: "2027-09-29", time: "17:00" },
    { start_date: "2027-01-13", last_date: "2027-09-29", time: "19:00" },
    { start_date: "2027-01-14", last_date: "2027-09-30", time: "17:00" },
    { start_date: "2027-01-14", last_date: "2027-09-30", time: "19:00" },
    { start_date: "2027-01-15", last_date: "2027-09-24", time: "15:05" },
    { start_date: "2027-01-15", last_date: "2027-09-24", time: "19:00" },
    { start_date: "2027-01-16", last_date: "2027-09-25", time: "10:00" },
    { start_date: "2027-01-16", last_date: "2027-09-25", time: "12:00" },
    { start_date: "2027-01-16", last_date: "2027-09-25", time: "14:00" },
    { start_date: "2027-01-16", last_date: "2027-09-25", time: "17:00" },
    { start_date: "2027-01-16", last_date: "2027-09-25", time: "19:00" },
    { start_date: "2027-01-17", last_date: "2027-09-26", time: "10:00" },
    { start_date: "2027-01-17", last_date: "2027-09-26", time: "12:00" },
    { start_date: "2027-01-17", last_date: "2027-09-26", time: "14:00" },
    { start_date: "2027-01-18", last_date: "2027-09-27", time: "17:00" },
    { start_date: "2027-01-18", last_date: "2027-09-27", time: "19:00" },
  ],
};

export const price = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", minimumFractionDigits: 0,
}).format(settings.ticketCents / 100);

export const photoPath = "/images/online-mosaics/";
export const kits = [
  {
    name: "Iris Trivet", image: "iris.jpg", group: "In the garden",
    alt: "Purple iris in violet and lilac tiles with a green stem on a white background",
    description: "Turn little triangles of lilac and violet into the folds of a single iris.",
  },
  {
    name: "Sunflower Trivet", image: "sunflower.jpg", group: "In the garden",
    alt: "Yellow mosaic sunflower with a brown center and green leaves",
    description: "Start at the dark center and work your way out to a ring of sunny yellow petals.",
  },
  {
    name: "Cardinal and Blue Jay Trivet", image: "birds.jpg", group: "In the garden",
    alt: "A red cardinal and a blue jay perched together on a mosaic branch",
    description: "A red cardinal and a blue jay share a branch. A few tiny triangles give each bird its profile.",
  },
  {
    name: "Butterfly Trivet", image: "butterfly.jpg", group: "In the garden",
    alt: "Symmetrical pink and yellow butterfly mosaic against pale blue tiles",
    description: "Mirror the pink and gold pattern from one wing to the other, then fill in the pale blue sky.",
  },
  {
    name: "Autumn Quilt Trivet", image: "autumn.jpg", group: "Seasonal",
    alt: "A star quilt pattern in cranberry, golden yellow, cream and brown mosaic tiles",
    description: "Build a pinwheel from the center out, with cranberry and golden points on a warm brown ground.",
  },
  {
    name: "Pumpkin Trivet", image: "pumpkin.jpg", group: "Seasonal",
    alt: "Orange pumpkin mosaic with a curling brown stem and a green leaf",
    description: "Fit amber and orange pieces into a plump pumpkin. A single green leaf finishes the stem.",
  },
  {
    name: "Christmas Quilt Trivet", image: "christmas.jpg", group: "Seasonal",
    alt: "Red and green quilt block mosaic with a red diamond in the center",
    description: "Repeat a pattern of evergreen and cream around a bright red diamond.",
  },
  {
    name: "Cow and Spaceship Trivet", image: "cow.jpg", group: "Storybook",
    alt: "A flying saucer shining a green beam over a black and white cow",
    description: "A quiet night in the pasture takes a turn when a flying saucer spots one little cow.",
  },
  {
    name: "Hillside Cottage Trivet", image: "cottage.jpg", group: "Storybook",
    alt: "A hillside cottage with a round green door, tiny flowers and a stone path",
    description: "Lay a path to a round green door, then tuck tiny flowers under the hill.",
  },
  {
    name: "Princess Plum Trivet", image: "princess.jpg", group: "Storybook",
    alt: "A golden-haired princess wearing a purple gown against cobalt blue tiles",
    description: "Arrange shades of plum into a sweeping skirt against a cobalt blue background.",
  },
  {
    name: "Dragon Trivet", image: "dragon.jpg", group: "Storybook",
    alt: "Green dragon with a yellow belly, curled tail and a burst of orange fire",
    description: "Follow the curve of a green dragon’s tail and finish with a little burst of flame.",
  },
];
export type Kit = (typeof kits)[number];

export function quoteEmail(design?: string, date?: string) {
  const subject = ["Online mosaic delivery quote", design, date].filter(Boolean).join(" — ");
  return "mailto:" + support + "?subject=" + encodeURIComponent(subject)
    + "&body=" + encodeURIComponent("Please quote shipping for my mosaic kit to U.S. ZIP code ");
}
