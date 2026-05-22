import { motion } from "framer-motion";
import { Tv2, ExternalLink } from "lucide-react";

type ProviderCard = {
  id: string;
  name: string;
  initials: string;
  color: string;
  url: (title: string) => string;
};

function ProviderLogo({ providerId, fallbackText }: { providerId: string; fallbackText: string }) {
  const id = providerId.toLowerCase();

  // Consistent sizing + hover glow.
  // SVGs use currentColor so we can color them via Tailwind.
  const wrapperClass =
    "relative flex h-13 w-13 items-center justify-center rounded-2xl text-white shadow-lg transition-all duration-300 group-hover:translate-y-[-1px] group-hover:shadow-xl";

  const glowClass =
    "group-hover:drop-shadow-[0_0_18px_rgba(168,85,247,0.55)] drop-shadow-[0_0_12px_rgba(168,85,247,0.20)]";

  const commonSvgClass = "h-[22px] w-[22px] sm:h-[24px] sm:w-[24px] lg:h-[26px] lg:w-[26px]";

  const Fallback = (
    <div
      className={wrapperClass + " " + glowClass}
      style={{
        background: "rgba(255,255,255,0.06)",
        border: "1px solid rgba(255,255,255,0.12)",
      }}
      aria-hidden="true"
    >
      <span className="text-xs font-bold tracking-wide text-white/90">
        {fallbackText.slice(0, 2).toUpperCase()}
      </span>
    </div>
  );

  if (id === "netflix") {
    return (
      <div
        className={wrapperClass + " " + glowClass}
        style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.12)" }}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={commonSvgClass}
          aria-hidden="true"
        >
          <path
            d="M3.5 7.5C3.5 6.4 4.4 5.5 5.5 5.5H10.2C11.2 5.5 12 6.3 12 7.3V18.2C12 19.2 11.2 20 10.2 20H5.5C4.4 20 3.5 19.1 3.5 18V7.5Z"
            fill="#E50914"
          />
          <path
            d="M12.7 6.3H18.5C19.6 6.3 20.5 7.2 20.5 8.3V15.7C20.5 16.8 19.6 17.7 18.5 17.7H12.7V6.3Z"
            fill="#E50914"
          />
          <path
            d="M7.3 9.2C7.9 8.6 8.9 8.7 9.4 9.4L10.2 10.4L11.0 9.4C11.5 8.7 12.5 8.6 13.1 9.2C13.8 9.9 13.8 11.0 13.2 11.7L10.7 14.2C10.3 14.6 9.7 14.6 9.3 14.2L6.8 11.7C6.2 11.0 6.2 9.9 6.8 9.2H7.3Z"
            fill="#fff"
            fillOpacity="0.95"
          />
        </svg>
      </div>
    );
  }

  // Note: For logos where exact brand SVG isn’t included,
  // we provide a clean, recognizable symbol and keep it consistent.
  // This is intentionally lightweight (no extra assets).
  switch (id) {
    case "crunchyroll":
      return (
        <div
          className={wrapperClass + " " + glowClass}
          style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.12)" }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className={commonSvgClass} aria-hidden="true">
            <circle cx="12" cy="12" r="10" fill="#F47521" />
            <path
              d="M7.3 15.6c1.5 1.2 3.2 1.8 4.9 1.8 3.2 0 5.5-2.2 5.5-5.2 0-2.9-2.1-4.9-5.3-4.9-1.3 0-2.6.3-3.7.9"
              stroke="#111827"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
            <path d="M7 10.2h4.4" stroke="#111827" strokeWidth="2" strokeLinecap="round" />
            <path d="M9.3 8.1v7" stroke="#111827" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      );
    case "prime-video":
      return (
        <div
          className={wrapperClass + " " + glowClass}
          style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.12)" }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className={commonSvgClass} aria-hidden="true">
            <path
              d="M12 3C8.2 3 5 6.1 5 10c0 6 7 11 7 11s7-5 7-11c0-3.9-3.2-7-7-7Z"
              fill="#00A8E1"
            />
            <path
              d="M8.2 13.2c.8-2.1 2.1-3.6 3.8-4.4 1.7-.8 3.5-.7 5.2.3"
              stroke="#111827"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
            <path d="M9 16l6-8" stroke="#111827" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      );
    case "disney-plus":
      return (
        <div
          className={wrapperClass + " " + glowClass}
          style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.12)" }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className={commonSvgClass} aria-hidden="true">
            <rect x="4" y="4" width="16" height="16" rx="8" fill="#113A8A" />
            <path
              d="M7.4 8.8c2.4-1 6.6-.8 9.2 1.6"
              stroke="#fff"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M7.6 13.2c2.2 1.1 5.8 1.1 8.8-.4"
              stroke="#fff"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
        </div>
      );
    case "hulu":
      return (
        <div
          className={wrapperClass + " " + glowClass}
          style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.12)" }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className={commonSvgClass} aria-hidden="true">
            <circle cx="12" cy="12" r="10" fill="#1CE783" />
            <path
              d="M8 9.2c1.2-1.1 2.7-1.6 4.4-1.6 2.6 0 4.6 1.2 4.6 3.4 0 2.7-2.8 3.4-5.1 3.7"
              stroke="#111827"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
            <path d="M7.8 15.8l3.2-2.2" stroke="#111827" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      );
    case "hianime":
    case "hianime-ph":
    case "hianime-se":
    case "hianime-lc":
      return (
        <div
          className={wrapperClass + " " + glowClass}
          style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.12)" }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className={commonSvgClass} aria-hidden="true">
            <path d="M12 2l8 4.6v10.8L12 22l-8-4.6V6.6L12 2Z" fill="#8B5CF6" />
            <path
              d="M9 9.2h6M9 12h6M9 14.8h6"
              stroke="#fff"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>
      );
    case "aniwatch":
    case "aniwatch-at":
    case "aniwatch-ro":
    case "aniwatch-jp":
      return (
        <div
          className={wrapperClass + " " + glowClass}
          style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.12)" }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className={commonSvgClass} aria-hidden="true">
            <path d="M12 3c5 0 9 4 9 9s-4 9-9 9-9-4-9-9 4-9 9-9Z" fill="#00D4FF" />
            <path d="M10.2 8.8v6.4l6-3.2-6-3.2Z" fill="#111827" />
          </svg>
        </div>
      );
    case "9anime":
      return (
        <div
          className={wrapperClass + " " + glowClass}
          style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.12)" }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" className={commonSvgClass} aria-hidden="true">
            <circle cx="12" cy="12" r="10" fill="#6366F1" />
            <text
              x="12"
              y="15"
              textAnchor="middle"
              fontSize="10"
              fontWeight="900"
              fill="#fff"
              fontFamily="ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto"
            >
              9A
            </text>
          </svg>
        </div>
      );
    default:
      return Fallback;
  }
}

function ProviderInitialFallback({ color, initials }: { color: string; initials: string }) {
  return (
    <div
      className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl text-lg font-bold text-white shadow-lg"
      style={{ background: color, width: "3.25rem", height: "3.25rem" }}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}

const OFFICIAL_PROVIDERS: ProviderCard[] = [
  {
    id: "crunchyroll",
    name: "Crunchyroll",
    initials: "CR",
    color: "#F47521",
    url: (title: string) => `https://www.crunchyroll.com/search?q=${encodeURIComponent(title)}`,
  },
  {
    id: "netflix",
    name: "Netflix",
    initials: "N",
    color: "#E50914",
    url: (title: string) => `https://www.netflix.com/search?q=${encodeURIComponent(title)}`,
  },
  {
    id: "prime-video",
    name: "Prime Video",
    initials: "PV",
    color: "#00A8E1",
    url: (title: string) =>
      `https://www.primevideo.com/search/ref=atv_nb_s1?phrase=${encodeURIComponent(title)}`,
  },
  {
    id: "disney-plus",
    name: "Disney+",
    initials: "DP",
    color: "#113A8A",
    url: (title: string) => `https://www.disneyplus.com/search?q=${encodeURIComponent(title)}`,
  },
  {
    id: "hulu",
    name: "Hulu",
    initials: "HU",
    color: "#1CE783",
    url: (title: string) => `https://www.hulu.com/search?q=${encodeURIComponent(title)}`,
  },
];

const COMMUNITY_PROVIDERS: ProviderCard[] = [
  {
    id: "animenana",
    name: "AnimeNana",
    initials: "AN",
    color: "#FF1493",
    url: (title: string) => `https://animenana.com/search?keyword=${encodeURIComponent(title)}`,
  },
  {
    id: "animepahe",
    name: "AnimePahe",
    initials: "AP",
    color: "#E94B3C",
    url: (title: string) => `https://animepahe.pw/anime?q=${encodeURIComponent(title)}`,
  },
  {
    id: "hianime-ph",
    name: "HiAnime PH",
    initials: "HA",
    color: "#8B5CF6",
    url: (title: string) => `https://hianime.ph/search?keyword=${encodeURIComponent(title)}`,
  },
  {
    id: "hianime-se",
    name: "HiAnime SE",
    initials: "HA",
    color: "#8B5CF6",
    url: (title: string) => `https://hianime.se/search?keyword=${encodeURIComponent(title)}`,
  },
  {
    id: "hianime-lc",
    name: "HiAnime LC",
    initials: "HA",
    color: "#8B5CF6",
    url: (title: string) => `https://hianime.lc/search?keyword=${encodeURIComponent(title)}`,
  },
  {
    id: "aniwatch-at",
    name: "AniWatch AT",
    initials: "AW",
    color: "#00D4FF",
    url: (title: string) => `https://aniwatch.co.at/search?keyword=${encodeURIComponent(title)}`,
  },
  {
    id: "aniwatch-ro",
    name: "AniWatch RO",
    initials: "AW",
    color: "#00D4FF",
    url: (title: string) => `https://aniwatchtv.com.ro/search?keyword=${encodeURIComponent(title)}`,
  },
  {
    id: "aniwatch-jp",
    name: "AniWatch JP",
    initials: "AW",
    color: "#00D4FF",
    url: (title: string) =>
      `https://jp-animenities.com/search?keyword=${encodeURIComponent(title)}`,
  },
  {
    id: "9anime",
    name: "9anime",
    initials: "9A",
    color: "#6366F1",
    url: (title: string) => `https://9anime.org.lv/search?keyword=${encodeURIComponent(title)}`,
  },
];

function ProviderCardView({
  provider,
  title,
  badge,
  index,
}: {
  provider: ProviderCard;
  title: string;
  badge: string;
  index: number;
}) {
  return (
    <motion.a
      key={provider.id}
      href={provider.url(title)}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="group relative flex h-full flex-col overflow-hidden rounded-[32px] border border-white/10 bg-slate-950/70 p-6 shadow-xl shadow-black/20 transition-all duration-300 will-change-transform hover:-translate-y-0.5 hover:border-white/20 hover:bg-slate-900/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/60"
      style={{ backdropFilter: "blur(22px)" }}
    >
      <div className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-white/5 blur-3xl transition-opacity duration-300 group-hover:opacity-100" />
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            "linear-gradient(120deg, rgba(168,85,247,0.00) 30%, rgba(168,85,247,0.20) 50%, rgba(168,85,247,0.00) 70%)",
        }}
        aria-hidden
      />

      <div
        className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-violet-400/50 to-transparent opacity-100"
        aria-hidden
      />

      <div className="relative z-10 flex items-start gap-3.5">
        <div className="flex h-13 w-13 shrink-0 items-center justify-center">
          <ProviderLogo providerId={provider.id} fallbackText={provider.initials} />
        </div>

        <div className="min-w-0 flex-1 pt-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate text-[15px] font-semibold text-[#f8fafc]">{provider.name}</p>
            <span className="rounded-full px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] transition-all bg-white/10 text-[#94a3b8] group-hover:bg-white/15 group-hover:text-[#a855f7]">
              {badge}
            </span>
          </div>
          <p className="mt-1 text-xs text-[#94a3b8]/60">Search page will open in a new tab.</p>
        </div>
      </div>

      <div className="flex-1" />

      <div className="relative z-10 mt-5 flex items-center justify-between gap-3">
        <span className="rounded-full bg-[#111827]/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#c7d2fe]">
          Search
        </span>
        <ExternalLink className="h-4 w-4 text-[#94a3b8] transition-colors duration-200 group-hover:text-[#a855f7]" />
      </div>
    </motion.a>
  );
}

export function WhereToWatch({ title }: { title: string }) {
  return (
    <section className="mt-16">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 section-badge">
            <Tv2 className="h-3 w-3" />
            Where to watch
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-[#f8fafc] sm:text-3xl">
            Streaming sites
          </h2>
          <p className="mt-1.5 max-w-xl text-sm text-[#94a3b8]">
            Click any provider below to open the search page directly in a new tab.
          </p>
        </div>
      </div>

      <div className="space-y-10">
        <div>
          <h3 className="mb-4 text-lg font-semibold tracking-tight text-[#f8fafc]">
            Official Streaming Platforms
          </h3>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {OFFICIAL_PROVIDERS.map((provider, index) => (
              <ProviderCardView
                key={provider.id}
                provider={provider}
                title={title}
                badge="OFFICIAL"
                index={index}
              />
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-lg font-semibold tracking-tight text-[#f8fafc]">
            Community/Fan Sources
          </h3>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {COMMUNITY_PROVIDERS.map((provider, index) => (
              <ProviderCardView
                key={provider.id}
                provider={provider}
                title={title}
                badge="FAN SOURCE"
                index={index}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-[rgba(124,58,237,0.1)] bg-[rgba(124,58,237,0.04)] p-4 text-sm text-[#94a3b8]/60">
        Direct links only. No auto-detection or provider scanning. Click any item to search the
        anime title on that streaming site.
      </div>
    </section>
  );
}
