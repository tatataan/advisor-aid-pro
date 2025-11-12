import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ConversationTopic } from "@/types";

export const useConversationTopics = (agencyId: string) => {
  return useQuery({
    queryKey: ["conversation-topics", agencyId],
    queryFn: async () => {
      const { data: topicsData, error: topicsError } = await supabase
        .from("conversation_topics")
        .select("*")
        .eq("agency_id", agencyId)
        .order("pinned", { ascending: false })
        .order("priority", { ascending: false });

      if (topicsError) throw topicsError;

      const topics: ConversationTopic[] = await Promise.all(
        topicsData.map(async (topic: any) => {
          let themeData = null;
          
          if (topic.theme_ids && topic.theme_ids.length > 0) {
            const { data } = await supabase
              .from("themes")
              .select("*")
              .eq("id", topic.theme_ids[0])
              .maybeSingle();
            
            themeData = data;
          }

          return {
            id: topic.id,
            themeIds: topic.theme_ids || [],
            agencyId: topic.agency_id,
            majorTheme: themeData?.major_theme || "",
            middleTheme: themeData?.middle_theme || "",
            detailTheme: themeData?.detail_theme || "",
            title: topic.title,
            background: topic.background,
            managerScript: topic.manager_script,
            recruiterScript: topic.recruiter_script || undefined,
            recommendedActions: topic.recommended_actions,
            referenceLinks: topic.reference_links || [],
            priority: topic.priority,
            status: topic.status,
            notes: topic.notes || undefined,
            pinned: topic.pinned || false,
          };
        })
      );

      return topics;
    },
  });
};

export const useToggleTopicPin = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ topicId, pinned }: { topicId: string; pinned: boolean }) => {
      const { error } = await supabase
        .from("conversation_topics")
        .update({ pinned })
        .eq("id", topicId);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["conversation-topics"] });
    },
  });
};

export const useUpdateTopicStatus = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ topicId, status }: { topicId: string; status: string }) => {
      const { error } = await supabase
        .from("conversation_topics")
        .update({ status })
        .eq("id", topicId);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["conversation-topics"] });
    },
  });
};
