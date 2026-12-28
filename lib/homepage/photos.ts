import { APPROVED_PROJECT_PHOTOS } from "@/lib/workshopPhotos";
import { workshopCraft } from "@/lib/workshopFilters";
import { EUGENE_MOTHERS_DAY_PHOTOS, approvedWorkshopCover, CERAMIC_CHESS_PHOTO, DATE_NIGHT_PROFILE_PHOTOS } from "@/lib/workshopPhotos";
import type { ApprovedPhoto } from "./types";
import photos from "./process-photos.json";

type CoverActivity = {
  appointmentTypeId?: number;
  title: string;
  acuityTitle?: string;
  city?: string;
  detailUrl?: string | null;
};

/** Lead with the approved class image where available. */
export function workshopCover(activity: CoverActivity): ApprovedPhoto {
  const title = activity.acuityTitle || activity.title;
  if (activity.appointmentTypeId && APPROVED_PROJECT_PHOTOS[activity.appointmentTypeId]) return APPROVED_PROJECT_PHOTOS[activity.appointmentTypeId];
  if (activity.city === "eugene" && activity.appointmentTypeId && /\bmother['’]?s? day\b/i.test(title)) {
    const photo = EUGENE_MOTHERS_DAY_PHOTOS[activity.appointmentTypeId];
    if (photo) return photo;
  }
  if (/^van gogh visits chicago\b/i.test(title.trim())) return {
    filename: "chicago.webp", driveFileId: "", path: "/images/van-gogh/chicago.webp",
    width: 1550, height: 873, focalPosition: "50% 50%",
    alt: "Chicago’s skyline painted in blue and gold under a swirling starry sky",
  };
  if (activity.detailUrl === "/activities/cauldron-pottery" || /^(?:Cauldron Pottery|Spin A Spell- Make your Own Clay Cauldron)$/i.test(title.trim())) return {
    filename: "ccf-original-cauldron-2025-cover.jpg",
    driveFileId: "1d3cpyJBfKuxInO-VVhlGQDvRCYQRdOdX",
    path: "/images/classes/ccf-original-cauldron-2025-cover.jpg",
    width: 1365,
    height: 853,
    alt: "Black handmade clay cauldron with two handles on a pottery wheel",
    focalPosition: "50% 50%",
  };
  if (activity.detailUrl === "/activities/date-night-wheel" || activity.detailUrl === "/eugene/date-night-wheel") return DATE_NIGHT_PROFILE_PHOTOS.primary;
  if (/\bceramic chess\b/i.test(title)) return CERAMIC_CHESS_PHOTO;
  const approved = approvedWorkshopCover(title, activity.city) ?? approvedWorkshopCover(activity.title, activity.city);
  if (approved) return approved;
  const craft = workshopCraft({ title });
  if (/\b(?:kids|first spin|wheel club)\b/i.test(title) && craft === "Wheel throwing") return photos["kids-wheel"];
  if (/date night on fire/i.test(title)) return photos["fire-wheel"];
  if (/hand.?build|pottery experience|date night chix|face mugs/i.test(title) && /date night/i.test(title)) return photos["handbuild-together"];
  if (/date night/i.test(title) && craft === "Wheel throwing") return activity.city === "eugene" ? photos["eugene-wheel"] : photos["date-wheel"];
  if (/turkish.*lamp/i.test(title)) return photos.lamp;
  if (/glass fusion|fused glass|glass art/i.test(title)) return photos["glass-fusion"];
  if (/mosaic/i.test(title)) return photos.mosaic;
  if (/bonsai/i.test(title)) return photos.bonsai;
  if (/terrarium/i.test(title)) return photos.terrarium;
  if (/candle making/i.test(title) && /date night/i.test(title)) return photos["candle-pair"];
  if (craft === "Candles") return photos.candle;
  if (craft === "Soap & bath") return photos.soap;
  if (/spring blossoms/i.test(title)) return photos["spring-paint"];
  if (/van gogh|(?:paint.*sip|sip.*paint)/i.test(title)) return photos["paint-night"];
  if (/vip.*paint|paint.*vip/i.test(title)) return photos["vip-paint"];
  if (/water\s*colou?r/i.test(title)) return photos.watercolor;
  if (/wine glass/i.test(title)) return photos["wine-glass"];
  if (/paint your own pottery/i.test(title)) return photos["pottery-painted"];
  if (/make\s*(?:&|and)\s*paint.*wheel/i.test(title)) return photos["wheel-decoration"];
  if (/cauldron|ceramic pumpkin|pumpkin on the wheel|oogie boogie/i.test(title)) return photos["clay-lantern"];
  if (/monster lantern/i.test(title)) return photos.monster;
  if (/pumpkin/i.test(title)) return photos.pumpkin;
  if (/matcha/i.test(title) && craft === "Wheel throwing") return photos["wheel-bowl"];
  if (/cups?|mugs?|jar/i.test(title) && craft === "Wheel throwing") return photos["wheel-cup"];
  if (/vase/i.test(title) && craft === "Wheel throwing") return photos["reserved-wheel"];
  if (/open studio/i.test(title) && craft === "Wheel throwing") return photos["open-wheel"];
  if (/boobs/i.test(title)) return photos["body-mug"];
  if (/pipe|ashtray|dildos|pussy pottery/i.test(title)) return photos["specialty-clay"];
  if (/cat vase/i.test(title)) return photos["cat-vase-studio"];
  if (/bunny cup/i.test(title)) return photos["bunny-studio"];
  if (/charcuterie|planter|ghost|baby plates|mushroom|pet in clay|soap holder/i.test(title)) return photos["handbuild-detail"];
  if (/wheel|throwing/i.test(title)) return photos.wheel;
  if (craft === "Handbuilding") return photos.clay;
  if (craft === "Painting") return photos["paint-night"];
  return photos["handbuild-together"];
}
