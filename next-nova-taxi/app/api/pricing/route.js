import { NextResponse } from "next/server";
import { fetchDistance, calculatePrice } from "@/lib/pricing";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req) {
  try {
    const { origin, destination } = await req.json();
    if (!origin || !destination) {
      return NextResponse.json({ error: "origin_destination_required" }, { status: 400 });
    }
    const info = await fetchDistance(String(origin).slice(0, 300), String(destination).slice(0, 300));
    return NextResponse.json({
      priceCHF: calculatePrice(info.distanceMeters),
      distanceKm: +(info.distanceMeters / 1000).toFixed(2),
      distanceText: info.distanceText,
      durationText: info.durationText,
      approximate: info.approximate,
    });
  } catch (err) {
    console.error("[pricing]", err?.code, err?.message);
    if (err?.code === "NOT_FOUND") {
      return NextResponse.json({ error: "address_not_found" }, { status: 422 });
    }
    return NextResponse.json({ error: "unavailable", detail: String(err?.message || "") }, { status: 502 });
  }
}
