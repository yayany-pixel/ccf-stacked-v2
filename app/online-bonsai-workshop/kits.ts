export type BonsaiKit = {
  key: string;
  name: string;
  price: number;
  appointment: number;
  bookable: boolean;
  type: string;
  description: string;
  included: string;
  deliveryNote?: string;
  photos: [string, string, string?][];
};
export const photoPath = "/images/online-bonsai/";
export const kits: BonsaiKit[] = [
  {
    key: "jade", name: "Dwarf Jade", price: 245.80, appointment: 102148640, bookable: true,
    type: "Succulent bonsai",
    description: "Small, fleshy leaves grow from a substantial branching trunk. Learn to choose a front, make a few considered cuts and settle your tree into its ceramic pot.",
    included: "Live tree, glazed pot and tray, soil, mesh, wire, chopstick, pruning shears, fertilizer and care guide.",
    photos: [["jade-styling-preview.webp", "Rendered styling concept of Dwarf Jade with an open asymmetric crown in the kit pot", "Styling preview · rendering"], ["jade-nursery.webp", "A Dwarf Jade tree with a thick trunk and rounded leaves in its nursery pot"]],
  },
  {
    key: "umbrella", name: "Hawaiian Umbrella", price: 249.78, appointment: 102148626, bookable: true,
    type: "Tropical bonsai",
    description: "A leafy canopy of tiny umbrellas gives this tree its name. Plant your refined 8-inch tree, explore its branching and begin shaping a miniature landscape.",
    included: "Live tree, ceramic pot, soil, mesh, wire, chopstick, pruning shears, fertilizer and care guide.",
    photos: [["umbrella-styling-preview.webp", "Rendered styling concept of Hawaiian Umbrella with visible branching in the kit pot", "Styling preview · rendering"], ["umbrella-nursery.jpg", "A leafy Hawaiian Umbrella tree in a pale nursery container"]],
  },
  {
    key: "ficus", name: "Green Island Ficus", price: 175, appointment: 102148660, bookable: true,
    type: "Tropical bonsai",
    description: "Glossy oval leaves and a gently curving trunk make a lovely starting point for a banyan-style tree. Pot your tree, explore its branching and begin shaping it with us.",
    included: "Live tree, ceramic pot, soil, training wire, chopstick, pruning scissors and standard shipping to an eligible address.",
    deliveryNote: "Not available for delivery to California, Alaska or Hawaii. Confirm your delivery address is eligible at checkout.",
    photos: [
      ["ficus-styling-preview.webp", "Rendered styling concept of Green Island Ficus with a defined apex in the kit pot", "Styling preview · rendering"],
      ["ficus-tree.jpg", "A Green Island Ficus tree with glossy leaves in a terracotta nursery pot"],
      ["ficus-detail.jpg", "A close view of the rounded green leaves on a Green Island Ficus"],
    ],
  },
];
export const money = (n: number) => "$" + n.toFixed(2).replace(/\.00$/, "");
