import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { X, RotateCcw } from "lucide-react";
import { jikanGetByGenre } from "@/lib/jikan.functions";
import type { Anime } from "@/lib/anime.types";
import { GENRE_IDS } from "@/lib/anime.types";
import { Button } from "@/components/ui/button";

interface StarterGenreCard {
  id: string;
  title: string;
  description: string;
  icon: string;
  gradient: string;
  genreId: number;
}

interface StarterAnimeRecommendation {
  query: string;
  title: string;
  why: string;
  tags: string[];
}

const GENRE_CARDS: StarterGenreCard[] = [
  {
    id: "Action",
    title: "Action",
    description: "High-energy battles and fast-moving storylines.",
    icon: "🔥",
    gradient: "from-rose-500 via-orange-500 to-amber-400",
    genreId: 1,
  },
  {
    id: "Romance",
    title: "Romance",
    description: "Heartfelt stories with strong emotional payoff.",
    icon: "💖",
    gradient: "from-pink-500 via-fuchsia-500 to-violet-500",
    genreId: 22,
  },
  {
    id: "Comedy",
    title: "Comedy",
    description: "Easygoing humor and upbeat slice-of-life energy.",
    icon: "😂",
    gradient: "from-amber-400 via-yellow-400 to-lime-400",
    genreId: 4,
  },
  {
    id: "Fantasy",
    title: "Fantasy",
    description: "Magical worlds and adventurous journeys.",
    icon: "🗡️",
    gradient: "from-indigo-500 via-violet-500 to-fuchsia-500",
    genreId: 10,
  },
  {
    id: "Thriller",
    title: "Thriller",
    description: "Tense mysteries and thrilling story momentum.",
    icon: "🧠",
    gradient: "from-slate-700 via-slate-800 to-black",
    genreId: 41,
  },
  {
    id: "Slice of Life",
    title: "Slice of Life",
    description: "Relaxed character-driven stories with cozy vibes.",
    icon: "☕",
    gradient: "from-slate-500 via-slate-600 to-slate-700",
    genreId: 36,
  },
];

function getRecommendationReason(anime: Anime, selectedGenre: string) {
  const score = anime.score ?? 0;
  const genreLabel = selectedGenre.toLowerCase();

  if (score >= 8) {
    return `A top-rated ${genreLabel} choice with beginner-friendly pacing and broad appeal.`;
  }

  if (score >= 7) {
    return `A strong ${genreLabel} pick with clear storytelling and memorable characters.`;
  }

  return `A solid ${genreLabel} starter with easy entry points and smooth momentum.`;
}

export function StarterPackView({ onClose }: { onClose: () => void }) {
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const selectedGenreId = useMemo(
    () => (selectedGenre ? GENRE_IDS[selectedGenre] : undefined),
    [selectedGenre],
  );

  const animeRequest = useQuery<Anime[], Error>({
    queryKey: ["starter-pack-genre", selectedGenre, retryCount],
    queryFn: async () => {
      if (!selectedGenreId) return [] as Anime[];

      try {
        // Fetch from Jikan API with retry support
        const results = await jikanGetByGenre({ data: { genreId: selectedGenreId, limit: 25 } });
        if (!results || results.length === 0) {
          throw new Error(`No anime found for genre ${selectedGenre}`);
        }
        return results;
      } catch (error) {
        console.error(`[StarterPack] Failed to fetch genre ${selectedGenre}:`, error);
        throw error;
      }
    },
    enabled: Boolean(selectedGenreId),
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  const filteredAnime = useMemo(() => {
    if (!selectedGenre || !selectedGenreId) return [] as Anime[];

    const data = animeRequest.data ?? [];

    // Prefer robust genreId filtering (Jikan genres include mal_id).
    // This fixes missing/empty results caused by brittle genre.name string matching.
    const filteredById = data.filter((anime) =>
      anime.genres?.some((g) => g.mal_id === selectedGenreId),
    );

    // Fallback: resilient name matching (handles casing/format mismatches).
    // Only used if id-based filtering returns too few results.
    if (filteredById.length >= 5) {
      return filteredById.slice(0, 10);
    }

    const normalizedTarget = selectedGenre.trim().toLowerCase();
    const filteredByName = data.filter((anime) =>
      anime.genres?.some(
        (g) => (g.name ?? "").trim().toLowerCase() === normalizedTarget,
      ),
    );

    return (filteredByName.length ? filteredByName : filteredById)
      .slice(0, Math.max(10, filteredById.length || data.length));
  }, [animeRequest.data, selectedGenre, selectedGenreId]);


  const selectedCard = selectedGenre
    ? (GENRE_CARDS.find((card) => card.id === selectedGenre) ?? null)
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-6xl overflow-hidden rounded-[32px] border border-white/10 bg-slate-950/95 shadow-2xl"
      >
        <div className="flex flex-col gap-6 border-b border-white/10 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-violet-300/80">
              Beginner starter packs
            </p>
            <h2 className="mt-2 text-3xl font-semibold text-white">Start your anime journey</h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-400 sm:text-base">
              Pick a genre and reveal the top 10 beginner-friendly anime instantly.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-slate-900/80 text-slate-300 transition hover:border-white/20 hover:text-white"
            aria-label="Close starter pack"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid gap-6 px-6 py-6 lg:grid-cols-[0.42fr_0.58fr]">
          <section className="space-y-6 rounded-[28px] border border-white/10 bg-slate-900/70 p-5 shadow-xl shadow-black/20">
            <div>
              <h3 className="text-xl font-semibold text-white">Choose a genre</h3>
              <p className="mt-2 text-sm text-slate-400">
                Each card shows the genre, beginner-ready flavor, and contains 10 anime picks.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {GENRE_CARDS.map((genre) => {
                const active = selectedGenre === genre.id;
                return (
                  <button
                    key={genre.id}
                    type="button"
                    onClick={() => setSelectedGenre(genre.id)}
                    className={`group overflow-hidden rounded-3xl border border-white/10 p-5 text-left transition duration-300 ${genre.gradient} bg-gradient-to-br shadow-lg shadow-black/10 ${
                      active ? "ring-2 ring-violet-400/70" : "hover:ring-2 hover:ring-violet-500/20"
                    }`}
                  >
                    <div className="text-4xl">{genre.icon}</div>
                    <h4 className="mt-4 text-lg font-semibold text-white">{genre.title}</h4>
                    <p className="mt-2 text-sm text-slate-200">{genre.description}</p>
                    <div className="mt-5 flex items-center justify-between text-xs uppercase tracking-[0.18em] text-slate-100/80">
                      <span>10 anime</span>
                      <span className="rounded-full bg-white/10 px-2 py-1">Beginner</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-[28px] border border-white/10 bg-slate-900/70 p-5 shadow-xl shadow-black/20">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-semibold text-white">
                  {selectedGenre ? `${selectedGenre} recommendations` : "Top 10 recommendations"}
                </h3>
                <p className="mt-2 text-sm text-slate-400">
                  {selectedGenre
                    ? "Real Jikan anime data, filtered for the genre you selected."
                    : "Pick a genre on the left to load the top anime instantly."}
                </p>
              </div>
              {selectedGenre && (
                <Button variant="outline" onClick={() => setSelectedGenre(null)}>
                  Back to genres
                </Button>
              )}
            </div>

            {selectedGenre ? (
              animeRequest.isLoading ? (
                <div className="space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <div
                      key={i}
                      className="grid gap-4 rounded-3xl border border-white/10 bg-slate-950/80 p-4 sm:grid-cols-[140px_1fr] animate-pulse"
                    >
                      <div className="h-[170px] w-full rounded-3xl bg-slate-800/50" />
                      <div className="space-y-4">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="flex-1 space-y-2">
                            <div className="h-5 w-3/4 rounded-full bg-slate-800/50" />
                            <div className="h-4 w-1/2 rounded-full bg-slate-800/30" />
                          </div>
                          <div className="h-6 w-24 rounded-2xl bg-slate-800/50" />
                        </div>
                        <div className="space-y-2">
                          <div className="h-4 w-full rounded-full bg-slate-800/30" />
                          <div className="h-4 w-5/6 rounded-full bg-slate-800/30" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : animeRequest.isError ? (
                <div className="rounded-3xl border border-red-500/20 bg-red-950/10 p-8 text-center space-y-4">
                  <p className="text-slate-300">Unable to load anime for {selectedGenre}</p>
                  <p className="text-sm text-slate-400">
                    This might be a temporary API issue. Try again or pick another genre.
                  </p>
                  <button
                    type="button"
                    onClick={() => setRetryCount((c) => c + 1)}
                    className="inline-flex items-center gap-2 rounded-xl bg-red-600/20 hover:bg-red-600/30 px-4 py-2 text-sm font-semibold text-red-300 transition"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Retry
                  </button>
                </div>
              ) : filteredAnime.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-white/10 bg-slate-950/70 p-8 text-center text-slate-500">
                  No anime found for {selectedGenre}. Try a different genre.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredAnime.map((anime) => {
                    const title = anime.title_english || anime.title;
                    const tags = anime.genres?.map((genre) => genre.name) ?? [];
                    const reason = getRecommendationReason(anime, selectedGenre);
                    const image = anime.images.jpg.large_image_url || anime.images.jpg.image_url;

                    return (
                      <article
                        key={anime.mal_id}
                        className="grid gap-4 rounded-3xl border border-white/10 bg-slate-950/80 p-4 sm:grid-cols-[140px_1fr] hover:border-white/20 transition"
                      >
                        <img
                          src={image}
                          alt={title}
                          loading="lazy"
                          className="h-[170px] w-full rounded-3xl object-cover"
                        />

                        <div className="space-y-4">
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                            <div>
                              <h4 className="text-lg font-semibold text-white">{title}</h4>
                              <p className="mt-2 text-sm text-slate-400">
                                {tags.slice(0, 4).join(" • ")}
                              </p>
                            </div>
                            <div className="inline-flex items-center gap-2 rounded-2xl bg-slate-900/90 px-3 py-1 text-sm font-semibold text-emerald-300">
                              Score {anime.score?.toFixed(1) ?? "N/A"}
                            </div>
                          </div>

                          <p className="text-sm leading-6 text-slate-300">{reason}</p>

                          <div className="flex flex-wrap gap-2">
                            {tags.slice(0, 4).map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.16em] text-slate-300"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )
            ) : (
              <div className="rounded-3xl border border-dashed border-white/10 bg-slate-950/70 p-8 text-center text-slate-500">
                Select a genre to see instant recommendations.
              </div>
            )}
          </section>
        </div>
      </motion.div>
    </div>
  );
}
