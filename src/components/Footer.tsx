import { Sparkles, Instagram, Github, MessageSquare } from "lucide-react";
import { Link } from "@tanstack/react-router";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-[rgba(124,58,237,0.12)]">
      {/* Top gradient line */}
      <div className="h-px bg-gradient-to-r from-transparent via-[rgba(124,58,237,0.25)] to-transparent" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center gap-6 md:flex-row md:items-start md:justify-between">
            <div className="flex flex-col items-center md:items-start">
              <Link to="/" className="mb-4 flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#7c3aed] to-[#6d28d9] shadow-[0_0_20px_rgba(124,58,237,0.45)]">
                  <Sparkles className="h-5 w-5 text-white" strokeWidth={2.5} />
                </div>
                <span className="font-display text-lg font-bold text-[#f8fafc]">
                  Anime
                  <span className="bg-gradient-to-r from-[#a855f7] to-[#7c3aed] bg-clip-text text-transparent">
                    Orbit
                  </span>
                </span>
              </Link>
              <p className="max-w-md text-center text-sm leading-relaxed text-[#94a3b8] md:text-left">
                Your premium anime discovery companion. Find, save, and stream the best anime.
              </p>
            </div>

            <div className="flex flex-col items-center gap-4 md:items-end">
              <div className="flex gap-2.5">
                {[Instagram, MessageSquare, Github].map((Icon, i) => (
                  <a
                    key={i}
                    href="#"
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-[rgba(124,58,237,0.12)] bg-[rgba(124,58,237,0.04)] text-[#94a3b8] transition-all duration-200 hover:border-[rgba(124,58,237,0.28)] hover:bg-[rgba(124,58,237,0.12)] hover:text-[#f8fafc]"
                  >
                    <Icon className="h-5 w-5" />
                  </a>
                ))}
              </div>
              <div className="flex gap-6">
                <div>
                  <h4 className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#94a3b8]/60">
                    Explore
                  </h4>
                  <ul className="space-y-2.5 text-sm text-[#94a3b8]">
                    {[
                      { label: "Trending", href: "#trending" },
                      { label: "Top Rated", href: "#top-rated" },
                      { label: "Genres", href: "#genres" },
                    ].map((item) => (
                      <li key={item.label}>
                        <a
                          href={item.href}
                          className="transition-colors duration-150 hover:text-[#f8fafc]"
                        >
                          {item.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#94a3b8]/60">
                    Company
                  </h4>
                  <ul className="space-y-2.5 text-sm text-[#94a3b8]">
                    {["About", "Contact", "Privacy", "Terms"].map((item) => (
                      <li key={item}>
                        <a href="#" className="transition-colors duration-150 hover:text-[#f8fafc]">
                          {item}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 border-t border-[rgba(124,58,237,0.08)] pt-6">
          <div className="mx-auto flex max-w-7xl flex-col items-center gap-2 px-4 sm:flex-row sm:justify-between sm:px-6 lg:px-8">
            <span className="text-xs text-[#94a3b8]/50">
              © {new Date().getFullYear()} AnimeOrbit.
            </span>
            <span className="font-semibold text-sm text-transparent bg-clip-text bg-gradient-to-r from-[#a855f7] to-[#7c3aed] drop-shadow-[0_6px_20px_rgba(124,58,237,0.12)]">
              Made by BlackBuddy for otakus.
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
