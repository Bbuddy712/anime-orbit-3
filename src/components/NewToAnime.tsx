import { useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BeginnerOnboarding } from "@/components/BeginnerOnboarding";

export function NewToAnime() {
  const [showOnboarding, setShowOnboarding] = useState(false);

  if (showOnboarding) {
    return <BeginnerOnboarding onClose={() => setShowOnboarding(false)} />;
  }

  return (
    <section className="mt-12 rounded-[32px] border border-white/10 bg-slate-950/70 p-6 shadow-2xl shadow-violet-950/25 backdrop-blur-xl">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-violet-200">
            <Sparkles className="h-3.5 w-3.5" /> New to anime?
          </div>
          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Your first anime recommendations, no extra forms.
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300/85 sm:text-base">
            Pick your favorite genres and instantly discover beginner-friendly anime
            recommendations.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            onClick={() => setShowOnboarding(true)}
            className="inline-flex items-center gap-2 border-violet-400/30 bg-violet-500/10 text-white hover:bg-violet-500/15"
          >
            Start Your Journey
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </section>
  );
}
