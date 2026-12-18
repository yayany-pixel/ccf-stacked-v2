import { publicWorkshops } from "@/lib/publicWorkshops";
export const revalidate = 300;
export async function GET() {
  try {
    return Response.json({
      provider: "Color Cocktail Factory",
      instructions: "Base prices in USD. Confirm dates, availability and final charges on each Acuity calendar.",
      workshops: await publicWorkshops()
    });
  } catch {
    return Response.json({error: "Check the Acuity calendar directly."},
      {status: 503, headers: {"Cache-Control": "no-store", "Retry-After": "300"}});
  }
}
