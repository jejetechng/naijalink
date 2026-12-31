import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const preferredRegion = "fra1";
export const revalidate = 300;

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return NextResponse.json({ error: "Directory is temporarily unavailable." }, { status: 503 });
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const fields = "source_record_id,name,category,city,state,address,phone,description,website_url";
  const [businesses, services] = await Promise.all([
    supabase.from("businesses").select(fields)
      .eq("is_published", true).eq("state", "Lagos")
      .lt("source_record_id", 910001).order("name").range(0, 999),
    supabase.from("businesses").select(fields)
      .eq("is_published", true).eq("state", "Lagos")
      .gte("source_record_id", 910001).lte("source_record_id", 910020)
      .order("name").limit(20),
  ]);

  if (businesses.error || services.error) {
    console.error("NaijaLink public directory API failed:", businesses.error?.message || services.error?.message);
    return NextResponse.json({ error: "Directory is temporarily unavailable." }, { status: 503 });
  }

  return NextResponse.json(
    { businesses: [...(businesses.data || []), ...(services.data || [])] },
    { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } }
  );
}
