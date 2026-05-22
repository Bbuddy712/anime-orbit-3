import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Loader2, X } from "lucide-react";
import { jikanGetAnimeByGenres } from "@/lib/jikan.functions";
import type { Anime } from "@/lib/anime.types";
import { GENRE_IDS } from "@/lib/anime.types";
import { Button } from "@/components/ui/button";

const GENRES = [
  "Action",
  "Romance",
  "Comedy",
  "Drama",
  "Fantasy",
  "Sci-Fi",
  "Thriller",
  "Slice of Life",
  "Sports",
  "Supernatural",
];

const MAX_GENRES = 5;

function getBeginnerReason(anime: Anime, selectedGenres: string[]) {
  const primaryGenre =
    anime.genres?.[0]?.name?.toLowerCase() ?? selectedGenres[0]?.toLowerCase() ?? "anime";
  const score = anime.score ?? 0;

  if (score >= 8) {
    return `A top-rated ${primaryGenre} choice with beginner-friendly pacing and wide appeal.`;
  }

  return `A solid ${primaryGenre} pick with clean storytelling and easy entry points.`;
}

export function BeginnerOnboarding({ onClose }: { onClose: () => void }) {
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);

  // prevent background scrolling while onboarding modal is open
  useMemo(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev || "auto";
    };
  }, []);

  const selectedGenreIds = useMemo(
    () => selectedGenres.map((genre) => GENRE_IDS[genre]).filter(Boolean),
    [selectedGenres],
  );

  // Only fetch recommendations when exactly MAX_GENRES are selected
  const recommendations = useQuery<Anime[]>({
    queryKey: ["onboarding-recommendations", selectedGenres.join(",")],
    queryFn: () =>
      jikanGetAnimeByGenres({
        data: { genreIds: selectedGenreIds, limit: 50 },
      }),
    enabled: selectedGenreIds.length === MAX_GENRES,
    staleTime: 1000 * 60 * 2,
  });

  const handleGenreSelect = (genre: string) => {
    setSelectedGenres((prev) => {
      if (prev.includes(genre)) return prev.filter((item) => item !== genre);
      if (prev.length >= MAX_GENRES) return prev;
      return [...prev, genre];
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-8 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-7xl overflow-hidden rounded-[32px] border border-white/10 bg-slate-950/95 shadow-2xl"
      >
        <div className="flex flex-col gap-6 border-b border-white/10 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-violet-300/80">New to anime</p>
            <h2 className="mt-2 text-3xl font-semibold text-white">Choose your favorite genres</h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-400 sm:text-base">
              Pick up to {MAX_GENRES} genres and see the best beginner-friendly anime
              recommendations instantly.
            </p>
          </div>
          <button
            onClick={onClose}
            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-slate-900/80 text-slate-300 transition hover:border-white/20 hover:text-white"
            aria-label="Close onboarding"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid gap-6 px-6 py-6 lg:grid-cols-[0.42fr_0.58fr]">
          <section className="rounded-[28px] border border-white/10 bg-slate-900/70 p-5 shadow-xl shadow-black/20">
            <div className="mb-5">
              <h3 className="text-xl font-semibold text-white">Genre selection</h3>
              <p className="mt-2 text-sm text-slate-400">
                Select the genres that feel the most exciting. Recommendations refresh right away.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {GENRES.map((genre) => {
                const selected = selectedGenres.includes(genre);
                return (
                  <button
                    key={genre}
                    type="button"
                    onClick={() => handleGenreSelect(genre)}
                    className={`rounded-2xl border px-4 py-3 text-left text-sm font-medium transition ${
                      selected
                        ? "border-violet-400 bg-violet-500/20 text-violet-100"
                        : "border-white/10 bg-white/5 text-slate-300 hover:border-white/20 hover:bg-white/10"
                    }`}
                  >
                    {genre}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 rounded-3xl border border-white/10 bg-slate-950/80 p-4 text-sm text-slate-300">
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="text-slate-200">Selected genres</span>
                <span className="text-slate-400">
                  {selectedGenres.length}/{MAX_GENRES} genres selected
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedGenres.length > 0 ? (
                  selectedGenres.map((genre) => (
                    <span
                      key={genre}
                      className="rounded-full bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.18em] text-slate-300"
                    >
                      {genre}
                    </span>
                  ))
                ) : (
                  <span className="text-slate-500">Pick a genre to load recommendations.</span>
                )}
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3">
              <span className="text-sm text-slate-400">Need a clean start?</span>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setSelectedGenres([])}>
                  Clear selection
                </Button>
                <Button
                  onClick={() => onClose()}
                  disabled={selectedGenres.length !== MAX_GENRES}
                  className="ml-2"
                >
                  Continue
                </Button>
              </div>
            </div>
          </section>

          <section className="rounded-[28px] border border-white/10 bg-slate-900/70 p-5 shadow-xl shadow-black/20">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-xl font-semibold text-white">Top 10 recommended anime</h3>
                <p className="mt-2 text-sm text-slate-400">
                  Real anime data from Jikan, filtered by your selected genres.
                </p>
              </div>
              <div className="rounded-full bg-slate-800/80 px-3 py-1 text-xs uppercase tracking-[0.24em] text-slate-300">
                Live updates
              </div>
            </div>

            {selectedGenres.length < MAX_GENRES ? (
              <div className="rounded-3xl border border-dashed border-white/10 bg-slate-950/70 p-8 text-center text-slate-500">
                Pick exactly {MAX_GENRES} genres to preview your recommendations.
              </div>
            ) : recommendations.isLoading ? (
              <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-8 text-center text-slate-400">
                <Loader2 className="mx-auto mb-3 h-5 w-5 animate-spin text-violet-400" />
                Loading recommendations...
              </div>
            ) : recommendations.isError ? (
              <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-8 text-center text-slate-400">
                Unable to load recommendations. Try changing your genres.
              </div>
            ) : !recommendations.data?.length ? (
              <div className="rounded-3xl border border-dashed border-white/10 bg-slate-950/70 p-8 text-center text-slate-500">
                No recommendations found for those genres.
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {(() => {
                    // Improve recommendation quality: filter out secondary seasons/parts and sort by score
                    const raw = recommendations.data ?? [];
                    const cleaned = raw
                      .filter((a) => !!a.title)
                      .filter((a) => !/season|part|s\d|\bOVA\b|special/i.test(a.title))
                      .filter((a, i, arr) => arr.findIndex((b) => b.title === a.title) === i)
                      .sort((x, y) => (y.score ?? 0) - (x.score ?? 0))
                      .slice(0, 10);

                    return cleaned.map((anime) => {
                      const title = anime.title_english || anime.title;
                      const tags = anime.genres?.map((g) => g.name) ?? [];
                      const reason = getBeginnerReason(anime, selectedGenres[0]);
                      const image =
                        anime.images?.jpg?.large_image_url || anime.images?.jpg?.image_url || "";

                      return (
                        <article
                          key={anime.mal_id}
                          onClick={() => window.open(`/anime/${anime.mal_id}`, "_blank")}
                          className="cursor-pointer overflow-hidden rounded-3xl border border-white/10 bg-slate-950/80 p-0 shadow hover:scale-102 transform-gpu transition duration-200"
                        >
                          <div className="relative h-56 w-full">
                            <img src={image} alt={title} className="h-full w-full object-cover" />
                            <div className="absolute left-3 top-3 inline-flex items-center gap-2 rounded-full bg-black/60 px-3 py-1 text-sm font-semibold text-emerald-300">
                              Score {anime.score?.toFixed(1) ?? "N/A"}
                            </div>
                          </div>

                          <div className="p-4">
                            <h4 className="text-lg font-semibold text-white">{title}</h4>
                            <p className="mt-2 text-sm text-slate-400">
                              {tags.slice(0, 4).join(" • ")}
                            </p>
                            <p className="mt-3 text-sm leading-6 text-slate-300">{reason}</p>
                            <div className="mt-3 flex flex-wrap gap-2">
                              {tags.slice(0, 4).map((tag) => (
                                <span
                                  key={tag}
                                  className="rounded-full bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.12em] text-slate-300"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>
                        </article>
                      );
                    });
                  })()}
                </div>
              </div>
            )}
          </section>
        </div>
      </motion.div>
    </div>
  );
}
