import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { Check, ChevronRight, Flame } from "lucide-react";
import { listFestivals } from "@/lib/festivals.functions";
import { computeMilestones, useLocalProgress } from "@/lib/local-progress";
import { JhotiDivider } from "@/components/JhotiDivider";

const festivalsQueryOptions = queryOptions({
  queryKey: ["festivals"],
  queryFn: () => listFestivals(),
  staleTime: 60_000,
});

export const Route = createFileRoute("/journey")({
  loader: ({ context }) => context.queryClient.ensureQueryData(festivalsQueryOptions),
  head: () => ({
    meta: [
      { title: "Your Devotional Journey — Tera Parba" },
      {
        name: "description",
        content: "Keep track of the Odia festivals you have observed and gentle seasonal milestones.",
      },
      { property: "og:title", content: "Your Devotional Journey — Tera Parba" },
      {
        property: "og:description",
        content: "Keep track of the Odia festivals you have observed and gentle seasonal milestones.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: JourneyPage,
});

function JourneyPage() {
  const { data: festivals } = useSuspenseQuery(festivalsQueryOptions);
  const { observed, manabasaDays } = useLocalProgress();

  const milestones = computeMilestones(festivals, observed, manabasaDays);
  const earnedCount = milestones.filter((m) => m.earned).length;
  const observedFestivals = festivals.filter((f) => observed.includes(f.slug));

  return (
    <div className="animate-gentle-in space-y-6">
      <header className="space-y-1">
        <p className="text-xs font-medium tracking-widest uppercase text-primary">
          Your observance
        </p>
        <h1 className="font-display text-3xl font-medium tracking-tight">Devotional Journey</h1>
        <p className="text-sm text-muted-foreground">
          A quiet record of the festivals you&apos;ve kept — no scores, no rush.
        </p>
      </header>

      <section className="sacred-countdown grid grid-cols-2 gap-4 rounded-2xl p-5">
        <div>
          <p className="text-xs uppercase tracking-wider text-sacred-deep-foreground/70">
            Festivals observed
          </p>
          <p className="font-display mt-1 text-3xl font-medium">{observed.length}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wider text-sacred-deep-foreground/70">
            Milestones kept
          </p>
          <p className="font-display mt-1 text-3xl font-medium">
            {earnedCount}
            <span className="text-base text-sacred-deep-foreground/60">/{milestones.length}</span>
          </p>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-medium">Milestones</h2>
        <div className="space-y-2.5">
          {milestones.map((m) => (
            <div
              key={m.id}
              className={`sacred-card flex items-start gap-3.5 p-4 transition-colors ${
                m.earned ? "border-primary/35 bg-primary/5" : ""
              }`}
            >
              <div
                className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full ${
                  m.earned
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-muted-foreground"
                }`}
              >
                {m.earned ? <Check className="h-4 w-4" /> : <Flame className="h-4 w-4" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-display text-base font-medium text-foreground">{m.title}</p>
                  <span className="text-xs font-medium text-primary">{m.progressLabel}</span>
                </div>
                <p className="font-odia text-xs text-muted-foreground">{m.odiaTitle}</p>
                <p className="mt-1 text-sm text-muted-foreground">{m.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <JhotiDivider />

      <section className="space-y-3">
        <h2 className="font-display text-lg font-medium">Observed so far</h2>
        {observedFestivals.length === 0 ? (
          <div className="sacred-card p-5 text-center">
            <p className="text-sm text-muted-foreground">
              Tap &ldquo;I observed this&rdquo; on any festival page to begin your record.
            </p>
            <Link
              to="/"
              className="mt-3 inline-flex text-sm font-medium text-primary hover:underline"
            >
              Browse upcoming festivals
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {observedFestivals.map((festival) => (
              <Link
                key={festival.id}
                to="/festival/$slug"
                params={{ slug: festival.slug }}
                className="sacred-card grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-3.5 transition-colors hover:border-primary/40"
              >
                <div className="min-w-0">
                  <p className="font-display truncate text-base font-medium">{festival.name_en}</p>
                  <p className="font-odia truncate text-xs text-muted-foreground">
                    {festival.name_or}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}