import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowLeft, CalendarPlus, Check, Flame, MessageCircle, Music } from "lucide-react";
import { getFestivalBySlug } from "@/lib/festivals.functions";
import {
  formatFestivalDateRange,
  formatFullDateWithDay,
  getEffectiveDates,
  getOccurrenceDates,
  getTodayYmd,
  isFestivalUpcoming,
} from "@/lib/festival-dates";
import { downloadFestivalIcs } from "@/lib/ics";
import { useAppPreferences } from "@/lib/app-preferences";
import { useLocalProgress } from "@/lib/local-progress";
import { Button, buttonVariants } from "@/components/ui/button";
import { JhotiDivider } from "@/components/JhotiDivider";
import { WhatsAppCardDialog } from "@/components/WhatsAppCardDialog";
import { toast } from "sonner";
import { useAdminStatus } from "@/lib/admin-status";
import { canShowDraft } from "@/lib/draft-visibility";

const festivalQueryOptions = (slug: string) =>
  queryOptions({
    queryKey: ["festival", slug],
    queryFn: async () => {
      const item = await getFestivalBySlug({ data: { slug } });
      if (!item) throw notFound();
      return item;
    },
    staleTime: 60_000,
  });

export const Route = createFileRoute("/festival/$slug")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(festivalQueryOptions(params.slug)),
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Festival unavailable — Tera Parba" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    return {
      meta: [
        { title: `${loaderData.name_en} (${loaderData.name_or}) — Tera Parba` },
        { name: "description", content: loaderData.one_line_meaning },
        { property: "og:title", content: `${loaderData.name_en} — Tera Parba` },
        { property: "og:description", content: loaderData.one_line_meaning },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: FestivalDetailPage,
});

function FestivalDetailPage() {
  const { isAdmin } = useAdminStatus();
  const { slug } = Route.useParams();
  const { data: festival } = useSuspenseQuery(festivalQueryOptions(slug));
  const { region } = useAppPreferences();
  const {
    observed,
    checklists,
    manabasaDays,
    toggleObserved,
    toggleChecklistItem,
    toggleManabasaDay,
  } = useLocalProgress();
  const [shareOpen, setShareOpen] = useState(false);

  const effectiveRegion = festival.abroad_start_date ? region : "india";
  const todayYmd = getTodayYmd(effectiveRegion);
  const upcoming = isFestivalUpcoming(festival, todayYmd, effectiveRegion);
  const { start, isAbroadAdjusted } = getEffectiveDates(festival, effectiveRegion);
  const occurrences =
    festival.recurrence_weekday !== null ? getOccurrenceDates(festival, effectiveRegion) : [];

  const isObserved = observed.includes(festival.slug);
  const checkedIndices = new Set(checklists[festival.slug] ?? []);
  const bhajanUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `${festival.name_en} odia bhajan`,
  )}`;

  const handleDownloadCalendar = () => {
    if (!start || !upcoming) {
      toast("2027 date coming soon — calendar file will be ready once added.");
      return;
    }
    downloadFestivalIcs(festival, effectiveRegion);
    toast("Calendar file downloaded with evening-before and morning alerts.");
  };

  const handleObserveToggle = () => {
    toggleObserved(festival.slug);
    toast(
      isObserved ? "Removed from observed festivals." : `Marked ${festival.name_en} as observed.`,
    );
  };

  return (
    <article className="animate-gentle-in space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        All festivals
      </Link>

      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium tracking-wider uppercase text-primary">
            {festival.season}
          </span>
          {canShowDraft(isAdmin, festival.family_reviewed) && (
            <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
              Draft · not yet reviewed by family
            </span>
          )}
        </div>

        <h1 className="font-display text-3xl font-medium tracking-tight text-foreground">
          {festival.name_en}
        </h1>
        <p className="font-odia text-xl text-primary/90">{festival.name_or}</p>

        <div className="pt-1 text-sm">
          {upcoming ? (
            <p className="font-medium text-foreground">
              {formatFestivalDateRange(festival, effectiveRegion)}
              {isAbroadAdjusted ? " (Abroad)" : ""}
            </p>
          ) : (
            <div className="space-y-0.5">
              <p className="font-medium text-foreground">2027 date coming soon</p>
              {start && (
                <p className="text-xs text-muted-foreground">
                  Last year&apos;s date: {formatFestivalDateRange(festival, effectiveRegion)}
                </p>
              )}
            </div>
          )}
          {festival.recurrence_note && (
            <p className="mt-1 text-xs text-muted-foreground">{festival.recurrence_note}</p>
          )}
        </div>
      </header>

      {occurrences.length > 1 && upcoming && (
        <section className="sacred-card p-4">
          <p className="text-xs font-medium tracking-wide uppercase text-muted-foreground">
            Dates in this observance
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            {occurrences.map((ymd, idx) => {
              const kept = manabasaDays.includes(ymd);
              return (
                <button
                  key={ymd}
                  type="button"
                  onClick={() => toggleManabasaDay(ymd)}
                  className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                    kept
                      ? "border-primary/40 bg-primary/10 text-foreground"
                      : "border-border bg-background text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span>
                    <span className="block font-medium text-foreground">Week {idx + 1}</span>
                    <span>{formatFullDateWithDay(ymd)}</span>
                  </span>
                  {kept && <Check className="h-3.5 w-3.5 shrink-0 text-primary" />}
                </button>
              );
            })}
          </div>
        </section>
      )}

      <div className="space-y-2.5">
        <Button
          type="button"
          onClick={handleObserveToggle}
          variant={isObserved ? "secondary" : "default"}
          className="h-11 w-full rounded-xl text-sm font-medium"
        >
          <Flame className="mr-2 h-4 w-4" />
          {isObserved ? "Observed — tap to undo" : "I observed this"}
        </Button>

        <div className="grid grid-cols-3 gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleDownloadCalendar}
            className="h-auto flex-col gap-1 rounded-xl py-2.5 text-xs"
          >
            <CalendarPlus className="h-4 w-4 text-primary" />
            <span>Add to cal</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setShareOpen(true)}
            className="h-auto flex-col gap-1 rounded-xl py-2.5 text-xs"
          >
            <MessageCircle className="h-4 w-4 text-primary" />
            <span>WhatsApp</span>
          </Button>
          <a
            href={bhajanUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`${buttonVariants({ variant: "outline" })} h-auto flex-col gap-1 rounded-xl py-2.5 text-xs`}
          >
            <Music className="h-4 w-4 text-primary" />
            <span>Puja songs</span>
          </a>
        </div>
      </div>

      <JhotiDivider />

      <section className="space-y-2">
        <h2 className="font-display text-lg font-medium">Why we celebrate</h2>
        <p className="text-[15px] leading-relaxed text-foreground/90">{festival.explanation}</p>
      </section>

      {festival.steps.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-lg font-medium">How it&apos;s observed at home</h2>
          <ol className="space-y-3">
            {festival.steps.map((step, i) => (
              <li key={i} className="flex gap-3 text-[15px] leading-relaxed text-foreground/90">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-secondary font-display text-xs font-medium text-primary">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {festival.checklist.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-lg font-medium">What you need</h2>
            <span className="text-xs text-muted-foreground">
              {checkedIndices.size} of {festival.checklist.length} ready
            </span>
          </div>
          <ul className="sacred-card divide-y divide-border/70">
            {festival.checklist.map((item, idx) => {
              const checked = checkedIndices.has(idx);
              return (
                <li key={idx}>
                  <button
                    type="button"
                    onClick={() => toggleChecklistItem(festival.slug, idx)}
                    className="flex w-full items-start gap-3 px-4 py-3 text-left text-sm transition-colors hover:bg-secondary/35"
                  >
                    <span
                      className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border transition-colors ${
                        checked
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background"
                      }`}
                    >
                      {checked && <Check className="h-3.5 w-3.5" />}
                    </span>
                    <span
                      className={checked ? "text-muted-foreground line-through" : "text-foreground"}
                    >
                      {item}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {festival.food_ideas.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-lg font-medium">Food &amp; pithas</h2>
          <div className="space-y-2.5">
            {festival.food_ideas.map((food, idx) => (
              <div key={idx} className="sacred-card p-4">
                <p className="font-display text-base font-medium text-foreground">{food.name}</p>
                {food.note && (
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{food.note}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      <aside className="rounded-2xl bg-secondary/70 p-4 text-sm leading-relaxed text-secondary-foreground">
        Every Odia family observes this a little differently — some keep a full fast, others light a
        single lamp or call home. Do what feels gentle and meaningful for your household.
      </aside>

      <WhatsAppCardDialog
        festival={festival}
        region={effectiveRegion}
        open={shareOpen}
        onOpenChange={setShareOpen}
      />
    </article>
  );
}
