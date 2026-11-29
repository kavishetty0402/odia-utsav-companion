import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { parseFestivalRow, type Festival } from "./festival-types";

function createServerPublicSupabase() {
  const url = process.env["SUPABASE_URL"]!;
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(url, key, {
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
}

export const listFestivals = createServerFn({ method: "GET" }).handler(
  async (): Promise<Festival[]> => {
    const supabase = createServerPublicSupabase();
    const { data, error } = await supabase
      .from("festivals")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []).map(parseFestivalRow);
  },
);

export const getFestivalBySlug = createServerFn({ method: "GET" })
  .inputValidator((input) => z.object({ slug: z.string().min(1) }).parse(input))
  .handler(async ({ data }): Promise<Festival | null> => {
    const supabase = createServerPublicSupabase();
    const { data: row, error } = await supabase
      .from("festivals")
      .select("*")
      .eq("slug", data.slug)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return row ? parseFestivalRow(row) : null;
  });

export const checkIsAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<{ isAdmin: boolean; email: string | null }> => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    const { data: userData } = await context.supabase.auth.getUser();
    return { isAdmin: Boolean(isAdmin), email: userData.user?.email ?? null };
  });

const festivalInputSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z
    .string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug must use lowercase letters, numbers, and hyphens"),
  name_en: z.string().min(1).max(160),
  name_or: z.string().min(1).max(160),
  start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  abroad_start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  abroad_end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  recurrence_weekday: z.number().int().min(0).max(6).nullable(),
  recurrence_note: z.string().max(240).nullable(),
  season: z.string().min(1).max(80),
  one_line_meaning: z.string().min(1).max(300),
  explanation: z.string().min(1).max(4000),
  steps: z.array(z.string().min(1)),
  checklist: z.array(z.string().min(1)),
  food_ideas: z.array(z.object({ name: z.string().min(1), note: z.string() })),
  family_reviewed: z.boolean(),
  sort_order: z.number().int().min(0).max(999),
});

export const upsertFestival = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => festivalInputSchema.parse(input))
  .handler(async ({ data, context }): Promise<Festival> => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Admin access required");

    const payload = {
      slug: data.slug,
      name_en: data.name_en,
      name_or: data.name_or,
      start_date: data.start_date,
      end_date: data.end_date,
      abroad_start_date: data.abroad_start_date,
      abroad_end_date: data.abroad_end_date,
      recurrence_weekday: data.recurrence_weekday,
      recurrence_note: data.recurrence_note,
      season: data.season,
      one_line_meaning: data.one_line_meaning,
      explanation: data.explanation,
      steps: data.steps,
      checklist: data.checklist,
      food_ideas: data.food_ideas,
      family_reviewed: data.family_reviewed,
      sort_order: data.sort_order,
    };

    if (data.id) {
      const { data: updated, error } = await context.supabase
        .from("festivals")
        .update(payload)
        .eq("id", data.id)
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      return parseFestivalRow(updated);
    }

    const { data: inserted, error } = await context.supabase
      .from("festivals")
      .insert(payload)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return parseFestivalRow(inserted);
  });

export const deleteFestival = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }): Promise<{ ok: true }> => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Admin access required");

    const { error } = await context.supabase.from("festivals").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });