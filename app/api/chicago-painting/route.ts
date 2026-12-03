import { NextResponse } from "next/server";
import { getChicagoPaintingMonth } from "@/lib/askccf/catalog";

export async function GET(request: Request) {
  const month = new URL(request.url).searchParams.get("month") || "";
  if (!/^20\d{2}-(0[1-9]|1[0-2])$/.test(month)) {
    return NextResponse.json({ error: "Invalid month" }, { status: 400 });
  }
  try {
    return NextResponse.json(await getChicagoPaintingMonth(month), {
      headers: { "Cache-Control": "public, max-age=60" },
    });
  } catch {
    return NextResponse.json({ error: "Schedule temporarily unavailable" }, { status: 503 });
  }
}
