export type Kit = {
  name: string;
  type: "Air plants" | "Succulents" | "Tropical plants" | "Live moss";
  tier?: "Essential" | "Signature" | "Luxe";
  trio?: boolean;
  price: number;
  appointment: number;
  description: string;
  photos: [string, string][];
};

export const photoPath = "/images/online-terrariums/";

export const kits: Kit[] = [
  {
    name: "Desert Garden", tier: "Essential", type: "Succulents", price: 98, appointment: 102136256,
    description: "Plant three succulents in a slanted glass bowl, then tuck a piece of quartz between the leaves and finish with sand.",
    photos: [["01-Desert-Garden.jpg", "A trailing succulent and a point of quartz in an open glass bowl"]],
  },
  {
    name: "Rainforest in a Jar", tier: "Signature", type: "Tropical plants", price: 198, appointment: 102136283,
    description: "Nestle a tropical plant in a bed of living moss. Add a round cork to keep your miniature rainforest humid.",
    photos: [
      ["02-Rainforest-in-a-Jar.jpg", "A tropical plant above layers of moss and white stones in a corked jar"],
      ["Rainforest-in-a-Jar-Living-Room.jpg", "The finished jar on a sunlit coffee table"],
    ],
  },
  {
    name: "The Glasshouse", tier: "Luxe", type: "Tropical plants", price: 218, appointment: 102136300,
    description: "Landscape a little glass conservatory with plants and moss. Wind tiny lights around the garden and close the hinged door.",
    photos: [
      ["03-The-Glasshouse.jpg", "A lighted glass conservatory beside miniature planting tools"],
      ["Glasshouse-Open-Door.jpg", "A hand opening the glass door beside a leafy plant"],
      ["Glasshouse-Sunlit-Desk.jpg", "Opening the glasshouse on a sunlit wooden desk among potted plants"],
      ["Glasshouse-Fairy-Lights.jpg", "Pinpoints of warm light among the plants in a dark-framed case"],
      ["Glasshouse-Window.jpg", "The glasshouse on a windowsill next to a potted plant"],
    ],
  },
  {
    name: "Air Plant Capsule", type: "Air plants", price: 87.80, appointment: 102139701,
    description: "Arrange three air plants on moss in a 4 × 8-inch glass capsule. Suspend it from the included hemp cord or set it on a shelf.",
    photos: [["Air-Plant-Capsule.jpg", "Three air plants in a clear hanging capsule with a loop of hemp cord"]],
  },
  {
    name: "Hanging Pentagon", type: "Air plants", price: 92.40, appointment: 102139736,
    description: "Balance two air plants among stones and moss in a faceted glass lantern. A chain lets you hang it by a bright window.",
    photos: [["Hanging-Pentagon.jpg", "A black-edged geometric glass lantern with two air plants and a chain"]],
  },
  {
    name: "Coastal Trio", type: "Air plants", trio: true, price: 99.80, appointment: 102139766,
    description: "Make three beach scenes with white sand, air plants and seaside accents. Display the globes together or give two away.",
    photos: [["Coastal-Trio.jpg", "Three glass globes with white sand, air plants and tiny shells"]],
  },
  {
    name: "Diamond Garden", type: "Tropical plants", price: 160.20, appointment: 102139801,
    description: "Build a mossy hillside in a diamond-shaped case with a little glass door. Your kit has a black frame. The photo shows gold.",
    photos: [["Diamond-Garden.jpg", "A moss garden in a gold-framed diamond case, shown for shape. The kit comes in black."]],
  },
  {
    name: "Moss Falls", type: "Live moss", price: 178, appointment: 102139814,
    description: "Build up a wall of living moss inside a tall corked bottle. The cascading greenery creates a waterfall effect without a pump.",
    photos: [["Moss-Falls.jpg", "Green moss flowing down a miniature cliff above white pebbles in a tall glass bottle"]],
  },
  {
    name: "Little Forest Trio", type: "Tropical plants", trio: true, price: 214.20, appointment: 102139817,
    description: "Make three miniature forests in corked bottles of different sizes. Give each one its own winding pebble path and patch of moss.",
    photos: [["Little-Forest-Trio.jpg", "Three bottle gardens of different heights with round cork stoppers"]],
  },
];

export const priceLabel = (price: number) => "$" + price.toFixed(Number.isInteger(price) ? 0 : 2);
