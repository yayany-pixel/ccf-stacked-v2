import { redirect } from "next/navigation";
import { CHICAGO_KIDS_WHEEL_CALENDAR } from "@/lib/homepage/manifest";

export default function KidsWheelThrowingCalendar() {
  redirect(CHICAGO_KIDS_WHEEL_CALENDAR);
}
