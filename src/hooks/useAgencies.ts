import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Agency } from "@/types";
import { useAgencyAlerts } from "./useAgencyAlerts";

export const useAgencies = () => {
  const { data: alertsMap } = useAgencyAlerts();

  return useQuery({
    queryKey: ["agencies", alertsMap],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("agencies")
        .select("*")
        .order("name");

      if (error) throw error;

      const agencies: Agency[] = data.map((agency: any) => ({
        id: agency.id,
        name: agency.name,
        managerName: agency.manager_name,
        avatarUrl: agency.avatar_url,
        alerts: alertsMap?.get(agency.id) || [],
        staffCount: agency.staff_count,
        averageAge: agency.average_age,
        averageTenure: agency.average_tenure,
        businessType: agency.business_type,
        mainProducts: agency.main_products || [],
        annualAnp: agency.annual_anp,
        annualContracts: agency.annual_contracts,
        hobbies: agency.hobbies || [],
        familyStructure: agency.family_structure,
        localTopics: agency.local_topics || [],
        lastVisitDate: agency.last_visit_date,
        createdAt: agency.created_at,
        updatedAt: agency.updated_at,
      }));

      return agencies;
    },
    enabled: alertsMap !== undefined,
  });
};

export const useAgency = (agencyId: string) => {
  return useQuery({
    queryKey: ["agency", agencyId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("agencies")
        .select("*")
        .eq("id", agencyId)
        .maybeSingle();

      if (error) throw error;
      if (!data) return null;

      const agency: Agency = {
        id: data.id,
        name: data.name,
        managerName: data.manager_name,
        avatarUrl: data.avatar_url,
        alerts: [], // Will be populated from other sources
        staffCount: data.staff_count,
        averageAge: data.average_age,
        averageTenure: data.average_tenure,
        businessType: data.business_type,
        mainProducts: data.main_products || [],
        annualAnp: data.annual_anp,
        annualContracts: data.annual_contracts,
        hobbies: data.hobbies || [],
        familyStructure: data.family_structure,
        localTopics: data.local_topics || [],
        lastVisitDate: data.last_visit_date,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      };

      return agency;
    },
  });
};
