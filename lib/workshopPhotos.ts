import type { ApprovedPhoto } from "./homepage/types";
import type { CityParam } from "./config";
import classCovers from "./homepage/class-cover-photos.json";

const classCoverRules: ReadonlyArray<readonly [RegExp, ApprovedPhoto]> = [
  [/\b(?:paint (?:your own )?pottery|pottery painting (?:&|and) glazing)\b/i, classCovers.potteryPainting],
  [/\b(?:live online pottery course|learn pottery at home)\b/i, classCovers.onlinePottery],
  [/\bhand.?buil(?:d|t).*\bvase\b/i, classCovers.handbuiltVase],
  [/\bcharcuterie board\b/i, classCovers.charcuterieBoard],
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
