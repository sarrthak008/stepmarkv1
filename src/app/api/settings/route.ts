import { NextResponse } from "next/server";
import { getAppSettings } from "@/services/settings.service";

export async function GET() {
  // Public settings endpoint: safe merged settings for site behaviour/appearance.
  return NextResponse.json(await getAppSettings());
}
