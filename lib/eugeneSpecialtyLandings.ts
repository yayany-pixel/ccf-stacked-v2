import type { EugeneLanding } from "./eugeneLandings";
import { EUGENE_WORKSHOPS as workshops } from "./eugeneWorkshopRoutes";
import { FIRST_POTTERY_PHOTOS } from "./workshopPhotos";

const clayTable = {
  path: "/images/classes/approved-23-oFSphW-833640afcace.webp",
  alt: "A participant shaping clay at a pottery worktable",
};
const paintNight = {
  path: "/images/classes/vip-date-night-painting.png",
  alt: "Two guests paint snowy branches and birds at studio easels",
};
const watercolor = {
  path: "/images/classes/approved-12-FB2XmA-1250486ab1dc.webp",
  alt: "Painted watercolor flowers beside brushes and a palette",
};
const wineGlass = {
  path: "/images/classes/approved-50-DEuF4h-622409207453.webp",
  alt: "Colorfully painted wine glasses",
};

export const EUGENE_SPECIALTY_LANDINGS: Readonly<Record<string, EugeneLanding>> = {
  "bachelorette-parties": {
    heading: "Creative Bachelorette Parties in Eugene",
    title: "Bachelorette Pottery Parties in Eugene, OR",
    description: "Plan a private bachelorette pottery workshop at Color Cocktail Factory in Eugene. Choose a hands-on project and ask about dates for your group.",
    photo: clayTable,
    inquiry: "Eugene bachelorette pottery party",
    section: "Plan a pottery party for your group",
    details: [
      "Give the group a project to work on together during your Eugene bachelorette weekend. Handbuilding lets everyone sit around the same table and make a piece they can personalize. If the group wants to try the pottery wheel, ask how many wheels are available and whether you’ll take turns.",
      "Email the studio with your preferred date, head count, and any ideas for a theme. We’ll confirm the projects that fit your group, along with the session length, costs, and space for refreshments or accessibility needs.",
      "If guests are traveling, ask what they can take with them that day. Clay pieces left for kiln finishing need a later pickup. The studio can explain the finishing options before you reserve.",
    ],
    cards: [
      { title: "Handbuilding pottery", description: "Make something by hand around a shared table, with guidance from your instructor.", slug: "handbuilding" },
      { title: "Beginner wheel throwing", description: "Learn how to center and shape clay on the wheel. Ask about a private group setup.", slug: "beginner-wheel" },
      { title: "Painting workshops", description: "Compare guided painting projects and ask which ones suit your group.", slug: "painting" },
    ],
  },
  "cauldron-pottery": {
    heading: "Clay Cauldron Pottery in Eugene",
    title: "Clay Cauldron Pottery Class in Eugene, OR",
    description: "Make a small porcelain cauldron in a beginner-friendly Eugene pottery workshop. The class includes clear glazing and later studio pickup.",
    photo: { path: "/images/classes/approved-40-mk2QuD-49bec5c931b2.webp", alt: "A dark ceramic cauldron with small handles" },
    appointment: workshops["cauldron-pottery"].id,
    section: "Give a porcelain cauldron your own shape",
    details: [
      "Make a miniature porcelain cauldron, then decide what shape you want for the belly, opening, and handles. The instructor will guide you through the project, and beginners are welcome.",
      "The booking listing includes a food-safe clear glaze. Your piece stays with the studio for finishing, with pickup expected about 30 days after class. Confirm the pickup window when you visit.",
    ],
    cards: [{ title: "More Eugene Pottery Classes", description: "Compare handbuilding projects and see what you can make next.", slug: "handbuilding" }],
  },
  "cup-creations": {
    heading: "Cup Creations on the Pottery Wheel in Eugene",
    title: "Make a Ceramic Cup on the Wheel in Eugene, OR",
    description: "Try throwing a ceramic cup in a 90-minute beginner pottery class at the Eugene studio. Work at your own wheel with step-by-step instruction.",
    photo: FIRST_POTTERY_PHOTOS.eugene,
    appointment: workshops["cup-creations"].id,
    section: "Practice making a cup on your own wheel",
    details: [
      "Start with a lump of clay and learn to center it, open the middle, and bring up the walls. A cup is a simple shape for practicing how your hands and the speed of the wheel affect the clay.",
      "Your instructor demonstrates the steps and helps you adjust as you go. The class is open to beginners. If you plan to use the cup for drinks, ask about food-safe finishing and later pickup.",
    ],
    cards: [
      { title: "Matcha Bowl on the Wheel", description: "Try a wider shape and practice forming the curve of a bowl.", slug: "matcha-bowl" },
      { title: "Compare beginner wheel projects", description: "See the Eugene cup, matcha bowl, and vase classes together.", slug: "beginner-wheel" },
    ],
  },
  "mug-and-bowl": {
    heading: "Handbuild a Ceramic Mug and Bowl in Eugene",
    title: "Ceramic Mug and Bowl Handbuilding Class in Eugene, OR",
    description: "Make a clay mug and bowl by hand at Color Cocktail Factory in Eugene. Materials are provided for this guided beginner pottery class.",
    photo: clayTable,
    appointment: workshops["mug-and-bowl"].id,
    section: "Shape two everyday forms by hand",
    details: [
      "Work at the table with an instructor who shows how to shape a bowl and build a mug. Try smoothing the walls, forming a rim, and adding the details that make each piece yours.",
      "Materials are provided for the workshop. Ask about kiln finishing and pickup if you want to keep the pieces for everyday use, and confirm which finishes are suitable for food and drinks.",
    ],
    cards: [{ title: "More Eugene handbuilding", description: "Compare mugs and bowls with vases, planters, and sculpture projects.", slug: "handbuilding" }],
  },
  terrarium: {
    heading: "Build a Terrarium in Eugene",
    title: "Terrarium Making & Date Night Class in Eugene, OR",
    description: "Build a miniature garden in glass at our Eugene studio. Use plants, moss, stones, and small decorations in a guided terrarium workshop.",
    photo: { path: "/images/classes/approved-16-be3SrC-424e14c07efd.webp", alt: "Two guests arranging plants in glass terrarium containers" },
    appointment: workshops.terrarium.id,
    section: "Arrange a miniature garden you can take home",
    details: [
      "Choose an arrangement for your glass container and build it with plants, moss, and decorative stones. Miniature figures can add detail to the landscape. The class listing includes the containers, plants, and materials.",
      "Bring someone to make alongside you and check the booking listing for what one ticket covers. The instructor guides you through the build, and you can ask how to care for the plants once you get home.",
    ],
    cards: [
      { title: "Bonsai Date Night", description: "Learn another way to work with plants in a guided Eugene workshop.", slug: "bonsai" },
      { title: "More Eugene date nights", description: "Compare terrariums, pottery, and painting workshops.", slug: "date-night" },
    ],
  },
  "vip-date-night-painting": {
    heading: "Private Paint Night for Two in Eugene",
    title: "VIP Paint Night for Two in Eugene, OR",
    description: "Pick a picture to paint together in a guided Eugene paint night. One ticket covers two guests, with one couple scheduled per time slot.",
    photo: paintNight,
    appointment: workshops["vip-date-night-painting"].id,
    section: "Choose the picture you want to paint",
    details: [
      "Bring an idea for your painting. Your instructor guides you and your partner step by step, with room to choose colors and details as you work.",
      "The listing schedules one couple per time slot, and one ticket covers both guests. If you want to bring additional couples, contact the Eugene studio to confirm space before booking.",
    ],
    cards: [
      { title: "Watercolor Date Night", description: "Try washes and layered color in a separate painting workshop for two.", slug: "date-night-watercolor" },
      { title: "Painting classes in Eugene", description: "Explore watercolor, canvas painting, and painted glass.", slug: "painting" },
    ],
  },
  "wine-glass-painting": {
    heading: "Wine Glass Painting in Eugene",
    title: "Wine Glass Painting Class in Eugene, OR",
    description: "Paint your own wine glass at the Eugene studio. Choose colors and patterns for a guided evening workshop with materials included.",
    photo: wineGlass,
    appointment: workshops["wine-glass-painting"].id,
    section: "Paint a design on glass",
    details: [
      "Choose a pattern for your glass, from simple dots and lines to leaves, flowers, or a design of your own. The workshop provides the glass and painting materials.",
      "Bring a friend or book a date night and paint alongside one another. Ask your instructor how to care for the finished design before you use or wash the glass.",
    ],
    cards: [{ title: "Eugene painting workshops", description: "Compare painting on glass with canvas and watercolor workshops.", slug: "painting" }],
  },
  "mushroom-pottery": {
    heading: "Mushroom Pottery in Eugene",
    title: "Mushroom Pottery & Clay Sculpting in Eugene, OR",
    description: "Make a mushroom-inspired clay piece in a guided Eugene pottery class. Try beginner pinch-pot, coiling, and sculpting techniques.",
    photo: { path: "/images/classes/approved-19-LiMP2x-4c03060fd117.webp", alt: "A clay bowl decorated with small mushrooms" },
    appointment: workshops["mushroom-pottery"].id,
    section: "Make a clay piece with mushroom details",
    details: [
      "Practice pinching and coiling clay to form a base, then shape mushroom details and decide where they belong. Give the caps and stems different sizes or add texture to your piece.",
      "The instructor introduces the basic techniques as you work, and beginners are welcome. Ask at the studio what finishing is available and when pieces left for firing can be picked up.",
    ],
    cards: [{ title: "More Eugene handbuilding", description: "Try another project at the clay worktable.", slug: "handbuilding" }],
  },
  "matcha-bowl": {
    heading: "Make a Matcha Bowl on the Wheel in Eugene",
    title: "Matcha Bowl Wheel Throwing Class in Eugene, OR",
    description: "Throw a ceramic matcha bowl at the Eugene studio. Practice centering clay and shaping a wide bowl in a guided beginner pottery class.",
    photo: { path: "/images/classes/approved-22-jhPcfu-9847496ddb3a.webp", alt: "A handmade ceramic matcha bowl with a pouring lip" },
    appointment: workshops["matcha-bowl"].id,
    section: "Practice a wide bowl shape",
    details: [
      "Work at your own wheel and learn to center the clay before opening and shaping a bowl. The instructor helps you control the curve and keep the walls even, with room to practice if you’re new to throwing.",
      "This is a beginner workshop. If you plan to whisk matcha in the bowl at home, ask about food-safe glazing, finishing charges, and pickup before deciding how to finish your piece.",
    ],
    cards: [{ title: "Compare beginner wheel projects", description: "See how the matcha bowl compares with cups and vases.", slug: "beginner-wheel" }],
  },
  "charcuterie-board": {
    heading: "Make a Ceramic Charcuterie Board in Eugene",
    title: "Ceramic Charcuterie Board Workshop in Eugene, OR",
    description: "Shape and paint a ceramic charcuterie board in a guided Eugene pottery workshop. The class listing includes a food-safe clear glaze.",
    photo: { path: "/images/classes/approved-15-GUmXbp-c93bf2f3ff95.webp", alt: "Fruit and cheese arranged on a ceramic serving board" },
    appointment: workshops["charcuterie-board"].id,
    section: "Build and paint a serving board",
    details: [
      "Shape clay into a board and use the surface for a painted pattern, a border, or a design you bring to class. Making and painting happen in the same workshop.",
      "The studio applies a food-safe clear glaze to the board after class. Confirm when it will be ready to pick up and how to care for the finished ceramic.",
    ],
    cards: [{ title: "More Eugene handbuilding", description: "Find other clay workshops that start at the table.", slug: "handbuilding" }],
  },
  "duck-soap-holder": {
    heading: "Duck Soap Holder Pottery Class in Eugene",
    title: "Make a Ceramic Duck Soap Holder in Eugene, OR",
    description: "Sculpt a duck-shaped soap holder at our Eugene pottery studio. Clay, tools, and instruction are included, with optional firing and glazing.",
    photo: { path: "/images/classes/approved-18-iHzJZB-062e8f625073.webp", alt: "A white ceramic duck-shaped soap holder" },
    appointment: workshops["duck-soap-holder"].id,
    section: "Sculpt a duck and shape the soap rest",
    details: [
      "Shape the duck in clay, add details such as its beak and wings, and make a spot for the soap to rest. The studio provides the clay, tools, and instruction.",
      "Firing and glazing are optional add-ons listed at booking. If you choose kiln finishing, leave the piece with the Eugene studio. The listing gives an approximate pickup time of three weeks and says the studio will text when it’s ready.",
    ],
    cards: [{ title: "Other animal pottery projects", description: "Explore ceramic planters, birdhouses, and cat vases.", slug: "handbuilding" }],
  },
  "ceramic-chess": {
    heading: "Ceramic Chess Set Date Night in Eugene",
    title: "Make a Ceramic Chess Set for Two in Eugene, OR",
    description: "Design and sculpt a ceramic chess set together in a two-hour Eugene pottery date night. One ticket covers two people and includes firing the full set and clear glazing the board.",
    photo: { path: "/images/classes/ceramic-chess-cobalt-porcelain.jpg", alt: "A cobalt-and-ivory ceramic chess set with a hand-sculpted knight" },
    appointment: workshops["ceramic-chess"].id,
    section: "Make a chess set with your own characters",
    details: [
      "Work as a pair to decide how the two sides will look, then shape the pieces in clay. Think about what makes each pawn, rook, or knight easy to recognize as you work.",
      "Beginners are welcome, and an instructor will guide you through working with the clay. We fire the chessboard and every piece, then clear-glaze the board. The pieces stay unglazed. You’ll pick up the finished set later.",
    ],
    cards: [{ title: "More creative Eugene date nights", description: "Compare ceramic chess with a shared pottery wheel, Face Mugs, or watercolor.", slug: "date-night" }],
  },
  "date-night-watercolor": {
    heading: "Watercolor Date Night for Two in Eugene",
    title: "Watercolor Painting Date Night for Two in Eugene, OR",
    description: "Paint side by side at Color Cocktail Factory in Eugene. One ticket covers two guests, with materials and guided watercolor instruction included.",
    photo: watercolor,
    appointment: workshops["date-night-watercolor"].id,
    section: "Try washes and color mixing together",
    details: [
      "Start with a floral subject, landscape, or abstract design. Your instructor shows how to mix colors and lay down a wash, then helps as you add layers and details to your painting.",
      "Each guest works on a painting alongside their partner. The workshop welcomes beginners and includes materials. One ticket covers two guests at the Eugene studio.",
    ],
    cards: [{ title: "Eugene watercolor classes", description: "Compare the class for two with the Saturday Watercolor Club.", slug: "paper-pigment" }],
  },
  bonsai: {
    heading: "Bonsai Date Night in Eugene",
    title: "Bonsai Date Night Workshop in Eugene, OR",
    description: "Learn how to shape a bonsai in a guided Eugene workshop. Bring someone to create with and check the local calendar for dates and ticket details.",
    photo: { path: "/images/classes/approved-08-jaP3Wk-48dba9a4f983.webp", alt: "Two workshop guests holding bonsai trees" },
    appointment: workshops.bonsai.id,
    section: "Learn how to shape a living tree",
    details: [
      "Take a close look at a bonsai tree and decide which branches give it its shape. The instructor guides you through working with the tree and answering questions as you create.",
      "Bring someone to learn alongside you. Check the Eugene listing for admission details, and ask your instructor about watering, light, and ongoing care for the tree.",
    ],
    cards: [{ title: "Build a Eugene terrarium", description: "Make a different kind of living display using plants and glass.", slug: "terrarium" }],
  },
  "pipe-and-ashtray": {
    heading: "Ceramic Pipe and Ashtray Making in Eugene",
    title: "Ceramic Pipe & Ashtray Pottery Class in Eugene, OR",
    description: "Shape a ceramic pipe and ashtray in a guided Eugene handbuilding workshop for adults ages 21 and up. Bring a sketch or reference for your design.",
    photo: { path: "/images/classes/approved-20-bxE6AT-5987c695c8b3.webp", alt: "Workshop guests sculpting clay at a shared table" },
    appointment: workshops["pipe-and-ashtray"].id,
    admission: "This workshop is for adults ages 21 and up.",
    section: "Bring a clay design to the worktable",
    details: [
      "Bring a picture or sketch for the piece you want to sculpt. An instructor guides the clay handbuilding as you shape the project and add your own details.",
      "Check the listing for materials and finishing before you book. If you leave a piece at the studio for firing, confirm the pickup arrangements during your session.",
    ],
    cards: [{ title: "Eugene pottery handbuilding", description: "Browse other clay workshops at the Eugene studio.", slug: "handbuilding" }],
  },
  "cat-vase": {
    heading: "Make a Cat Vase in Eugene",
    title: "Cat Vase Handbuilding Pottery Class in Eugene, OR",
    description: "Make a cat-shaped vase in a beginner-friendly Eugene pottery workshop. Learn to shape the clay and add ears, whiskers, and a face.",
    photo: { path: "/images/classes/approved-04-bvze7K-ec006f49f9b6.webp", alt: "Ceramic cat vase from the Eugene pottery workshop" },
    appointment: workshops["cat-vase"].id,
    section: "Give your vase a cat’s face",
    details: [
      "Start with a pound of clay and form the body of a small vase by hand. Add ears, a nose, whiskers, or a face inspired by a cat you know. Your instructor will help as you shape and attach details.",
      "The class welcomes beginners. Ask about finishing and whether the finished vase is appropriate for fresh flowers and water or better suited to dried stems.",
    ],
    cards: [{ title: "Duck Soap Holder", description: "Try another animal-inspired clay project at the Eugene studio.", slug: "duck-soap-holder" }],
  },
  painting: {
    heading: "Painting Classes in Eugene",
    title: "Painting Classes & Paint Nights in Eugene, OR",
    description: "Compare canvas paint nights, watercolor classes, and wine glass painting at our Eugene studio. See local workshops and dates in Pacific Time.",
    photo: paintNight,
    section: "Pick a surface and a painting style",
    details: [
      "Choose a guided paint night for two if you want to bring an image and work through it with an instructor. Try watercolor if you want to explore washes and layering, or paint a design on glass if you’d like a different surface.",
      "Use each workshop page to check what supplies and admission are included. The Eugene calendar lists the specific class and its available dates.",
    ],
    cards: [
      { title: "VIP Paint Night for Two", description: "Choose a picture for a guided paint night with your partner.", slug: "vip-date-night-painting" },
      { title: "Watercolor classes", description: "Compare the Saturday club and watercolor date night.", slug: "paper-pigment" },
      { title: "Wine Glass Painting", description: "Paint your own design on glass with supplies included.", slug: "wine-glass-painting" },
    ],
  },
  "paper-pigment": {
    heading: "Watercolor Classes in Eugene",
    title: "Watercolor Classes & Workshops in Eugene, OR",
    description: "Learn watercolor at our Eugene studio. Choose the Saturday Watercolor Club or a guided watercolor date night for two.",
    photo: watercolor,
    section: "Choose a group class or a date night",
    details: [
      "Practice working from light to dark and see how water changes the strength of a color. Both Eugene options welcome beginners, with different projects and setups.",
      "The Saturday club paints a new subject every other Saturday, with Feeroozeh demonstrating live on screen and Yahya guiding the room. The date night gives two guests a session to paint side by side with materials included.",
    ],
    cards: [
      { title: "Saturday Watercolor Club", description: "Join an in-studio group and work on a new watercolor subject.", slug: "saturday-watercolor-club" },
      { title: "Watercolor Date Night for Two", description: "Paint with a partner, using one ticket for both guests.", slug: "date-night-watercolor" },
    ],
  },
};
