import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  ListChecks,
  Check,
  Clock,
  Trash2,
  ArrowLeft,
  Plus,
  Sparkles,
} from "lucide-react";
import { useState, useMemo } from "react";
import { toast } from "sonner";
import { Navbar } from "@/components/Navbar";
import {
  useLocalFavorites,
  useLocalWatchlist,
} from "@/hooks/use-local-preferences";
import {
  removeFavoriteLocal,
  removeWatchlistLocal,
} from "@/lib/local-watchlist";
import type { LocalAnime, WatchStatus } from "@/lib/local-watchlist";

export const Route = createFileRoute("/my-list")({
  component: MyListPage,
});

const STATUS_INFO: Record<WatchStatus, { label: string; icon: React.ReactNode; color: string }> = {
  watching: { label: "Watching", icon: <Sparkles className="h-4 w-4" />, color: "violet" },
  completed: { label: "Completed", icon: <Check className="h-4 w-4" />, color: "emerald" },
  plan_to_watch: { label: "Plan to Watch", icon: <ListChecks className="h-4 w-4" />, color: "blue" },
  on_hold: { label: "On Hold", icon: <Clock className="h-4 w-4" />, color: "amber" },
  dropped: { label: "Dropped", icon: <Trash2 className="h-4 w-4" />, color: "red" },
};

const CATEGORIES: Array<"favorites" | WatchStatus> = [
  "favorites",
  "watching",
  "completed",
  "plan_to_watch",
  "on_hold",
  "dropped",
];

function MyListPage() {
  const [activeCategory, setActiveCategory] = useState<"favorites" | WatchStatus>("watching");
  const favorites = useLocalFavorites();
  const watchlist = useLocalWatchlist();

  const watchlistByStatus = useMemo(() => {
    const grouped: Record<WatchStatus, any[]> = {
      watching: [],
      completed: [],
      plan_to_watch: [],
      on_hold: [],
      dropped: [],
    };
    
    watchlist.entries.forEach((entry) => {
      grouped[entry.status].push(entry);
    });
    
    return grouped;
  }, [watchlist.entries]);

  const getCategoryData = (category: typeof activeCategory) => {
    if (category === "favorites") {
      return favorites.favorites.map((fav) => ({
        anime: fav.anime,
        mal_id: fav.mal_id,
      }));
    }
    return watchlistByStatus[category as WatchStatus];
  };

  const activeItems = getCategoryData(activeCategory);

  const handleRemoveFavorite = (malId: number) => {
    removeFavoriteLocal(malId);
    toast.success("Removed from favorites");
  };

  const handleRemoveFromWatchlist = (malId: number) => {
    removeWatchlistLocal(malId);
    toast.success("Removed from watchlist");
  };

  const getTotalCount = () => {
    let total = favorites.favorites.length;
    Object.values(watchlistByStatus).forEach((arr) => {
      total += arr.length;
    });
    return total;
  };

  return (
    <div className="min-h-screen bg-[#071120]">
      <Navbar />

      {/* Ambient nebula */}
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_20%_20%,rgba(124,58,237,0.08),transparent_40%)] z-0" />

      <main className="relative z-10 mx-auto max-w-7xl px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-8"
        >
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-[#94a3b8] hover:text-white transition mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
          <h1 className="text-4xl font-bold text-[#f8fafc] sm:text-5xl">
            <span className="bg-gradient-to-r from-[#a855f7] to-[#7c3aed] bg-clip-text text-transparent">
              My List
            </span>
          </h1>
          <p className="mt-2 text-sm text-[#94a3b8]">
            {getTotalCount()} anime in your collection
          </p>
        </motion.div>

        {/* Category tabs */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="mb-8 flex flex-wrap gap-2 overflow-x-auto pb-2"
        >
          {CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            const count = category === "favorites" ? favorites.favorites.length : watchlistByStatus[category as WatchStatus].length;
            const info = category === "favorites" ? { label: "Favorites", icon: <Heart className="h-4 w-4" />, color: "pink" } : STATUS_INFO[category as WatchStatus];

            return (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition whitespace-nowrap ${
                  isActive
                    ? `bg-[rgba(124,58,237,0.2)] text-[#a855f7] border border-[rgba(168,85,247,0.5)]`
                    : `bg-[rgba(124,58,237,0.08)] text-[#94a3b8] border border-[rgba(124,58,237,0.2)] hover:bg-[rgba(124,58,237,0.12)]`
                }`}
              >
                {info.icon}
                {info.label}
                {count > 0 && (
                  <span className="ml-1 rounded-full bg-black/30 px-2 py-0.5 text-xs">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </motion.div>

        {/* Results */}
        <AnimatePresence mode="wait">
          {activeItems.length > 0 ? (
            <motion.div
              key={activeCategory}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {activeItems.map((item: any, index: number) => {
                  const anime = item.anime;
                  const title = anime.title_english || anime.title;
                  const image = anime.image_url;
                  const entry = activeCategory !== "favorites" ? item : null;

                  return (
                    <motion.div
                      key={anime.mal_id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className="group"
                    >
                      <Link to={`/anime/${anime.mal_id}`} className="block mb-3">
                        <div className="relative overflow-hidden rounded-2xl bg-[rgba(124,58,237,0.1)]">
                          <img
                            src={image}
                            alt={title}
                            loading="lazy"
                            className="aspect-[2/3] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        </div>
                      </Link>

                      <div className="space-y-2">
                        <Link
                          to={`/anime/${anime.mal_id}`}
                          className="block"
                        >
                          <h3 className="text-sm font-semibold text-[#f8fafc] line-clamp-2 group-hover:text-[#a855f7] transition">
                            {title}
                          </h3>
                        </Link>

                        {entry && (
                          <div className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold ${
                            entry.status === "watching"
                              ? "bg-violet-500/20 text-violet-300"
                              : entry.status === "completed"
                                ? "bg-emerald-500/20 text-emerald-300"
                                : entry.status === "plan_to_watch"
                                  ? "bg-blue-500/20 text-blue-300"
                                  : entry.status === "on_hold"
                                    ? "bg-amber-500/20 text-amber-300"
                                    : "bg-red-500/20 text-red-300"
                          }`}>
                            {STATUS_INFO[entry.status].icon}
                            {STATUS_INFO[entry.status].label}
                          </div>
                        )}

                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              if (activeCategory === "favorites") {
                                handleRemoveFavorite(anime.mal_id);
                              } else {
                                handleRemoveFromWatchlist(anime.mal_id);
                              }
                            }}
                            className="flex-1 rounded-lg bg-red-600/20 hover:bg-red-600/30 px-3 py-2 text-xs font-semibold text-red-300 transition"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={`empty-${activeCategory}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-4 py-24 text-center"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[rgba(124,58,237,0.2)] bg-[rgba(124,58,237,0.08)]">
                <ListChecks className="h-8 w-8 text-[#7c3aed]" />
              </div>
              <div>
                <p className="text-[#94a3b8] font-semibold">
                  Nothing in {activeCategory === "favorites" ? "Favorites" : STATUS_INFO[activeCategory as WatchStatus].label}
                </p>
                <p className="mt-1 text-sm text-[#94a3b8]/60">
                  Start adding anime to build your collection
                </p>
              </div>
              <Link
                to="/"
                className="mt-4 inline-flex items-center gap-2 rounded-lg btn-neon px-4 py-2 text-sm font-semibold"
              >
                <Plus className="h-4 w-4" />
                Find Anime
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
