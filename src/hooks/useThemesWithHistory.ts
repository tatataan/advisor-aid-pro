import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { HearingHistory, MajorTheme } from "@/types";

export type MiddleThemeStatus = "ヒアリング前" | "良好" | "経過観察" | "要対応";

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

// Helper function to randomly assign status based on whether history exists
const assignStatus = (hasHistory: boolean): MiddleThemeStatus => {
  if (!hasHistory) {
    return "ヒアリング前";
  }
  
  // Random assignment: 良好 (40%), 経過観察 (30%), 要対応 (30%)
  const random = Math.random();
  if (random < 0.4) return "良好";
  if (random < 0.7) return "経過観察";
  return "要対応";
};

export const useThemesWithHistory = (agencyId: string) => {
  return useQuery({
    queryKey: ["themes-with-history", agencyId],
    queryFn: async () => {
      // Fetch agency_topics for this agency
      const { data: agencyTopics, error: agencyTopicsError } = await supabase
        .from("agency_topics")
        .select("*")
        .eq("agency_id", agencyId);

      if (agencyTopicsError) throw agencyTopicsError;

      // Fetch all themes
      const { data: themes, error: themesError } = await supabase
        .from("themes")
        .select("*");

      if (themesError) throw themesError;

      // Fetch hearing history for this agency
      const { data: history, error: historyError } = await supabase
        .from("hearing_history")
        .select("*")
        .eq("agency_id", agencyId)
        .order("created_at", { ascending: false });

      if (historyError) throw historyError;

      // Group agency topics by major_theme and middle_theme
      const majorThemeMap = new Map<MajorTheme, Map<string, MiddleThemeWithHistory>>();

      agencyTopics?.forEach((agencyTopic) => {
        // Find the corresponding theme
        const theme = themes?.find(t => t.id === agencyTopic.theme_id);
        if (!theme) return;
        
        const majorTheme = theme.major_theme as MajorTheme;
        const middleTheme = theme.middle_theme;

        // Skip アイスブレーク theme
        if (theme.major_theme === "アイスブレーク") return;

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
            status: agencyTopic.status as MiddleThemeStatus,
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
