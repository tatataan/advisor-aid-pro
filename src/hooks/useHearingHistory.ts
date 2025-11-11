import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { HearingHistory } from "@/types";

export const useHearingHistory = (agencyId: string) => {
  return useQuery({
    queryKey: ["hearing-history", agencyId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("hearing_history")
        .select("*")
        .eq("agency_id", agencyId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as HearingHistory[];
    },
  });
};
