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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      audit_log: {
        Row: {
          action: string
          actor_email: string | null
          actor_id: string | null
          created_at: string
          id: string
          target: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_email?: string | null
          actor_id?: string | null
          created_at?: string
          id?: string
          target?: string | null
        }
        Update: {
          action?: string
          actor_email?: string | null
          actor_id?: string | null
          created_at?: string
          id?: string
          target?: string | null
        }
        Relationships: []
      }
      intelligence_tips: {
        Row: {
          attachments: NonNullable<Json>
          category: string
          created_at: string
          description: string
          field_report: string | null
          id: string
          landmark: string | null
          lga: string
          state: string
          status: string
          threat_level: string
          tracking_code: string
        }
        ComputedFields: never
        Insert: {
          attachments?: NonNullable<Json>
          category: string
          created_at?: string
          description: string
          field_report?: string | null
          id?: string
          landmark?: string | null
          lga: string
          state: string
          status?: string
          threat_level?: string
          tracking_code: string
        }
        Update: {
          attachments?: NonNullable<Json>
          category?: string
          created_at?: string
          description?: string
          field_report?: string | null
          id?: string
          landmark?: string | null
          lga?: string
          state?: string
          status?: string
          threat_level?: string
          tracking_code?: string
        }
        Relationships: []
      }
      officer_registrations: {
        Row: {
          created_at: string
          email: string
          emergency_contact: string | null
          enlistment_date: string
          full_name: string
          guarantor: string | null
          id: string
          lga_unit: string
          nin_number: string | null
          phone: string
          rank: string
          registration_ref: string
          service_number: string
          state_command: string
          status: string
          unit_wing: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          emergency_contact?: string | null
          enlistment_date: string
          full_name: string
          guarantor?: string | null
          id?: string
          lga_unit: string
          nin_number?: string | null
          phone: string
          rank: string
          registration_ref?: string
          service_number: string
          state_command: string
          status?: string
          unit_wing: string
        }
        Update: {
          created_at?: string
          email?: string
          emergency_contact?: string | null
          enlistment_date?: string
          full_name?: string
          guarantor?: string | null
          id?: string
          lga_unit?: string
          nin_number?: string | null
          phone?: string
          rank?: string
          registration_ref?: string
          service_number?: string
          state_command?: string
          status?: string
          unit_wing?: string
        }
        Relationships: []
      }
      personnel: {
        Row: {
          avatar_url: string | null
          clearance_id: string
          created_at: string
          duty_passcode: string
          duty_post_lat: number | null
          duty_post_lng: number | null
          duty_post_name: string | null
          duty_post_updated_at: string | null
          emergency_contact: string | null
          enlistment_date: string
          full_name: string
          guarantor: string | null
          id: string
          lga_unit: string
          nin_number: string | null
          nin_verified: boolean
          rank: string
          service_number: string
          state_command: string
          status: string
          unit_wing: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          clearance_id?: string
          created_at?: string
          duty_passcode?: string
          duty_post_lat?: number | null
          duty_post_lng?: number | null
          duty_post_name?: string | null
          duty_post_updated_at?: string | null
          emergency_contact?: string | null
          enlistment_date: string
          full_name: string
          guarantor?: string | null
          id?: string
          lga_unit: string
          nin_number?: string | null
          nin_verified?: boolean
          rank: string
          service_number: string
          state_command: string
          status?: string
          unit_wing?: string
        }
        Update: {
          avatar_url?: string | null
          clearance_id?: string
          created_at?: string
          duty_passcode?: string
          duty_post_lat?: number | null
          duty_post_lng?: number | null
          duty_post_name?: string | null
          duty_post_updated_at?: string | null
          emergency_contact?: string | null
          enlistment_date?: string
          full_name?: string
          guarantor?: string | null
          id?: string
          lga_unit?: string
          nin_number?: string | null
          nin_verified?: boolean
          rank?: string
          service_number?: string
          state_command?: string
          status?: string
          unit_wing?: string
        }
        Relationships: []
      }
      personnel_locations: {
        Row: {
          accuracy_m: number | null
          created_at: string
          id: string
          latitude: number
          longitude: number
          personnel_id: string
          recorded_at: string
          source: string
        }
        ComputedFields: never
        Insert: {
          accuracy_m?: number | null
          created_at?: string
          id?: string
          latitude: number
          longitude: number
          personnel_id: string
          recorded_at?: string
          source?: string
        }
        Update: {
          accuracy_m?: number | null
          created_at?: string
          id?: string
          latitude?: number
          longitude?: number
          personnel_id?: string
          recorded_at?: string
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "personnel_locations_personnel_id_fkey"
            columns: ["personnel_id"]
            isOneToOne: false
            referencedRelation: "personnel"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name: string
          id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      recruitment_applications: {
        Row: {
          application_ref: string
          category: string
          created_at: string
          date_of_birth: string
          documents: NonNullable<Json>
          education: string
          eligibility_score: number
          email: string
          full_name: string
          gender: string
          guarantor_name: string
          guarantor_phone: string
          guarantor_status: string
          height_m: number
          id: string
          lga: string
          medical_notes: string | null
          nin: string
          olevel_credits: number
          phone: string
          state_of_origin: string
          traditional_ruler: string
          vetting_status: string
        }
        ComputedFields: never
        Insert: {
          application_ref: string
          category: string
          created_at?: string
          date_of_birth: string
          documents?: NonNullable<Json>
          education: string
          eligibility_score?: number
          email: string
          full_name: string
          gender: string
          guarantor_name: string
          guarantor_phone: string
          guarantor_status?: string
          height_m: number
          id?: string
          lga: string
          medical_notes?: string | null
          nin: string
          olevel_credits?: number
          phone: string
          state_of_origin: string
          traditional_ruler: string
          vetting_status?: string
        }
        Update: {
          application_ref?: string
          category?: string
          created_at?: string
          date_of_birth?: string
          documents?: NonNullable<Json>
          education?: string
          eligibility_score?: number
          email?: string
          full_name?: string
          gender?: string
          guarantor_name?: string
          guarantor_phone?: string
          guarantor_status?: string
          height_m?: number
          id?: string
          lga?: string
          medical_notes?: string | null
          nin?: string
          olevel_credits?: number
          phone?: string
          state_of_origin?: string
          traditional_ruler?: string
          vetting_status?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          state: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          state?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          state?: string | null
          user_id?: string
        }
        Relationships: []
      }
      verification_logs: {
        Row: {
          created_at: string
          found: boolean
          id: string
          service_number: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          found: boolean
          id?: string
          service_number: string
        }
        Update: {
          created_at?: string
          found?: boolean
          id?: string
          service_number?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      application_status: {
        Args: { _nin: string; _ref: string }
        Returns: {
          application_ref: string
          category: string
          created_at: string
          full_name: string
          guarantor_status: string
          vetting_status: string
        }[]
      }
      can_access_state: {
        Args: { _state: string; _user_id: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
      officer_live_locations: {
        Args: Record<PropertyKey, never>
        Returns: {
          duty_post_lat: number
          duty_post_lng: number
          duty_post_name: string
          duty_post_updated_at: string
          full_name: string
          last_accuracy: number
          last_lat: number
          last_lng: number
          last_seen: string
          last_source: string
          lga_unit: string
          personnel_id: string
          rank: string
          service_number: string
          state_command: string
          status: string
          unit_wing: string
        }[]
      }
      officer_location_history: {
        Args: { _hours?: number; _personnel_id: string }
        Returns: {
          accuracy_m: number
          id: string
          latitude: number
          longitude: number
          recorded_at: string
          source: string
        }[]
      }
      report_officer_location: {
        Args: {
          _accuracy_m?: number
          _clearance_id: string
          _lat: number
          _lng: number
          _service_number: string
        }
        Returns: string
      }
      rotate_officer_duty_passcode: {
        Args: { _personnel_id: string }
        Returns: string
      }
      set_officer_duty_post: {
        Args: {
          _lat: number
          _lng: number
          _name: string
          _personnel_id: string
        }
        Returns: undefined
      }
      submit_application: { Args: { _data: Json }; Returns: string }
      submit_officer_registration: {
        Args: {
          _email: string
          _emergency_contact?: string
          _enlistment_date: string
          _full_name: string
          _guarantor?: string
          _lga_unit: string
          _nin_number?: string
          _phone: string
          _rank: string
          _service_number: string
          _state_command: string
          _unit_wing: string
        }
        Returns: string
      }
      submit_tip: {
        Args: {
          _attachments: Json
          _category: string
          _description: string
          _landmark: string
          _lga: string
          _state: string
        }
        Returns: string
      }
      tip_status: {
        Args: { _code: string }
        Returns: {
          created_at: string
          status: string
          tracking_code: string
        }[]
      }
      verify_officer_checkin: {
        Args: { _passcode: string; _service_number: string }
        Returns: {
          full_name: string
          lga_unit: string
          rank: string
          service_number: string
          state_command: string
          status: string
        }[]
      }
      verify_personnel: {
        Args: { _service_number: string }
        Returns: {
          clearance_id: string
          enlistment_date: string
          full_name: string
          lga_unit: string
          rank: string
          service_number: string
          state_command: string
          status: string
        }[]
      }
    }
    Enums: {
      app_role: "super_admin" | "state_commander" | "desk_officer"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["super_admin", "state_commander", "desk_officer"],
    },
  },
} as const
