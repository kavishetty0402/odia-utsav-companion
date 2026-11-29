import { useState } from "react";
import { Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { Festival, FoodIdea } from "@/lib/festival-types";

export interface FestivalFormValues {
  id?: string;
  slug: string;
  name_en: string;
  name_or: string;
  start_date: string | null;
  end_date: string | null;
  abroad_start_date: string | null;
  abroad_end_date: string | null;
  recurrence_weekday: number | null;
  recurrence_note: string | null;
  season: string;
  one_line_meaning: string;
  explanation: string;
  steps: string[];
  checklist: string[];
  food_ideas: FoodIdea[];
  family_reviewed: boolean;
  sort_order: number;
}

interface Props {
  initial: Festival | null;
  saving: boolean;
  onSave: (values: FestivalFormValues) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
  onClose: () => void;
}

export function AdminFestivalEditor({ initial, saving, onSave, onDelete, onClose }: Props) {
  const [nameEn, setNameEn] = useState(initial?.name_en ?? "");
  const [nameOr, setNameOr] = useState(initial?.name_or ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [startDate, setStartDate] = useState(initial?.start_date ?? "");
  const [endDate, setEndDate] = useState(initial?.end_date ?? "");
  const [abroadStartDate, setAbroadStartDate] = useState(initial?.abroad_start_date ?? "");
  const [abroadEndDate, setAbroadEndDate] = useState(initial?.abroad_end_date ?? "");
  const [recurrenceWeekday, setRecurrenceWeekday] = useState(
    initial?.recurrence_weekday !== null && initial?.recurrence_weekday !== undefined
      ? String(initial.recurrence_weekday)
      : "",
  );
  const [recurrenceNote, setRecurrenceNote] = useState(initial?.recurrence_note ?? "");
  const [season, setSeason] = useState(initial?.season ?? "Kartika");
  const [oneLine, setOneLine] = useState(initial?.one_line_meaning ?? "");
  const [explanation, setExplanation] = useState(initial?.explanation ?? "");
  const [stepsText, setStepsText] = useState((initial?.steps ?? []).join("\n"));
  const [checklistText, setChecklistText] = useState((initial?.checklist ?? []).join("\n"));
  const [foodText, setFoodText] = useState(
    (initial?.food_ideas ?? []).map((f) => `${f.name} | ${f.note}`).join("\n"),
  );
  const [familyReviewed, setFamilyReviewed] = useState(initial?.family_reviewed ?? false);
  const [sortOrder, setSortOrder] = useState(String(initial?.sort_order ?? 50));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const computedSlug =
      slug.trim() ||
      nameEn
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

    const food_ideas: FoodIdea[] = foodText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [name, ...rest] = line.split("|");
        return { name: (name ?? "").trim(), note: rest.join("|").trim() };
      })
      .filter((f) => f.name.length > 0);

    await onSave({
      ...(initial?.id ? { id: initial.id } : {}),
      slug: computedSlug,
      name_en: nameEn.trim(),
      name_or: nameOr.trim(),
      start_date: startDate.trim() || null,
      end_date: endDate.trim() || null,
      abroad_start_date: abroadStartDate.trim() || null,
      abroad_end_date: abroadEndDate.trim() || null,
      recurrence_weekday: recurrenceWeekday === "" ? null : Number(recurrenceWeekday),
      recurrence_note: recurrenceNote.trim() || null,
      season: season.trim() || "Kartika",
      one_line_meaning: oneLine.trim(),
      explanation: explanation.trim(),
      steps: stepsText.split("\n").map((s) => s.trim()).filter(Boolean),
      checklist: checklistText.split("\n").map((s) => s.trim()).filter(Boolean),
      food_ideas,
      family_reviewed: familyReviewed,
      sort_order: Number(sortOrder) || 0,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="sacred-card space-y-4 p-4">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <h2 className="font-display text-lg font-medium">
          {initial ? `Edit ${initial.name_en}` : "Add festival"}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close editor"
          className="rounded-full p-1 text-muted-foreground hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex items-center justify-between rounded-xl bg-secondary/60 px-3.5 py-2.5">
        <div>
          <Label htmlFor="family-reviewed" className="text-sm font-medium">
            Reviewed by family
          </Label>
          <p className="text-xs text-muted-foreground">
            Removes the subtle &ldquo;draft&rdquo; label from this festival.
          </p>
        </div>
        <Switch
          id="family-reviewed"
          checked={familyReviewed}
          onCheckedChange={setFamilyReviewed}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="name-en">English name</Label>
          <Input id="name-en" value={nameEn} onChange={(e) => setNameEn(e.target.value)} required />
        </div>
        <div className="space-y-1">
          <Label htmlFor="name-or">Odia name (ଓଡ଼ିଆ)</Label>
          <Input
            id="name-or"
            className="font-odia"
            value={nameOr}
            onChange={(e) => setNameOr(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label htmlFor="start-date">India start date</Label>
          <Input id="start-date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </div>
        <div className="space-y-1">
          <Label htmlFor="end-date">India end date</Label>
          <Input id="end-date" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label htmlFor="abroad-start">Abroad start (optional)</Label>
          <Input
            id="abroad-start"
            type="date"
            value={abroadStartDate}
            onChange={(e) => setAbroadStartDate(e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="abroad-end">Abroad end (optional)</Label>
          <Input
            id="abroad-end"
            type="date"
            value={abroadEndDate}
            onChange={(e) => setAbroadEndDate(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label htmlFor="season">Season</Label>
          <Input id="season" value={season} onChange={(e) => setSeason(e.target.value)} required />
        </div>
        <div className="space-y-1">
          <Label htmlFor="slug">URL slug</Label>
          <Input
            id="slug"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="auto-generated"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label htmlFor="recurrence-day">Weekly day (0=Sun..4=Thu)</Label>
          <Input
            id="recurrence-day"
            type="number"
            min={0}
            max={6}
            value={recurrenceWeekday}
            onChange={(e) => setRecurrenceWeekday(e.target.value)}
            placeholder="blank if none"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="sort-order">Order</Label>
          <Input id="sort-order" type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />
        </div>
      </div>

      <div className="space-y-1">
        <Label htmlFor="recurrence-note">Multi-day / recurrence note</Label>
        <Input
          id="recurrence-note"
          value={recurrenceNote}
          onChange={(e) => setRecurrenceNote(e.target.value)}
          placeholder="e.g. Every Thursday from 3 Dec to 24 Dec"
        />
      </div>

      <div className="space-y-1">
        <Label htmlFor="one-line">One-line meaning (shown on home &amp; WhatsApp card)</Label>
        <Input id="one-line" value={oneLine} onChange={(e) => setOneLine(e.target.value)} required />
      </div>

      <div className="space-y-1">
        <Label htmlFor="explanation">Explanation</Label>
        <Textarea
          id="explanation"
          rows={4}
          value={explanation}
          onChange={(e) => setExplanation(e.target.value)}
          required
        />
      </div>

      <div className="space-y-1">
        <Label htmlFor="steps">How it&apos;s observed (one step per line)</Label>
        <Textarea id="steps" rows={4} value={stepsText} onChange={(e) => setStepsText(e.target.value)} />
      </div>

      <div className="space-y-1">
        <Label htmlFor="checklist">What you need (one item per line)</Label>
        <Textarea
          id="checklist"
          rows={4}
          value={checklistText}
          onChange={(e) => setChecklistText(e.target.value)}
        />
      </div>

      <div className="space-y-1">
        <Label htmlFor="food">Food ideas (one per line: Dish Name | Short note)</Label>
        <Textarea id="food" rows={3} value={foodText} onChange={(e) => setFoodText(e.target.value)} />
      </div>

      <div className="flex items-center justify-between gap-2 pt-2">
        {initial && onDelete ? (
          <Button
            type="button"
            variant="outline"
            disabled={saving}
            onClick={() => onDelete(initial.id)}
            className="rounded-xl text-destructive hover:text-destructive"
          >
            <Trash2 className="mr-1.5 h-4 w-4" />
            Delete
          </Button>
        ) : (
          <span />
        )}
        <div className="flex gap-2">
          <Button type="button" variant="ghost" onClick={onClose} className="rounded-xl">
            Cancel
          </Button>
          <Button type="submit" disabled={saving} className="rounded-xl">
            {saving ? "Saving..." : "Save changes"}
          </Button>
        </div>
      </div>
    </form>
  );
}