import { MessageCircle, Copy, Check, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { JhotiDivider } from "./JhotiDivider";
import type { Festival, RegionMode } from "@/lib/festival-types";
import { formatFestivalDateRange, isFestivalUpcoming, getTodayYmd } from "@/lib/festival-dates";

interface WhatsAppCardDialogProps {
  festival: Festival;
  region: RegionMode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function WhatsAppCardDialog({
  festival,
  region,
  open,
  onOpenChange,
}: WhatsAppCardDialogProps) {
  const [copied, setCopied] = useState(false);
  const today = getTodayYmd(region);
  const upcoming = isFestivalUpcoming(festival, today, region);
  const dateLabel = upcoming ? formatFestivalDateRange(festival, region) : "2027 date coming soon";

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  if (!open) return null;

  const shareText = [
    `🙏 ${festival.name_en} (${festival.name_or})`,
    `📅 ${dateLabel}`,
    "",
    festival.one_line_meaning,
    "",
    typeof window !== "undefined" ? window.location.href : "",
  ]
    .filter(Boolean)
    .join("\n");

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard denial
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Share on WhatsApp"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={() => onOpenChange(false)}
    >
      <div
        className="w-full max-w-sm rounded-2xl border border-border bg-card p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-medium text-foreground">Share on WhatsApp</h2>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Close"
            className="rounded-full p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="sacred-countdown rounded-2xl p-5 text-center">
          <img
            src="/icon-192.png"
            alt=""
            className="mx-auto h-12 w-12 rounded-full border border-sacred-gold/40 object-cover"
          />
          <p className="font-odia mt-3 text-lg text-sacred-gold">{festival.name_or}</p>
          <h3 className="font-display mt-0.5 text-2xl font-medium leading-snug">
            {festival.name_en}
          </h3>
          <p className="mt-1.5 text-xs tracking-wide uppercase text-sacred-deep-foreground/75">
            {dateLabel}
          </p>
          <JhotiDivider className="my-3 opacity-60" />
          <p className="text-sm leading-relaxed text-sacred-deep-foreground/90">
            {festival.one_line_meaning}
          </p>
        </div>

        <div className="mt-4 flex flex-col gap-2">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`${buttonVariants({ variant: "default" })} h-10 w-full rounded-xl`}
          >
            <MessageCircle className="mr-2 h-4 w-4" />
            Open in WhatsApp
          </a>
          <Button variant="outline" onClick={handleCopy} className="w-full rounded-xl">
            {copied ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
            {copied ? "Copied message" : "Copy text"}
          </Button>
        </div>
      </div>
    </div>
  );
}