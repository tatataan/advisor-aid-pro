import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ConversationTopic } from "@/types";

export const useConversationTopics = (agencyId: string) => {
  return useQuery({
    queryKey: ["conversation-topics", agencyId],
    queryFn: async () => {
      const { data: topicsData, error: topicsError } = await supabase
        .from("conversation_topics")
        .select("*, themes(*)")
        .eq("agency_id", agencyId)
        .order("priority", { ascending: false });

      if (topicsError) throw topicsError;

      const topics: ConversationTopic[] = topicsData.map((topic: any) => ({
        id: topic.id,
        themeIds: topic.theme_ids || [],
        agencyId: topic.agency_id,
        majorTheme: topic.themes?.major_theme || "",
        middleTheme: topic.themes?.middle_theme || "",
        detailTheme: topic.themes?.detail_theme || "",
        title: topic.title,
        background: topic.background,
        managerScript: topic.manager_script,
        recruiterScript: topic.recruiter_script || undefined,
        proposedAction: topic.proposed_action,
        referenceLinks: topic.reference_links || [],
        priority: topic.priority,
        status: topic.status,
        notes: topic.notes || undefined,
      }));

      return topics;
    },
  });
};
