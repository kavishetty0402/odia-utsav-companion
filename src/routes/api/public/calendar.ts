import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { parseFestivalRow, type RegionMode } from "@/lib/festival-types";
import { getTodayYmd } from "@/lib/festival-dates";
import { generateAllFestivalsIcs } from "@/lib/ics";

export const Route = createFileRoute("/api/public/calendar")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const regionParam = url.searchParams.get("region");
        const region: RegionMode = regionParam === "abroad" ? "abroad" : "india";

        const supabaseUrl = process.env["SUPABASE_URL"]!;
        const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
        const supabase = createClient<Database>(supabaseUrl, key, {
          auth: { persistSession: false, autoRefreshToken: false },
          global: {
            fetch: (input, init) => {
              const h = new Headers(init?.headers);
              if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
                h.delete("Authorization");
              }
              h.set("apikey", key);
              return fetch(input, { ...init, headers: h });
            },
          },
        });

        const { data, error } = await supabase
          .from("festivals")
          .select("*")
          .order("sort_order", { ascending: true });

        if (error) {
          return new Response("Could not load calendar feed", { status: 500 });
        }

        const festivals = (data ?? []).map(parseFestivalRow);
        const ics = generateAllFestivalsIcs(festivals, region, getTodayYmd(region));

        return new Response(ics, {
          status: 200,
          headers: {
            "Content-Type": "text/calendar; charset=utf-8",
            "Content-Disposition": 'inline; filename="tera-parba-odia-festivals.ics"',
            "Cache-Control": "public, max-age=1800",
          },
        });
      },
    },
  },
});