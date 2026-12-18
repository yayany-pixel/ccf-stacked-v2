import type { CityParam } from "@/lib/config";

export type HomepageCity = CityParam;
export type ActivityCity = HomepageCity | "online" | "unknown";
export type TicketUnit = "per person" | "for two" | "per ticket" | "for two — one child and one adult";

export type ApprovedPhoto = {
  filename: string;
  driveFileId: string;
  path: string;
  width: number;
  height: number;
  alt: string;
  focalPosition: string;
};

export type ActivityDefinition = {
  key: string;
  title: string;
  description: string;
  acuityTitle: string;
  appointmentTypeId: number;
  calendarIds: number[];
  city: ActivityCity;
  mode: "in-person" | "online";
  image: ApprovedPhoto | null;
  detailUrl: string | null;
  bookingUrl: string | null;
  priority: number;
  adultThemed: boolean;
  minimumAge?: number | null;
  ageRestriction: string | null;
  beginnerFriendly: boolean | null;
  byob: boolean | null;
  eligibility: "ready" | "needs-photo" | "needs-review" | "promotion-unconfirmed";
  reviewNote: string | null;
  verifiedAt: string;
};

export type HomepageActivity = ActivityDefinition & {
  /** Shared public-facing category derived from the live Acuity title. */
  category?: string;
  /** Optional second photo, configured by exact appointment ID. */
  secondaryImage?: ApprovedPhoto & { contain?: boolean };
  /** Exact bookable variants represented by a consolidated homepage card. */
  bookingVariantIds?: number[];
  bookingVariants?: HomepageActivity[];
  durationMinutes?: number | null;
  listingDescription?: string | null;
  pickupNotes?: string[];
  upcomingSessions?: string[];
  /** Full availability window for date filters; cards still display the next session. */
  filterSessions?: string[];
  /** Acuity spots aligned with filterSessions; ordinary shelves keep open times only. */
  filterSpots?: number[];
  /** Exact live slots, including sold-out times, for the weekly calendar. */
  calendarSlots?: { time: string; calendarId: number; spots: number }[];
  isSeries?: boolean;
  kidsFamily?: boolean;
  analyticsContentId?: string;
  currentPrice: number | null;
  priceUnit: TicketUnit;
  priceEvidence: string | null;
  formerPrice: { amount: number; evidence: string } | null;
  flashSale?: boolean;
  flashSaleLabel?: string | null;
  nextAvailability: string | null;
  availabilityState: "available" | "empty-window" | "unavailable";
  offeringState: "active" | "inactive" | "unverified";
};

export type HomepageData = {
  activities: HomepageActivity[];
  checkedAt: string;
  catalogState: "verified" | "unavailable";
  availabilityState: "verified" | "unavailable";
  availabilityWindowDays: number;
};
