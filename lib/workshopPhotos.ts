import type { ApprovedPhoto } from "./homepage/types";
import type { CityParam } from "./config";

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
