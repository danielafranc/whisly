import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { metadataFromUrl, scrapeProduct } from "@/lib/scraper";
import { UnsafeUrlError } from "@/lib/safe-fetch";

/** Requires auth, or it would be an open proxy. */
export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const url = request.nextUrl.searchParams.get("url")?.trim();
  if (!url || url.length > 2000) {
    return NextResponse.json({ error: "Falta el link" }, { status: 400 });
  }

  try {
    const meta = await scrapeProduct(url);
    return NextResponse.json(meta);
  } catch (err) {
    if (err instanceof UnsafeUrlError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json({ ...metadataFromUrl(url), blocked: false });
  }
}
