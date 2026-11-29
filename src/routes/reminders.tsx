import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Bell, CalendarCheck, Check, Copy, ExternalLink, Smartphone } from "lucide-react";
import { listFestivals } from "@/lib/festivals.functions";
import { hasAnyAbroadDate } from "@/lib/festival-dates";
import { useAppPreferences } from "@/lib/app-preferences";
import { Button, buttonVariants } from "@/components/ui/button";
import { JhotiDivider } from "@/components/JhotiDivider";

const festivalsQueryOptions = queryOptions({
  queryKey: ["festivals"],
  queryFn: () => listFestivals(),
  staleTime: 60_000,
});

export const Route = createFileRoute("/reminders")({
  loader: ({ context }) => context.queryClient.ensureQueryData(festivalsQueryOptions),
  head: () => ({
    meta: [
      { title: "Calendar & Reminders — Tera Parba" },
      {
        name: "description",
        content: "Subscribe to all Odia festivals in Apple Calendar or Google Calendar, and add Tera Parba to your phone home screen.",
      },
      { property: "og:title", content: "Calendar & Reminders — Tera Parba" },
      {
        property: "og:description",
        content: "Subscribe to all Odia festivals in Apple Calendar or Google Calendar.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RemindersPage,
});

function RemindersPage() {
  const { data: festivals } = useSuspenseQuery(festivalsQueryOptions);
  const { region } = useAppPreferences();
  const [subscribed, setSubscribed] = useState(false);
  const [copied, setCopied] = useState(false);

  const showAbroad = hasAnyAbroadDate(festivals);
  const activeRegion = showAbroad ? region : "india";
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const feedPath = `/api/public/calendar${activeRegion === "abroad" ? "?region=abroad" : ""}`;
  const httpsUrl = `${origin}${feedPath}`;
  const webcalUrl = httpsUrl.replace(/^https?:\/\//, "webcal://");
  const googleCalUrl = `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcalUrl)}`;

  const handleCopyFeed = async () => {
    try {
      await navigator.clipboard.writeText(httpsUrl);
      setCopied(true);
      setSubscribed(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setSubscribed(true);
    }
  };

  return (
    <div className="animate-gentle-in space-y-6">
      <header className="space-y-1">
        <p className="text-xs font-medium tracking-widest uppercase text-primary">Stay reminded</p>
        <h1 className="font-display text-3xl font-medium tracking-tight">Calendar &amp; Alerts</h1>
        <p className="text-sm text-muted-foreground">
          Subscribe once so every upcoming Odia festival appears automatically in your phone&apos;s
          calendar — great for parents and family abroad.
        </p>
      </header>

      <section className="sacred-card space-y-4 p-5">
        <div className="flex items-start gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/12 text-primary">
            <CalendarCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-medium">Subscribe to all festivals</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Includes evening-before and morning reminders, plus updates whenever new 2027 dates
              are added.
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <a
            href={webcalUrl}
            onClick={() => setSubscribed(true)}
            className={`${buttonVariants({ variant: "default" })} h-11 w-full rounded-xl`}
          >
            <Bell className="mr-2 h-4 w-4" />
            Subscribe on iPhone / Apple Calendar
          </a>

          <a
            href={googleCalUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setSubscribed(true)}
            className={`${buttonVariants({ variant: "outline" })} h-11 w-full rounded-xl`}
          >
            <ExternalLink className="mr-2 h-4 w-4" />
            Subscribe on Google Calendar
          </a>

          <Button
            type="button"
            variant="secondary"
            onClick={handleCopyFeed}
            className="h-10 w-full rounded-xl text-xs"
          >
            {copied ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
            {copied ? "Calendar link copied" : "Copy calendar feed link"}
          </Button>
        </div>

        {subscribed && (
          <div className="rounded-xl border border-primary/30 bg-primary/8 p-3.5 text-xs leading-relaxed text-foreground">
            <p className="font-semibold text-primary">One quick tip for alerts</p>
            <p className="mt-1">
              Google Calendar and iOS often ignore alerts on subscribed calendars. After adding this
              calendar, open its settings in your calendar app and set a default alert (for example,
              the evening before at 7:00 PM and that morning at 7:00 AM). Individual &ldquo;Add to
              cal&rdquo; buttons on each festival page already keep both alerts automatically.
            </p>
          </div>
        )}
      </section>

      <JhotiDivider />

      <section className="sacred-card space-y-3 p-5">
        <div className="flex items-start gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary">
            <Smartphone className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-medium">Add to your home screen</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Keep Tera Parba one tap away with Lord Jagannath&apos;s icon.
            </p>
          </div>
        </div>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li>
            <strong className="font-medium text-foreground">iPhone (Safari):</strong> Tap the Share
            button at the bottom, then choose <em>Add to Home Screen</em>.
          </li>
          <li>
            <strong className="font-medium text-foreground">Android (Chrome):</strong> Tap the menu
            (⋮) in the top right, then choose <em>Add to Home screen</em>.
          </li>
        </ul>
      </section>
    </div>
  );
}