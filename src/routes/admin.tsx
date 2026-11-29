import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { CheckCircle2, LogOut, Pencil, Plus, ShieldAlert } from "lucide-react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import {
  checkIsAdmin,
  deleteFestival,
  listFestivals,
  upsertFestival,
} from "@/lib/festivals.functions";
import type { Festival } from "@/lib/festival-types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AdminFestivalEditor, type FestivalFormValues } from "@/components/AdminFestivalEditor";
import { toast } from "sonner";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Family Admin — Tera Parba" },
      { name: "description", content: "Manage Odia festival dates, content, and family review status." },
      { property: "og:title", content: "Family Admin — Tera Parba" },
      { property: "og:description", content: "Manage Odia festival dates and content." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const queryClient = useQueryClient();
  const runCheckAdmin = useServerFn(checkIsAdmin);
  const runUpsert = useServerFn(upsertFestival);
  const runDelete = useServerFn(deleteFestival);

  const [sessionReady, setSessionReady] = useState(false);
  const [hasSession, setHasSession] = useState(false);
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [editing, setEditing] = useState<Festival | null | "new">(null);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState<"all" | "draft" | "reviewed">("all");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setHasSession(Boolean(data.session));
      setSessionReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setHasSession(Boolean(session));
      setSessionReady(true);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const adminQuery = useQuery({
    queryKey: ["admin-status"],
    queryFn: () => runCheckAdmin(),
    enabled: hasSession,
  });

  const festivalsQuery = useQuery({
    queryKey: ["festivals"],
    queryFn: () => listFestivals(),
    enabled: Boolean(adminQuery.data?.isAdmin),
  });

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    try {
      if (authMode === "signup") {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: `${window.location.origin}/admin` },
        });
        if (error) throw error;
        toast("Check your email to confirm your account, then sign in.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        toast("Signed in.");
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not sign in.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleOAuth = async (provider: "google" | "lovable") => {
    setAuthLoading(true);
    try {
      const res = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: `${window.location.origin}/admin`,
      });
      if (res.error) throw res.error;
    } catch (err) {
      toast(err instanceof Error ? err.message : "Sign-in did not complete.");
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setEditing(null);
    queryClient.removeQueries({ queryKey: ["admin-status"] });
  };

  const handleSave = async (values: FestivalFormValues) => {
    setSaving(true);
    try {
      await runUpsert({ data: values });
      await queryClient.invalidateQueries({ queryKey: ["festivals"] });
      await queryClient.invalidateQueries({ queryKey: ["festival", values.slug] });
      setEditing(null);
      toast("Festival saved.");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not save festival.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this festival from the panji?")) return;
    setSaving(true);
    try {
      await runDelete({ data: { id } });
      await queryClient.invalidateQueries({ queryKey: ["festivals"] });
      setEditing(null);
      toast("Festival deleted.");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not delete festival.");
    } finally {
      setSaving(false);
    }
  };

  if (!sessionReady) {
    return <p className="py-12 text-center text-sm text-muted-foreground">Loading...</p>;
  }

  if (!hasSession) {
    return (
      <div className="animate-gentle-in space-y-5">
        <header className="space-y-1">
          <p className="text-xs font-medium tracking-widest uppercase text-primary">Family Panji</p>
          <h1 className="font-display text-3xl font-medium tracking-tight">Admin Sign In</h1>
          <p className="text-sm text-muted-foreground">
            Sign in with your admin email to update festival dates, abroad dates, and family review
            status.
          </p>
        </header>

        <div className="sacred-card space-y-4 p-5">
          <div className="space-y-2.5">
            <Button
              type="button"
              disabled={authLoading}
              onClick={() => handleOAuth("google")}
              className="h-11 w-full justify-center gap-2.5 rounded-xl border border-[#747775] bg-[#FFFFFF] px-3 text-sm font-medium text-[#1F1F1F] hover:bg-[#F2F2F2] dark:border-[#8E918F] dark:bg-[#131314] dark:text-[#E3E3E3] dark:hover:bg-[#1e1e20]"
            >
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
                <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
              </svg>
              Continue with Google
            </Button>

            <Button
              type="button"
              variant="outline"
              disabled={authLoading}
              onClick={() => handleOAuth("lovable")}
              className="h-11 w-full justify-center gap-2.5 rounded-xl"
            >
              <LovableMark className="h-[18px] w-[18px]" />
              Continue with Lovable
            </Button>
          </div>

          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            <span>or with email</span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <form onSubmit={handleEmailAuth} className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="admin-email">Email</Label>
              <Input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="admin-password">Password</Label>
              <Input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
              />
            </div>
            <Button type="submit" disabled={authLoading} className="h-10 w-full rounded-xl">
              {authMode === "signin" ? "Sign in" : "Create account"}
            </Button>
          </form>

          <button
            type="button"
            onClick={() => setAuthMode((m) => (m === "signin" ? "signup" : "signin"))}
            className="w-full text-center text-xs text-muted-foreground hover:text-foreground"
          >
            {authMode === "signin"
              ? "First time? Create your admin account"
              : "Already have an account? Sign in"}
          </button>
        </div>
      </div>
    );
  }

  if (adminQuery.isLoading) {
    return <p className="py-12 text-center text-sm text-muted-foreground">Checking access...</p>;
  }

  if (!adminQuery.data?.isAdmin) {
    return (
      <div className="sacred-card space-y-3 p-5 text-center">
        <ShieldAlert className="mx-auto h-8 w-8 text-primary" />
        <h1 className="font-display text-xl font-medium">Admin access required</h1>
        <p className="text-sm text-muted-foreground">
          Signed in as <strong className="text-foreground">{adminQuery.data?.email}</strong>. Only
          the family maintainer account can edit panji dates and festival guides.
        </p>
        <Button variant="outline" onClick={handleSignOut} className="rounded-xl">
          <LogOut className="mr-2 h-4 w-4" />
          Sign out
        </Button>
      </div>
    );
  }

  const allFestivals = festivalsQuery.data ?? [];
  const visibleFestivals = allFestivals.filter((f) => {
    if (filter === "draft") return !f.family_reviewed;
    if (filter === "reviewed") return f.family_reviewed;
    return true;
  });
  const reviewedCount = allFestivals.filter((f) => f.family_reviewed).length;

  return (
    <div className="animate-gentle-in space-y-5">
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium tracking-widest uppercase text-primary">Family Panji</p>
          <h1 className="font-display truncate text-2xl font-medium">Manage Festivals</h1>
          <p className="text-xs text-muted-foreground">
            {reviewedCount} of {allFestivals.length} reviewed by family
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={handleSignOut} className="rounded-xl text-xs">
          <LogOut className="mr-1.5 h-3.5 w-3.5" />
          Sign out
        </Button>
      </header>

      {editing ? (
        <AdminFestivalEditor
          initial={editing === "new" ? null : editing}
          saving={saving}
          onSave={handleSave}
          {...(editing === "new" ? {} : { onDelete: handleDelete })}
          onClose={() => setEditing(null)}
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-xl bg-muted p-0.5 text-xs font-medium">
              {(["all", "draft", "reviewed"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`rounded-lg px-2.5 py-1 capitalize transition-colors ${
                    filter === tab
                      ? "bg-background text-foreground shadow-xs"
                      : "text-muted-foreground"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <Button size="sm" onClick={() => setEditing("new")} className="rounded-xl">
              <Plus className="mr-1.5 h-4 w-4" />
              Add festival
            </Button>
          </div>

          <div className="space-y-2">
            {visibleFestivals.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setEditing(f)}
                className="sacred-card grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-3.5 text-left transition-colors hover:border-primary/40"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-sm font-medium">{f.name_en}</span>
                    {f.family_reviewed ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary/12 px-2 py-0.5 text-[10px] font-medium text-primary">
                        <CheckCircle2 className="h-3 w-3" />
                        Reviewed
                      </span>
                    ) : (
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium uppercase text-muted-foreground">
                        draft
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {f.start_date
                      ? f.end_date
                        ? `${f.start_date} → ${f.end_date}`
                        : f.start_date
                      : "No date set"}
                    {f.abroad_start_date ? ` · Abroad: ${f.abroad_start_date}` : ""}
                  </p>
                </div>
                <Pencil className="h-4 w-4 shrink-0 text-muted-foreground" />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}