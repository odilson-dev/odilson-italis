import { NextResponse } from "next/server";

/**
 * Returns the visitor country from Cloudflare when available.
 * Local/dev falls back to "ZZ" (unknown).
 */
export async function GET(request: Request) {
  const country =
    request.headers.get("cf-ipcountry") ??
    request.headers.get("CF-IPCountry") ??
    "ZZ";

  return NextResponse.json(
    { country: country.slice(0, 8) },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
