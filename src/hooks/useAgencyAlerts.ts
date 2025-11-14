import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Alert, MajorTheme } from "@/types";
import { toDisplayTheme, MAJOR_THEME_ORDER } from "@/lib/utils";

type MiddleThemeStatus = "ヒアリング前" | "良好" | "経過観察" | "要対応";

interface MiddleThemeWithHistory {
  middleTheme: string;
  status: MiddleThemeStatus;
  hasHistory: boolean;
}

const hashString = (str: string): number => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
};

const assignStatus = (middleTheme: string, hasHistory: boolean): MiddleThemeStatus => {
  if (!hasHistory) return "ヒアリング前";
  const statuses: MiddleThemeStatus[] = ["良好", "経過観察", "要対応"];
  const hash = hashString(middleTheme);
  return statuses[hash % statuses.length];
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
      // Fetch all themes and hearing history
      const [themesResult, historyResult] = await Promise.all([
        supabase.from("themes").select("*"),
        supabase.from("hearing_history").select("*")
      ]);

      if (themesResult.error) throw themesResult.error;
      if (historyResult.error) throw historyResult.error;

      const themes = themesResult.data || [];
      const allHistory = historyResult.data || [];

      // Group by agency_id
      const agencyAlertsMap = new Map<string, Alert[]>();

      // Get unique agency IDs from hearing history
      const agencyIds = [...new Set(allHistory.map(h => h.agency_id))];

      for (const agencyId of agencyIds) {
        const agencyHistory = allHistory.filter(h => h.agency_id === agencyId);
        
        // Group themes by major_theme
        const majorThemeGroups = new Map<MajorTheme, MiddleThemeWithHistory[]>();

        for (const theme of themes) {
          // Convert DB value to display value
          const majorTheme = toDisplayTheme(theme.major_theme);
          
          if (!majorThemeGroups.has(majorTheme)) {
            majorThemeGroups.set(majorTheme, []);
          }

          // Check if this middle theme has history for this agency
          const hasHistory = agencyHistory.some(
            h => h.major_theme === theme.major_theme && 
                 h.middle_theme === theme.middle_theme
          );

          const status = assignStatus(theme.middle_theme, hasHistory);

          majorThemeGroups.get(majorTheme)!.push({
            middleTheme: theme.middle_theme,
            status,
            hasHistory
          });
        }

        // Calculate alerts for all major themes (excluding アイスブレイク)
        const alerts: Alert[] = [];
        
        for (const [majorTheme, middleThemes] of majorThemeGroups.entries()) {
          const aggregatedStatus = aggregateMajorThemeStatus(middleThemes);
          
          // Exclude アイスブレイク from agency cards
          if (majorTheme !== "アイスブレイク") {
            alerts.push({
              category: majorTheme,
              status: aggregatedStatus
            });
          }
        }

        // Sort alerts by MAJOR_THEME_ORDER
        alerts.sort((a, b) => {
          const indexA = MAJOR_THEME_ORDER.indexOf(a.category as MajorTheme);
          const indexB = MAJOR_THEME_ORDER.indexOf(b.category as MajorTheme);
          return indexA - indexB;
        });

        agencyAlertsMap.set(agencyId, alerts);
      }

      return agencyAlertsMap;
    }
  });
};
