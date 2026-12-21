import { occasionPage } from "@/lib/occasions/poster";
export const dynamic = "force-static";
export function GET() {
  return occasionPage();
}
