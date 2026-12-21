import type { WorkshopGuide, WorkshopGuideSection } from "../types";

type IllustratedSection = WorkshopGuideSection & {
  id: string;
  sources: { label: string; href: string }[];
};

export const lampHistoryMeta = {
  updatedAt: "2026-12-20",
  image: "/images/cobalt-clay/mosaic-lamp.webp",
  imageAlt: "Illustration of a glowing ivory mosaic lamp with an eight-pointed cobalt star and a pierced brass-colored cap.",
};

export const lampHistory = {
  slug: "turkish-lamp-cultural-design-context",
  title: "What Makes a Turkish Mosaic Lamp Turkish?",
  description: "Explore the history behind a Turkish mosaic lamp, from Venetian glass and Islamic geometry to an Egyptian lamp that wrote in light.",
  activitySlug: "turkish-lamp",
  city: "chicago",
  category: "Mosaic Lamp Art",
  keywords: ["Turkish mosaic lamp history", "Islamic geometric patterns", "Venetian glass", "Ottoman lamps", "Turkish lamp workshop Chicago"],
  intro: [
    "Look at the eight cobalt diamonds in the center of the lamp. Follow them outward from the middle and they open like flower petals. Trace their outer edges and the flower becomes an eight-pointed star.",
    "Which one did the maker plan first?",
    "That’s a useful question to take to a worktable in Pilsen. It’s also a way into the history of this lamp. The glass, the pattern and the way the light gets out each have a different story.",
  ],
  sections: [
    {
      id: "istanbul",
      heading: "Start with the hands in Istanbul",
      paragraphs: [
        "In Istanbul’s Bayrampaşa district, Halil Pekgöz makes mosaic lamps with his sons. Filmmaker Masaki Miyamoto visited their workshop for In the Glow of Tradition. Watch their hands for a minute. A design that looks almost impossibly complicated from across the room comes together one small piece at a time.",
        "That living craft is the best starting point for the word “Turkish.” Istanbul’s workshops give the familiar electric mosaic globe its identity today. To see how much can fit on one little shade, let’s take it apart with our eyes.",
      ],
      sources: [
        { label: "Watch the Pekgöz family at work · NOWNESS Asia", href: "https://www.nowness.asia/films/in-the-glow-of-tradition/" },
        { label: "Visit Istanbul’s lamp sellers · Türkiye Today", href: "https://www.turkiyetoday.com/culture/handmade-with-soulthe-enduring-magic-of-turkish-mosaic-lamps-3219354" },
      ],
    },
    {
      id: "venice",
      heading: "The glass order that went to Venice",
      paragraphs: [
        "In 1569, the Ottoman grand vizier Sokollu Mehmed Pasha wanted 900 glass lamps. He sent his order to Venice through the Venetian ambassador in Istanbul. The drawings survive in the Venetian state archives. Three hundred lamps were to have a broad body with handles. The other six hundred were to be long and slender, in two sizes.",
        "The part of this story that leads to Italy also leads straight back across the Mediterranean. Venetian glassmakers had studied and imitated the richly enameled glass of Mamluk Egypt and Syria. The designs traveled both ways.",
        "The drawings settle one question. Ottoman patrons did commission glass lamps from Venice. Who first covered an electric globe in colored mosaic glass? That part of the story is still open.",
      ],
      sources: [
        { label: "The 1569 order · Istituto Veneto, p. 31 (PDF)", href: "https://www.istitutoveneto.it/pdf/vetro_ATTI_176_Filigrana.pdf#page=39" },
        { label: "Venice and Egyptian glass · The Met", href: "https://www.metmuseum.org/learn/educators/curriculum-resources/art-of-the-islamic-world/unit-seven/chapter-two/featured-works-of-art/image-45" },
      ],
    },
    {
      id: "mosaic",
      heading: "What changes when the light moves inside?",
      paragraphs: [
        "Imagine standing under the vaults of Hagia Sophia in Istanbul. In parts of the Byzantine mosaics thought to date to the sixth century, tiny cubes of green, blue and red glass sit against gold. Mosaic makers call those little pieces tesserae.",
        "In a wall mosaic, light comes from the room, strikes the glass and bounces back to you. On a lamp, light can also come through from behind. A piece of translucent blue glass that looks almost black on the table can turn luminous when you lift it toward a window.",
        "An Egyptian glassworker used that difference beautifully shortly after 1285. On a glass oil lamp made for a mausoleum, the artist painted around the letters of an inscription, leaving the letters clear. Loops on the belly of the lamp held the chains that suspended it overhead. When someone lit the wick, the words lit up.",
      ],
      sources: [
        { label: "Glass mosaics at Hagia Sophia · The Met", href: "https://www.metmuseum.org/essays/glass-ornaments-in-late-antiquity-and-early-islam-ca-500-1000" },
        { label: "Look closely at the Egyptian lamp · The Met", href: "https://www.metmuseum.org/art/collection/search/447000" },
      ],
    },
    {
      id: "geometry",
      heading: "The second pattern between the stars",
      paragraphs: [
        "Artists across the Islamic world took shapes familiar in Greek, Roman and Sasanian Persian art and found extraordinarily inventive ways to repeat, rotate and interlace them. A favorite trick is to make the space between two shapes interesting enough to compete with the shapes themselves.",
        "At the Karatay Museum in Konya, Turkey, you can see tiles from the Seljuk palace of Kubad-Abad. Some have eight points. Others are shaped like crosses. Once you’ve seen the two together, it’s hard to say which one is the background.",
        "Try it with two equal squares. Lay one over the other, line up their centers and turn the top one an eighth of a turn. Count the points around the outside. Now look between the stars.",
      ],
      sources: [
        { label: "Geometric patterns in Islamic art · The Met", href: "https://www.metmuseum.org/essays/geometric-patterns-in-islamic-art" },
        { label: "Seljuk tiles · Karatay Museum (in Turkish)", href: "https://muze.gov.tr/muze-detay?DistId=MRK&SectionId=KRT02" },
      ],
    },
    {
      id: "metal",
      heading: "Even the metal cap draws with light",
      paragraphs: [
        "Look back at the little openings in the metal above the glass. Light escaping through each hole can leave a bright mark in a dark room. Metalsmiths call the technique of cutting a design through a surface openwork.",
        "One spectacular example in Istanbul’s Museum of Turkish and Islamic Arts is a gilded copper lantern from the reign of Bayezid II, between 1481 and 1512. Its pierced dome has twelve sections. Persian verses praise an Ottoman sultan. Chinese-inspired peonies curl among the leaves.",
        "The curator leaves open whether Mamluk or Ottoman craftsmen made it. One lantern can tell us so much about the people who exchanged ideas and still keep the name of its maker a secret.",
      ],
      sources: [
        { label: "Lantern no. 170 · Museum of Turkish and Islamic Arts", href: "https://islamicart.museumwnf.org/database_item.php?id=object%3BISL%3Btr%3BMus01%3B19%3Ben" },
      ],
    },
    {
      id: "iznik",
      heading: "A potter’s detour to İznik",
      paragraphs: [
        "One of our favorite lamps may never have lit a room. In the late 1500s, potters in the Ottoman town of İznik borrowed the silhouette of a metal lantern and made it in glazed ceramic. On the example at The Met, a raised red pattern catches the light beside patches of deep blue and emerald green.",
        "The museum thinks lamps like this one probably hung in mosques and tombs without a flame. Imagine loving the shape of a lamp so much you’d keep it even after giving up the light.",
      ],
      sources: [
        { label: "See the ceramic mosque lamp · The Met", href: "https://www.metmuseum.org/art/collection/search/454630" },
      ],
    },
    {
      id: "chicago",
      heading: "A star to borrow from Chicago",
      paragraphs: [
        "Open the Art Institute of Chicago’s Twelve-Point Star. This late-1400s piece from Iran or Central Asia looks like a single tile. A maker actually cut up glazed tiles and fitted the pieces together. First count the points. Then move your eyes inside the outline and find the flowers in turquoise and cobalt.",
        "There’s our flower and our star again.",
        "At our Pilsen studio, try making the border first. Lay out a ring of dark blue pieces on the table. Nudge every other one toward the center. Before filling anything in, take a picture. Then put a warmer color in the middle and take another.",
        "Which picture would you rather turn into a lamp? If it’s the first one, try pale, translucent glass in the middle. Give the light a chance to draw the flower.",
      ],
      sources: [
        { label: "Explore Twelve-Point Star · Art Institute of Chicago", href: "https://archive.artic.edu/silkroadforteachers/artwork/86467" },
      ],
    },
  ],
  faqs: [
    { question: "Is the lamp we make a replica of an Ottoman lamp?", answer: "We make a contemporary electric lamp. The historical examples show how different artists used glass, geometry, metal and light. They span centuries and several distinct techniques." },
    { question: "Do I need a finished pattern before class?", answer: "Come with a color you love. We’ll provide the tools and materials and guide you through the design. You can also bring the two photos from the exercise above." },
  ],
} satisfies Omit<WorkshopGuide, "sections"> & { sections: IllustratedSection[] };
