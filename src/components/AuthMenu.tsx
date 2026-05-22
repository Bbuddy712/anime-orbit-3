"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import {
  signInWithEmail,
  signInWithOAuth,
  signOut,
  signUpWithEmail,
} from "@/integrations/supabase/auth-helpers";
import { useSupabaseAuth } from "@/hooks/use-supabase-auth";
import { toast } from "sonner";
import { Github, LogOut, RefreshCw, Sparkles, User } from "lucide-react";
import {
  isFavoriteLocal,
  listFavoritesLocal,
  listWatchlistLocal,
  toggleFavoriteLocal,
  upsertWatchlistLocal,
} from "@/lib/local-watchlist";

const OAUTH_PROVIDERS = [
  { provider: "google", label: "Google", icon: <Sparkles className="h-4 w-4" /> },
  { provider: "github", label: "GitHub", icon: <Github className="h-4 w-4" /> },
] as const;

type OAuthProvider = (typeof OAUTH_PROVIDERS)[number]["provider"];

type AuthMenuProps = {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

function formatUserName(email: string | null | undefined) {
  if (!email) return "AnimeOrbit user";
  return email.includes("@") ? email.split("@")[0] : email;
}

export function AuthMenu({ open, onOpenChange }: AuthMenuProps) {
  const { user } = useSupabaseAuth();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const dialogVisible = open ?? dialogOpen;
  const setDialogVisible = onOpenChange ?? setDialogOpen;

  const userName = useMemo(() => formatUserName(user?.email), [user]);

  const syncPreferences = async () => {
    if (!user) return;

    setSyncing(true);
    try {
      const favorites = listFavoritesLocal();
      const watchlist = listWatchlistLocal();

      const { data: serverFavorites, error: favoritesError } = await supabase
        .from("favorites")
        .select("mal_id,title,image_url,score");
      if (favoritesError) throw favoritesError;

      const remoteFavoriteIds = new Set(serverFavorites?.map((item) => item.mal_id) ?? []);
      for (const favorite of favorites) {
        if (!remoteFavoriteIds.has(favorite.mal_id)) {
          await supabase.from("favorites").insert({
            user_id: user.id,
            mal_id: favorite.mal_id,
            title: favorite.title,
            image_url: favorite.image_url ?? null,
            score: favorite.score ?? null,
          });
        }
      }

      for (const remoteFavorite of serverFavorites ?? []) {
        if (!isFavoriteLocal(remoteFavorite.mal_id)) {
          toggleFavoriteLocal({
            mal_id: remoteFavorite.mal_id,
            title: remoteFavorite.title,
            image_url: remoteFavorite.image_url ?? null,
            score: remoteFavorite.score ?? null,
            total_episodes: null,
          });
        }
      }

      const { data: serverWatchlist, error: watchlistError } = await supabase
        .from("watchlist")
        .select("mal_id,title,image_url,score,total_episodes,status,episodes_watched");
      if (watchlistError) throw watchlistError;

      const remoteWatchlistById = new Map(
        (serverWatchlist ?? []).map((entry) => [entry.mal_id, entry]),
      );

      for (const entry of watchlist) {
        const remote = remoteWatchlistById.get(entry.anime.mal_id);
        if (!remote) {
          await supabase.from("watchlist").upsert(
            {
              user_id: user.id,
              mal_id: entry.anime.mal_id,
              title: entry.anime.title,
              image_url: entry.anime.image_url ?? null,
              total_episodes: entry.anime.total_episodes ?? null,
              status: entry.status,
              episodes_watched: entry.episodes_watched ?? 0,
              score: entry.anime.score ?? null,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "user_id,mal_id" },
          );
        }
      }

      for (const remoteEntry of serverWatchlist ?? []) {
        if (!watchlist.some((entry) => entry.anime.mal_id === remoteEntry.mal_id)) {
          upsertWatchlistLocal(
            {
              mal_id: remoteEntry.mal_id,
              title: remoteEntry.title,
              image_url: remoteEntry.image_url ?? null,
              score: remoteEntry.score ?? null,
              total_episodes: remoteEntry.total_episodes ?? null,
            },
            remoteEntry.status,
            { episodes_watched: remoteEntry.episodes_watched ?? 0 },
          );
        }
      }

      toast.success("Signed in and synced your anime lists.");
    } catch (error) {
      console.error("Auth sync error", error);
      toast.error("Unable to sync your lists. Please try again.");
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    void syncPreferences();
  }, [user]);

  const handleSignOut = async () => {
    await signOut();
    toast.success("Signed out of AnimeOrbit.");
  };

  const handleOAuthSignIn = async (provider: OAuthProvider) => {
    setLoading(true);
    setError(null);
    try {
      const result = await signInWithOAuth(provider);
      if (result.error) {
        setError(result.error.message ?? "Unable to sign in.");
        toast.error(result.error.message ?? "Unable to sign in.");
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const result =
        mode === "signin"
          ? await signInWithEmail(email, password)
          : await signUpWithEmail(email, password);

      if (result.error) {
        setError(result.error.message ?? "Unable to complete authentication.");
        toast.error(result.error.message ?? "Unable to complete authentication.");
        return;
      }

      if (mode === "signup") {
        toast.success("Account created. Check your email to confirm your login.");
      } else {
        toast.success("Signed in successfully.");
      }
      setDialogVisible(false);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : String(caught));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative">
      {user ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-full border border-[rgba(124,58,237,0.12)] bg-[rgba(12,16,28,0.45)] px-3 py-2 text-sm font-semibold text-[#f8fafc] transition hover:bg-[rgba(12,16,28,0.6)]"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#111827]/70 text-[#c7d2fe]">
                <User className="h-4 w-4" />
              </span>
              <span className="hidden sm:inline">{userName}</span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <div className="px-3 py-3 text-sm text-[#cbd5e1]">
              <div className="font-medium text-white">Signed in as</div>
              <div className="truncate text-xs text-[#94a3b8]">{user.email ?? user.id}</div>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={async () => {
                await syncPreferences();
              }}
            >
              <RefreshCw className="h-4 w-4" />
              {syncing ? "Syncing…" : "Sync lists"}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={handleSignOut}>
              <LogOut className="h-4 w-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <button
          type="button"
          onClick={() => setDialogVisible(true)}
          className="inline-flex items-center gap-2 rounded-full border border-[rgba(124,58,237,0.12)] bg-[rgba(12,16,28,0.45)] px-3 py-2 text-sm font-semibold text-[#f8fafc] transition hover:bg-[rgba(12,16,28,0.6)]"
        >
          <Sparkles className="h-4 w-4 text-[#c7d2fe]" />
          Sign in
        </button>
      )}

      <Dialog open={dialogVisible} onOpenChange={setDialogVisible}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{mode === "signin" ? "Welcome back" : "Create your account"}</DialogTitle>
            <DialogDescription>
              {mode === "signin"
                ? "Sign in to sync your favorites, watchlist, and history across devices."
                : "Create an account to make AnimeOrbit your permanent anime home."}
            </DialogDescription>
          </DialogHeader>

          <div className="mt-6 grid gap-3">
            {OAUTH_PROVIDERS.map((item) => (
              <button
                key={item.provider}
                type="button"
                onClick={() => handleOAuthSignIn(item.provider)}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[rgba(124,58,237,0.18)] bg-[rgba(124,58,237,0.06)] px-4 py-3 text-sm font-semibold text-white transition hover:border-[#7c3aed]/40 hover:bg-[rgba(124,58,237,0.12)]"
                disabled={loading}
              >
                {item.icon}
                Continue with {item.label}
              </button>
            ))}

            <div className="relative py-2 text-center text-xs uppercase tracking-[0.32em] text-[#94a3b8]">
              <span className="relative z-10 bg-background px-2">or use email</span>
              <div className="absolute inset-x-0 top-1/2 h-px bg-[rgba(255,255,255,0.08)]" />
            </div>

            <form className="grid gap-3" onSubmit={handleEmailSubmit}>
              <label className="grid gap-2 text-sm text-[#cbd5e1]">
                <span>Email</span>
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  className="rounded-2xl border border-[rgba(124,58,237,0.18)] bg-[#07111f] px-4 py-3 text-sm text-white outline-none transition focus:border-[#7c3aed]"
                  placeholder="you@example.com"
                />
              </label>
              <label className="grid gap-2 text-sm text-[#cbd5e1]">
                <span>Password</span>
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  minLength={6}
                  className="rounded-2xl border border-[rgba(124,58,237,0.18)] bg-[#07111f] px-4 py-3 text-sm text-white outline-none transition focus:border-[#7c3aed]"
                  placeholder="Create a strong password"
                />
              </label>

              {error ? (
                <p className="rounded-2xl bg-[#7c3aed]/10 px-4 py-3 text-sm text-[#e0c5ff]">
                  {error}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-[#a855f7] to-[#7c3aed] px-4 py-3 text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? "Working…" : mode === "signin" ? "Sign in with email" : "Create account"}
              </button>
            </form>
          </div>

          <DialogFooter className="mt-4 justify-between text-sm text-[#94a3b8]">
            <button
              type="button"
              onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
              className="underline-offset-4 hover:underline"
            >
              {mode === "signin" ? "Create an account" : "Already have an account? Sign in"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
