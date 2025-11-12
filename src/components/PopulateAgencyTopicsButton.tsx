import { useState } from "react";
import { Button } from "./ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type MiddleThemeStatus = "ヒアリング前" | "良好" | "経過観察" | "要対応";

const assignStatus = (hasHistory: boolean): MiddleThemeStatus => {
  if (!hasHistory) return "ヒアリング前";
  const statuses: MiddleThemeStatus[] = ["良好", "経過観察", "要対応"];
  return statuses[Math.floor(Math.random() * statuses.length)];
};

export const PopulateAgencyTopicsButton = () => {
  const [isLoading, setIsLoading] = useState(false);

  const populateData = async () => {
    setIsLoading(true);
    try {
      // Fetch all themes and hearing history
      const [themesResult, historyResult] = await Promise.all([
        supabase.from("themes").select("*"),
        supabase.from("hearing_history").select("*")
      ]);

      if (themesResult.error) throw themesResult.error;
      if (historyResult.error) throw historyResult.error;

      const themes = themesResult.data || [];
      const allHistory = historyResult.data || [];

      // Get unique agency IDs
      const agencyIds = [...new Set(allHistory.map(h => h.agency_id))];

      const agencyTopicsToInsert = [];

      // For each agency and theme, determine status and create records
      for (const agencyId of agencyIds) {
        const agencyHistory = allHistory.filter(h => h.agency_id === agencyId);

        for (const theme of themes) {
          // Skip アイスブレーク theme
          if (theme.major_theme === "アイスブレーク") continue;

          // Check if this middle theme has history for this agency
          const hasHistory = agencyHistory.some(
            h => h.major_theme === theme.major_theme && 
                 h.middle_theme === theme.middle_theme
          );

          const status = assignStatus(hasHistory);

          agencyTopicsToInsert.push({
            agency_id: agencyId,
            theme_id: theme.id,
            status,
            notes: null
          });
        }
      }

      // Clear existing data first
      const { error: deleteError } = await supabase
        .from('agency_topics')
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all

      if (deleteError) throw deleteError;

      // Insert all records
      const { error: insertError } = await supabase
        .from('agency_topics')
        .insert(agencyTopicsToInsert);

      if (insertError) throw insertError;

      toast.success(`Populated ${agencyTopicsToInsert.length} agency topic records`);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to populate data');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button onClick={populateData} disabled={isLoading}>
      {isLoading ? "Populating..." : "Populate Agency Topics"}
    </Button>
  );
};
