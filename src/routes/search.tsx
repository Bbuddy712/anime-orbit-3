import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Search, Loader2, X, Sparkles, Filter } from "lucide-react";
import { useState, useEffect, useCallback, useMemo } from "react";
import { jikanSearchAnime } from "@/lib/jikan.functions";
import { Navbar } from "@/components/Navbar";
import type { Anime } from "@/lib/anime.types";
import { GENRE_IDS } from "@/lib/anime.types";


type SearchSchema = { q?: string };

export const Route = createFileRoute("/search")({
  validateSearch: (s: Record<string, unknown>): SearchSchema => ({
    q: typeof s.q === "string" ? s.q : "",
  }),
  component: SearchPage,
});

function SearchPage() {
  const { q } = Route.useSearch();
  const navigate = useNavigate();
  const [input, setInput] = useState(q ?? "");
  const [debouncedQuery, setDebouncedQuery] = useState(q ?? "");
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(input.trim());
      if (input.trim() !== q) {
        navigate({ to: "/search", search: { q: input.trim() } });
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [input, q, navigate]);

  const results = useQuery({
    queryKey: ["search", debouncedQuery],
    queryFn: () => jikanSearchAnime({ data: { q: debouncedQuery ?? "", limit: 50 } }),
    enabled: !!debouncedQuery && debouncedQuery.length > 0,
    staleTime: 1000 * 60 * 5,
  });

  // Filter by selected genres (resilient matching)
  const filteredResults = useMemo(() => {
    if (!results.data || selectedGenres.length === 0) return results.data ?? [];

    const selectedGenreIds = selectedGenres
      .map((name) => GENRE_IDS[name])
      .filter((id): id is number => typeof id === "number");

    // 1) Prefer genreId-based filtering when possible.
    const byId = results.data.filter((anime) =>
      selectedGenreIds.length
        ? anime.genres?.some((g) => selectedGenreIds.includes(g.mal_id))
        : false,
    );

    if (byId.length > 0) return byId;

    // 2) Fallback: normalized name matching.
    const normalize = (s: string) => s.trim().toLowerCase();
    const targets = new Set(selectedGenres.map(normalize));

    return results.data.filter((anime) =>
      anime.genres?.some((g) => targets.has(normalize(g.name ?? ""))) ?? false,
    );
  }, [results.data, selectedGenres]);


  const toggleGenre = (genre: string) => {
    setSelectedGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  };

  function submit(e: React.FormEvent) {
    e.preventDefault();
    navigate({ to: "/search", search: { q: input.trim() } });
  }

  function clear() {
    setInput("");
    setSelectedGenres([]);
    navigate({ to: "/search", search: { q: "" } });
  }

  return (
    <div className="min-h-screen bg-[#071120]">
      <Navbar />

      {/* Ambient nebula */}
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_20%_20%,rgba(124,58,237,0.08),transparent_40%)] z-0" />

      <main className="relative z-10 mx-auto max-w-7xl px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-[#f8fafc] sm:text-4xl">
            Search{" "}
            <span className="bg-gradient-to-r from-[#a855f7] to-[#7c3aed] bg-clip-text text-transparent">
              anime
            </span>
          </h1>
          <p className="mt-1.5 text-sm text-[#94a3b8]">Find titles instantly with 50+ results and genre filtering</p>
        </motion.div>

        {/* Search bar */}
        <motion.form
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.06 }}
          onSubmit={submit}
          className="mb-10 flex max-w-2xl items-center gap-2 rounded-2xl border border-[rgba(124,58,237,0.2)] bg-[rgba(13,21,38,0.88)] p-2 shadow-[0_8px_32px_rgba(0,0,0,0.4)] backdrop-blur-xl"
        >
          <div className="flex flex-1 items-center gap-3 rounded-xl bg-[rgba(124,58,237,0.07)] px-4 py-2.5">
            <Search className="h-4 w-4 shrink-0 text-[#94a3b8]" />
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              autoFocus
              placeholder="Search anime by title..."
              className="flex-1 bg-transparent text-sm text-[#f8fafc] outline-none placeholder:text-[#94a3b8]/55"
            />
            {input && (
              <button
                type="button"
                onClick={clear}
                className="text-[#94a3b8]/50 transition-colors hover:text-[#f8fafc]"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="shrink-0 rounded-xl btn-neon px-5 py-2.5 text-sm font-semibold"
          >
            Search
          </button>
        </motion.form>

        {/* Genre filters */}
        {debouncedQuery && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-6"
          >
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className="inline-flex items-center gap-2 rounded-lg border border-[rgba(124,58,237,0.2)] bg-[rgba(124,58,237,0.05)] px-3 py-2 text-sm font-semibold text-[#94a3b8] hover:bg-[rgba(124,58,237,0.1)] transition"
            >
              <Filter className="h-4 w-4" />
              Filters {selectedGenres.length > 0 && `(${selectedGenres.length})`}
            </button>

            {showFilters && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 flex flex-wrap gap-2"
              >
                {["Action", "Adventure", "Comedy", "Drama", "Fantasy", "Horror", "Mystery", "Romance", "Sci-Fi", "Thriller"].map((genre) => (
                  <button
                    key={genre}
                    type="button"
                    onClick={() => toggleGenre(genre)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.1em] transition ${
                      selectedGenres.includes(genre)
                        ? "bg-[rgba(124,58,237,0.3)] text-[#a855f7] border border-[rgba(168,85,247,0.5)]"
                        : "bg-[rgba(124,58,237,0.1)] text-[#94a3b8] border border-[rgba(124,58,237,0.2)] hover:bg-[rgba(124,58,237,0.15)]"
                    }`}
                  >
                    {genre}
                  </button>
                ))}
              </motion.div>
            )}
          </motion.div>
        )}

        {/* Empty state */}
        {!debouncedQuery && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center gap-4 py-20 text-center"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[rgba(124,58,237,0.2)] bg-[rgba(124,58,237,0.08)]">
              <Sparkles className="h-7 w-7 text-[#7c3aed]" />
            </div>
            <p className="text-[#94a3b8]">Start typing to discover anime.</p>
          </motion.div>
        )}

        {/* Loading */}
        {debouncedQuery && results.isLoading && (
          <div className="space-y-6 py-8">
            <div className="flex items-center gap-3 text-sm text-[#94a3b8]">
              <Loader2 className="h-4 w-4 animate-spin text-[#7c3aed]" />
              Searching for "{debouncedQuery}"…
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {Array.from({ length: 12 }).map((_, i) => (
                <div
                  key={i}
                  className="space-y-3"
                >
                  <div className="aspect-[2/3] rounded-2xl bg-[rgba(124,58,237,0.08)] animate-shimmer" />
                  <div className="space-y-2">
                    <div className="h-3 rounded-full bg-[rgba(124,58,237,0.08)] animate-shimmer" />
                    <div className="h-2 w-2/3 rounded-full bg-[rgba(124,58,237,0.08)] animate-shimmer" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Results */}
        {debouncedQuery && results.data && (filteredResults.length > 0 || selectedGenres.length === 0) && !results.isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <div className="mb-6">
              <p className="text-sm text-[#94a3b8]">
                <span className="font-semibold text-[#f8fafc]">{filteredResults.length}</span> results
                {selectedGenres.length > 0 && ` (filtered by ${selectedGenres.join(", ")})`}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {filteredResults.map((anime: Anime, i: number) => {
                const year = anime.aired?.prop?.from?.year ?? "N/A";
                const genres = anime.genres?.slice(0, 2).map((g) => g.name).join(", ") ?? "N/A";
                const score = anime.score ?? 0;
                const image = anime.images.jpg.image_url;
                const title = anime.title_english || anime.title;

                return (
                  <Link
                    key={anime.mal_id}
                    to={`/anime/${anime.mal_id}`}
                    className="group cursor-pointer"
                  >

                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: i * 0.02 }}
                    className="group cursor-pointer"
                  >
                    <div className="space-y-3">
                      <div className="relative overflow-hidden rounded-2xl bg-[rgba(124,58,237,0.1)]">
                        <img
                          src={image}
                          alt={title}
                          loading="lazy"
                          className="aspect-[2/3] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        <div className="absolute top-2 right-2 rounded-lg bg-black/70 backdrop-blur-sm px-2 py-1">
                          <span className="text-xs font-bold text-emerald-400">{score.toFixed(1)}★</span>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-xs sm:text-sm font-semibold text-[#f8fafc] line-clamp-2 group-hover:text-[#a855f7] transition">
                          {title}
                        </h3>
                        <p className="text-xs text-[#94a3b8]">{year}</p>
                        <p className="text-xs text-[#94a3b8]/70 line-clamp-1">{genres}</p>
                      </div>
                    </div>
                  </motion.a>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* No results */}
        {debouncedQuery && !results.isLoading && results.data && filteredResults.length === 0 && selectedGenres.length > 0 && (
          <div className="rounded-2xl border border-[rgba(124,58,237,0.12)] bg-[rgba(124,58,237,0.05)] p-10 text-center">
            <p className="text-[#94a3b8]">No results found for "{debouncedQuery}" with selected genres</p>
            <p className="mt-1 text-sm text-[#94a3b8]/60">Try removing some filters or searching for different anime</p>
          </div>
        )}

        {debouncedQuery && !results.isLoading && results.data?.length === 0 && (
          <div className="rounded-2xl border border-[rgba(124,58,237,0.12)] bg-[rgba(124,58,237,0.05)] p-10 text-center">
            <p className="text-[#94a3b8]">No results found for "{debouncedQuery}"</p>
            <p className="mt-1 text-sm text-[#94a3b8]/60">Try a different title or keyword</p>
          </div>
        )}
      </main>
    </div>
  );
}
