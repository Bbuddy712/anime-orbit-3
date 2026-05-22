import React from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Home, Flame, Grid, Search, ListChecks } from "lucide-react";

export function MobileBottomNav() {
  const routerState = useRouterState();
  const path = routerState.location.pathname;
  const hash = routerState.location.hash ?? "";

  const items = [
    { key: "home", label: "Home", to: "/", icon: <Home className="h-5 w-5" /> },
    {
      key: "trending",
      label: "Trending",
      to: "/",
      hash: "trending",
      icon: <Flame className="h-5 w-5" />,
    },
    { key: "genres", label: "Genres", to: "/", hash: "genres", icon: <Grid className="h-5 w-5" /> },
    { key: "search", label: "Search", to: "/search", icon: <Search className="h-5 w-5" /> },
    {
      key: "list",
      label: "My List",
      to: "/",
      hash: "my-list",
      icon: <ListChecks className="h-5 w-5" />,
    },
  ];

  return (
    <nav className="fixed bottom-3 left-1/2 z-50 w-[92%] -translate-x-1/2 md:hidden">
      <div className="glass-soft rounded-3xl px-3 py-2 shadow-[0_12px_40px_rgba(0,0,0,0.6)]">
        <div className="flex items-center justify-between">
          {items.map((it) => {
            const isActive = it.to === path && (it.hash ? it.hash === hash : true);
            return (
              <Link
                key={it.key}
                to={it.to}
                hash={it.hash}
                className={`flex w-full items-center justify-center gap-2 rounded-lg px-2 py-2 text-xs transition-all duration-200 ${isActive ? "text-white" : "text-[#cbd5e1]/80"}`}
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-lg ${isActive ? "bg-gradient-to-br from-[#7c3aed] to-[#6d28d9] shadow-[0_8px_28px_rgba(124,58,237,0.22)]" : "bg-transparent"}`}
                >
                  {it.icon}
                </div>
                <span
                  className={`hidden text-[11px] ${isActive ? "text-white font-semibold" : "text-[#94a3b8]"} sm:inline`}
                >
                  {it.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

export default MobileBottomNav;
