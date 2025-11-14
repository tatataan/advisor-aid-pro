export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      agencies: {
        Row: {
          annual_anp: number | null
          annual_contracts: number | null
          avatar_url: string | null
          average_age: number | null
          average_tenure: number | null
          business_type: string | null
          created_at: string
          family_structure: string | null
          hobbies: string[] | null
          id: string
          last_visit_date: string | null
          local_topics: string[] | null
          main_products: string[] | null
          manager_name: string
          name: string
          staff_count: number | null
          updated_at: string
        }
        Insert: {
          annual_anp?: number | null
          annual_contracts?: number | null
          avatar_url?: string | null
          average_age?: number | null
          average_tenure?: number | null
          business_type?: string | null
          created_at?: string
          family_structure?: string | null
          hobbies?: string[] | null
          id: string
          last_visit_date?: string | null
          local_topics?: string[] | null
          main_products?: string[] | null
          manager_name: string
          name: string
          staff_count?: number | null
          updated_at?: string
        }
        Update: {
          annual_anp?: number | null
          annual_contracts?: number | null
          avatar_url?: string | null
          average_age?: number | null
          average_tenure?: number | null
          business_type?: string | null
          created_at?: string
          family_structure?: string | null
          hobbies?: string[] | null
          id?: string
          last_visit_date?: string | null
          local_topics?: string[] | null
          main_products?: string[] | null
          manager_name?: string
          name?: string
          staff_count?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      agency_topics: {
        Row: {
          agency_id: string
          created_at: string
          id: string
          notes: string | null
          status: string
          theme_id: string
          updated_at: string
        }
        Insert: {
          agency_id: string
          created_at?: string
          id?: string
          notes?: string | null
          status?: string
          theme_id: string
          updated_at?: string
        }
        Update: {
          agency_id?: string
          created_at?: string
          id?: string
          notes?: string | null
          status?: string
          theme_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      conversation_topics: {
        Row: {
          agency_id: string
          background: string
          created_at: string
          id: string
          manager_script: string
          notes: string | null
          pinned: boolean | null
          priority: string
          recommended_actions: string
          recruiter_script: string | null
          reference_links: Json
          status: string
          theme_ids: string[] | null
          title: string
          updated_at: string
        }
        Insert: {
          agency_id: string
          background: string
          created_at?: string
          id?: string
          manager_script: string
          notes?: string | null
          pinned?: boolean | null
          priority?: string
          recommended_actions: string
          recruiter_script?: string | null
          reference_links?: Json
          status?: string
          theme_ids?: string[] | null
          title: string
          updated_at?: string
        }
        Update: {
          agency_id?: string
          background?: string
          created_at?: string
          id?: string
          manager_script?: string
          notes?: string | null
          pinned?: boolean | null
          priority?: string
          recommended_actions?: string
          recruiter_script?: string | null
          reference_links?: Json
          status?: string
          theme_ids?: string[] | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      hearing_history: {
        Row: {
          agency_id: string
          content: string
          created_at: string
          date: string
          detail_theme: string | null
          id: string
          major_theme: string
          middle_theme: string
          staff_name: string
          updated_at: string
        }
        Insert: {
          agency_id: string
          content: string
          created_at?: string
          date: string
          detail_theme?: string | null
          id?: string
          major_theme: string
          middle_theme: string
          staff_name: string
          updated_at?: string
        }
        Update: {
          agency_id?: string
          content?: string
          created_at?: string
          date?: string
          detail_theme?: string | null
          id?: string
          major_theme?: string
          middle_theme?: string
          staff_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      themes: {
        Row: {
          created_at: string
          detail_theme: string
          id: string
          major_theme: string
          manager_script: string
          middle_theme: string
          recruiter_script: string | null
          sample_data: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          detail_theme: string
          id?: string
          major_theme: string
          manager_script: string
          middle_theme: string
          recruiter_script?: string | null
          sample_data: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          detail_theme?: string
          id?: string
          major_theme?: string
          manager_script?: string
          middle_theme?: string
          recruiter_script?: string | null
          sample_data?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
