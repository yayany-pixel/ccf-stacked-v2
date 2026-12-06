import type { ApprovedPhoto } from "./homepage/types";
import type { CityParam } from "./config";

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

// Exact booking image verified on the public Acuity appointment 97904101.
// Keep the same source for both cards and the dedicated activity page.
export const DATE_NIGHT_CHIX_PHOTO: ApprovedPhoto = {
  filename: "appointmentType-thumb-97904101.jpeg",
  driveFileId: "",
  path: "https://cdn-s.acuityscheduling.com/appointmentType-thumb-97904101.jpeg?1788489657",
  width: 1206,
  height: 1201,
  alt: "Two handbuilt clay hens beneath the painted words Date Night Chix",
  focalPosition: "50% 50%",
};

export function dateNightChixPhoto(liveImage?: string | null): ApprovedPhoto {
  // Only accept an Acuity CDN image belonging to this exact appointment.
  const path = liveImage && /^https:\/\/cdn-s\.acuityscheduling\.com\/appointmentType-(?:thumb-)?97904101\.(?:jpe?g|png|webp)(?:\?[^\s]*)?$/i.test(liveImage)
    ? liveImage : DATE_NIGHT_CHIX_PHOTO.path;
  return { ...DATE_NIGHT_CHIX_PHOTO, path };
}
