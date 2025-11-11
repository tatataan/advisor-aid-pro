import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ThemeMaster, ConversationTopic } from "@/types";

export const useThemes = () => {
  return useQuery({
    queryKey: ["themes"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("themes")
        .select("*")
        .order("major_theme", { ascending: true })
        .order("middle_theme", { ascending: true })
        .order("detail_theme", { ascending: true });

      if (error) throw error;

      // データベースの形式からUIで使用する形式に変換
      const topics: ConversationTopic[] = (data as ThemeMaster[]).map((theme) => ({
        id: theme.id,
        majorTheme: theme.major_theme,
        middleTheme: theme.middle_theme,
        detailTheme: theme.detail_theme,
        priority: theme.priority,
        title: theme.detail_theme,
        summary: theme.sample_data,
        managerScript: theme.manager_script,
        recruiterScript: theme.recruiter_script || undefined,
      }));

      return topics;
    },
  });
};
