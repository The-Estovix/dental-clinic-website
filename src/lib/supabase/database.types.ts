export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      graphql: {
        Args: {
          extensions?: Json;
          operationName?: string;
          query?: string;
          variables?: Json;
        };
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  public: {
    Tables: {
      admins: {
        Row: {
          created_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      appointments: {
        Row: {
          branch_id: string;
          consent_version: string | null;
          consented_at: string | null;
          created_at: string;
          email: string;
          id: string;
          internal_notes: string;
          message: string;
          name: string;
          phone: string;
          preferred_date: string | null;
          preferred_time: string | null;
          service_id: string | null;
          request_fingerprint: string | null;
          status: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          branch_id: string;
          consent_version?: string | null;
          consented_at?: string | null;
          created_at?: string;
          email?: string;
          id?: string;
          internal_notes?: string;
          message?: string;
          name: string;
          phone: string;
          preferred_date?: string | null;
          preferred_time?: string | null;
          service_id?: string | null;
          request_fingerprint?: string | null;
          status?: string;
          updated_at?: string;
        };
        Update: {
          branch_id?: string;
          consent_version?: string | null;
          consented_at?: string | null;
          created_at?: string;
          email?: string;
          id?: string;
          internal_notes?: string;
          message?: string;
          name?: string;
          phone?: string;
          preferred_date?: string | null;
          preferred_time?: string | null;
          service_id?: string | null;
          request_fingerprint?: string | null;
          status?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "appointments_branch_id_fkey";
            columns: ["branch_id"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "appointments_service_id_fkey";
            columns: ["service_id"];
            isOneToOne: false;
            referencedRelation: "services";
            referencedColumns: ["id"];
          },
        ];
      };
      branch_services: {
        Row: {
          branch_id: string;
          service_id: string;
        };
        ComputedFields: never;
        Insert: {
          branch_id: string;
          service_id: string;
        };
        Update: {
          branch_id?: string;
          service_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "branch_services_branch_id_fkey";
            columns: ["branch_id"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "branch_services_service_id_fkey";
            columns: ["service_id"];
            isOneToOne: false;
            referencedRelation: "services";
            referencedColumns: ["id"];
          },
        ];
      };
      branches: {
        Row: {
          address: string;
          created_at: string;
          email: string;
          id: string;
          is_placeholder: boolean;
          is_published: boolean;
          map_url: string;
          name: string;
          opening_hours: NonNullable<Json>;
          phones: string[];
          photo_urls: string[];
          slug: string;
          sort_order: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          address?: string;
          created_at?: string;
          email?: string;
          id?: string;
          is_placeholder?: boolean;
          is_published?: boolean;
          map_url?: string;
          name: string;
          opening_hours?: NonNullable<Json>;
          phones?: string[];
          photo_urls?: string[];
          slug: string;
          sort_order?: number;
          updated_at?: string;
        };
        Update: {
          address?: string;
          created_at?: string;
          email?: string;
          id?: string;
          is_placeholder?: boolean;
          is_published?: boolean;
          map_url?: string;
          name?: string;
          opening_hours?: NonNullable<Json>;
          phones?: string[];
          photo_urls?: string[];
          slug?: string;
          sort_order?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      doctor_branches: {
        Row: {
          branch_id: string;
          doctor_id: string;
        };
        ComputedFields: never;
        Insert: {
          branch_id: string;
          doctor_id: string;
        };
        Update: {
          branch_id?: string;
          doctor_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "doctor_branches_branch_id_fkey";
            columns: ["branch_id"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "doctor_branches_doctor_id_fkey";
            columns: ["doctor_id"];
            isOneToOne: false;
            referencedRelation: "doctors";
            referencedColumns: ["id"];
          },
        ];
      };
      doctors: {
        Row: {
          bio: string;
          created_at: string;
          id: string;
          is_placeholder: boolean;
          is_published: boolean;
          name: string;
          photo_url: string | null;
          qualifications: string;
          sort_order: number;
          specialization: string;
          type: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          bio?: string;
          created_at?: string;
          id?: string;
          is_placeholder?: boolean;
          is_published?: boolean;
          name: string;
          photo_url?: string | null;
          qualifications?: string;
          sort_order?: number;
          specialization?: string;
          type?: string;
          updated_at?: string;
        };
        Update: {
          bio?: string;
          created_at?: string;
          id?: string;
          is_placeholder?: boolean;
          is_published?: boolean;
          name?: string;
          photo_url?: string | null;
          qualifications?: string;
          sort_order?: number;
          specialization?: string;
          type?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      enquiries: {
        Row: {
          branch_id: string | null;
          consent_version: string | null;
          consented_at: string | null;
          created_at: string;
          email: string;
          id: string;
          message: string;
          name: string;
          phone: string;
          request_fingerprint: string | null;
          status: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          branch_id?: string | null;
          consent_version?: string | null;
          consented_at?: string | null;
          created_at?: string;
          email?: string;
          id?: string;
          message: string;
          name: string;
          phone?: string;
          request_fingerprint?: string | null;
          status?: string;
          updated_at?: string;
        };
        Update: {
          branch_id?: string | null;
          consent_version?: string | null;
          consented_at?: string | null;
          created_at?: string;
          email?: string;
          id?: string;
          message?: string;
          name?: string;
          phone?: string;
          request_fingerprint?: string | null;
          status?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "enquiries_branch_id_fkey";
            columns: ["branch_id"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["id"];
          },
        ];
      };
      form_rate_limits: {
        Row: {
          created_at: string;
          id: number;
          key: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: never;
          key: string;
        };
        Update: {
          created_at?: string;
          id?: never;
          key?: string;
        };
        Relationships: [];
      };
      request_deletion_runs: {
        Row: {
          action: string;
          appointment_count: number;
          created_at: string;
          dry_run: boolean;
          enquiry_count: number;
          id: string;
          request_id: string | null;
          request_type: string | null;
          retention_days: number | null;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          appointment_count: number;
          created_at?: string;
          dry_run: boolean;
          enquiry_count: number;
          id?: string;
          request_id?: string | null;
          request_type?: string | null;
          retention_days?: number | null;
        };
        Update: {
          action?: string;
          appointment_count?: number;
          created_at?: string;
          dry_run?: boolean;
          enquiry_count?: number;
          id?: string;
          request_id?: string | null;
          request_type?: string | null;
          retention_days?: number | null;
        };
        Relationships: [];
      };
      services: {
        Row: {
          created_at: string;
          id: string;
          image_url: string | null;
          is_placeholder: boolean;
          is_published: boolean;
          long_description: string;
          short_description: string;
          slug: string;
          sort_order: number;
          sub_treatments: NonNullable<Json>;
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          image_url?: string | null;
          is_placeholder?: boolean;
          is_published?: boolean;
          long_description?: string;
          short_description?: string;
          slug: string;
          sort_order?: number;
          sub_treatments?: NonNullable<Json>;
          title: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          image_url?: string | null;
          is_placeholder?: boolean;
          is_published?: boolean;
          long_description?: string;
          short_description?: string;
          slug?: string;
          sort_order?: number;
          sub_treatments?: NonNullable<Json>;
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      testimonials: {
        Row: {
          created_at: string;
          id: string;
          is_approved: boolean;
          is_placeholder: boolean;
          patient_name: string;
          rating: number;
          sort_order: number;
          source: string;
          text: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          is_approved?: boolean;
          is_placeholder?: boolean;
          patient_name: string;
          rating: number;
          sort_order?: number;
          source?: string;
          text: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          is_approved?: boolean;
          is_placeholder?: boolean;
          patient_name?: string;
          rating?: number;
          sort_order?: number;
          source?: string;
          text?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      website_media: {
        Row: {
          branch_id: string | null;
          caption: string;
          category: string;
          created_at: string;
          id: string;
          is_placeholder: boolean;
          is_published: boolean;
          sort_order: number;
          type: string;
          updated_at: string;
          url: string | null;
        };
        ComputedFields: never;
        Insert: {
          branch_id?: string | null;
          caption?: string;
          category?: string;
          created_at?: string;
          id?: string;
          is_placeholder?: boolean;
          is_published?: boolean;
          sort_order?: number;
          type: string;
          updated_at?: string;
          url?: string | null;
        };
        Update: {
          branch_id?: string | null;
          caption?: string;
          category?: string;
          created_at?: string;
          id?: string;
          is_placeholder?: boolean;
          is_published?: boolean;
          sort_order?: number;
          type?: string;
          updated_at?: string;
          url?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "website_media_branch_id_fkey";
            columns: ["branch_id"];
            isOneToOne: false;
            referencedRelation: "branches";
            referencedColumns: ["id"];
          },
        ];
      };
      website_settings: {
        Row: {
          about_heading: string;
          about_paragraphs: string[];
          clinic_features: NonNullable<Json>;
          clinic_name: string;
          created_at: string;
          email: string;
          facebook_url: string;
          hero_description: string;
          hero_heading: string;
          hero_poster_alt: string;
          hero_poster_url: string | null;
          hero_primary_cta_href: string;
          hero_primary_cta_label: string;
          hero_secondary_cta_href: string;
          hero_secondary_cta_label: string;
          hero_video_urls: string[];
          highlights: NonNullable<Json>;
          id: boolean;
          instagram_url: string;
          is_placeholder: boolean;
          logo_url: string | null;
          seo_description: string;
          seo_image_url: string | null;
          seo_title: string;
          tagline: string;
          updated_at: string;
          whatsapp_number: string;
          why_choose_points: string[];
        };
        ComputedFields: never;
        Insert: {
          about_heading?: string;
          about_paragraphs?: string[];
          clinic_features?: NonNullable<Json>;
          clinic_name: string;
          created_at?: string;
          email?: string;
          facebook_url?: string;
          hero_description?: string;
          hero_heading?: string;
          hero_poster_alt?: string;
          hero_poster_url?: string | null;
          hero_primary_cta_href?: string;
          hero_primary_cta_label?: string;
          hero_secondary_cta_href?: string;
          hero_secondary_cta_label?: string;
          hero_video_urls?: string[];
          highlights?: NonNullable<Json>;
          id?: boolean;
          instagram_url?: string;
          is_placeholder?: boolean;
          logo_url?: string | null;
          seo_description?: string;
          seo_image_url?: string | null;
          seo_title?: string;
          tagline?: string;
          updated_at?: string;
          whatsapp_number?: string;
          why_choose_points?: string[];
        };
        Update: {
          about_heading?: string;
          about_paragraphs?: string[];
          clinic_features?: NonNullable<Json>;
          clinic_name?: string;
          created_at?: string;
          email?: string;
          facebook_url?: string;
          hero_description?: string;
          hero_heading?: string;
          hero_poster_alt?: string;
          hero_poster_url?: string | null;
          hero_primary_cta_href?: string;
          hero_primary_cta_label?: string;
          hero_secondary_cta_href?: string;
          hero_secondary_cta_label?: string;
          hero_video_urls?: string[];
          highlights?: NonNullable<Json>;
          id?: boolean;
          instagram_url?: string;
          is_placeholder?: boolean;
          logo_url?: string | null;
          seo_description?: string;
          seo_image_url?: string | null;
          seo_title?: string;
          tagline?: string;
          updated_at?: string;
          whatsapp_number?: string;
          why_choose_points?: string[];
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      delete_website_request: {
        Args: {
          p_request_type: string;
          p_request_id: string;
          p_dry_run?: boolean;
        };
        Returns: Json;
      };
      purge_closed_requests: {
        Args: { p_retention_days: number; p_dry_run?: boolean };
        Returns: Json;
      };
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
      media_object_is_referenced: {
        Args: { p_bucket: string; p_name: string };
        Returns: boolean;
      };
      save_catalog_content: {
        Args: {
          p_table: string;
          p_id: string | null;
          p_values: Json;
          p_related_ids: string[];
        };
        Returns: string | null;
      };
      reorder_content: {
        Args: { p_ids: string[]; p_table: string };
        Returns: boolean;
      };
      take_form_slot: {
        Args: { p_key: string; p_limit: number; p_window: string };
        Returns: boolean;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const;
