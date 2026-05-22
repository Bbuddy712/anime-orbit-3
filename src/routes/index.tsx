import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Flame, Sparkles, Trophy } from "lucide-react";
import {
  jikanGetTrending,
  jikanGetTopAnime,
  jikanGetSeasonNow,
  jikanGetRandom,
} from "@/lib/jikan.functions";
import { aiTrendingByRegion } from "@/lib/search.functions";
import { Suspense, lazy } from "react";

import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { AnimeRow } from "@/components/AnimeRow";
import { Footer } from "@/components/Footer";

const NewToAnime = lazy(() =>
  import("@/components/NewToAnime").then((m) => ({ default: m.NewToAnime })),
);
const GenreGrid = lazy(() =>
  import("@/components/GenreGrid").then((m) => ({ default: m.GenreGrid })),
);
const DailyPick = lazy(() =>
  import("@/components/DailyPick").then((m) => ({ default: m.DailyPick })),
);

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  const trending = useQuery({
    queryKey: ["trending"],
    queryFn: () => jikanGetTrending({ data: { limit: 14 } }),
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60 * 2,
    refetchInterval: false,
    refetchOnWindowFocus: false,
    keepPreviousData: true,
  });
  const regionJapan = useQuery({
    queryKey: ["trending", "region", "Japan"],
    queryFn: () => aiTrendingByRegion({ region: "Japan", limit: 14 }),
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60 * 2,
    refetchInterval: false,
    refetchOnWindowFocus: false,
    keepPreviousData: true,
  });
  const regionUSA = useQuery({
    queryKey: ["trending", "region", "United States"],
    queryFn: () => aiTrendingByRegion({ region: "United States", limit: 14 }),
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60 * 2,
    refetchInterval: false,
    refetchOnWindowFocus: false,
    keepPreviousData: true,
  });
  const top = useQuery({
    queryKey: ["top"],
    queryFn: () => jikanGetTopAnime({ data: { limit: 14 } }),
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 15,
    refetchOnWindowFocus: false,
    keepPreviousData: true,
  });
  const season = useQuery({
    queryKey: ["season"],
    queryFn: () => jikanGetSeasonNow({ data: { limit: 14 } }),
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 15,
    refetchOnWindowFocus: false,
    keepPreviousData: true,
  });
  const random = useQuery({
    queryKey: ["random"],
    queryFn: () => jikanGetRandom(),
    staleTime: 1000 * 60 * 60,
    gcTime: 1000 * 60 * 60 * 2,
    refetchOnWindowFocus: false,
    keepPreviousData: true,
  });

  const trendingItems = useMemo(() => trending.data ?? [], [trending.data]);
  const seasonItems = useMemo(() => season.data ?? [], [season.data]);
  const topItems = useMemo(() => top.data ?? [], [top.data]);

  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        <Hero slides={trending.data ?? []} />

        <AnimeRow
          id="trending"
          title="Trending Now"
          subtitle="What everyone's watching this week"
          items={trendingItems}
          loading={trending.isLoading}
          icon={<Flame className="w-7 h-7 text-neon-pink" />}
        />

        <Suspense fallback={null}>
          <NewToAnime />
        </Suspense>

        <Suspense fallback={null}>
          <GenreGrid />
        </Suspense>

        <AnimeRow
          id="top-airing"
          title="Top Airing Now"
          subtitle="Fresh anime currently streaming this season"
          items={seasonItems}
          loading={season.isLoading}
          icon={<Sparkles className="w-7 h-7 text-neon-blue" />}
        />

        <AnimeRow
          id="top-rated"
          title="Top Rated of All Time"
          subtitle="The legends — highest scored on MAL"
          items={topItems}
          loading={top.isLoading}
          icon={<Trophy className="w-7 h-7 text-accent" />}
        />

        <Suspense fallback={null}>
          <DailyPick initial={random.data ?? null} />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
