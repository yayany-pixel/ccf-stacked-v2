import { APPROVED_PROJECT_PHOTOS } from "@/lib/workshopPhotos";
import type { ActivityDetail } from "./activityRegistry";
import type { CityParam } from "./config";
import { WATERCOLOR_COVER, approvedWorkshopCover, CAT_VASE_COVER, CERAMIC_CHESS_PHOTO, SPRING_BLOSSOMS_PHOTO, WHEEL_VASE_PHOTOS } from "./workshopPhotos";
import { ACTIVITY_MANIFEST, APPROVED_PHOTOS } from "./homepage/manifest";

// Full-size studio photos for scheduled classes without a photo in the homepage manifest.
const calendarPhotos: Readonly<Record<string, string>> = {
  // Chicago
  "100075983": APPROVED_PHOTOS[26].path, // Pottery Art Flight includes handbuilding a vase.
  "100076094": APPROVED_PHOTOS[7].path, // Date Night Bonsai
  "100467655": "/images/classes/face-mugs-b06ce77706fb.webp",
  "100738872": "/images/classes/ceramic-horse-planter-f4a57bca384b.webp",
  "101142705": SPRING_BLOSSOMS_PHOTO.path,
  "101260659": CERAMIC_CHESS_PHOTO.path,
  "79186489": "/images/classes/ccf-ceramic-bunny-cup-d179c830.webp",
  "94782610": "/images/classes/wheel-thrown-plate-set-f3b8a4a2af3f.webp",
  "94930972": "/images/classes/date-night-handbuilding-89cae91d9ef9.webp",
  "96474464": "/images/classes/fat-belly-mugs-86275b5e0a68.webp",
  "97904101": "/images/classes/date-night-clay-chicks-229381378654.webp",
  "98139196": "/images/classes/wheel-thrown-lidded-jars-079569f94496.webp",
  "98323116": "/images/classes/pet-in-clay-4d3e9c9a15ba.webp",
  // Eugene
  "100467351": "/images/classes/face-mugs-b06ce77706fb.webp",
  "100739086": "/images/classes/ceramic-horse-planter-f4a57bca384b.webp",
  "100953364": "/images/classes/baby-plates-workshop-2ad3656b9624.webp",
  "101260263": CAT_VASE_COVER.path,
  "101410694": WHEEL_VASE_PHOTOS.primary.path,
  "99397491": WATERCOLOR_COVER.path,
};

/** Keep photo assignments tied to the exact booking ID. */
export function getClassPhotoUrl(appointmentTypeId: string | number): string | null {
  const id = String(appointmentTypeId);
  if (APPROVED_PROJECT_PHOTOS[Number(id)]) return APPROVED_PROJECT_PHOTOS[Number(id)].path;
  const activity = ACTIVITY_MANIFEST.find(item => String(item.appointmentTypeId) === id);
  return activity?.image?.path ?? calendarPhotos[id] ?? null;
}

/** Use a studio-specific photo only for the matching activity and booking ID. */
export function getActivityPhotoForCity(activity: ActivityDetail, city?: CityParam) {
  const approved = approvedWorkshopCover(activity.heroTitle, city);
  if (approved) return approved;
  const destination = city && activity.destinations[city];
  if (!destination) return activity.image;
  // Eugene's beginner wheel class is listed in the booking calendar as Cup Creations.
  const listingSlug = city === "eugene" && activity.slug === "beginner-wheel" ? "cup-creations" : activity.slug;
  const listing = ACTIVITY_MANIFEST.find(item =>
    item.city === city &&
    item.appointmentTypeId === destination.appointmentTypeId &&
    item.detailUrl === `/activities/${listingSlug}`
  );
  return listing?.image ?? activity.image;
}
