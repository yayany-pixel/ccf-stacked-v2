import { potteryDateKit } from "@/lib/potteryDateKit";
import type { ApprovedPhoto } from "./homepage/types";
import type { CityParam } from "./config";
import classCovers from "./homepage/class-cover-photos.json";
import processPhotos from "./homepage/process-photos.json";

export const CHARCUTERIE_BOARD_PHOTO: ApprovedPhoto = classCovers.charcuterieBoard;
const approvedProjectPhoto = (filename: string, alt: string): ApprovedPhoto => ({
  filename, driveFileId: "", path: "/images/classes/" + filename,
  width: 1536, height: 1024, focalPosition: "50% 50%", alt,
});

export const APPROVED_MUG_AND_BOWL = approvedProjectPhoto("mug-and-bowl-approved-2026.webp", "A handbuilt clay mug with fern impressions beside a small scalloped bowl on a teal background");
export const APPROVED_CLAY_BIRDHOUSE = approvedProjectPhoto("clay-birdhouse-approved-2026.webp", "A cream ceramic birdhouse with a red roof, small perch and blue painted leaves");
export const APPROVED_SNOWMAN = approvedProjectPhoto("snowman-candle-holder-approved-2026.webp", "A ceramic snowman candle holder with a blue hat, red scarf and glowing star cutouts");

// Both studios use the same kit. Show the live nursery tree for bonsai.
function studioKitPhoto(chicago: number, eugene: number, source: string, width: number, height: number, alt: string) {
  const photo: ApprovedPhoto = {
    filename: source.split("/").pop()!, driveFileId: "", path: "/images/" + source,
    width, height, alt, focalPosition: "50% 50%",
  };
  return { [chicago]: photo, [eugene]: photo };
}

export const APPROVED_PROJECT_PHOTOS: Readonly<Record<number, ApprovedPhoto>> = {
  [potteryDateKit.id]: potteryDateKit.photo,
  ...studioKitPhoto(102194081, 102194179, "online-terrariums/01-Desert-Garden.jpg", 1024, 1024, "Desert Garden with succulents and quartz in an open glass bowl"),
  ...studioKitPhoto(102194180, 102194227, "online-terrariums/02-Rainforest-in-a-Jar.jpg", 1200, 1214, "Rainforest in a Jar with tropical greenery and moss"),
  ...studioKitPhoto(102194181, 102194228, "online-terrariums/03-The-Glasshouse.jpg", 1200, 1600, "The Glasshouse, a lighted miniature conservatory"),
  ...studioKitPhoto(102194205, 102194230, "online-terrariums/Air-Plant-Capsule.jpg", 1080, 720, "Three air plants in a hanging glass capsule"),
  ...studioKitPhoto(102194210, 102194229, "online-terrariums/Hanging-Pentagon.jpg", 900, 900, "Hanging Pentagon with air plants and moss"),
  ...studioKitPhoto(102194207, 102194234, "online-terrariums/Coastal-Trio.jpg", 1080, 720, "Three glass globes with air plants, sand and shells"),
  ...studioKitPhoto(102194209, 102194233, "online-terrariums/Diamond-Garden.jpg", 1200, 1600, "Diamond Garden shown in gold. The kit comes with a black frame."),
  ...studioKitPhoto(102194216, 102194236, "online-terrariums/Moss-Falls.jpg", 1200, 1462, "Moss Falls in a tall corked glass bottle"),
  ...studioKitPhoto(102194215, 102194235, "online-terrariums/Little-Forest-Trio.jpg", 1200, 1224, "Three miniature forests in corked bottles"),
  ...studioKitPhoto(102194178, 102194255, "online-bonsai/jade-nursery.webp", 1000, 1000, "Dwarf Jade bonsai in its nursery pot"),
  ...studioKitPhoto(102194214, 102194250, "online-bonsai/umbrella-nursery.jpg", 1280, 1280, "Hawaiian Umbrella bonsai in its nursery pot"),
  ...studioKitPhoto(102194217, 102194256, "online-bonsai/ficus-tree.jpg", 1200, 1500, "Green Island Ficus bonsai in a terracotta nursery pot"),
  79186725: APPROVED_MUG_AND_BOWL, 90210750: APPROVED_MUG_AND_BOWL,
  101441454: APPROVED_CLAY_BIRDHOUSE, 101444273: APPROVED_CLAY_BIRDHOUSE,
  102054754: APPROVED_SNOWMAN, 102055067: APPROVED_SNOWMAN,
};

export const MUG_AND_BOWL_PHOTO: ApprovedPhoto = {
  filename: "mug-bowl-creative-inspiration.webp",
  driveFileId: "",
  path: "/images/classes/mug-bowl-creative-inspiration.webp",
  width: 1536, height: 1024, focalPosition: "50% 50%",
  alt: "A handbuilt mug with a leaf design and a matching clay bowl on a studio worktable",
};

export const EUGENE_MOTHERS_DAY_PHOTOS: Readonly<Record<number, ApprovedPhoto>> = {
  92719840: { ...processPhotos["eugene-wheel"], focalPosition: "50% 29%" },
  92719951: processPhotos["wheel-bowl"],
  92720069: MUG_AND_BOWL_PHOTO,
};

export const WATERCOLOR_COVER: ApprovedPhoto = {
  "filename": "ccf-blue-mountains.jpg",
  "driveFileId": "15Q017C9Mqcrz0jqCXoW-8CGkas3j9-em",
  "path": "/images/classes/ccf-blue-mountains.jpg",
  "width": 1200,
  "height": 900,
  "alt": "Blue mountain ridges and a pine forest painted in watercolor beside a paint palette",
  "focalPosition": "50% 50%"
};

export const WHEEL_VASE_PHOTOS = {
  primary: {
    filename: "ccf-wheel-vase-cover.webp",
    driveFileId: "",
    path: "/images/classes/ccf-wheel-vase-cover.webp",
    width: 1200,
    height: 900,
    alt: "A guest in a red apron at a pottery wheel with a freshly thrown clay vase",
    focalPosition: "50% 68%",
  },
  secondary: {
    filename: "wheel-vase-in-progress.webp",
    driveFileId: "",
    path: "/images/cobalt-clay/wheel-vase-in-progress.webp",
    width: 1000,
    height: 750,
    alt: "Illustrative close-up of hands shaping the neck of a clay vase on a pottery wheel",
    focalPosition: "50% 52%",
  },
} satisfies Record<"primary" | "secondary", ApprovedPhoto>;

export const CAT_VASE_COVER: ApprovedPhoto = {
  filename: "Cat Vase Making - Chicago.webp",
  driveFileId: "1nmmfhUOfn-Xg7N37pWpo1coU7Nbvze7K",
  path: "/images/classes/approved-04-bvze7K-ec006f49f9b6.webp",
  width: 1200,
  height: 900,
  alt: "Two guests showing their handmade cat vases",
  focalPosition: "50% 44%",
};

export const FACE_MUGS_COVER: ApprovedPhoto = {
  filename: "face-mugs-b06ce77706fb.webp",
  driveFileId: "",
  path: "/images/classes/face-mugs-b06ce77706fb.webp",
  width: 1206,
  height: 1264,
  alt: "An expressive hand-sculpted clay face mug on a studio table, with Date Night Face Mugs lettering",
  focalPosition: "50% 65%",
};

export const BUNNY_CUP_COVER: ApprovedPhoto = {
  "filename": "ccf-ceramic-bunny-cup-d179c830.webp",
  "driveFileId": "1sxVrZOg-DOsNwo4pAnAO-W44bmx5b6Sc",
  "path": "/images/classes/ccf-ceramic-bunny-cup-d179c830.webp",
  "width": 1448,
  "height": 1086,
  "alt": "Cream ceramic bunny mug with pink ears, cheeks and handle",
  "focalPosition": "50% 50%"
};

const classCoverRules: ReadonlyArray<readonly [RegExp, ApprovedPhoto]> = [
  [/^(?:Eugene[:\s-]+)?(?:Handbuilding\s+)?Ceramic Mug and a Bowl(?:\s*[-–—]\s*(?:Chicago|Eugene))?$/i, APPROVED_MUG_AND_BOWL],
  [/\bclay bird\s*house\b/i, APPROVED_CLAY_BIRDHOUSE],
  [/\bsnowman candle holder\b/i, APPROVED_SNOWMAN],
  [/\bbunny cups?\b/i, BUNNY_CUP_COVER],
  [/\bface[\s-]+mugs?\b/i, FACE_MUGS_COVER],
  [/\bcat vases for two\b/i, classCovers.catVasesForTwo],
  [/\b(?:vase making on the (?:pottery )?wheel|wheel throwing for beginners\s*[-–—:]?\s*vase making)\b/i, WHEEL_VASE_PHOTOS.primary],
  [/\bcat vase making\b/i, CAT_VASE_COVER],
  [/\b(?:paint (?:your own )?pottery|pottery painting (?:&|and) glazing)\b/i, classCovers.potteryPainting],
  [/\b(?:live online pottery course|learn pottery at home)\b/i, classCovers.onlinePottery],
  [/\bhand.?buil(?:d|t).*\bvase\b/i, classCovers.handbuiltVase],
  [/\bcharcuterie board\b/i, CHARCUTERIE_BOARD_PHOTO],
  [/\bceramic (?:hanging )?planter\b/i, classCovers.planter],
  [/\bghost tic[\s-]tac[\s-]toe\b/i, classCovers.ghostGame],
  [/\b(?:online.*cauldron|cauldron.*online)\b/i, classCovers.onlineCauldron],
  [/\bmonster\b.*\blantern\b/i, classCovers.monsterLantern],
  [/\boogie boogie\b.*\bcandle holder\b/i, classCovers.oogie],
  [/\bpumpkin\b.*\b(?:on (?:a|the) wheel|wheel thrown)\b/i, classCovers.wheelPumpkin],
  [/\bghost pott(?:ery|ey)\b/i, classCovers.ghostPottery],
  [/\bplate set\b/i, classCovers.plateSet],
  [/\bmatcha bowl\b/i, classCovers.matchaBowl],
  [/\bdate night chi(?:x|cks)\b/i, classCovers.dateNightChix],
  [/\bmushroom (?:pottery|bowl)\b/i, classCovers.mushroomPottery],
  [/\bduck soap holder\b/i, classCovers.duckSoapHolder],
  [/\b(?:make )?your pet in clay\b/i, classCovers.petInClay],
  [/\bfat belly mugs?\b/i, classCovers.fatBellyMug],
  [/\bsoap making\b/i, classCovers.soapMaking],
];

/** Return the approved artwork for the listed class, before technique-based fallbacks. */
export function approvedWorkshopCover(title: string, city?: string): ApprovedPhoto | undefined {
  if (/\bwater[\s-]*colou?rs?\b|paper\s*&\s*pigment/i.test(title)) return WATERCOLOR_COVER;
  if (/\bhand.?buil(?:d|t).*\bvase\b/i.test(title) && (city === "eugene" || /\beugene\b/i.test(title))) {
    return classCovers.eugeneVase;
  }
  return classCoverRules.find(([pattern]) => pattern.test(title))?.[1];
}

export const CERAMIC_CHESS_PHOTO: ApprovedPhoto = {
  filename: "ceramic-chess-cobalt-porcelain.jpg",
  driveFileId: "",
  path: "/images/classes/ceramic-chess-cobalt-porcelain.jpg",
  width: 2160,
  height: 1080,
  alt: "A handbuilt clay knight in front of a cobalt-blue and ivory ceramic chessboard",
  focalPosition: "50% 50%",
};

export const SPRING_BLOSSOMS_PHOTO: ApprovedPhoto = {
  filename: "spring-blossoms-chicago.webp",
  driveFileId: "1JnW70gosS8Dwv-CKelqUy3TkAA8ZAtZm",
  path: "/images/classes/spring-blossoms-chicago.webp",
  width: 1080,
  height: 1080,
  alt: "Guests painting flowering trees beside a stream at studio easels",
  focalPosition: "50% 48%",
};

export const DATE_NIGHT_PROFILE_PHOTOS = {
  primary: {
    filename: "ccf-date-night-on-the-wheel-profile-01.webp",
    driveFileId: "11z9aKdAcUVXfYpOaMdy3XkV2wsMHLtfl",
    path: "/images/classes/ccf-date-night-on-the-wheel-profile-01.webp",
    width: 1080,
    height: 1080,
    alt: "Two guests in clay-covered aprons holding their freshly thrown bowls",
    focalPosition: "50% 15%",
  },
  secondary: {
    filename: "ccf-date-night-on-the-wheel-profile-02.webp",
    driveFileId: "1_PQAs8u_1PAiF2o-nR5q_TdDUqENqfP6",
    path: "/images/classes/ccf-date-night-on-the-wheel-profile-02.webp",
    width: 900,
    height: 511,
    alt: "Two guests shaping a clay bowl together, one using a sponge",
    focalPosition: "58% 50%",
  },
} satisfies Record<"primary" | "secondary", ApprovedPhoto>;

export const DATE_NIGHT_PHOTOS: Record<CityParam, ApprovedPhoto> = {
  chicago: {
    filename: "pottery-date-night-shared-wheel-chicago.webp",
    driveFileId: "11_NoKKelXJo0Yb5Aa1qfpjs6QU1KjVoz",
    path: "/images/classes/pottery-date-night-shared-wheel-chicago.webp",
    width: 1440,
    height: 1080,
    alt: "Two Chicago workshop guests shaping the same piece of clay on one pottery wheel",
    focalPosition: "50% 55%",
  },
  eugene: {
    filename: "Eugene Date Night On The Wheel.webp",
    driveFileId: "1iQ4dV0SfOR30yj6_-5IUKkfq8ih_HdFG",
    path: "/images/classes/approved-17-h_HdFG-66253a9801df.webp",
    width: 1200,
    height: 900,
    alt: "Two Eugene workshop guests shaping clay together at a pottery wheel",
    focalPosition: "50% 58%",
  },
};

export const FIRST_POTTERY_PHOTOS: Record<CityParam, ApprovedPhoto> = {
  chicago: {
    filename: "Wheel Throwing for Beginners - Chicago.webp",
    driveFileId: "1rUWLJ1sUh8iFBVU5xwI0CCmlO5e58mRd",
    path: "/images/classes/wheel-throwing-for-beginners-90d2f8c6bb29.jpeg",
    width: 1122,
    height: 1402,
    alt: "Students working at individual pottery wheels in a beginner class",
    focalPosition: "50% 45%",
  },
  eugene: {
    filename: "Eugene Wheel Throwing for Beginners: Cup creations.webp",
    driveFileId: "1GPlEk3mPWnLxi_mUfgrXocT4eNe-GdkT",
    path: "/images/classes/cup-creations-763410615494.jpeg",
    width: 1206,
    height: 1481,
    alt: "Hands shaping a clay cup on a spinning pottery wheel",
    focalPosition: "50% 55%",
  },
};
