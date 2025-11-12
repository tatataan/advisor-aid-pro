import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Alert, MajorTheme } from "@/types";

type MiddleThemeStatus = "ヒアリング前" | "良好" | "経過観察" | "要対応";

interface MiddleThemeWithHistory {
  middleTheme: string;
  status: MiddleThemeStatus;
  hasHistory: boolean;
}

const assignStatus = (hasHistory: boolean): MiddleThemeStatus => {
  if (!hasHistory) return "ヒアリング前";
  const statuses: MiddleThemeStatus[] = ["良好", "経過観察", "要対応"];
  return statuses[Math.floor(Math.random() * statuses.length)];
};

const aggregateMajorThemeStatus = (middleThemes: MiddleThemeWithHistory[]): MiddleThemeStatus => {
  if (middleThemes.some(mt => mt.status === "要対応")) return "要対応";
  if (middleThemes.some(mt => mt.status === "経過観察")) return "経過観察";
  if (middleThemes.some(mt => mt.status === "ヒアリング前")) return "ヒアリング前";
  return "良好";
};

export const useAgencyAlerts = () => {
  return useQuery({
    queryKey: ["agency-alerts"],
    queryFn: async () => {
      // Fetch all agency_topics
      const { data: agencyTopics, error: agencyTopicsError } = await supabase
        .from("agency_topics")
        .select("*");

      if (agencyTopicsError) throw agencyTopicsError;

      // Fetch all themes
      const { data: themes, error: themesError } = await supabase
        .from("themes")
        .select("*");

      if (themesError) throw themesError;

      const allAgencyTopics = agencyTopics || [];

      // Group by agency_id
      const agencyAlertsMap = new Map<string, Alert[]>();

      // Get unique agency IDs from agency_topics
      const agencyIds = [...new Set(allAgencyTopics.map(at => at.agency_id))];

      for (const agencyId of agencyIds) {
        const agencyTopicsForAgency = allAgencyTopics.filter(at => at.agency_id === agencyId);
        
        // Group themes by major_theme
        const majorThemeGroups = new Map<MajorTheme, MiddleThemeWithHistory[]>();

        for (const agencyTopic of agencyTopicsForAgency) {
          // Find the corresponding theme
          const theme = themes?.find(t => t.id === agencyTopic.theme_id);
          if (!theme) continue;

          const majorTheme = theme.major_theme as MajorTheme;
          
          // Skip アイスブレーク theme
          if (theme.major_theme === "アイスブレーク") continue;
          
          if (!majorThemeGroups.has(majorTheme)) {
            majorThemeGroups.set(majorTheme, []);
          }

          const status = agencyTopic.status as MiddleThemeStatus;

          majorThemeGroups.get(majorTheme)!.push({
            middleTheme: theme.middle_theme,
            status,
            hasHistory: status !== "ヒアリング前"
          });
        }

        // Calculate alerts (major themes with "要対応" status)
        const alerts: Alert[] = [];
        
        for (const [majorTheme, middleThemes] of majorThemeGroups.entries()) {
          const aggregatedStatus = aggregateMajorThemeStatus(middleThemes);
          
          if (aggregatedStatus === "要対応") {
            alerts.push({
              category: majorTheme,
              status: "要対応"
            });
          }
        }

        agencyAlertsMap.set(agencyId, alerts);
      }

      return agencyAlertsMap;
    }
  });
};
