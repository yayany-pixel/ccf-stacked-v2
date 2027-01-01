// Each workshop has a separate Acuity ID for each studio.
const descriptions: Record<number, string> = {
  102194081: "Build a Desert Garden terrarium in Chicago’s Pilsen studio. Arrange three succulents, quartz and sand in a slanted bowl to take home. Book 14 days ahead.",
  102194179: "Plant a Desert Garden in Eugene. Learn to care for three succulents and take home a glass bowl layered with sand and quartz. Reserve at least 14 days ahead.",
  102194180: "Make a Rainforest in a Jar in Chicago. Plant tropical greenery in living moss, seal the jar with a round cork and learn to manage humidity. Book 14 days ahead.",
  102194227: "Grow a Rainforest in a Jar at our Eugene studio. Take home a corked tropical terrarium and learn when it needs water. Reserve your kit 14 days ahead.",
  102194181: "Light a tiny conservatory in Chicago’s Glasshouse terrarium class. Arrange plants, moss and miniature lights behind a hinged glass door. Book 14 days ahead.",
  102194228: "Create a glowing Glasshouse terrarium in Eugene. Landscape a miniature conservatory with moss and plants, then add tiny lights. Book at least 14 days ahead.",
  102194205: "Make an Air Plant Capsule in Chicago. Nestle three air plants in moss and add hemp cord to hang your glass garden at home. Reserve your kit 14 days ahead.",
  102194230: "Build a hanging Air Plant Capsule in Eugene with three air plants, moss and a glass vessel that also sits on a shelf. Book at least 14 days ahead.",
  102194207: "Bring the beach home from Pilsen, Chicago. Make three Coastal Trio terrariums with air plants, glass globes and white sand. Book your kit 14 days ahead.",
  102194234: "Design three beach scenes in Eugene’s Coastal Trio class. Fill glass globes with white sand, air plants and seaside accents to take home. Book 14 days ahead.",
  102194209: "Build a Diamond Garden terrarium in Chicago. Shape a hillside of moss inside a black-framed glass case with a tiny door. Reserve at least 14 days ahead.",
  102194233: "Make a moss landscape in Eugene’s Diamond Garden workshop. Take home a diamond-shaped glass terrarium with a black frame. Book your kit 14 days ahead.",
  102194210: "Create a Hanging Pentagon terrarium in Chicago. Set two air plants among stones and moss in a faceted glass lantern. Book your studio kit 14 days ahead.",
  102194229: "Plant a Hanging Pentagon in Eugene. Turn a glass lantern, moss, stones and two air plants into a garden for a bright window. Book at least 14 days ahead.",
  102194215: "Plant a Little Forest Trio in Chicago. Wind pebble paths through three miniature gardens in corked bottles of different sizes. Book 14 days ahead.",
  102194235: "Create three tiny woodland scenes at our Eugene studio. Take home your Little Forest Trio in corked glass bottles. Reserve your kit at least 14 days ahead.",
  102194216: "Make a Moss Falls terrarium in Chicago. Layer living moss down a miniature cliff to create a waterfall effect inside a corked bottle. Book 14 days ahead.",
  102194236: "Learn to shape living moss into a miniature waterfall in Eugene. Take home a tall, corked Moss Falls terrarium. Book your kit at least 14 days ahead.",
  102194178: "Shape a Dwarf Jade bonsai in Chicago. Choose a front, practice pruning and take home your live tree in a glazed ceramic pot. Book at least 14 days ahead.",
  102194255: "Learn where to prune a Dwarf Jade in Eugene’s bonsai class. Pot your tree in glazed ceramic and learn how to care for it at home. Book 14 days ahead.",
  102194214: "Style a Hawaiian Umbrella bonsai in Chicago. Study its branches, shape the canopy and take home a potted tree with care guidance. Book 14 days ahead.",
  102194250: "Pot a Hawaiian Umbrella tree at our Eugene studio. Learn to shape its leafy canopy and care for your bonsai at home. Reserve your kit 14 days ahead.",
  102194217: "Prune a Green Island Ficus bonsai in Chicago. Shape the glossy canopy and take home your potted tree with a care plan. Reserve at least 14 days ahead.",
  102194256: "Grow a Green Island Ficus bonsai in Eugene. Practice careful pruning cuts, pot your live tree and plan its care at home. Book your kit 14 days ahead.",
};

export function studioKitDescription(id: number, fallback: string) {
  return descriptions[id] ?? fallback;
}
