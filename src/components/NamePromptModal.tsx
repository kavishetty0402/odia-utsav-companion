import { useEffect, useState, type FormEvent } from "react";
import { useRouterState } from "@tanstack/react-router";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { JhotiDivider } from "@/components/JhotiDivider";
import { useAppPreferences } from "@/lib/app-preferences";

export function FirstOpenNamePrompt() {
  const { showNamePrompt, saveUserName, skipNamePrompt } = useAppPreferences();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [value, setValue] = useState("");

  if (!showNamePrompt || pathname.startsWith("/admin")) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    saveUserName(value);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-name-heading"
      className="fixed inset-0 z-40 flex items-center justify-center bg-background/96 px-6 backdrop-blur-sm"
    >
      <form
        onSubmit={handleSubmit}
        className="animate-gentle-in w-full max-w-sm rounded-2xl border border-border bg-card p-6 text-center shadow-lg"
      >
        <img
          src="/icon-192.png"
          alt=""
          className="mx-auto h-14 w-14 rounded-full border border-sacred-gold/40 object-cover"
        />
        <p className="font-odia mt-4 text-sm text-primary">ନମସ୍କାର</p>
        <h1
          id="welcome-name-heading"
          className="font-display mt-1 text-2xl font-medium tracking-tight text-foreground"
        >
          What should we call you?
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          First name only, if you'd like a personal greeting.
        </p>

        <JhotiDivider className="my-4 opacity-70" />

        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Your first name"
          aria-label="Your first name"
          autoComplete="given-name"
          autoCapitalize="words"
          maxLength={40}
          className="w-full rounded-xl border border-input bg-background px-4 py-3 text-center text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
        />

        <div className="mt-4 flex flex-col gap-2">
          <Button type="submit" disabled={!value.trim()} className="h-11 w-full rounded-xl">
            Continue
          </Button>
          <button
            type="button"
            onClick={skipNamePrompt}
            className="py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Skip
          </button>
        </div>

        <p className="mt-3 text-xs text-muted-foreground">
          Saved only on this device. No account needed.
        </p>
      </form>
    </div>
  );
}

interface NameSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NameSettingsDialog({ open, onOpenChange }: NameSettingsDialogProps) {
  const { userName, saveUserName, clearUserName } = useAppPreferences();
  const [value, setValue] = useState(userName ?? "");

  useEffect(() => {
    if (open) setValue(userName ?? "");
  }, [open, userName]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    saveUserName(value);
    onOpenChange(false);
  };

  const handleRemove = () => {
    clearUserName();
    onOpenChange(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="name-settings-heading"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={() => onOpenChange(false)}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-2xl border border-border bg-card p-5 shadow-2xl"
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 id="name-settings-heading" className="font-display text-lg font-medium text-foreground">
            Your name
          </h2>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Close"
            className="rounded-full p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <label htmlFor="settings-first-name" className="block text-sm text-muted-foreground">
          What should we call you? (First name only)
        </label>
        <input
          id="settings-first-name"
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Your first name"
          autoComplete="given-name"
          autoCapitalize="words"
          maxLength={40}
          className="mt-2.5 w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
        />

        <div className="mt-4 flex flex-col gap-2">
          <Button type="submit" className="h-10 w-full rounded-xl">
            Save
          </Button>
          {userName && (
            <Button
              type="button"
              variant="outline"
              onClick={handleRemove}
              className="h-10 w-full rounded-xl"
            >
              Remove name
            </Button>
          )}
        </div>

        <p className="mt-3 text-center text-xs text-muted-foreground">
          Saved only on this device. No account needed.
        </p>
      </form>
    </div>
  );
}