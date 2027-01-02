/**
 * What your hands do in a class, by craft. Thirty-nine class pages used to open
 * with the same two paragraphs about atmosphere, so the one thing people wonder
 * about was missing. Everything here is true of the craft itself. What a ticket
 * includes still comes from the class.
 */
export type Step = { title: string; body: string };
type Craft = { steps: Step[]; note?: string };

const LEARNING = "Clay, tools and coaching are included. Wheel throwing is a skill, so a finished piece is not guaranteed on a first try.";
const READY = "All materials, tools and coaching are included.";

const WHEEL: Craft = { note: LEARNING, steps: [
  { title: "Find the middle", body: "You wet the clay, start the wheel and press until the lump stops wobbling. Potters call it centering. It is the hard part and it comes first." },
  { title: "Open it", body: "Two thumbs go down the middle. The lump is now a very thick bowl." },
  { title: "Pull it up", body: "You pinch the wall between your fingers and lift while the wheel turns. It gets taller and thinner until you stop, or until it does." },
] };
const SHARED_WHEEL: Craft = { note: LEARNING, steps: [
  { title: "Share one wheel", body: "One ticket, one wheel, two people. Put all four hands in, or take turns and swap halfway so that you both get to throw." },
  ...WHEEL.steps,
] };
const HANDBUILT: Craft = { note: READY, steps: [
  { title: "Shape it", body: "No wheel. You press, roll and cut the clay into something that stands up by itself." },
  { title: "Join it", body: "Scratch both edges, add wet clay as glue, press. This is what keeps a handle on a mug." },
  { title: "Make it yours", body: "Add the face, the texture or the initials. Clay remembers every mark, including the ones you did not plan." },
] };
const LAMP: Craft = { note: READY, steps: [
  { title: "Choose your glass", body: "Colors first. There are pattern guides if you would like one." },
  { title: "Build the pattern", body: "The pieces go onto the globe one by one. It looks like nothing for a while, and then it looks like a lamp." },
  { title: "Switch it on", body: "The lamp hardware is put together for you." },
] };
const MOSAIC: Craft = { note: READY, steps: [
  { title: "Choose your pieces", body: "Colors and shapes first, in whatever order your hand goes." },
  { title: "Lay it out", body: "Nothing is fixed yet. Move things around until you stop wanting to move them." },
  { title: "Set it", body: "Piece by piece, it stops being a handful of pieces." },
] };
const CANDLE: Craft = { note: READY, steps: [
  { title: "Choose a scent", body: "Smell everything. Mix two if one is not enough, and decide how strong." },
  { title: "Pour", body: "Warm wax, a wick, a steady hand." },
  { title: "Wait", body: "It has to set before you can take it home, so there is time to talk." },
] };
const TERRARIUM: Craft = { note: READY, steps: [
  { title: "Lay the ground", body: "Layers first, so the water has somewhere to go." },
  { title: "Plant it", body: "Small plants, small roots, small movements." },
  { title: "Build the landscape", body: "Then the stones and the moss, until it looks like somewhere you could walk." },
] };
const BONSAI: Craft = { note: READY, steps: [
  { title: "Look at the tree", body: "Turn it around and find its front. This takes longer than people expect." },
  { title: "Prune", body: "You take away branches until the shape shows." },
  { title: "Wire", body: "Soft wire holds a branch where you want it while it grows there." },
] };
const FUSED_GLASS: Craft = { note: READY, steps: [
  { title: "Layer the glass", body: "Colored pieces on a base, arranged cold. Nothing is hot while you work." },
  { title: "Change your mind", body: "Until the kiln, every piece can still move." },
  { title: "Leave it to the kiln", body: "We fire it after your session. The edges soften, the layers become one, and you collect it later." },
] };

const BY_CLASS: Record<string, Craft> = {
  "date-night-wheel": SHARED_WHEEL,
  ...Object.fromEntries(["beginner-wheel", "cup-creations", "matcha-bowl", "wheel-vase", "wheel-pumpkin"].map(slug => [slug, WHEEL])),
  ...Object.fromEntries(["mug-and-bowl", "cat-vase", "mushroom-pottery", "handbuilt-vase", "handbuilding", "clay-pumpkin", "cauldron-pottery", "monster-lantern", "ghost", "oogie-boogie", "duck-soap-holder", "pipe-and-ashtray", "boobs-mug", "dildos-and-bottles", "pussy-pottery"].map(slug => [slug, HANDBUILT])),
  "turkish-lamp": LAMP, mosaic: MOSAIC, "candle-making": CANDLE, "date-night-candle": CANDLE, terrarium: TERRARIUM, "date-night-terrarium": TERRARIUM, bonsai: BONSAI, "vip-date-night-bonsai": BONSAI, "glass-fusion": FUSED_GLASS,
};

export const craftSteps = (slug: string): Craft | undefined => BY_CLASS[slug];
