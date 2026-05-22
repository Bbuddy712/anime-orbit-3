import { createServerFn } from "@tanstack/react-start";
import { generateObject } from "ai";
import { z } from "zod";
import { getRecommendationModel } from "@/lib/ai/providers";
import { withRetry } from "@/lib/retry";

/**
 * Beginner preference schema
 */
export const BeginnerPreferencesSchema = z.object({
  genres: z.array(z.string()).min(1).max(5).describe("Selected genres"),
});

export type BeginnerPreferences = z.infer<typeof BeginnerPreferencesSchema>;

/**
 * Recommendation schema for beginner packs
 */
const RecommendationSchema = z.object({
  query: z.string().describe("Search query for anime"),
  title: z.string().describe("Anime title"),
  why: z.string().max(150).describe("Why this is perfect for beginners"),
  tags: z.array(z.string()).max(4).describe("Genre/theme tags"),
});

const BeginnerPackSchema = z.object({
  pack: z.enum(["beginner", "romance", "dark_thriller", "comedy", "fantasy"]),
  title: z.string(),
  description: z.string(),
  recommendations: z.array(RecommendationSchema).min(10).max(10),
});

/**
 * Generate beginner starter pack recommendations using AI
 */
export const generateBeginnerPack = createServerFn({ method: "POST" })
  .inputValidator((input) =>
    z
      .object({
        packType: z.enum(["beginner", "romance", "dark_thriller", "comedy", "fantasy"]),
        preferences: BeginnerPreferencesSchema,
        generationSeed: z.number().int().optional(),
      })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const model = getRecommendationModel();
    const packType = data.packType;
    const seed = typeof data.generationSeed === "number" ? data.generationSeed : 0;

    const baseFailureResult = {
      pack: packType,
      title: `${packType} Starter Pack`,
      description: "Recommended for beginners",
      recommendations: [] as Array<z.infer<typeof RecommendationSchema>>,
    };

    if (!model) return baseFailureResult;

    const prompt = `You are an expert anime recommendation system for complete beginners.

User Preferences:
- Genres: ${data.preferences.genres.join(", ")}

Generation Seed (changes results over time): ${seed}

Create a "${packType}" starter pack with beginner-friendly anime.

Hard Requirements (must all be satisfied):
- Return EXACTLY 10 recommendations in the "${packType}" category.
- No duplicate anime titles (case-insensitive).
- Beginner accessibility first (minimal confusing lore, easy to jump in).
- Prioritize well-known/broadly accessible titles, but include hidden gems.
  - Target mix: ~7 popular / ~3 hidden.
- Respect the user preferences:
  - Genres: ${data.preferences.genres.join(", ")}
- Pack alignment:
  - beginner: balanced/general starter vibe
  - romance: chemistry + emotional payoff
  - dark_thriller: suspense + clear premise
  - comedy: comedic pacing + easy humor entry
  - fantasy: wonder/worldbuilding without overwhelming lore

Quality checks:
- Each item must be plausible as a beginner recommendation.
- Titles should have strong English dub + sub availability when possible.

Output must match the provided JSON schema.`;

    try {
      const { object } = await withRetry(() =>
        generateObject({
          model: model.model,
          schema: BeginnerPackSchema,
          prompt,
        }),
      );

      // Defensive post-processing: dedupe + exact count.
      const seen = new Set<string>();
      const deduped: typeof object.recommendations = [];
      for (const rec of object.recommendations) {
        const key = rec.title.trim().toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        deduped.push(rec);
      }

      // If for any reason we didn't get 10 after dedupe, fill remaining.
      if (deduped.length < 10) {
        const targetCount = 10;
        const fillPrompt = `You already generated some recommendations. Fill the remaining slots ONLY.
Pack: ${packType}
Seed: ${seed}
User Genres: ${data.preferences.genres.join(", ")}

Existing titles (avoid duplicates): ${deduped.map((r) => r.title).join(", ")}

Rules:
- Add enough NEW anime titles to reach exactly ${targetCount} recommendations.
- Preserve diversity: popular + hidden gems.
- Beginner-friendly accessibility.
- Match pack type and user genres.

Return an array of exactly ${targetCount} recommendations (including the existing ones), each matching the schema.`;

        const { object: filled } = await withRetry(() =>
          generateObject({
            model: model.model,
            schema: BeginnerPackSchema,
            prompt: fillPrompt,
          }),
        );

        const filledSeen = new Set<string>();
        const finalRecs: typeof object.recommendations = [];
        for (const rec of filled.recommendations) {
          const key = rec.title.trim().toLowerCase();
          if (filledSeen.has(key)) continue;
          filledSeen.add(key);
          finalRecs.push(rec);
        }

        return {
          ...filled,
          recommendations: finalRecs.slice(0, 10),
        };
      }

      return {
        ...object,
        recommendations: deduped.slice(0, 10),
      };
    } catch (e) {
      console.error("generateBeginnerPack failed:", e);
      return baseFailureResult;
    }
  });

/**
 * Generate personalized onboarding explanation
 */
