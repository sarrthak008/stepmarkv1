import { NextResponse } from "next/server";
import { defaultAppSettings } from "@/config/settings.config";

export async function GET() {
  // Public settings endpoint: returns safe defaults. Admin writes go through server actions/admin flows.
  return NextResponse.json(defaultAppSettings);
}
