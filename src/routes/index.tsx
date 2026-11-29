import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { ChevronRight, Flame, Globe, Search, X } from "lucide-react";
import { listFestivals } from "@/lib/festivals.functions";
import {
  formatFestivalDateRange,
  formatFullDateWithDay,
  getTodayYmd,
  groupUpcomingByMonth,
  hasAnyAbroadDate,
} from "@/lib/festival-dates";
import { useAppPreferences } from "@/lib/app-preferences";
import { useLocalProgress } from "@/lib/local-progress";
import { JhotiDivider } from "@/components/JhotiDivider";
import jagannathSplash from "@/assets/jagannath-eyes-splash.png.asset.json";
import { useAdminStatus } from "@/lib/admin-status";
import { canShowDraft } from "@/lib/draft-visibility";

const festivalsQueryOptions = queryOptions({
  queryKey: ["festivals"],
  queryFn: () => listFestivals(),
  staleTime: 60_000,
});

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(festivalsQueryOptions),
  head: () => ({
    meta: [
      { title: "Tera Parba — Odia Pujas & Festivals" },
      {
        name: "description",
        content:
          "Upcoming Odia pujas and festivals from the family panji, with warm guides, checklists, and pithas.",
      },
      { property: "og:title", content: "Tera Parba — Odia Pujas & Festivals" },
      {
        property: "og:description",
        content:
          "Upcoming Odia pujas and festivals from the family panji, with warm guides, checklists, and pithas.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { isAdmin } = useAdminStatus();
  const { data: festivals } = useSuspenseQuery(festivalsQueryOptions);
  const { region, setRegion, userName } = useAppPreferences();
  const { observed } = useLocalProgress();
  const [query, setQuery] = useState("");

  const showRegionToggle = useMemo(() => hasAnyAbroadDate(festivals), [festivals]);
  const activeRegion = showRegionToggle ? region : "india";
  const todayYmd = getTodayYmd(activeRegion);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return festivals;
    return festivals.filter((f) => {
      const hay = [
        f.name_en,
        f.name_or,
        f.one_line_meaning,
        f.season,
        ...f.food_ideas.map((d) => d.name),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [festivals, query]);

  const { upcomingGroups, comingSoon, nextFestival } = useMemo(
    () => groupUpcomingByMonth(filtered, todayYmd, activeRegion),
    [filtered, todayYmd, activeRegion],
  );

  const observedSet = useMemo(() => new Set(observed), [observed]);

  return (
    <div className="animate-gentle-in space-y-6">
      {userName && (
        <p className="font-display text-xl font-medium tracking-tight text-foreground">
          Hi, {userName}
        </p>
      )}

      {showRegionToggle && (
        <div className="flex items-center justify-between rounded-xl border border-border bg-card px-3.5 py-2">
          <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <Globe className="h-3.5 w-3.5" />
            Festival dates for
          </span>
          <div className="inline-flex rounded-lg bg-muted p-0.5 text-xs font-medium">
            <button
              type="button"
              onClick={() => setRegion("india")}
              className={`rounded-md px-2.5 py-1 transition-colors ${
                activeRegion === "india"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground"
              }`}
            >
              India
            </button>
            <button
              type="button"
              onClick={() => setRegion("abroad")}
              className={`rounded-md px-2.5 py-1 transition-colors ${
                activeRegion === "abroad"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground"
              }`}
            >
              Abroad
            </button>
          </div>
        </div>
      )}

      {!query.trim() && nextFestival && (
        <Link
          to="/festival/$slug"
          params={{ slug: nextFestival.festival.slug }}
          className="sacred-countdown relative block overflow-hidden rounded-2xl p-5 transition-transform active:scale-[0.99]"
        >
          <img
            src={jagannathSplash.url}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -right-6 -top-4 h-44 w-44 rounded-full object-cover opacity-22 mix-blend-luminosity"
          />
          <div className="relative">
            <p className="text-xs font-medium tracking-widest uppercase text-sacred-gold">
              {nextFestival.daysAway === 0
                ? "Observed today"
                : nextFestival.daysAway === 1
                  ? "Tomorrow"
                  : `In ${nextFestival.daysAway} days`}
            </p>
            <p className="font-odia mt-2 text-base text-sacred-deep-foreground/85">
              {nextFestival.festival.name_or}
            </p>
            <h1 className="font-display mt-0.5 text-3xl font-medium tracking-tight">
              {nextFestival.festival.name_en}
            </h1>
            <p className="mt-1.5 text-sm text-sacred-deep-foreground/75">
              {formatFullDateWithDay(nextFestival.nextDate)}
            </p>
            <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-sacred-deep-foreground/85">
              {nextFestival.festival.one_line_meaning}
            </p>
          </div>
        </Link>
      )}

      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search English / ଓଡ଼ିଆ"
          aria-label="Search festivals in English or Odia"
          className="w-full rounded-xl border border-input bg-card py-2.5 pl-10 pr-9 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {upcomingGroups.length === 0 && comingSoon.length === 0 ? (
        <div className="py-12 text-center">
          <p className="font-display text-lg">No matching festivals</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try another spelling in English or Odia script.
          </p>
        </div>
      ) : (
        <div className="space-y-7">
          {upcomingGroups.map((group) => (
            <section key={group.monthKey} className="space-y-2.5">
              <h2 className="font-display text-sm font-medium tracking-wide uppercase text-muted-foreground">
                {group.label}
              </h2>
              <div className="space-y-2.5">
                {group.items.map((festival) => {
                  const isObserved = observedSet.has(festival.slug);
                  return (
                    <Link
                      key={festival.id}
                      to="/festival/$slug"
                      params={{ slug: festival.slug }}
                      className="sacred-card grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-4 transition-colors hover:border-primary/40 active:bg-secondary/40"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="font-display text-base font-medium text-foreground">
                            {festival.name_en}
                          </span>
                          {canShowDraft(isAdmin, festival.family_reviewed) && (
                            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium tracking-wide uppercase text-muted-foreground">
                              draft
                            </span>
                          )}
                        </div>
                        <p className="font-odia mt-0.5 text-sm text-muted-foreground">
                          {festival.name_or}
                        </p>
                        <p className="mt-1.5 text-xs font-medium text-primary">
                          {formatFestivalDateRange(festival, activeRegion)}
                        </p>
                        {festival.recurrence_note && (
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {festival.recurrence_note}
                          </p>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        {isObserved && (
                          <span
                            title="Observed"
                            className="grid h-7 w-7 place-items-center rounded-full bg-primary/12 text-primary"
                          >
                            <Flame className="h-3.5 w-3.5" />
                          </span>
                        )}
                        <ChevronRight className="h-4 w-4 text-muted-foreground/70" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}

          {comingSoon.length > 0 && (
            <section className="space-y-2.5 pt-2">
              <JhotiDivider />
              <div className="pt-1">
                <h2 className="font-display text-sm font-medium tracking-wide uppercase text-muted-foreground">
                  Later in the Odia year
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  2027 dates will appear once confirmed from the family panji.
                </p>
              </div>
              <div className="space-y-2">
                {comingSoon.map((festival) => {
                  const isObserved = observedSet.has(festival.slug);
                  return (
                    <Link
                      key={festival.id}
                      to="/festival/$slug"
                      params={{ slug: festival.slug }}
                      className="sacred-card grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-3.5 transition-colors hover:border-primary/40"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="font-display text-base font-medium text-foreground">
                            {festival.name_en}
                          </span>
                          {canShowDraft(isAdmin, festival.family_reviewed) && (
                            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium tracking-wide uppercase text-muted-foreground">
                              draft
                            </span>
                          )}
                        </div>
                        <p className="font-odia mt-0.5 text-sm text-muted-foreground">
                          {festival.name_or}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">2027 date coming soon</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        {isObserved && (
                          <span className="grid h-7 w-7 place-items-center rounded-full bg-primary/12 text-primary">
                            <Flame className="h-3.5 w-3.5" />
                          </span>
                        )}
                        <ChevronRight className="h-4 w-4 text-muted-foreground/70" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
