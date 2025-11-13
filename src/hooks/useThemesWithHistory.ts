import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { HearingHistory, MajorTheme } from "@/types";

export type MiddleThemeStatus = "要確認" | "順調" | "経過観察" | "要改善";

export interface MiddleThemeWithHistory {
  middleTheme: string;
  status: MiddleThemeStatus;
  historyItems: HearingHistory[];
  hasHistory: boolean;
}

export interface MajorThemeGroup {
  majorTheme: MajorTheme;
  middleThemes: MiddleThemeWithHistory[];
}

// Simple hash function for deterministic pseudo-random values
const simpleHash = (str: string): number => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash);
};

// Helper function to deterministically assign status based on agency, theme, and history
const assignStatus = (
  agencyId: string,
  majorTheme: string,
  middleTheme: string,
  hasHistory: boolean
): MiddleThemeStatus => {
  // Create a deterministic seed from the combination
  const seed = simpleHash(`${agencyId}-${majorTheme}-${middleTheme}`);
  const random = (seed % 100) / 100; // Normalize to 0-1 range
  
  if (!hasHistory) {
    // No history: 要確認 (40%) or 要改善 (60%)
    return random < 0.4 ? "要確認" : "要改善";
  }
  
  // Has history: 順調 (40%), 経過観察 (35%), 要改善 (25%)
  if (random < 0.4) return "順調";
  if (random < 0.75) return "経過観察";
  return "要改善";
};

export const useThemesWithHistory = (agencyId: string) => {
  return useQuery({
    queryKey: ["themes-with-history", agencyId],
    queryFn: async () => {
      // Fetch all themes
      const { data: themes, error: themesError } = await supabase
        .from("themes")
        .select("*")
        .order("major_theme")
        .order("middle_theme");

      if (themesError) throw themesError;

      // Fetch hearing history for this agency
      const { data: history, error: historyError } = await supabase
        .from("hearing_history")
        .select("*")
        .eq("agency_id", agencyId)
        .order("created_at", { ascending: false });

      if (historyError) throw historyError;

      // Group themes by major_theme and middle_theme
      const majorThemeMap = new Map<MajorTheme, Map<string, MiddleThemeWithHistory>>();

      themes?.forEach((theme) => {
        const majorTheme = theme.major_theme as MajorTheme;
        const middleTheme = theme.middle_theme;

        if (!majorThemeMap.has(majorTheme)) {
          majorThemeMap.set(majorTheme, new Map());
        }

        const middleThemeMap = majorThemeMap.get(majorTheme)!;
        
        if (!middleThemeMap.has(middleTheme)) {
          // Find all hearing history for this middle theme
          const historyItems = (history || []).filter(
            (h) => h.major_theme === majorTheme && h.middle_theme === middleTheme
          ) as HearingHistory[];

          const hasHistory = historyItems.length > 0;

          middleThemeMap.set(middleTheme, {
            middleTheme,
            status: assignStatus(agencyId, majorTheme, middleTheme, hasHistory),
            historyItems,
            hasHistory,
          });
        }
      });

      // Convert map to array structure
      const result: MajorThemeGroup[] = [];
      
      majorThemeMap.forEach((middleThemeMap, majorTheme) => {
        const middleThemes: MiddleThemeWithHistory[] = [];
        
        middleThemeMap.forEach((middleThemeData) => {
          middleThemes.push(middleThemeData);
        });

        result.push({
          majorTheme,
          middleThemes,
        });
      });

      return result;
    },
  });
};
