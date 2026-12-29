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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      daily_subscribers: {
        Row: {
          active: boolean
          created_at: string
          email: string
          id: string
          time_preference: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          email: string
          id?: string
          time_preference?: string | null
        }
        Update: {
          active?: boolean
          created_at?: string
          email?: string
          id?: string
          time_preference?: string | null
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      feedback: {
        Row: {
          created_at: string
          event_context: Json | null
          id: string
          message: string
          page_path: string | null
          source: string
          user_agent: string | null
          wished_sentence: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_context?: Json | null
          id?: string
          message: string
          page_path?: string | null
          source?: string
          user_agent?: string | null
          wished_sentence?: string | null
        }
        Update: {
          created_at?: string
          event_context?: Json | null
          id?: string
          message?: string
          page_path?: string | null
          source?: string
          user_agent?: string | null
          wished_sentence?: string | null
        }
        Relationships: []
      }
      film_editions: {
        Row: {
          created_at: string
          film_id: string
          id: string
          kind: string
          label: string
          media_id: string
          position: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          film_id: string
          id?: string
          kind: string
          label?: string
          media_id: string
          position?: number
        }
        Update: {
          created_at?: string
          film_id?: string
          id?: string
          kind?: string
          label?: string
          media_id?: string
          position?: number
        }
        Relationships: [
          {
            foreignKeyName: "film_editions_film_id_fkey"
            columns: ["film_id"]
            isOneToOne: false
            referencedRelation: "films"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "film_editions_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "film_media"
            referencedColumns: ["id"]
          },
        ]
      }
      film_feature: {
        Row: {
          ends_at: string | null
          film_id: string | null
          id: number
          starts_at: string | null
        }
        ComputedFields: never
        Insert: {
          ends_at?: string | null
          film_id?: string | null
          id?: number
          starts_at?: string | null
        }
        Update: {
          ends_at?: string | null
          film_id?: string | null
          id?: number
          starts_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "film_feature_film_id_fkey"
            columns: ["film_id"]
            isOneToOne: false
            referencedRelation: "films"
            referencedColumns: ["id"]
          },
        ]
      }
      film_media: {
        Row: {
          bytes: number | null
          created_at: string
          duration: number | null
          height: number | null
          id: string
          kind: string
          path: string
          verified: boolean
          width: number | null
        }
        ComputedFields: never
        Insert: {
          bytes?: number | null
          created_at?: string
          duration?: number | null
          height?: number | null
          id?: string
          kind: string
          path: string
          verified?: boolean
          width?: number | null
        }
        Update: {
          bytes?: number | null
          created_at?: string
          duration?: number | null
          height?: number | null
          id?: string
          kind?: string
          path?: string
          verified?: boolean
          width?: number | null
        }
        Relationships: []
      }
      films: {
        Row: {
          category: string
          created_at: string
          dedication: string
          description: string
          downloads_enabled: boolean
          excerpt: string
          id: string
          letter: string
          letter_date: string | null
          poster_id: string | null
          publication_date: string
          publish_at: string
          receipt_date: string
          receipt_from: string
          receipt_to: string
          receipt_total: string
          related_notes: string[]
          seo_description: string
          seo_title: string
          share_caption: string
          signature: string
          signature_line: string
          slug: string
          status: string
          themes: string[]
          title: string
          updated_at: string
          video_id: string | null
          written_on: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          dedication?: string
          description?: string
          downloads_enabled?: boolean
          excerpt?: string
          id?: string
          letter?: string
          letter_date?: never
          poster_id?: string | null
          publication_date?: string
          publish_at?: string
          receipt_date?: string
          receipt_from?: string
          receipt_to?: string
          receipt_total?: string
          related_notes?: string[]
          seo_description?: string
          seo_title?: string
          share_caption?: string
          signature?: string
          signature_line?: string
          slug: string
          status?: string
          themes?: string[]
          title: string
          updated_at?: string
          video_id?: string | null
          written_on?: string | null
        }
        Update: {
          category?: string
          created_at?: string
          dedication?: string
          description?: string
          downloads_enabled?: boolean
          excerpt?: string
          id?: string
          letter?: string
          letter_date?: never
          poster_id?: string | null
          publication_date?: string
          publish_at?: string
          receipt_date?: string
          receipt_from?: string
          receipt_to?: string
          receipt_total?: string
          related_notes?: string[]
          seo_description?: string
          seo_title?: string
          share_caption?: string
          signature?: string
          signature_line?: string
          slug?: string
          status?: string
          themes?: string[]
          title?: string
          updated_at?: string
          video_id?: string | null
          written_on?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "films_poster_id_fkey"
            columns: ["poster_id"]
            isOneToOne: false
            referencedRelation: "film_media"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "films_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "film_media"
            referencedColumns: ["id"]
          },
        ]
      }
      site_social_links: {
        Row: {
          platform: string
          url: string
        }
        ComputedFields: never
        Insert: {
          platform: string
          url: string
        }
        Update: {
          platform?: string
          url?: string
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      user_reflections: {
        Row: {
          created_at: string
          id: string
          prompt: string | null
          response: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          prompt?: string | null
          response: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          prompt?: string | null
          response?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_saved_films: {
        Row: {
          film_id: string
          saved_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          film_id: string
          saved_at?: string
          user_id: string
        }
        Update: {
          film_id?: string
          saved_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_saved_films_film_id_fkey"
            columns: ["film_id"]
            isOneToOne: false
            referencedRelation: "films"
            referencedColumns: ["id"]
          },
        ]
      }
      user_saved_notes: {
        Row: {
          id: string
          note_id: string
          saved_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          note_id: string
          saved_at?: string
          user_id: string
        }
        Update: {
          id?: string
          note_id?: string
          saved_at?: string
          user_id?: string
        }
        Relationships: []
      }
      volume1_access: {
        Row: {
          buyer_email: string | null
          code: string
          created_at: string
          id: string
          order_ref: string | null
          redeemed_at: string | null
          redeemed_by: string | null
        }
        ComputedFields: never
        Insert: {
          buyer_email?: string | null
          code: string
          created_at?: string
          id?: string
          order_ref?: string | null
          redeemed_at?: string | null
          redeemed_by?: string | null
        }
        Update: {
          buyer_email?: string | null
          code?: string
          created_at?: string
          id?: string
          order_ref?: string | null
          redeemed_at?: string | null
          redeemed_by?: string | null
        }
        Relationships: []
      }
      waitlist: {
        Row: {
          context: string | null
          created_at: string
          email: string
          id: string
          page_path: string | null
          source: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          context?: string | null
          created_at?: string
          email: string
          id?: string
          page_path?: string | null
          source: string
          user_agent?: string | null
        }
        Update: {
          context?: string | null
          created_at?: string
          email?: string
          id?: string
          page_path?: string | null
          source?: string
          user_agent?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_film_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      email_queue_dispatch: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
      redeem_volume1_code: { Args: { input_code: string }; Returns: Json }
    }
    Enums: {
      app_role: "admin"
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
      app_role: ["admin"],
    },
  },
} as const
