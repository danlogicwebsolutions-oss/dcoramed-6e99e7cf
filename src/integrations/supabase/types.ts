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
      admin_alerts: {
        Row: {
          acknowledged_at: string | null
          acknowledged_by: string | null
          actor_user_id: string | null
          booking_id: string | null
          context: NonNullable<Json>
          created_at: string
          fingerprint: string | null
          id: string
          kind: string
          last_seen_at: string
          message: string | null
          occurrences: number
          severity: string
          title: string
        }
        ComputedFields: never
        Insert: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          actor_user_id?: string | null
          booking_id?: string | null
          context?: NonNullable<Json>
          created_at?: string
          fingerprint?: string | null
          id?: string
          kind: string
          last_seen_at?: string
          message?: string | null
          occurrences?: number
          severity?: string
          title: string
        }
        Update: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          actor_user_id?: string | null
          booking_id?: string | null
          context?: NonNullable<Json>
          created_at?: string
          fingerprint?: string | null
          id?: string
          kind?: string
          last_seen_at?: string
          message?: string | null
          occurrences?: number
          severity?: string
          title?: string
        }
        Relationships: []
      }
      admissions: {
        Row: {
          admission_date: string | null
          admission_reason: string
          admitted_by: string | null
          bed_number: string
          created_at: string | null
          discharge_date: string | null
          hospital_id: string
          id: string
          patient_id: string
          status: Database["public"]["Enums"]["admission_status_type"] | null
          status_color_badge: string | null
          ward_name: string
        }
        ComputedFields: never
        Insert: {
          admission_date?: string | null
          admission_reason: string
          admitted_by?: string | null
          bed_number: string
          created_at?: string | null
          discharge_date?: string | null
          hospital_id: string
          id?: string
          patient_id: string
          status?: Database["public"]["Enums"]["admission_status_type"] | null
          status_color_badge?: string | null
          ward_name: string
        }
        Update: {
          admission_date?: string | null
          admission_reason?: string
          admitted_by?: string | null
          bed_number?: string
          created_at?: string | null
          discharge_date?: string | null
          hospital_id?: string
          id?: string
          patient_id?: string
          status?: Database["public"]["Enums"]["admission_status_type"] | null
          status_color_badge?: string | null
          ward_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "admissions_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patient_cashier_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admissions_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admissions_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "v_nhis_hmo_list"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_consultations: {
        Row: {
          ai_analysis: Json | null
          complaint: string | null
          created_at: string | null
          doctor_action: string | null
          doctor_id: string | null
          history: string | null
          id: string
          patient_id: string | null
          vitals: Json | null
        }
        ComputedFields: never
        Insert: {
          ai_analysis?: Json | null
          complaint?: string | null
          created_at?: string | null
          doctor_action?: string | null
          doctor_id?: string | null
          history?: string | null
          id?: string
          patient_id?: string | null
          vitals?: Json | null
        }
        Update: {
          ai_analysis?: Json | null
          complaint?: string | null
          created_at?: string | null
          doctor_action?: string | null
          doctor_id?: string | null
          history?: string | null
          id?: string
          patient_id?: string | null
          vitals?: Json | null
        }
        Relationships: []
      }
      ambulance_dispatch: {
        Row: {
          ambulance_id: string | null
          created_at: string | null
          destination: string | null
          dispatch_no: string | null
          hospital_id: string | null
          id: string
          patient_name: string
          pickup_location: string | null
          priority: string | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          ambulance_id?: string | null
          created_at?: string | null
          destination?: string | null
          dispatch_no?: string | null
          hospital_id?: string | null
          id?: string
          patient_name: string
          pickup_location?: string | null
          priority?: string | null
          status?: string | null
        }
        Update: {
          ambulance_id?: string | null
          created_at?: string | null
          destination?: string | null
          dispatch_no?: string | null
          hospital_id?: string | null
          id?: string
          patient_name?: string
          pickup_location?: string | null
          priority?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ambulance_dispatch_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ambulance_dispatch_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      auth_telemetry: {
        Row: {
          created_at: string
          detail: string | null
          event: string
          has_sub: boolean | null
          id: string
          outcome: string | null
          route: string | null
          token_subject_matches: boolean | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          detail?: string | null
          event: string
          has_sub?: boolean | null
          id?: string
          outcome?: string | null
          route?: string | null
          token_subject_matches?: boolean | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          detail?: string | null
          event?: string
          has_sub?: boolean | null
          id?: string
          outcome?: string | null
          route?: string | null
          token_subject_matches?: boolean | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      beds: {
        Row: {
          created_at: string | null
          id: string
          status: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          status?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          status?: string | null
        }
        Relationships: []
      }
      billing_invoices: {
        Row: {
          amount_paid: number | null
          created_at: string | null
          discount: number | null
          hospital_id: string | null
          id: string
          invoice_no: string | null
          items: Json | null
          patient_id: string
          patient_name: string
          payment_method: string | null
          status: string | null
          subtotal: number | null
          tax: number | null
          total: number | null
        }
        ComputedFields: never
        Insert: {
          amount_paid?: number | null
          created_at?: string | null
          discount?: number | null
          hospital_id?: string | null
          id?: string
          invoice_no?: string | null
          items?: Json | null
          patient_id: string
          patient_name: string
          payment_method?: string | null
          status?: string | null
          subtotal?: number | null
          tax?: number | null
          total?: number | null
        }
        Update: {
          amount_paid?: number | null
          created_at?: string | null
          discount?: number | null
          hospital_id?: string | null
          id?: string
          invoice_no?: string | null
          items?: Json | null
          patient_id?: string
          patient_name?: string
          payment_method?: string | null
          status?: string | null
          subtotal?: number | null
          tax?: number | null
          total?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "billing_invoices_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "billing_invoices_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      biomedical_assets: {
        Row: {
          asset_id: string | null
          created_at: string | null
          equipment_name: string
          hospital_id: string | null
          id: string
          last_pm: string | null
          location: string | null
          model: string | null
          next_pm: string | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          asset_id?: string | null
          created_at?: string | null
          equipment_name: string
          hospital_id?: string | null
          id?: string
          last_pm?: string | null
          location?: string | null
          model?: string | null
          next_pm?: string | null
          status?: string | null
        }
        Update: {
          asset_id?: string | null
          created_at?: string | null
          equipment_name?: string
          hospital_id?: string | null
          id?: string
          last_pm?: string | null
          location?: string | null
          model?: string | null
          next_pm?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "biomedical_assets_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "biomedical_assets_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      blood_inventory: {
        Row: {
          blood_group: string
          component: string
          created_at: string | null
          expiry_date: string | null
          hospital_id: string | null
          id: string
          status: string | null
          units_available: number | null
        }
        ComputedFields: never
        Insert: {
          blood_group: string
          component: string
          created_at?: string | null
          expiry_date?: string | null
          hospital_id?: string | null
          id?: string
          status?: string | null
          units_available?: number | null
        }
        Update: {
          blood_group?: string
          component?: string
          created_at?: string | null
          expiry_date?: string | null
          hospital_id?: string | null
          id?: string
          status?: string | null
          units_available?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "blood_inventory_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blood_inventory_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      blood_requests: {
        Row: {
          blood_group: string
          component: string
          created_at: string | null
          crossmatch_result: string | null
          hospital_id: string | null
          id: string
          patient_id: string
          patient_name: string
          priority: string | null
          requested_by: string | null
          status: string | null
          units_requested: number | null
        }
        ComputedFields: never
        Insert: {
          blood_group: string
          component: string
          created_at?: string | null
          crossmatch_result?: string | null
          hospital_id?: string | null
          id?: string
          patient_id: string
          patient_name: string
          priority?: string | null
          requested_by?: string | null
          status?: string | null
          units_requested?: number | null
        }
        Update: {
          blood_group?: string
          component?: string
          created_at?: string | null
          crossmatch_result?: string | null
          hospital_id?: string | null
          id?: string
          patient_id?: string
          patient_name?: string
          priority?: string | null
          requested_by?: string | null
          status?: string | null
          units_requested?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "blood_requests_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blood_requests_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      booking_events: {
        Row: {
          action: string
          actor_role: string | null
          actor_user_id: string | null
          booking_id: string
          created_at: string
          from_payment_status: string | null
          from_status: string | null
          id: string
          metadata: Json | null
          note: string | null
          to_payment_status: string | null
          to_status: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_role?: string | null
          actor_user_id?: string | null
          booking_id: string
          created_at?: string
          from_payment_status?: string | null
          from_status?: string | null
          id?: string
          metadata?: Json | null
          note?: string | null
          to_payment_status?: string | null
          to_status?: string | null
        }
        Update: {
          action?: string
          actor_role?: string | null
          actor_user_id?: string | null
          booking_id?: string
          created_at?: string
          from_payment_status?: string | null
          from_status?: string | null
          id?: string
          metadata?: Json | null
          note?: string | null
          to_payment_status?: string | null
          to_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "booking_events_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_vitals: {
        Row: {
          allergies: string | null
          blood_glucose_mmol: number | null
          blood_group: string | null
          booking_id: string
          created_at: string
          current_medications: string | null
          diastolic_bp: number | null
          head_circumference_cm: number | null
          height_cm: number | null
          id: string
          muac_cm: number | null
          notes: string | null
          pain_score: number | null
          patient_id: string | null
          pulse_bpm: number | null
          recorded_at: string
          recorded_by: string | null
          recorder_role: string | null
          respiratory_rate: number | null
          spo2_percent: number | null
          systolic_bp: number | null
          temperature_c: number | null
          updated_at: string
          urinalysis: string | null
          weight_kg: number | null
        }
        ComputedFields: never
        Insert: {
          allergies?: string | null
          blood_glucose_mmol?: number | null
          blood_group?: string | null
          booking_id: string
          created_at?: string
          current_medications?: string | null
          diastolic_bp?: number | null
          head_circumference_cm?: number | null
          height_cm?: number | null
          id?: string
          muac_cm?: number | null
          notes?: string | null
          pain_score?: number | null
          patient_id?: string | null
          pulse_bpm?: number | null
          recorded_at?: string
          recorded_by?: string | null
          recorder_role?: string | null
          respiratory_rate?: number | null
          spo2_percent?: number | null
          systolic_bp?: number | null
          temperature_c?: number | null
          updated_at?: string
          urinalysis?: string | null
          weight_kg?: number | null
        }
        Update: {
          allergies?: string | null
          blood_glucose_mmol?: number | null
          blood_group?: string | null
          booking_id?: string
          created_at?: string
          current_medications?: string | null
          diastolic_bp?: number | null
          head_circumference_cm?: number | null
          height_cm?: number | null
          id?: string
          muac_cm?: number | null
          notes?: string | null
          pain_score?: number | null
          patient_id?: string | null
          pulse_bpm?: number | null
          recorded_at?: string
          recorded_by?: string | null
          recorder_role?: string | null
          respiratory_rate?: number | null
          spo2_percent?: number | null
          systolic_bp?: number | null
          temperature_c?: number | null
          updated_at?: string
          urinalysis?: string | null
          weight_kg?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "booking_vitals_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_vitals_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patient_cashier_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_vitals_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_vitals_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "v_nhis_hmo_list"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          called_at: string | null
          consent_agreed: boolean
          consultation_mode: string
          created_at: string
          duration_minutes: number
          id: string
          nurse_fee_kobo: number
          nurse_provider_id: string | null
          nurse_share_kobo: number
          patient_id: string
          payment_status: string
          paystack_reference: string | null
          platform_commission_kobo: number
          provider_id: string
          provider_share_kobo: number
          queue_date: string | null
          queue_number: string | null
          queue_seq: number | null
          reason: string | null
          reminder_1h_sent_at: string | null
          reminder_24h_sent_at: string | null
          scheduled_at: string | null
          session_fee_kobo: number
          status: string
        }
        ComputedFields: never
        Insert: {
          called_at?: string | null
          consent_agreed: boolean
          consultation_mode?: string
          created_at?: string
          duration_minutes?: number
          id?: string
          nurse_fee_kobo?: number
          nurse_provider_id?: string | null
          nurse_share_kobo?: number
          patient_id: string
          payment_status?: string
          paystack_reference?: string | null
          platform_commission_kobo: number
          provider_id: string
          provider_share_kobo: number
          queue_date?: string | null
          queue_number?: string | null
          queue_seq?: number | null
          reason?: string | null
          reminder_1h_sent_at?: string | null
          reminder_24h_sent_at?: string | null
          scheduled_at?: string | null
          session_fee_kobo: number
          status?: string
        }
        Update: {
          called_at?: string | null
          consent_agreed?: boolean
          consultation_mode?: string
          created_at?: string
          duration_minutes?: number
          id?: string
          nurse_fee_kobo?: number
          nurse_provider_id?: string | null
          nurse_share_kobo?: number
          patient_id?: string
          payment_status?: string
          paystack_reference?: string | null
          platform_commission_kobo?: number
          provider_id?: string
          provider_share_kobo?: number
          queue_date?: string | null
          queue_number?: string | null
          queue_seq?: number | null
          reason?: string | null
          reminder_1h_sent_at?: string | null
          reminder_24h_sent_at?: string | null
          scheduled_at?: string | null
          session_fee_kobo?: number
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_nurse_provider_id_fkey"
            columns: ["nurse_provider_id"]
            isOneToOne: false
            referencedRelation: "providers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patient_cashier_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "v_nhis_hmo_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "providers"
            referencedColumns: ["id"]
          },
        ]
      }
      claim_payments: {
        Row: {
          amount_paid: number | null
          bank_reference: string | null
          claim_id: string | null
          created_at: string | null
          id: string
          payment_date: string | null
        }
        ComputedFields: never
        Insert: {
          amount_paid?: number | null
          bank_reference?: string | null
          claim_id?: string | null
          created_at?: string | null
          id?: string
          payment_date?: string | null
        }
        Update: {
          amount_paid?: number | null
          bank_reference?: string | null
          claim_id?: string | null
          created_at?: string | null
          id?: string
          payment_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "claim_payments_claim_id_fkey"
            columns: ["claim_id"]
            isOneToOne: false
            referencedRelation: "claims"
            referencedColumns: ["id"]
          },
        ]
      }
      claims: {
        Row: {
          bank_account_name: string | null
          bank_account_number: string | null
          bank_name: string | null
          created_at: string | null
          encounter_id: string | null
          hmo_id: string | null
          hospital_id: string | null
          id: string
          patient_id: string | null
          status: string | null
          total_amount: number | null
        }
        ComputedFields: never
        Insert: {
          bank_account_name?: string | null
          bank_account_number?: string | null
          bank_name?: string | null
          created_at?: string | null
          encounter_id?: string | null
          hmo_id?: string | null
          hospital_id?: string | null
          id?: string
          patient_id?: string | null
          status?: string | null
          total_amount?: number | null
        }
        Update: {
          bank_account_name?: string | null
          bank_account_number?: string | null
          bank_name?: string | null
          created_at?: string | null
          encounter_id?: string | null
          hmo_id?: string | null
          hospital_id?: string | null
          id?: string
          patient_id?: string | null
          status?: string | null
          total_amount?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "claims_hmo_id_fkey"
            columns: ["hmo_id"]
            isOneToOne: false
            referencedRelation: "hmos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "claims_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "claims_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
          {
            foreignKeyName: "claims_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patient_cashier_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "claims_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "claims_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "v_nhis_hmo_list"
            referencedColumns: ["id"]
          },
        ]
      }
      clinical_audit_logs: {
        Row: {
          action: string
          actor_role: string | null
          actor_user_id: string | null
          after_data: Json | null
          before_data: Json | null
          booking_id: string | null
          created_at: string
          entity_id: string
          entity_type: string
          id: string
          patient_user_id: string | null
          provider_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_role?: string | null
          actor_user_id?: string | null
          after_data?: Json | null
          before_data?: Json | null
          booking_id?: string | null
          created_at?: string
          entity_id: string
          entity_type: string
          id?: string
          patient_user_id?: string | null
          provider_user_id?: string | null
        }
        Update: {
          action?: string
          actor_role?: string | null
          actor_user_id?: string | null
          after_data?: Json | null
          before_data?: Json | null
          booking_id?: string | null
          created_at?: string
          entity_id?: string
          entity_type?: string
          id?: string
          patient_user_id?: string | null
          provider_user_id?: string | null
        }
        Relationships: []
      }
      consult_attachments: {
        Row: {
          booking_id: string
          content_type: string | null
          created_at: string
          file_name: string
          file_path: string
          id: string
          size_bytes: number | null
          uploader_role: string
          uploader_user_id: string
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          content_type?: string | null
          created_at?: string
          file_name: string
          file_path: string
          id?: string
          size_bytes?: number | null
          uploader_role?: string
          uploader_user_id: string
        }
        Update: {
          booking_id?: string
          content_type?: string | null
          created_at?: string
          file_name?: string
          file_path?: string
          id?: string
          size_bytes?: number | null
          uploader_role?: string
          uploader_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "consult_attachments_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      consult_messages: {
        Row: {
          body: string
          booking_id: string
          created_at: string
          id: string
          sender_role: string
          sender_user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          booking_id: string
          created_at?: string
          id?: string
          sender_role: string
          sender_user_id: string
        }
        Update: {
          body?: string
          booking_id?: string
          created_at?: string
          id?: string
          sender_role?: string
          sender_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "consult_messages_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      consultation_logs: {
        Row: {
          booking_id: string
          chat_history: NonNullable<Json>
          clinical_notes: string | null
          created_at: string
          id: string
          patient_id: string
          prescribed_medications: string[] | null
          provider_id: string
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          chat_history?: NonNullable<Json>
          clinical_notes?: string | null
          created_at?: string
          id?: string
          patient_id: string
          prescribed_medications?: string[] | null
          provider_id: string
        }
        Update: {
          booking_id?: string
          chat_history?: NonNullable<Json>
          clinical_notes?: string | null
          created_at?: string
          id?: string
          patient_id?: string
          prescribed_medications?: string[] | null
          provider_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "consultation_logs_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consultation_logs_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patient_cashier_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consultation_logs_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consultation_logs_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "v_nhis_hmo_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consultation_logs_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "providers"
            referencedColumns: ["id"]
          },
        ]
      }
      consultation_notes: {
        Row: {
          assessment: string | null
          booking_id: string
          created_at: string
          examination_findings: string | null
          finalized_at: string | null
          follow_up: string | null
          id: string
          patient_user_id: string | null
          plan: string | null
          presenting_complaint: string | null
          provider_user_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assessment?: string | null
          booking_id: string
          created_at?: string
          examination_findings?: string | null
          finalized_at?: string | null
          follow_up?: string | null
          id?: string
          patient_user_id?: string | null
          plan?: string | null
          presenting_complaint?: string | null
          provider_user_id: string
          updated_at?: string
        }
        Update: {
          assessment?: string | null
          booking_id?: string
          created_at?: string
          examination_findings?: string | null
          finalized_at?: string | null
          follow_up?: string | null
          id?: string
          patient_user_id?: string | null
          plan?: string | null
          presenting_complaint?: string | null
          provider_user_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "consultation_notes_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      cookie_consent_events: {
        Row: {
          action: string
          analytics: boolean
          created_at: string
          essential: boolean
          id: string
          marketing: boolean
          page_hint: string | null
          policy_version: string
          user_id: string | null
          visitor_token: string
        }
        ComputedFields: never
        Insert: {
          action?: string
          analytics?: boolean
          created_at?: string
          essential?: boolean
          id?: string
          marketing?: boolean
          page_hint?: string | null
          policy_version: string
          user_id?: string | null
          visitor_token: string
        }
        Update: {
          action?: string
          analytics?: boolean
          created_at?: string
          essential?: boolean
          id?: string
          marketing?: boolean
          page_hint?: string | null
          policy_version?: string
          user_id?: string | null
          visitor_token?: string
        }
        Relationships: []
      }
      cookie_consents: {
        Row: {
          analytics: boolean
          created_at: string
          essential: boolean
          id: string
          marketing: boolean
          policy_version: string
          updated_at: string
          user_id: string | null
          visitor_token: string
        }
        ComputedFields: never
        Insert: {
          analytics?: boolean
          created_at?: string
          essential?: boolean
          id?: string
          marketing?: boolean
          policy_version?: string
          updated_at?: string
          user_id?: string | null
          visitor_token: string
        }
        Update: {
          analytics?: boolean
          created_at?: string
          essential?: boolean
          id?: string
          marketing?: boolean
          policy_version?: string
          updated_at?: string
          user_id?: string | null
          visitor_token?: string
        }
        Relationships: []
      }
      cssd_packs: {
        Row: {
          created_at: string | null
          expiry_date: string | null
          hospital_id: string | null
          id: string
          pack_name: string
          pack_no: string | null
          status: string | null
          sterilization_type: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          expiry_date?: string | null
          hospital_id?: string | null
          id?: string
          pack_name: string
          pack_no?: string | null
          status?: string | null
          sterilization_type?: string | null
        }
        Update: {
          created_at?: string | null
          expiry_date?: string | null
          hospital_id?: string | null
          id?: string
          pack_name?: string
          pack_no?: string | null
          status?: string | null
          sterilization_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cssd_packs_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cssd_packs_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      dcoramed_modules: {
        Row: {
          created_at: string | null
          description: string | null
          icon: string | null
          id: string
          is_active: boolean | null
          link: string
          name: string
          sort_order: number | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          link: string
          name: string
          sort_order?: number | null
          status?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          link?: string
          name?: string
          sort_order?: number | null
          status?: string | null
        }
        Relationships: []
      }
      diagnoses: {
        Row: {
          category: string
          code: string
          created_at: string
          id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          category: string
          code: string
          created_at?: string
          id?: string
          title: string
        }
        Update: {
          category?: string
          code?: string
          created_at?: string
          id?: string
          title?: string
        }
        Relationships: []
      }
      disputes: {
        Row: {
          booking_id: string | null
          category: string
          created_at: string
          description: string
          handled_at: string | null
          handled_by: string | null
          id: string
          raised_by_role: string | null
          raised_by_user_id: string
          resolution_note: string | null
          status: string
          subject: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          booking_id?: string | null
          category: string
          created_at?: string
          description: string
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          raised_by_role?: string | null
          raised_by_user_id: string
          resolution_note?: string | null
          status?: string
          subject: string
          updated_at?: string
        }
        Update: {
          booking_id?: string | null
          category?: string
          created_at?: string
          description?: string
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          raised_by_role?: string | null
          raised_by_user_id?: string
          resolution_note?: string | null
          status?: string
          subject?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "disputes_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      doctor_tasks: {
        Row: {
          created_at: string | null
          doctor_name: string
          hospital_id: string | null
          id: string
          patient_id: string
          patient_name: string | null
          priority: string | null
          status: string | null
          task_type: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          doctor_name: string
          hospital_id?: string | null
          id?: string
          patient_id: string
          patient_name?: string | null
          priority?: string | null
          status?: string | null
          task_type?: string | null
        }
        Update: {
          created_at?: string | null
          doctor_name?: string
          hospital_id?: string | null
          id?: string
          patient_id?: string
          patient_name?: string | null
          priority?: string | null
          status?: string | null
          task_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "doctor_tasks_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "doctor_tasks_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      ehr_records: {
        Row: {
          attachment_url: string | null
          booking_id: string | null
          content: NonNullable<Json>
          created_at: string
          created_by: string | null
          id: string
          kind: string
          patient_id: string
          provider_id: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          attachment_url?: string | null
          booking_id?: string | null
          content?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: string
          kind: string
          patient_id: string
          provider_id?: string | null
          title: string
        }
        Update: {
          attachment_url?: string | null
          booking_id?: string | null
          content?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: string
          kind?: string
          patient_id?: string
          provider_id?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "ehr_records_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ehr_records_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patient_cashier_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ehr_records_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ehr_records_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "v_nhis_hmo_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ehr_records_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "providers"
            referencedColumns: ["id"]
          },
        ]
      }
      email_preference_events: {
        Row: {
          action: string
          after_data: NonNullable<Json>
          before_data: Json | null
          created_at: string
          id: string
          policy_version: string
          source_hint: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          after_data: NonNullable<Json>
          before_data?: Json | null
          created_at?: string
          id?: string
          policy_version?: string
          source_hint?: string | null
          user_id: string
        }
        Update: {
          action?: string
          after_data?: NonNullable<Json>
          before_data?: Json | null
          created_at?: string
          id?: string
          policy_version?: string
          source_hint?: string | null
          user_id?: string
        }
        Relationships: []
      }
      email_preferences: {
        Row: {
          account_security: boolean
          appointment_reminders: boolean
          booking_updates: boolean
          clinical_updates: boolean
          created_at: string
          platform_announcements: boolean
          policy_version: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_security?: boolean
          appointment_reminders?: boolean
          booking_updates?: boolean
          clinical_updates?: boolean
          created_at?: string
          platform_announcements?: boolean
          policy_version?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          account_security?: boolean
          appointment_reminders?: boolean
          booking_updates?: boolean
          clinical_updates?: boolean
          created_at?: string
          platform_announcements?: boolean
          policy_version?: string
          updated_at?: string
          user_id?: string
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
      emr_encounters: {
        Row: {
          created_at: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
        }
        Update: {
          created_at?: string | null
          id?: string
        }
        Relationships: []
      }
      hmo_authorizations: {
        Row: {
          approved_by: string | null
          auth_code_issued: string | null
          created_at: string | null
          estimated_cost: number
          hmo_response: string | null
          hmo_visit_id: string | null
          hospital_id: string
          id: string
          patient_id: string
          requested_by: string | null
          responded_at: string | null
          service_description: string
          service_type: string
          status: string | null
          urgency: string | null
        }
        ComputedFields: never
        Insert: {
          approved_by?: string | null
          auth_code_issued?: string | null
          created_at?: string | null
          estimated_cost: number
          hmo_response?: string | null
          hmo_visit_id?: string | null
          hospital_id: string
          id?: string
          patient_id: string
          requested_by?: string | null
          responded_at?: string | null
          service_description: string
          service_type: string
          status?: string | null
          urgency?: string | null
        }
        Update: {
          approved_by?: string | null
          auth_code_issued?: string | null
          created_at?: string | null
          estimated_cost?: number
          hmo_response?: string | null
          hmo_visit_id?: string | null
          hospital_id?: string
          id?: string
          patient_id?: string
          requested_by?: string | null
          responded_at?: string | null
          service_description?: string
          service_type?: string
          status?: string | null
          urgency?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hmo_authorizations_hmo_visit_id_fkey"
            columns: ["hmo_visit_id"]
            isOneToOne: false
            referencedRelation: "hmo_visits"
            referencedColumns: ["id"]
          },
        ]
      }
      hmo_claims: {
        Row: {
          amount_ngn: number
          booking_id: string | null
          created_at: string
          diagnosis_code: string | null
          hmo_provider: string
          hmo_reference: string | null
          id: string
          member_number: string
          notes: string | null
          patient_user_id: string | null
          provider_user_id: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_ngn: number
          booking_id?: string | null
          created_at?: string
          diagnosis_code?: string | null
          hmo_provider: string
          hmo_reference?: string | null
          id?: string
          member_number: string
          notes?: string | null
          patient_user_id?: string | null
          provider_user_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          amount_ngn?: number
          booking_id?: string | null
          created_at?: string
          diagnosis_code?: string | null
          hmo_provider?: string
          hmo_reference?: string | null
          id?: string
          member_number?: string
          notes?: string | null
          patient_user_id?: string | null
          provider_user_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hmo_claims_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      hmo_tariffs: {
        Row: {
          category: string | null
          code: string
          created_at: string
          hmo: string
          hospital_id: string
          id: string
          name: string
          price: number
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          code: string
          created_at?: string
          hmo: string
          hospital_id: string
          id?: string
          name: string
          price?: number
        }
        Update: {
          category?: string | null
          code?: string
          created_at?: string
          hmo?: string
          hospital_id?: string
          id?: string
          name?: string
          price?: number
        }
        Relationships: []
      }
      hmo_visits: {
        Row: {
          auth_code: string | null
          created_at: string | null
          enrollee_id: string
          hmo_amount_due: number | null
          hmo_id: string
          hospital_id: string
          id: string
          patient_amount_due: number | null
          patient_id: string
          rejection_reason: string | null
          verification_status: string
          verified_at: string | null
          verified_by: string | null
          visit_id: string | null
        }
        ComputedFields: never
        Insert: {
          auth_code?: string | null
          created_at?: string | null
          enrollee_id: string
          hmo_amount_due?: number | null
          hmo_id: string
          hospital_id: string
          id?: string
          patient_amount_due?: number | null
          patient_id: string
          rejection_reason?: string | null
          verification_status?: string
          verified_at?: string | null
          verified_by?: string | null
          visit_id?: string | null
        }
        Update: {
          auth_code?: string | null
          created_at?: string | null
          enrollee_id?: string
          hmo_amount_due?: number | null
          hmo_id?: string
          hospital_id?: string
          id?: string
          patient_amount_due?: number | null
          patient_id?: string
          rejection_reason?: string | null
          verification_status?: string
          verified_at?: string | null
          verified_by?: string | null
          visit_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hmo_visits_hmo_id_fkey"
            columns: ["hmo_id"]
            isOneToOne: false
            referencedRelation: "hmos"
            referencedColumns: ["id"]
          },
        ]
      }
      hmos: {
        Row: {
          code: string | null
          created_at: string | null
          id: string
          is_active: boolean | null
          name: string
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name: string
        }
        Update: {
          code?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
        }
        Relationships: []
      }
      hospital_admissions: {
        Row: {
          admission_reason: string
          admitted_at: string
          admitted_by: string | null
          attending_doctor: string
          bed_number: string
          discharged_at: string | null
          encounter_id: string | null
          hospital_id: string
          hospital_patient_id: string
          id: string
          status: string
          updated_at: string
          ward_name: string
        }
        ComputedFields: never
        Insert: {
          admission_reason?: string
          admitted_at?: string
          admitted_by?: string | null
          attending_doctor?: string
          bed_number?: string
          discharged_at?: string | null
          encounter_id?: string | null
          hospital_id: string
          hospital_patient_id: string
          id?: string
          status?: string
          updated_at?: string
          ward_name?: string
        }
        Update: {
          admission_reason?: string
          admitted_at?: string
          admitted_by?: string | null
          attending_doctor?: string
          bed_number?: string
          discharged_at?: string | null
          encounter_id?: string | null
          hospital_id?: string
          hospital_patient_id?: string
          id?: string
          status?: string
          updated_at?: string
          ward_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "hospital_admissions_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "doctor_review_queue"
            referencedColumns: ["encounter_id"]
          },
          {
            foreignKeyName: "hospital_admissions_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "hospital_encounters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_admissions_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "nurse_triage_queue"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_admissions_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_admissions_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
          {
            foreignKeyName: "hospital_admissions_hospital_patient_id_fkey"
            columns: ["hospital_patient_id"]
            isOneToOne: false
            referencedRelation: "hospital_patients"
            referencedColumns: ["id"]
          },
        ]
      }
      hospital_ai_accounts: {
        Row: {
          balance_units: number
          blocked_reason: string | null
          blocked_status: number | null
          hospital_id: string
          total_funded_units: number
          total_used_units: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          balance_units?: number
          blocked_reason?: string | null
          blocked_status?: number | null
          hospital_id: string
          total_funded_units?: number
          total_used_units?: number
          updated_at?: string
        }
        Update: {
          balance_units?: number
          blocked_reason?: string | null
          blocked_status?: number | null
          hospital_id?: string
          total_funded_units?: number
          total_used_units?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hospital_ai_accounts_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: true
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_ai_accounts_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: true
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      hospital_ai_reviews: {
        Row: {
          completed_at: string | null
          cost_units: number
          created_at: string
          error_message: string | null
          hospital_id: string
          id: string
          result_text: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          cost_units?: number
          created_at?: string
          error_message?: string | null
          hospital_id: string
          id: string
          result_text?: string | null
          status?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          cost_units?: number
          created_at?: string
          error_message?: string | null
          hospital_id?: string
          id?: string
          result_text?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "hospital_ai_reviews_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_ai_reviews_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      hospital_ai_topups: {
        Row: {
          amount_kobo: number
          created_at: string
          hospital_id: string
          id: string
          paid_at: string | null
          reference: string
          status: string
          units: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_kobo: number
          created_at?: string
          hospital_id: string
          id?: string
          paid_at?: string | null
          reference: string
          status?: string
          units: number
          user_id: string
        }
        Update: {
          amount_kobo?: number
          created_at?: string
          hospital_id?: string
          id?: string
          paid_at?: string | null
          reference?: string
          status?: string
          units?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "hospital_ai_topups_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_ai_topups_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      hospital_announcements: {
        Row: {
          audience: string
          created_at: string
          created_by: string | null
          ends_at: string | null
          hospital_id: string
          id: string
          kind: string
          message: string
          starts_at: string
        }
        ComputedFields: never
        Insert: {
          audience?: string
          created_at?: string
          created_by?: string | null
          ends_at?: string | null
          hospital_id: string
          id?: string
          kind?: string
          message: string
          starts_at?: string
        }
        Update: {
          audience?: string
          created_at?: string
          created_by?: string | null
          ends_at?: string | null
          hospital_id?: string
          id?: string
          kind?: string
          message?: string
          starts_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hospital_announcements_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_announcements_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      hospital_catalog_items: {
        Row: {
          category: string
          created_at: string
          custom_code: string | null
          custom_name: string | null
          hospital_id: string
          id: string
          is_active: boolean
          master_item_id: string | null
          price: number
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          custom_code?: string | null
          custom_name?: string | null
          hospital_id: string
          id?: string
          is_active?: boolean
          master_item_id?: string | null
          price?: number
        }
        Update: {
          category?: string
          created_at?: string
          custom_code?: string | null
          custom_name?: string | null
          hospital_id?: string
          id?: string
          is_active?: boolean
          master_item_id?: string | null
          price?: number
        }
        Relationships: [
          {
            foreignKeyName: "hospital_catalog_items_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_catalog_items_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
          {
            foreignKeyName: "hospital_catalog_items_master_item_id_fkey"
            columns: ["master_item_id"]
            isOneToOne: false
            referencedRelation: "master_medical_items"
            referencedColumns: ["id"]
          },
        ]
      }
      hospital_clinical_notes: {
        Row: {
          assessment: string | null
          author_user_id: string | null
          created_at: string
          diagnoses: NonNullable<Json>
          diagnosis: string | null
          encounter_id: string
          examination_findings: string | null
          finalized_at: string | null
          history: string | null
          hospital_id: string
          id: string
          investigations: NonNullable<Json>
          medications: NonNullable<Json>
          plan: string | null
          presenting_complaint: string | null
          procedures: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assessment?: string | null
          author_user_id?: string | null
          created_at?: string
          diagnoses?: NonNullable<Json>
          diagnosis?: string | null
          encounter_id: string
          examination_findings?: string | null
          finalized_at?: string | null
          history?: string | null
          hospital_id: string
          id?: string
          investigations?: NonNullable<Json>
          medications?: NonNullable<Json>
          plan?: string | null
          presenting_complaint?: string | null
          procedures?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          assessment?: string | null
          author_user_id?: string | null
          created_at?: string
          diagnoses?: NonNullable<Json>
          diagnosis?: string | null
          encounter_id?: string
          examination_findings?: string | null
          finalized_at?: string | null
          history?: string | null
          hospital_id?: string
          id?: string
          investigations?: NonNullable<Json>
          medications?: NonNullable<Json>
          plan?: string | null
          presenting_complaint?: string | null
          procedures?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hospital_clinical_notes_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "doctor_review_queue"
            referencedColumns: ["encounter_id"]
          },
          {
            foreignKeyName: "hospital_clinical_notes_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "hospital_encounters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_clinical_notes_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "nurse_triage_queue"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_clinical_notes_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_clinical_notes_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      hospital_departments: {
        Row: {
          code: string | null
          created_at: string
          description: string | null
          hospital_id: string
          id: string
          is_active: boolean
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          created_at?: string
          description?: string | null
          hospital_id: string
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
        }
        Update: {
          code?: string | null
          created_at?: string
          description?: string | null
          hospital_id?: string
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hospital_departments_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_departments_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      hospital_devices: {
        Row: {
          created_at: string | null
          hospital_id: string
          id: string
          ip_address: string | null
          location: string | null
          name: string
          status: string
          type: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          hospital_id: string
          id?: string
          ip_address?: string | null
          location?: string | null
          name: string
          status?: string
          type: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          hospital_id?: string
          id?: string
          ip_address?: string | null
          location?: string | null
          name?: string
          status?: string
          type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hospital_devices_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_devices_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      hospital_diagnostic_orders: {
        Row: {
          amount_due_kobo: number
          amount_paid_kobo: number
          clinical_notes: string | null
          copay_percent: number
          created_at: string
          doctor_review_note: string | null
          encounter_id: string
          handled_by: string | null
          hospital_id: string
          id: string
          invoice_id: string | null
          order_kind: string
          ordered_by: string | null
          payer_type: string
          preauth_code: string | null
          price_kobo: number
          release_status: string
          result_notes: string | null
          result_path: string | null
          result_uploaded_at: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          sample_collected_at: string | null
          status: string
          tests: string[]
          updated_at: string
          vetted_at: string | null
          vetted_by: string | null
        }
        ComputedFields: never
        Insert: {
          amount_due_kobo?: number
          amount_paid_kobo?: number
          clinical_notes?: string | null
          copay_percent?: number
          created_at?: string
          doctor_review_note?: string | null
          encounter_id: string
          handled_by?: string | null
          hospital_id: string
          id?: string
          invoice_id?: string | null
          order_kind?: string
          ordered_by?: string | null
          payer_type?: string
          preauth_code?: string | null
          price_kobo?: number
          release_status?: string
          result_notes?: string | null
          result_path?: string | null
          result_uploaded_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          sample_collected_at?: string | null
          status?: string
          tests?: string[]
          updated_at?: string
          vetted_at?: string | null
          vetted_by?: string | null
        }
        Update: {
          amount_due_kobo?: number
          amount_paid_kobo?: number
          clinical_notes?: string | null
          copay_percent?: number
          created_at?: string
          doctor_review_note?: string | null
          encounter_id?: string
          handled_by?: string | null
          hospital_id?: string
          id?: string
          invoice_id?: string | null
          order_kind?: string
          ordered_by?: string | null
          payer_type?: string
          preauth_code?: string | null
          price_kobo?: number
          release_status?: string
          result_notes?: string | null
          result_path?: string | null
          result_uploaded_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          sample_collected_at?: string | null
          status?: string
          tests?: string[]
          updated_at?: string
          vetted_at?: string | null
          vetted_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hospital_diagnostic_orders_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "doctor_review_queue"
            referencedColumns: ["encounter_id"]
          },
          {
            foreignKeyName: "hospital_diagnostic_orders_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "hospital_encounters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_diagnostic_orders_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "nurse_triage_queue"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_diagnostic_orders_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_diagnostic_orders_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
          {
            foreignKeyName: "hospital_diagnostic_orders_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "hospital_invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      hospital_drugs: {
        Row: {
          batch_number: string | null
          code: string | null
          cost_price_kobo: number
          created_at: string
          created_by: string | null
          expiry_date: string | null
          form: string | null
          hospital_id: string
          id: string
          is_active: boolean
          name: string
          pack_unit: string
          reorder_level: number
          stock_on_hand: number
          strength: string | null
          unit_price_kobo: number
          updated_at: string
          who_code: string | null
          who_code_label: string | null
        }
        ComputedFields: never
        Insert: {
          batch_number?: string | null
          code?: string | null
          cost_price_kobo?: number
          created_at?: string
          created_by?: string | null
          expiry_date?: string | null
          form?: string | null
          hospital_id: string
          id?: string
          is_active?: boolean
          name: string
          pack_unit?: string
          reorder_level?: number
          stock_on_hand?: number
          strength?: string | null
          unit_price_kobo?: number
          updated_at?: string
          who_code?: string | null
          who_code_label?: string | null
        }
        Update: {
          batch_number?: string | null
          code?: string | null
          cost_price_kobo?: number
          created_at?: string
          created_by?: string | null
          expiry_date?: string | null
          form?: string | null
          hospital_id?: string
          id?: string
          is_active?: boolean
          name?: string
          pack_unit?: string
          reorder_level?: number
          stock_on_hand?: number
          strength?: string | null
          unit_price_kobo?: number
          updated_at?: string
          who_code?: string | null
          who_code_label?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hospital_drugs_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_drugs_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      hospital_encounter_stage_history: {
        Row: {
          actor_role: Database["public"]["Enums"]["hospital_job_role"] | null
          actor_user_id: string | null
          created_at: string
          encounter_id: string
          from_stage:
            | Database["public"]["Enums"]["hospital_encounter_stage"]
            | null
          hospital_id: string
          id: string
          note: string | null
          to_stage: Database["public"]["Enums"]["hospital_encounter_stage"]
        }
        ComputedFields: never
        Insert: {
          actor_role?: Database["public"]["Enums"]["hospital_job_role"] | null
          actor_user_id?: string | null
          created_at?: string
          encounter_id: string
          from_stage?:
            | Database["public"]["Enums"]["hospital_encounter_stage"]
            | null
          hospital_id: string
          id?: string
          note?: string | null
          to_stage: Database["public"]["Enums"]["hospital_encounter_stage"]
        }
        Update: {
          actor_role?: Database["public"]["Enums"]["hospital_job_role"] | null
          actor_user_id?: string | null
          created_at?: string
          encounter_id?: string
          from_stage?:
            | Database["public"]["Enums"]["hospital_encounter_stage"]
            | null
          hospital_id?: string
          id?: string
          note?: string | null
          to_stage?: Database["public"]["Enums"]["hospital_encounter_stage"]
        }
        Relationships: [
          {
            foreignKeyName: "hospital_encounter_stage_history_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "doctor_review_queue"
            referencedColumns: ["encounter_id"]
          },
          {
            foreignKeyName: "hospital_encounter_stage_history_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "hospital_encounters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_encounter_stage_history_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "nurse_triage_queue"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_encounter_stage_history_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_encounter_stage_history_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      hospital_encounters: {
        Row: {
          assigned_doctor_staff_id: string | null
          chief_complaint: string | null
          closed_at: string | null
          created_at: string
          department_id: string | null
          encounter_number: string | null
          hospital_id: string
          hospital_patient_id: string
          id: string
          nhis_covered_amount: number | null
          opened_by: string | null
          patient_payable: number | null
          payer_type: string | null
          stage: Database["public"]["Enums"]["hospital_encounter_stage"]
          status: string
          total_amount: number | null
          updated_at: string
          visit_type: string
        }
        ComputedFields: never
        Insert: {
          assigned_doctor_staff_id?: string | null
          chief_complaint?: string | null
          closed_at?: string | null
          created_at?: string
          department_id?: string | null
          encounter_number?: string | null
          hospital_id: string
          hospital_patient_id: string
          id?: string
          nhis_covered_amount?: number | null
          opened_by?: string | null
          patient_payable?: number | null
          payer_type?: string | null
          stage?: Database["public"]["Enums"]["hospital_encounter_stage"]
          status?: string
          total_amount?: number | null
          updated_at?: string
          visit_type?: string
        }
        Update: {
          assigned_doctor_staff_id?: string | null
          chief_complaint?: string | null
          closed_at?: string | null
          created_at?: string
          department_id?: string | null
          encounter_number?: string | null
          hospital_id?: string
          hospital_patient_id?: string
          id?: string
          nhis_covered_amount?: number | null
          opened_by?: string | null
          patient_payable?: number | null
          payer_type?: string | null
          stage?: Database["public"]["Enums"]["hospital_encounter_stage"]
          status?: string
          total_amount?: number | null
          updated_at?: string
          visit_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "hospital_encounters_assigned_doctor_staff_id_fkey"
            columns: ["assigned_doctor_staff_id"]
            isOneToOne: false
            referencedRelation: "hospital_staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_encounters_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "hospital_departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_encounters_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_encounters_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
          {
            foreignKeyName: "hospital_encounters_hospital_patient_id_fkey"
            columns: ["hospital_patient_id"]
            isOneToOne: false
            referencedRelation: "hospital_patients"
            referencedColumns: ["id"]
          },
        ]
      }
      hospital_expenses: {
        Row: {
          amount_kobo: number
          category: string
          created_at: string
          department: string | null
          description: string
          hospital_id: string
          id: string
          recorded_by: string | null
          spent_on: string
          vendor: string | null
        }
        ComputedFields: never
        Insert: {
          amount_kobo: number
          category: string
          created_at?: string
          department?: string | null
          description: string
          hospital_id: string
          id?: string
          recorded_by?: string | null
          spent_on?: string
          vendor?: string | null
        }
        Update: {
          amount_kobo?: number
          category?: string
          created_at?: string
          department?: string | null
          description?: string
          hospital_id?: string
          id?: string
          recorded_by?: string | null
          spent_on?: string
          vendor?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hospital_expenses_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_expenses_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      hospital_families: {
        Row: {
          created_at: string | null
          family_code: string | null
          family_name: string
          hospital_id: string
          id: string
          primary_phone: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          family_code?: string | null
          family_name: string
          hospital_id: string
          id?: string
          primary_phone: string
        }
        Update: {
          created_at?: string | null
          family_code?: string | null
          family_name?: string
          hospital_id?: string
          id?: string
          primary_phone?: string
        }
        Relationships: [
          {
            foreignKeyName: "hospital_families_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_families_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      hospital_family_members: {
        Row: {
          created_at: string | null
          family_id: string
          id: string
          is_primary: boolean | null
          patient_id: string
          relationship: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          family_id: string
          id?: string
          is_primary?: boolean | null
          patient_id: string
          relationship?: string
        }
        Update: {
          created_at?: string | null
          family_id?: string
          id?: string
          is_primary?: boolean | null
          patient_id?: string
          relationship?: string
        }
        Relationships: [
          {
            foreignKeyName: "hospital_family_members_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "hospital_families"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_family_members_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "hospital_patients"
            referencedColumns: ["id"]
          },
        ]
      }
      hospital_hmo_receivables: {
        Row: {
          amount_kobo: number
          amount_settled_kobo: number
          created_at: string
          hmo_name: string
          hospital_id: string
          id: string
          notes: string | null
          period_label: string
          recorded_by: string | null
          settled_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          amount_kobo: number
          amount_settled_kobo?: number
          created_at?: string
          hmo_name: string
          hospital_id: string
          id?: string
          notes?: string | null
          period_label: string
          recorded_by?: string | null
          settled_at?: string | null
          status?: string
        }
        Update: {
          amount_kobo?: number
          amount_settled_kobo?: number
          created_at?: string
          hmo_name?: string
          hospital_id?: string
          id?: string
          notes?: string | null
          period_label?: string
          recorded_by?: string | null
          settled_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "hospital_hmo_receivables_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_hmo_receivables_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      hospital_hmo_settings: {
        Row: {
          created_at: string | null
          hmo_id: string
          hospital_id: string
          id: string
          is_active: boolean | null
          payment_type: string
          payment_value: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          hmo_id: string
          hospital_id: string
          id?: string
          is_active?: boolean | null
          payment_type: string
          payment_value?: number | null
        }
        Update: {
          created_at?: string | null
          hmo_id?: string
          hospital_id?: string
          id?: string
          is_active?: boolean | null
          payment_type?: string
          payment_value?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "hospital_hmo_settings_hmo_id_fkey"
            columns: ["hmo_id"]
            isOneToOne: false
            referencedRelation: "hmos"
            referencedColumns: ["id"]
          },
        ]
      }
      hospital_hmo_tariffs: {
        Row: {
          amount_kobo: number
          category: string
          created_at: string
          hmo_id: string
          hospital_id: string
          id: string
          item_name: string
        }
        ComputedFields: never
        Insert: {
          amount_kobo?: number
          category?: string
          created_at?: string
          hmo_id: string
          hospital_id: string
          id?: string
          item_name: string
        }
        Update: {
          amount_kobo?: number
          category?: string
          created_at?: string
          hmo_id?: string
          hospital_id?: string
          id?: string
          item_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "hospital_hmo_tariffs_hmo_id_fkey"
            columns: ["hmo_id"]
            isOneToOne: false
            referencedRelation: "hospital_hmos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_hmo_tariffs_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_hmo_tariffs_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      hospital_hmos: {
        Row: {
          created_at: string
          default_copay_percent: number
          hospital_id: string
          id: string
          is_active: boolean
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          default_copay_percent?: number
          hospital_id: string
          id?: string
          is_active?: boolean
          name: string
        }
        Update: {
          created_at?: string
          default_copay_percent?: number
          hospital_id?: string
          id?: string
          is_active?: boolean
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "hospital_hmos_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_hmos_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      hospital_injection_doses: {
        Row: {
          administered_at: string
          administered_by: string
          created_at: string
          dose: string
          hospital_id: string
          id: string
          notes: string | null
          nurse_name: string | null
          prescriber_name: string | null
          prescription_id: string
        }
        ComputedFields: never
        Insert: {
          administered_at?: string
          administered_by?: string
          created_at?: string
          dose: string
          hospital_id: string
          id?: string
          notes?: string | null
          nurse_name?: string | null
          prescriber_name?: string | null
          prescription_id: string
        }
        Update: {
          administered_at?: string
          administered_by?: string
          created_at?: string
          dose?: string
          hospital_id?: string
          id?: string
          notes?: string | null
          nurse_name?: string | null
          prescriber_name?: string | null
          prescription_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "hospital_injection_doses_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_injection_doses_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
          {
            foreignKeyName: "hospital_injection_doses_prescription_id_fkey"
            columns: ["prescription_id"]
            isOneToOne: false
            referencedRelation: "hospital_prescriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      hospital_inventory: {
        Row: {
          category: string | null
          created_at: string | null
          hospital_id: string | null
          id: string
          item_name: string
          location: string | null
          reorder_level: number | null
          status: string | null
          stock_qty: number | null
          unit: string | null
          unit_cost: number | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string | null
          hospital_id?: string | null
          id?: string
          item_name: string
          location?: string | null
          reorder_level?: number | null
          status?: string | null
          stock_qty?: number | null
          unit?: string | null
          unit_cost?: number | null
        }
        Update: {
          category?: string | null
          created_at?: string | null
          hospital_id?: string | null
          id?: string
          item_name?: string
          location?: string | null
          reorder_level?: number | null
          status?: string | null
          stock_qty?: number | null
          unit?: string | null
          unit_cost?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "hospital_inventory_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_inventory_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      hospital_invites: {
        Row: {
          accepted: boolean | null
          created_at: string | null
          email: string
          expires_at: string | null
          hospital_id: string
          id: string
          invited_by: string | null
          role: string
        }
        ComputedFields: never
        Insert: {
          accepted?: boolean | null
          created_at?: string | null
          email: string
          expires_at?: string | null
          hospital_id: string
          id?: string
          invited_by?: string | null
          role: string
        }
        Update: {
          accepted?: boolean | null
          created_at?: string | null
          email?: string
          expires_at?: string | null
          hospital_id?: string
          id?: string
          invited_by?: string | null
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "hospital_invites_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_invites_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      hospital_invoice_items: {
        Row: {
          category: string
          created_at: string
          description: string
          hospital_id: string
          id: string
          invoice_id: string
          quantity: number
          unit_price_kobo: number
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description: string
          hospital_id: string
          id?: string
          invoice_id: string
          quantity?: number
          unit_price_kobo?: number
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          hospital_id?: string
          id?: string
          invoice_id?: string
          quantity?: number
          unit_price_kobo?: number
        }
        Relationships: [
          {
            foreignKeyName: "hospital_invoice_items_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_invoice_items_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
          {
            foreignKeyName: "hospital_invoice_items_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "hospital_invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      hospital_invoices: {
        Row: {
          amount_paid_kobo: number
          claim_batch_id: string | null
          created_at: string
          encounter_id: string
          hospital_id: string
          id: string
          invoice_kind: string
          invoice_number: string | null
          issued_by: string | null
          nhis_covered_kobo: number | null
          paid_at: string | null
          paid_online: boolean
          payer_email: string | null
          payer_type: string | null
          payment_method: string | null
          paystack_reference: string | null
          status: string
          total_kobo: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_paid_kobo?: number
          claim_batch_id?: string | null
          created_at?: string
          encounter_id: string
          hospital_id: string
          id?: string
          invoice_kind?: string
          invoice_number?: string | null
          issued_by?: string | null
          nhis_covered_kobo?: number | null
          paid_at?: string | null
          paid_online?: boolean
          payer_email?: string | null
          payer_type?: string | null
          payment_method?: string | null
          paystack_reference?: string | null
          status?: string
          total_kobo?: number
          updated_at?: string
        }
        Update: {
          amount_paid_kobo?: number
          claim_batch_id?: string | null
          created_at?: string
          encounter_id?: string
          hospital_id?: string
          id?: string
          invoice_kind?: string
          invoice_number?: string | null
          issued_by?: string | null
          nhis_covered_kobo?: number | null
          paid_at?: string | null
          paid_online?: boolean
          payer_email?: string | null
          payer_type?: string | null
          payment_method?: string | null
          paystack_reference?: string | null
          status?: string
          total_kobo?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hospital_invoices_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "doctor_review_queue"
            referencedColumns: ["encounter_id"]
          },
          {
            foreignKeyName: "hospital_invoices_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "hospital_encounters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_invoices_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "nurse_triage_queue"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_invoices_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_invoices_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      hospital_modules: {
        Row: {
          blocked_reason: string | null
          hospital_id: string | null
          id: string
          is_blocked_by_super_admin: boolean | null
          is_enabled: boolean | null
          module_key: string
        }
        ComputedFields: never
        Insert: {
          blocked_reason?: string | null
          hospital_id?: string | null
          id?: string
          is_blocked_by_super_admin?: boolean | null
          is_enabled?: boolean | null
          module_key: string
        }
        Update: {
          blocked_reason?: string | null
          hospital_id?: string | null
          id?: string
          is_blocked_by_super_admin?: boolean | null
          is_enabled?: boolean | null
          module_key?: string
        }
        Relationships: [
          {
            foreignKeyName: "hospital_modules_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_modules_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      hospital_nhis_claim_batches: {
        Row: {
          batch_number: string
          created_at: string
          created_by: string
          hospital_id: string
          id: string
          status: string
          total_kobo: number
        }
        ComputedFields: never
        Insert: {
          batch_number: string
          created_at?: string
          created_by: string
          hospital_id: string
          id?: string
          status?: string
          total_kobo?: number
        }
        Update: {
          batch_number?: string
          created_at?: string
          created_by?: string
          hospital_id?: string
          id?: string
          status?: string
          total_kobo?: number
        }
        Relationships: [
          {
            foreignKeyName: "hospital_nhis_claim_batches_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_nhis_claim_batches_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      hospital_nhis_price_list: {
        Row: {
          category: string
          code: string
          dosage_form: string
          hospital_id: string
          id: string
          is_nhis_covered: boolean
          nhis_price: number
          presentation: string
          private_price: number
          requires_approval: boolean
          service_name: string
          strengths: string
        }
        ComputedFields: never
        Insert: {
          category: string
          code: string
          dosage_form?: string
          hospital_id: string
          id?: string
          is_nhis_covered?: boolean
          nhis_price: number
          presentation?: string
          private_price: number
          requires_approval?: boolean
          service_name: string
          strengths?: string
        }
        Update: {
          category?: string
          code?: string
          dosage_form?: string
          hospital_id?: string
          id?: string
          is_nhis_covered?: boolean
          nhis_price?: number
          presentation?: string
          private_price?: number
          requires_approval?: boolean
          service_name?: string
          strengths?: string
        }
        Relationships: [
          {
            foreignKeyName: "hospital_nhis_price_list_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_nhis_price_list_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      hospital_oxygen_cylinders: {
        Row: {
          created_at: string
          hospital_id: string
          id: string
          kind: string
          last_checked_at: string | null
          location: string | null
          pressure_bar: number | null
          serial: string
          size: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          hospital_id: string
          id?: string
          kind?: string
          last_checked_at?: string | null
          location?: string | null
          pressure_bar?: number | null
          serial: string
          size?: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          hospital_id?: string
          id?: string
          kind?: string
          last_checked_at?: string | null
          location?: string | null
          pressure_bar?: number | null
          serial?: string
          size?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hospital_oxygen_cylinders_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_oxygen_cylinders_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      hospital_oxygen_logs: {
        Row: {
          at: string
          event: string
          hospital_id: string
          id: string
          lpm: number | null
          notes: string | null
          nurse_user_id: string | null
          order_id: string
          source: string | null
        }
        ComputedFields: never
        Insert: {
          at?: string
          event: string
          hospital_id: string
          id?: string
          lpm?: number | null
          notes?: string | null
          nurse_user_id?: string | null
          order_id: string
          source?: string | null
        }
        Update: {
          at?: string
          event?: string
          hospital_id?: string
          id?: string
          lpm?: number | null
          notes?: string | null
          nurse_user_id?: string | null
          order_id?: string
          source?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hospital_oxygen_logs_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_oxygen_logs_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
          {
            foreignKeyName: "hospital_oxygen_logs_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "hospital_oxygen_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      hospital_oxygen_orders: {
        Row: {
          amount_due_kobo: number
          amount_paid_kobo: number
          billing_status: string
          copay_percent: number | null
          created_at: string
          current_lpm: number | null
          current_source: string | null
          delivery_mode: string
          encounter_id: string | null
          hospital_id: string
          hospital_patient_id: string
          hours: number
          id: string
          invoice_id: string | null
          lpm_hours: number
          notes: string | null
          preauth_code: string | null
          prescribed_by: string | null
          priority: string
          started_at: string | null
          status: string
          stopped_at: string | null
          target_hours: number | null
          target_lpm: number
          total_kobo: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_due_kobo?: number
          amount_paid_kobo?: number
          billing_status?: string
          copay_percent?: number | null
          created_at?: string
          current_lpm?: number | null
          current_source?: string | null
          delivery_mode: string
          encounter_id?: string | null
          hospital_id: string
          hospital_patient_id: string
          hours?: number
          id?: string
          invoice_id?: string | null
          lpm_hours?: number
          notes?: string | null
          preauth_code?: string | null
          prescribed_by?: string | null
          priority?: string
          started_at?: string | null
          status?: string
          stopped_at?: string | null
          target_hours?: number | null
          target_lpm: number
          total_kobo?: number
          updated_at?: string
        }
        Update: {
          amount_due_kobo?: number
          amount_paid_kobo?: number
          billing_status?: string
          copay_percent?: number | null
          created_at?: string
          current_lpm?: number | null
          current_source?: string | null
          delivery_mode?: string
          encounter_id?: string | null
          hospital_id?: string
          hospital_patient_id?: string
          hours?: number
          id?: string
          invoice_id?: string | null
          lpm_hours?: number
          notes?: string | null
          preauth_code?: string | null
          prescribed_by?: string | null
          priority?: string
          started_at?: string | null
          status?: string
          stopped_at?: string | null
          target_hours?: number | null
          target_lpm?: number
          total_kobo?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hospital_oxygen_orders_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "doctor_review_queue"
            referencedColumns: ["encounter_id"]
          },
          {
            foreignKeyName: "hospital_oxygen_orders_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "hospital_encounters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_oxygen_orders_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "nurse_triage_queue"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_oxygen_orders_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_oxygen_orders_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
          {
            foreignKeyName: "hospital_oxygen_orders_hospital_patient_id_fkey"
            columns: ["hospital_patient_id"]
            isOneToOne: false
            referencedRelation: "hospital_patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_oxygen_orders_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "hospital_invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      hospital_oxygen_refills: {
        Row: {
          cost_kobo: number
          created_at: string
          cylinder_id: string | null
          hospital_id: string
          id: string
          notes: string | null
          pressure_after_bar: number | null
          recorded_by: string | null
          status: string
          vendor: string | null
        }
        ComputedFields: never
        Insert: {
          cost_kobo?: number
          created_at?: string
          cylinder_id?: string | null
          hospital_id: string
          id?: string
          notes?: string | null
          pressure_after_bar?: number | null
          recorded_by?: string | null
          status?: string
          vendor?: string | null
        }
        Update: {
          cost_kobo?: number
          created_at?: string
          cylinder_id?: string | null
          hospital_id?: string
          id?: string
          notes?: string | null
          pressure_after_bar?: number | null
          recorded_by?: string | null
          status?: string
          vendor?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hospital_oxygen_refills_cylinder_id_fkey"
            columns: ["cylinder_id"]
            isOneToOne: false
            referencedRelation: "hospital_oxygen_cylinders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_oxygen_refills_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_oxygen_refills_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      hospital_patient_wallets: {
        Row: {
          balance_kobo: number
          created_at: string | null
          hospital_id: string
          id: string
          patient_id: string
        }
        ComputedFields: never
        Insert: {
          balance_kobo?: number
          created_at?: string | null
          hospital_id: string
          id?: string
          patient_id: string
        }
        Update: {
          balance_kobo?: number
          created_at?: string | null
          hospital_id?: string
          id?: string
          patient_id?: string
        }
        Relationships: []
      }
      hospital_patients: {
        Row: {
          address: string | null
          allergies: string | null
          authorization_code: string | null
          blood_group: string | null
          can_login: boolean | null
          created_at: string
          created_by: string | null
          date_of_birth: string | null
          email: string | null
          family_id: string | null
          family_role: string | null
          full_name: string
          gender: string | null
          hmo_employer: string | null
          hmo_enrollee_id: string | null
          hmo_label: string | null
          hmo_name: string | null
          hmo_plan_type: string | null
          hmo_principal_name: string | null
          hmo_principal_relationship: string | null
          hmo_provider: string | null
          hospital_id: string
          id: string
          login_phone: string | null
          mrn: string
          next_of_kin_name: string | null
          next_of_kin_phone: string | null
          nhis_id: string | null
          notes: string | null
          payer_type: string
          payment_method: string | null
          payment_provider: string | null
          phone: string | null
          platform_patient_id: string | null
          portal_default_password: string | null
          portal_username: string | null
          updated_at: string
          user_id: string | null
          wallet_balance: number | null
          wallet_id: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          allergies?: string | null
          authorization_code?: string | null
          blood_group?: string | null
          can_login?: boolean | null
          created_at?: string
          created_by?: string | null
          date_of_birth?: string | null
          email?: string | null
          family_id?: string | null
          family_role?: string | null
          full_name: string
          gender?: string | null
          hmo_employer?: string | null
          hmo_enrollee_id?: string | null
          hmo_label?: string | null
          hmo_name?: string | null
          hmo_plan_type?: string | null
          hmo_principal_name?: string | null
          hmo_principal_relationship?: string | null
          hmo_provider?: string | null
          hospital_id: string
          id?: string
          login_phone?: string | null
          mrn: string
          next_of_kin_name?: string | null
          next_of_kin_phone?: string | null
          nhis_id?: string | null
          notes?: string | null
          payer_type?: string
          payment_method?: string | null
          payment_provider?: string | null
          phone?: string | null
          platform_patient_id?: string | null
          portal_default_password?: string | null
          portal_username?: string | null
          updated_at?: string
          user_id?: string | null
          wallet_balance?: number | null
          wallet_id?: string | null
        }
        Update: {
          address?: string | null
          allergies?: string | null
          authorization_code?: string | null
          blood_group?: string | null
          can_login?: boolean | null
          created_at?: string
          created_by?: string | null
          date_of_birth?: string | null
          email?: string | null
          family_id?: string | null
          family_role?: string | null
          full_name?: string
          gender?: string | null
          hmo_employer?: string | null
          hmo_enrollee_id?: string | null
          hmo_label?: string | null
          hmo_name?: string | null
          hmo_plan_type?: string | null
          hmo_principal_name?: string | null
          hmo_principal_relationship?: string | null
          hmo_provider?: string | null
          hospital_id?: string
          id?: string
          login_phone?: string | null
          mrn?: string
          next_of_kin_name?: string | null
          next_of_kin_phone?: string | null
          nhis_id?: string | null
          notes?: string | null
          payer_type?: string
          payment_method?: string | null
          payment_provider?: string | null
          phone?: string | null
          platform_patient_id?: string | null
          portal_default_password?: string | null
          portal_username?: string | null
          updated_at?: string
          user_id?: string | null
          wallet_balance?: number | null
          wallet_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hospital_patients_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "hospital_families"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_patients_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_patients_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
          {
            foreignKeyName: "hospital_patients_platform_patient_id_fkey"
            columns: ["platform_patient_id"]
            isOneToOne: false
            referencedRelation: "patient_cashier_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_patients_platform_patient_id_fkey"
            columns: ["platform_patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_patients_platform_patient_id_fkey"
            columns: ["platform_patient_id"]
            isOneToOne: false
            referencedRelation: "v_nhis_hmo_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_patients_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "wallets"
            referencedColumns: ["id"]
          },
        ]
      }
      hospital_payments_log: {
        Row: {
          amount_kobo: number
          created_at: string | null
          hospital_id: string | null
          id: string
          reference: string | null
          status: string | null
          type: string
        }
        ComputedFields: never
        Insert: {
          amount_kobo: number
          created_at?: string | null
          hospital_id?: string | null
          id?: string
          reference?: string | null
          status?: string | null
          type: string
        }
        Update: {
          amount_kobo?: number
          created_at?: string | null
          hospital_id?: string | null
          id?: string
          reference?: string | null
          status?: string | null
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "hospital_payments_log_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_payments_log_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      hospital_prescriptions: {
        Row: {
          amount_due_kobo: number
          amount_paid_kobo: number
          batch_number: string | null
          copay_percent: number
          created_at: string
          dispensed_at: string | null
          dispensed_by: string | null
          dosage: string
          duration: string
          encounter_id: string
          end_date: string | null
          frequency: string
          hospital_id: string
          id: string
          injection_status: string | null
          instructions: string | null
          invoice_id: string | null
          medication: string
          nhis_approval_status: string | null
          payer_type: string
          pharmacy_note: string | null
          pharmacy_vetted_at: string | null
          pharmacy_vetted_by: string | null
          preauth_code: string | null
          prescribed_by: string | null
          quantity: number | null
          rejection_reason: string | null
          release_status: string
          route: string
          start_date: string | null
          status: string
          stock_status: string | null
          substitute_medication: string | null
          unit_price_kobo: number
          updated_at: string
          vetted_at: string | null
          vetted_by: string | null
        }
        ComputedFields: never
        Insert: {
          amount_due_kobo?: number
          amount_paid_kobo?: number
          batch_number?: string | null
          copay_percent?: number
          created_at?: string
          dispensed_at?: string | null
          dispensed_by?: string | null
          dosage: string
          duration: string
          encounter_id: string
          end_date?: string | null
          frequency: string
          hospital_id: string
          id?: string
          injection_status?: string | null
          instructions?: string | null
          invoice_id?: string | null
          medication: string
          nhis_approval_status?: string | null
          payer_type?: string
          pharmacy_note?: string | null
          pharmacy_vetted_at?: string | null
          pharmacy_vetted_by?: string | null
          preauth_code?: string | null
          prescribed_by?: string | null
          quantity?: number | null
          rejection_reason?: string | null
          release_status?: string
          route?: string
          start_date?: string | null
          status?: string
          stock_status?: string | null
          substitute_medication?: string | null
          unit_price_kobo?: number
          updated_at?: string
          vetted_at?: string | null
          vetted_by?: string | null
        }
        Update: {
          amount_due_kobo?: number
          amount_paid_kobo?: number
          batch_number?: string | null
          copay_percent?: number
          created_at?: string
          dispensed_at?: string | null
          dispensed_by?: string | null
          dosage?: string
          duration?: string
          encounter_id?: string
          end_date?: string | null
          frequency?: string
          hospital_id?: string
          id?: string
          injection_status?: string | null
          instructions?: string | null
          invoice_id?: string | null
          medication?: string
          nhis_approval_status?: string | null
          payer_type?: string
          pharmacy_note?: string | null
          pharmacy_vetted_at?: string | null
          pharmacy_vetted_by?: string | null
          preauth_code?: string | null
          prescribed_by?: string | null
          quantity?: number | null
          rejection_reason?: string | null
          release_status?: string
          route?: string
          start_date?: string | null
          status?: string
          stock_status?: string | null
          substitute_medication?: string | null
          unit_price_kobo?: number
          updated_at?: string
          vetted_at?: string | null
          vetted_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hospital_prescriptions_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "doctor_review_queue"
            referencedColumns: ["encounter_id"]
          },
          {
            foreignKeyName: "hospital_prescriptions_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "hospital_encounters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_prescriptions_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "nurse_triage_queue"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_prescriptions_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_prescriptions_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
          {
            foreignKeyName: "hospital_prescriptions_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "hospital_invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      hospital_server_configs: {
        Row: {
          api_key: string | null
          hospital_id: string
          last_checked_at: string | null
          last_latency_ms: number | null
          last_status: string | null
          sync_frequency_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          api_key?: string | null
          hospital_id: string
          last_checked_at?: string | null
          last_latency_ms?: number | null
          last_status?: string | null
          sync_frequency_minutes?: number
          updated_at?: string
        }
        Update: {
          api_key?: string | null
          hospital_id?: string
          last_checked_at?: string | null
          last_latency_ms?: number | null
          last_status?: string | null
          sync_frequency_minutes?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hospital_server_configs_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: true
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_server_configs_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: true
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      hospital_service_prices: {
        Row: {
          amount_kobo: number
          category: string
          code: string
          created_at: string
          created_by: string | null
          hospital_id: string
          id: string
          is_active: boolean
          name: string
          sort_order: number
          updated_at: string
          who_code: string | null
          who_code_label: string | null
        }
        ComputedFields: never
        Insert: {
          amount_kobo?: number
          category?: string
          code: string
          created_at?: string
          created_by?: string | null
          hospital_id: string
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
          updated_at?: string
          who_code?: string | null
          who_code_label?: string | null
        }
        Update: {
          amount_kobo?: number
          category?: string
          code?: string
          created_at?: string
          created_by?: string | null
          hospital_id?: string
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
          updated_at?: string
          who_code?: string | null
          who_code_label?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hospital_service_prices_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_service_prices_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      hospital_staff: {
        Row: {
          created_at: string
          department_id: string | null
          email: string
          extra_permissions: string[] | null
          full_name: string
          hospital_id: string
          id: string
          is_active: boolean
          job_role: Database["public"]["Enums"]["hospital_job_role"]
          license_number: string | null
          phone: string | null
          role: string | null
          staff_code: string | null
          staff_number: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          department_id?: string | null
          email: string
          extra_permissions?: string[] | null
          full_name: string
          hospital_id: string
          id?: string
          is_active?: boolean
          job_role: Database["public"]["Enums"]["hospital_job_role"]
          license_number?: string | null
          phone?: string | null
          role?: string | null
          staff_code?: string | null
          staff_number?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          department_id?: string | null
          email?: string
          extra_permissions?: string[] | null
          full_name?: string
          hospital_id?: string
          id?: string
          is_active?: boolean
          job_role?: Database["public"]["Enums"]["hospital_job_role"]
          license_number?: string | null
          phone?: string | null
          role?: string | null
          staff_code?: string | null
          staff_number?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hospital_staff_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "hospital_departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_staff_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_staff_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      hospital_staff_invites: {
        Row: {
          accepted_at: string | null
          accepted_by: string | null
          created_at: string
          department_id: string | null
          email: string
          expires_at: string
          full_name: string | null
          hospital_id: string
          id: string
          invited_by: string | null
          job_role: Database["public"]["Enums"]["hospital_job_role"]
          last_sent_at: string
          send_count: number
          status: string
          token: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          accepted_by?: string | null
          created_at?: string
          department_id?: string | null
          email: string
          expires_at?: string
          full_name?: string | null
          hospital_id: string
          id?: string
          invited_by?: string | null
          job_role: Database["public"]["Enums"]["hospital_job_role"]
          last_sent_at?: string
          send_count?: number
          status?: string
          token?: string
          updated_at?: string
        }
        Update: {
          accepted_at?: string | null
          accepted_by?: string | null
          created_at?: string
          department_id?: string | null
          email?: string
          expires_at?: string
          full_name?: string | null
          hospital_id?: string
          id?: string
          invited_by?: string | null
          job_role?: Database["public"]["Enums"]["hospital_job_role"]
          last_sent_at?: string
          send_count?: number
          status?: string
          token?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hospital_staff_invites_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "hospital_departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_staff_invites_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_staff_invites_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      hospital_stock_movements: {
        Row: {
          created_at: string
          direction: string
          drug_id: string
          encounter_id: string | null
          hospital_id: string
          id: string
          note: string | null
          prescription_id: string | null
          quantity: number
          reason: string
          recorded_by: string | null
          reference: string | null
          unit_value_kobo: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          direction: string
          drug_id: string
          encounter_id?: string | null
          hospital_id: string
          id?: string
          note?: string | null
          prescription_id?: string | null
          quantity: number
          reason?: string
          recorded_by?: string | null
          reference?: string | null
          unit_value_kobo?: number
        }
        Update: {
          created_at?: string
          direction?: string
          drug_id?: string
          encounter_id?: string | null
          hospital_id?: string
          id?: string
          note?: string | null
          prescription_id?: string | null
          quantity?: number
          reason?: string
          recorded_by?: string | null
          reference?: string | null
          unit_value_kobo?: number
        }
        Relationships: [
          {
            foreignKeyName: "hospital_stock_movements_drug_id_fkey"
            columns: ["drug_id"]
            isOneToOne: false
            referencedRelation: "hospital_drugs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_stock_movements_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "doctor_review_queue"
            referencedColumns: ["encounter_id"]
          },
          {
            foreignKeyName: "hospital_stock_movements_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "hospital_encounters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_stock_movements_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "nurse_triage_queue"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_stock_movements_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_stock_movements_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
          {
            foreignKeyName: "hospital_stock_movements_prescription_id_fkey"
            columns: ["prescription_id"]
            isOneToOne: false
            referencedRelation: "hospital_prescriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      hospital_vitals: {
        Row: {
          blood_glucose_mmol: number | null
          created_at: string
          diastolic_bp: number | null
          encounter_id: string
          height_cm: number | null
          hospital_id: string
          id: string
          muac_cm: number | null
          notes: string | null
          pain_score: number | null
          pulse_bpm: number | null
          recorded_at: string
          recorded_by: string | null
          respiratory_rate: number | null
          spo2_percent: number | null
          systolic_bp: number | null
          temperature_c: number | null
          updated_at: string
          weight_kg: number | null
        }
        ComputedFields: never
        Insert: {
          blood_glucose_mmol?: number | null
          created_at?: string
          diastolic_bp?: number | null
          encounter_id: string
          height_cm?: number | null
          hospital_id: string
          id?: string
          muac_cm?: number | null
          notes?: string | null
          pain_score?: number | null
          pulse_bpm?: number | null
          recorded_at?: string
          recorded_by?: string | null
          respiratory_rate?: number | null
          spo2_percent?: number | null
          systolic_bp?: number | null
          temperature_c?: number | null
          updated_at?: string
          weight_kg?: number | null
        }
        Update: {
          blood_glucose_mmol?: number | null
          created_at?: string
          diastolic_bp?: number | null
          encounter_id?: string
          height_cm?: number | null
          hospital_id?: string
          id?: string
          muac_cm?: number | null
          notes?: string | null
          pain_score?: number | null
          pulse_bpm?: number | null
          recorded_at?: string
          recorded_by?: string | null
          respiratory_rate?: number | null
          spo2_percent?: number | null
          systolic_bp?: number | null
          temperature_c?: number | null
          updated_at?: string
          weight_kg?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "hospital_vitals_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "doctor_review_queue"
            referencedColumns: ["encounter_id"]
          },
          {
            foreignKeyName: "hospital_vitals_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "hospital_encounters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_vitals_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "nurse_triage_queue"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_vitals_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_vitals_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      hospital_wards: {
        Row: {
          hospital_id: string | null
          id: string
          occupied_beds: number | null
          status: string | null
          total_beds: number | null
          ward_name: string
          ward_type: string | null
        }
        ComputedFields: never
        Insert: {
          hospital_id?: string | null
          id?: string
          occupied_beds?: number | null
          status?: string | null
          total_beds?: number | null
          ward_name: string
          ward_type?: string | null
        }
        Update: {
          hospital_id?: string | null
          id?: string
          occupied_beds?: number | null
          status?: string | null
          total_beds?: number | null
          ward_name?: string
          ward_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hospital_wards_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_wards_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      hospitals: {
        Row: {
          account_name: string | null
          account_number: string | null
          address: string | null
          ai_enabled: boolean | null
          bank_account_name: string | null
          bank_account_number: string | null
          bank_code: string | null
          bank_name: string | null
          cac_number: string | null
          cac_rc_number: string | null
          consult_validity_days: number
          created_at: string
          db_mode: string
          email: string | null
          has_accounting_suite: boolean
          has_hmo_emr: boolean
          has_injection_portal: boolean
          has_oxygen_management: boolean
          has_private_emr: boolean
          has_telemedicine: boolean
          hospital_code: string | null
          id: string
          is_active: boolean
          is_suspended: boolean | null
          local_server_url: string | null
          logo_path: string | null
          mrn_prefix: string
          mrn_seq: number
          name: string
          owner_user_id: string
          oxygen_billing_mode: string
          oxygen_rate_per_hour_kobo: number
          oxygen_rate_per_lpm_hour_kobo: number
          payouts_ready: boolean
          paystack_subaccount_code: string | null
          phone: string | null
          slug: string | null
          sort_code: string | null
          subscription_status: string | null
          suspension_reason: string | null
          tagline: string | null
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          account_name?: string | null
          account_number?: string | null
          address?: string | null
          ai_enabled?: boolean | null
          bank_account_name?: string | null
          bank_account_number?: string | null
          bank_code?: string | null
          bank_name?: string | null
          cac_number?: string | null
          cac_rc_number?: string | null
          consult_validity_days?: number
          created_at?: string
          db_mode?: string
          email?: string | null
          has_accounting_suite?: boolean
          has_hmo_emr?: boolean
          has_injection_portal?: boolean
          has_oxygen_management?: boolean
          has_private_emr?: boolean
          has_telemedicine?: boolean
          hospital_code?: string | null
          id?: string
          is_active?: boolean
          is_suspended?: boolean | null
          local_server_url?: string | null
          logo_path?: string | null
          mrn_prefix?: string
          mrn_seq?: number
          name: string
          owner_user_id: string
          oxygen_billing_mode?: string
          oxygen_rate_per_hour_kobo?: number
          oxygen_rate_per_lpm_hour_kobo?: number
          payouts_ready?: boolean
          paystack_subaccount_code?: string | null
          phone?: string | null
          slug?: string | null
          sort_code?: string | null
          subscription_status?: string | null
          suspension_reason?: string | null
          tagline?: string | null
          updated_at?: string
          website?: string | null
        }
        Update: {
          account_name?: string | null
          account_number?: string | null
          address?: string | null
          ai_enabled?: boolean | null
          bank_account_name?: string | null
          bank_account_number?: string | null
          bank_code?: string | null
          bank_name?: string | null
          cac_number?: string | null
          cac_rc_number?: string | null
          consult_validity_days?: number
          created_at?: string
          db_mode?: string
          email?: string | null
          has_accounting_suite?: boolean
          has_hmo_emr?: boolean
          has_injection_portal?: boolean
          has_oxygen_management?: boolean
          has_private_emr?: boolean
          has_telemedicine?: boolean
          hospital_code?: string | null
          id?: string
          is_active?: boolean
          is_suspended?: boolean | null
          local_server_url?: string | null
          logo_path?: string | null
          mrn_prefix?: string
          mrn_seq?: number
          name?: string
          owner_user_id?: string
          oxygen_billing_mode?: string
          oxygen_rate_per_hour_kobo?: number
          oxygen_rate_per_lpm_hour_kobo?: number
          payouts_ready?: boolean
          paystack_subaccount_code?: string | null
          phone?: string | null
          slug?: string | null
          sort_code?: string | null
          subscription_status?: string | null
          suspension_reason?: string | null
          tagline?: string | null
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      hr_payroll: {
        Row: {
          allowances: number | null
          basic_salary: number | null
          created_at: string | null
          deductions: number | null
          hospital_id: string | null
          id: string
          month: string | null
          net_pay: number | null
          staff_name: string
          staff_role: string | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          allowances?: number | null
          basic_salary?: number | null
          created_at?: string | null
          deductions?: number | null
          hospital_id?: string | null
          id?: string
          month?: string | null
          net_pay?: never
          staff_name: string
          staff_role?: string | null
          status?: string | null
        }
        Update: {
          allowances?: number | null
          basic_salary?: number | null
          created_at?: string | null
          deductions?: number | null
          hospital_id?: string | null
          id?: string
          month?: string | null
          net_pay?: never
          staff_name?: string
          staff_role?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hr_payroll_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hr_payroll_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      icu_beds: {
        Row: {
          bed_no: string
          created_at: string | null
          hospital_id: string | null
          id: string
          monitor_id: string | null
          patient_id: string | null
          patient_name: string | null
          status: string | null
          ventilator: boolean | null
          ward_type: string | null
        }
        ComputedFields: never
        Insert: {
          bed_no: string
          created_at?: string | null
          hospital_id?: string | null
          id?: string
          monitor_id?: string | null
          patient_id?: string | null
          patient_name?: string | null
          status?: string | null
          ventilator?: boolean | null
          ward_type?: string | null
        }
        Update: {
          bed_no?: string
          created_at?: string | null
          hospital_id?: string | null
          id?: string
          monitor_id?: string | null
          patient_id?: string | null
          patient_name?: string | null
          status?: string | null
          ventilator?: boolean | null
          ward_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "icu_beds_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "icu_beds_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      institution_access_requests: {
        Row: {
          created_at: string
          id: string
          note: string | null
          organisation_name: string | null
          requested_role: Database["public"]["Enums"]["app_role"]
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          note?: string | null
          organisation_name?: string | null
          requested_role: Database["public"]["Enums"]["app_role"]
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          note?: string | null
          organisation_name?: string | null
          requested_role?: Database["public"]["Enums"]["app_role"]
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      institutions: {
        Row: {
          address: string | null
          contact_email: string | null
          contact_phone: string | null
          created_at: string
          id: string
          kind: Database["public"]["Enums"]["institution_kind"]
          name: string
          verification_status: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          id?: string
          kind: Database["public"]["Enums"]["institution_kind"]
          name: string
          verification_status?: string
        }
        Update: {
          address?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          id?: string
          kind?: Database["public"]["Enums"]["institution_kind"]
          name?: string
          verification_status?: string
        }
        Relationships: []
      }
      inventory_items: {
        Row: {
          batch_number: string | null
          created_at: string
          expiry_date: string | null
          id: string
          name: string
          owner_user_id: string
          reorder_level: number
          sku: string | null
          stock: number
          unit_price_ngn: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          batch_number?: string | null
          created_at?: string
          expiry_date?: string | null
          id?: string
          name: string
          owner_user_id: string
          reorder_level?: number
          sku?: string | null
          stock?: number
          unit_price_ngn?: number | null
          updated_at?: string
        }
        Update: {
          batch_number?: string | null
          created_at?: string
          expiry_date?: string | null
          id?: string
          name?: string
          owner_user_id?: string
          reorder_level?: number
          sku?: string | null
          stock?: number
          unit_price_ngn?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      kitchen_orders: {
        Row: {
          created_at: string | null
          diet_type: string | null
          hospital_id: string | null
          id: string
          meal: string | null
          order_no: string | null
          patient_id: string
          patient_name: string | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          diet_type?: string | null
          hospital_id?: string | null
          id?: string
          meal?: string | null
          order_no?: string | null
          patient_id: string
          patient_name?: string | null
          status?: string | null
        }
        Update: {
          created_at?: string | null
          diet_type?: string | null
          hospital_id?: string | null
          id?: string
          meal?: string | null
          order_no?: string | null
          patient_id?: string
          patient_name?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "kitchen_orders_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kitchen_orders_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      lab_equipment_logs: {
        Row: {
          created_at: string | null
          device_id: string | null
          device_name: string
          hospital_id: string | null
          id: string
          patient_id: string | null
          protocol: string | null
          raw_message: string | null
          result_value: string | null
          status: string | null
          test_code: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          device_id?: string | null
          device_name: string
          hospital_id?: string | null
          id?: string
          patient_id?: string | null
          protocol?: string | null
          raw_message?: string | null
          result_value?: string | null
          status?: string | null
          test_code?: string | null
        }
        Update: {
          created_at?: string | null
          device_id?: string | null
          device_name?: string
          hospital_id?: string | null
          id?: string
          patient_id?: string | null
          protocol?: string | null
          raw_message?: string | null
          result_value?: string | null
          status?: string | null
          test_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lab_equipment_logs_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_equipment_logs_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      lab_orders: {
        Row: {
          accepted_at: string | null
          booking_id: string | null
          clinical_notes: string | null
          created_at: string
          doctor_review_note: string | null
          id: string
          lab_user_id: string | null
          patient_user_id: string | null
          provider_user_id: string | null
          rejection_reason: string | null
          result_notes: string | null
          result_path: string | null
          result_uploaded_at: string | null
          result_url: string | null
          sample_collected_at: string | null
          status: string
          tests: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          booking_id?: string | null
          clinical_notes?: string | null
          created_at?: string
          doctor_review_note?: string | null
          id?: string
          lab_user_id?: string | null
          patient_user_id?: string | null
          provider_user_id?: string | null
          rejection_reason?: string | null
          result_notes?: string | null
          result_path?: string | null
          result_uploaded_at?: string | null
          result_url?: string | null
          sample_collected_at?: string | null
          status?: string
          tests: string[]
          updated_at?: string
        }
        Update: {
          accepted_at?: string | null
          booking_id?: string | null
          clinical_notes?: string | null
          created_at?: string
          doctor_review_note?: string | null
          id?: string
          lab_user_id?: string | null
          patient_user_id?: string | null
          provider_user_id?: string | null
          rejection_reason?: string | null
          result_notes?: string | null
          result_path?: string | null
          result_uploaded_at?: string | null
          result_url?: string | null
          sample_collected_at?: string | null
          status?: string
          tests?: string[]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lab_orders_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      lab_requests: {
        Row: {
          accession_no: string | null
          age: number | null
          analyzer: string | null
          collected_at: string | null
          collected_by: string | null
          created_at: string | null
          department: string
          gender: string | null
          hospital_id: string | null
          id: string
          is_critical: boolean | null
          notes: string | null
          patient_id: string
          patient_name: string
          priority: string | null
          reference_range: string | null
          result_unit: string | null
          result_value: string | null
          sample_type: string | null
          status: string | null
          tat_minutes: number | null
          test_code: string | null
          test_name: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          accession_no?: string | null
          age?: number | null
          analyzer?: string | null
          collected_at?: string | null
          collected_by?: string | null
          created_at?: string | null
          department: string
          gender?: string | null
          hospital_id?: string | null
          id?: string
          is_critical?: boolean | null
          notes?: string | null
          patient_id: string
          patient_name: string
          priority?: string | null
          reference_range?: string | null
          result_unit?: string | null
          result_value?: string | null
          sample_type?: string | null
          status?: string | null
          tat_minutes?: number | null
          test_code?: string | null
          test_name: string
          verified_at?: string | null
        }
        Update: {
          accession_no?: string | null
          age?: number | null
          analyzer?: string | null
          collected_at?: string | null
          collected_by?: string | null
          created_at?: string | null
          department?: string
          gender?: string | null
          hospital_id?: string | null
          id?: string
          is_critical?: boolean | null
          notes?: string | null
          patient_id?: string
          patient_name?: string
          priority?: string | null
          reference_range?: string | null
          result_unit?: string | null
          result_value?: string | null
          sample_type?: string | null
          status?: string | null
          tat_minutes?: number | null
          test_code?: string | null
          test_name?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lab_requests_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lab_requests_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      laundry_linen: {
        Row: {
          batch_no: string | null
          created_at: string | null
          hospital_id: string | null
          id: string
          item_type: string | null
          quantity: number | null
          status: string | null
          ward: string | null
        }
        ComputedFields: never
        Insert: {
          batch_no?: string | null
          created_at?: string | null
          hospital_id?: string | null
          id?: string
          item_type?: string | null
          quantity?: number | null
          status?: string | null
          ward?: string | null
        }
        Update: {
          batch_no?: string | null
          created_at?: string | null
          hospital_id?: string | null
          id?: string
          item_type?: string | null
          quantity?: number | null
          status?: string | null
          ward?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "laundry_linen_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "laundry_linen_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      local_sync_queue: {
        Row: {
          attempts: number
          created_at: string
          created_by: string | null
          hospital_id: string | null
          id: string
          kind: string
          last_error: string | null
          payload: NonNullable<Json>
          reference_id: string | null
          status: string
          synced_at: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          created_by?: string | null
          hospital_id?: string | null
          id?: string
          kind: string
          last_error?: string | null
          payload?: NonNullable<Json>
          reference_id?: string | null
          status?: string
          synced_at?: string | null
        }
        Update: {
          attempts?: number
          created_at?: string
          created_by?: string | null
          hospital_id?: string | null
          id?: string
          kind?: string
          last_error?: string | null
          payload?: NonNullable<Json>
          reference_id?: string | null
          status?: string
          synced_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "local_sync_queue_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "local_sync_queue_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      master_medical_items: {
        Row: {
          category: string
          code: string
          created_at: string
          description: string | null
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          category: string
          code: string
          created_at?: string
          description?: string | null
          id?: string
          name: string
        }
        Update: {
          category?: string
          code?: string
          created_at?: string
          description?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      medical_access_logs: {
        Row: {
          accessor_role: string | null
          accessor_user_id: string
          booking_id: string | null
          created_at: string
          id: string
          ip_hint: string | null
          patient_id: string | null
          patient_user_id: string | null
          purpose: string | null
          resource: string
          resource_id: string | null
        }
        ComputedFields: never
        Insert: {
          accessor_role?: string | null
          accessor_user_id: string
          booking_id?: string | null
          created_at?: string
          id?: string
          ip_hint?: string | null
          patient_id?: string | null
          patient_user_id?: string | null
          purpose?: string | null
          resource: string
          resource_id?: string | null
        }
        Update: {
          accessor_role?: string | null
          accessor_user_id?: string
          booking_id?: string | null
          created_at?: string
          id?: string
          ip_hint?: string | null
          patient_id?: string | null
          patient_user_id?: string | null
          purpose?: string | null
          resource?: string
          resource_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "medical_access_logs_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medical_access_logs_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patient_cashier_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medical_access_logs_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medical_access_logs_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "v_nhis_hmo_list"
            referencedColumns: ["id"]
          },
        ]
      }
      medications: {
        Row: {
          category: string
          created_at: string
          drug_name: string
          form: string
          generic_name: string
          id: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          drug_name: string
          form: string
          generic_name: string
          id?: string
        }
        Update: {
          category?: string
          created_at?: string
          drug_name?: string
          form?: string
          generic_name?: string
          id?: string
        }
        Relationships: []
      }
      notification_log: {
        Row: {
          attempted_at: string
          booking_id: string | null
          channel: string
          created_at: string
          delivered_at: string | null
          error: string | null
          id: string
          is_fallback: boolean
          provider: string
          provider_message_id: string | null
          recipient: string
          recipient_user_id: string | null
          status: string
          template: string
        }
        ComputedFields: never
        Insert: {
          attempted_at?: string
          booking_id?: string | null
          channel: string
          created_at?: string
          delivered_at?: string | null
          error?: string | null
          id?: string
          is_fallback?: boolean
          provider: string
          provider_message_id?: string | null
          recipient: string
          recipient_user_id?: string | null
          status: string
          template: string
        }
        Update: {
          attempted_at?: string
          booking_id?: string | null
          channel?: string
          created_at?: string
          delivered_at?: string | null
          error?: string | null
          id?: string
          is_fallback?: boolean
          provider?: string
          provider_message_id?: string | null
          recipient?: string
          recipient_user_id?: string | null
          status?: string
          template?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_log_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          booking_id: string | null
          created_at: string
          id: string
          kind: string
          read_at: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          booking_id?: string | null
          created_at?: string
          id?: string
          kind: string
          read_at?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string | null
          booking_id?: string | null
          created_at?: string
          id?: string
          kind?: string
          read_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      nurse_tasks: {
        Row: {
          bed_no: string | null
          created_at: string | null
          hospital_id: string | null
          id: string
          nurse_name: string | null
          patient_id: string
          patient_name: string | null
          status: string | null
          task_type: string | null
          ward_name: string | null
        }
        ComputedFields: never
        Insert: {
          bed_no?: string | null
          created_at?: string | null
          hospital_id?: string | null
          id?: string
          nurse_name?: string | null
          patient_id: string
          patient_name?: string | null
          status?: string | null
          task_type?: string | null
          ward_name?: string | null
        }
        Update: {
          bed_no?: string | null
          created_at?: string | null
          hospital_id?: string | null
          id?: string
          nurse_name?: string | null
          patient_id?: string
          patient_name?: string | null
          status?: string | null
          task_type?: string | null
          ward_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "nurse_tasks_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "nurse_tasks_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      patient_documents: {
        Row: {
          content_type: string | null
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          doc_group_id: string
          file_name: string
          file_path: string
          id: string
          note: string | null
          patient_id: string | null
          patient_user_id: string
          size_bytes: number | null
          title: string
          updated_at: string
          uploaded_by: string
          uploader_role: string
          version: number
        }
        ComputedFields: never
        Insert: {
          content_type?: string | null
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          doc_group_id?: string
          file_name: string
          file_path: string
          id?: string
          note?: string | null
          patient_id?: string | null
          patient_user_id: string
          size_bytes?: number | null
          title: string
          updated_at?: string
          uploaded_by: string
          uploader_role?: string
          version?: number
        }
        Update: {
          content_type?: string | null
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          doc_group_id?: string
          file_name?: string
          file_path?: string
          id?: string
          note?: string | null
          patient_id?: string | null
          patient_user_id?: string
          size_bytes?: number | null
          title?: string
          updated_at?: string
          uploaded_by?: string
          uploader_role?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "patient_documents_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patient_cashier_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_documents_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_documents_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "v_nhis_hmo_list"
            referencedColumns: ["id"]
          },
        ]
      }
      patient_it_chats: {
        Row: {
          created_at: string | null
          hospital_id: string | null
          id: string
          patient_id: string | null
          status: string | null
          subject: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          hospital_id?: string | null
          id?: string
          patient_id?: string | null
          status?: string | null
          subject?: string | null
        }
        Update: {
          created_at?: string | null
          hospital_id?: string | null
          id?: string
          patient_id?: string | null
          status?: string | null
          subject?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "patient_it_chats_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_it_chats_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
          {
            foreignKeyName: "patient_it_chats_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "hospital_patients"
            referencedColumns: ["id"]
          },
        ]
      }
      patient_it_messages: {
        Row: {
          chat_id: string | null
          created_at: string | null
          id: string
          message: string | null
          sender_name: string | null
          sender_type: string | null
        }
        ComputedFields: never
        Insert: {
          chat_id?: string | null
          created_at?: string | null
          id?: string
          message?: string | null
          sender_name?: string | null
          sender_type?: string | null
        }
        Update: {
          chat_id?: string | null
          created_at?: string | null
          id?: string
          message?: string | null
          sender_name?: string | null
          sender_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "patient_it_messages_chat_id_fkey"
            columns: ["chat_id"]
            isOneToOne: false
            referencedRelation: "patient_it_chats"
            referencedColumns: ["id"]
          },
        ]
      }
      patient_portal_access: {
        Row: {
          access_code: string | null
          created_at: string | null
          id: string
          is_active: boolean | null
          last_login: string | null
          patient_id: string
          patient_name: string
        }
        ComputedFields: never
        Insert: {
          access_code?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          last_login?: string | null
          patient_id: string
          patient_name: string
        }
        Update: {
          access_code?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          last_login?: string | null
          patient_id?: string
          patient_name?: string
        }
        Relationships: []
      }
      patient_portal_accounts: {
        Row: {
          created_at: string | null
          default_password: string | null
          hospital_id: string | null
          id: string
          is_active: boolean | null
          password_hash: string | null
          patient_id: string | null
          phone: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          default_password?: string | null
          hospital_id?: string | null
          id?: string
          is_active?: boolean | null
          password_hash?: string | null
          patient_id?: string | null
          phone: string
          username?: string | null
        }
        Update: {
          created_at?: string | null
          default_password?: string | null
          hospital_id?: string | null
          id?: string
          is_active?: boolean | null
          password_hash?: string | null
          patient_id?: string | null
          phone?: string
          username?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "patient_portal_accounts_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_portal_accounts_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      patient_services: {
        Row: {
          amount: number
          created_at: string | null
          department: string
          id: string
          paid_at: string | null
          patient_id: string | null
          service_name: string
          status: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string | null
          department: string
          id?: string
          paid_at?: string | null
          patient_id?: string | null
          service_name: string
          status?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          department?: string
          id?: string
          paid_at?: string | null
          patient_id?: string | null
          service_name?: string
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "patient_services_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patient_cashier_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_services_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_services_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "v_nhis_hmo_list"
            referencedColumns: ["id"]
          },
        ]
      }
      patient_wallets: {
        Row: {
          balance: number | null
          created_at: string | null
          id: string
          patient_id: string | null
          total_credited: number | null
          total_debited: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          balance?: number | null
          created_at?: string | null
          id?: string
          patient_id?: string | null
          total_credited?: number | null
          total_debited?: number | null
          updated_at?: string | null
        }
        Update: {
          balance?: number | null
          created_at?: string | null
          id?: string
          patient_id?: string | null
          total_credited?: number | null
          total_debited?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "patient_wallets_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: true
            referencedRelation: "patient_cashier_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_wallets_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: true
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_wallets_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: true
            referencedRelation: "v_nhis_hmo_list"
            referencedColumns: ["id"]
          },
        ]
      }
      patients: {
        Row: {
          avatar_url: string | null
          created_at: string
          credentials_sent_via_email: boolean | null
          credentials_sent_via_sms: boolean | null
          credit_balance: number | null
          current_balance: number | null
          current_clinical_status:
            | Database["public"]["Enums"]["admission_status_type"]
            | null
          date_of_birth: string | null
          email: string | null
          full_name: string | null
          gender: string | null
          hmo_id: string | null
          hospital_file_number: string | null
          hospital_id: string | null
          id: string
          medical_history: string | null
          nhis_number: string | null
          payment_type: string | null
          phone: string | null
          phone_number: string | null
          portal_default_password: string | null
          portal_username: string | null
          primary_hospital_id: string | null
          user_id: string | null
          wallet_balance: number | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          credentials_sent_via_email?: boolean | null
          credentials_sent_via_sms?: boolean | null
          credit_balance?: number | null
          current_balance?: number | null
          current_clinical_status?:
            | Database["public"]["Enums"]["admission_status_type"]
            | null
          date_of_birth?: string | null
          email?: string | null
          full_name?: string | null
          gender?: string | null
          hmo_id?: string | null
          hospital_file_number?: string | null
          hospital_id?: string | null
          id?: string
          medical_history?: string | null
          nhis_number?: string | null
          payment_type?: string | null
          phone?: string | null
          phone_number?: string | null
          portal_default_password?: string | null
          portal_username?: string | null
          primary_hospital_id?: string | null
          user_id?: string | null
          wallet_balance?: number | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          credentials_sent_via_email?: boolean | null
          credentials_sent_via_sms?: boolean | null
          credit_balance?: number | null
          current_balance?: number | null
          current_clinical_status?:
            | Database["public"]["Enums"]["admission_status_type"]
            | null
          date_of_birth?: string | null
          email?: string | null
          full_name?: string | null
          gender?: string | null
          hmo_id?: string | null
          hospital_file_number?: string | null
          hospital_id?: string | null
          id?: string
          medical_history?: string | null
          nhis_number?: string | null
          payment_type?: string | null
          phone?: string | null
          phone_number?: string | null
          portal_default_password?: string | null
          portal_username?: string | null
          primary_hospital_id?: string | null
          user_id?: string | null
          wallet_balance?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "patients_hmo_id_fkey"
            columns: ["hmo_id"]
            isOneToOne: false
            referencedRelation: "hmos"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_attempts: {
        Row: {
          amount_kobo: number
          booking_id: string
          created_at: string
          failure_reason: string | null
          id: string
          patient_user_id: string
          reference: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_kobo: number
          booking_id: string
          created_at?: string
          failure_reason?: string | null
          id?: string
          patient_user_id: string
          reference: string
          status?: string
          updated_at?: string
        }
        Update: {
          amount_kobo?: number
          booking_id?: string
          created_at?: string
          failure_reason?: string | null
          id?: string
          patient_user_id?: string
          reference?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      payment_audit_log: {
        Row: {
          actor: string | null
          amount_kobo: number | null
          booking_id: string | null
          created_at: string
          event_type: string
          id: string
          metadata: Json | null
          new_status: string | null
          paystack_reference: string | null
          previous_status: string | null
        }
        ComputedFields: never
        Insert: {
          actor?: string | null
          amount_kobo?: number | null
          booking_id?: string | null
          created_at?: string
          event_type: string
          id?: string
          metadata?: Json | null
          new_status?: string | null
          paystack_reference?: string | null
          previous_status?: string | null
        }
        Update: {
          actor?: string | null
          amount_kobo?: number | null
          booking_id?: string | null
          created_at?: string
          event_type?: string
          id?: string
          metadata?: Json | null
          new_status?: string | null
          paystack_reference?: string | null
          previous_status?: string | null
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          amount_ngn: number | null
          booking_id: string | null
          cashier_id: string | null
          channel: string | null
          created_at: string | null
          id: string
          method: string
          next_desk: string | null
          paid_at: string | null
          patient_id: string | null
          patient_user_id: string | null
          paystack_reference: string | null
          platform_amount_ngn: number | null
          provider_amount_ngn: number | null
          raw_event: Json | null
          status: string | null
          visit_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          amount_ngn?: number | null
          booking_id?: string | null
          cashier_id?: string | null
          channel?: string | null
          created_at?: string | null
          id?: string
          method: string
          next_desk?: string | null
          paid_at?: string | null
          patient_id?: string | null
          patient_user_id?: string | null
          paystack_reference?: string | null
          platform_amount_ngn?: number | null
          provider_amount_ngn?: number | null
          raw_event?: Json | null
          status?: string | null
          visit_id?: string | null
        }
        Update: {
          amount?: number
          amount_ngn?: number | null
          booking_id?: string | null
          cashier_id?: string | null
          channel?: string | null
          created_at?: string | null
          id?: string
          method?: string
          next_desk?: string | null
          paid_at?: string | null
          patient_id?: string | null
          patient_user_id?: string | null
          paystack_reference?: string | null
          platform_amount_ngn?: number | null
          provider_amount_ngn?: number | null
          raw_event?: Json | null
          status?: string | null
          visit_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patient_cashier_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "v_nhis_hmo_list"
            referencedColumns: ["id"]
          },
        ]
      }
      paystack_transactions: {
        Row: {
          amount: number
          created_at: string | null
          id: string
          patient_id: string
          paystack_ref: string | null
          reference: string
          status: string | null
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string | null
          id?: string
          patient_id: string
          paystack_ref?: string | null
          reference: string
          status?: string | null
          verified_at?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          id?: string
          patient_id?: string
          paystack_ref?: string | null
          reference?: string
          status?: string | null
          verified_at?: string | null
        }
        Relationships: []
      }
      pharmacy_orders: {
        Row: {
          accepted_at: string | null
          amount_ngn: number | null
          courier_note: string | null
          created_at: string
          delivered_at: string | null
          delivery_address: string | null
          dispatched_at: string | null
          id: string
          patient_user_id: string | null
          paystack_reference: string | null
          pharmacy_user_id: string | null
          prescription_id: string | null
          rejection_reason: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          amount_ngn?: number | null
          courier_note?: string | null
          created_at?: string
          delivered_at?: string | null
          delivery_address?: string | null
          dispatched_at?: string | null
          id?: string
          patient_user_id?: string | null
          paystack_reference?: string | null
          pharmacy_user_id?: string | null
          prescription_id?: string | null
          rejection_reason?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          accepted_at?: string | null
          amount_ngn?: number | null
          courier_note?: string | null
          created_at?: string
          delivered_at?: string | null
          delivery_address?: string | null
          dispatched_at?: string | null
          id?: string
          patient_user_id?: string | null
          paystack_reference?: string | null
          pharmacy_user_id?: string | null
          prescription_id?: string | null
          rejection_reason?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pharmacy_orders_prescription_id_fkey"
            columns: ["prescription_id"]
            isOneToOne: false
            referencedRelation: "prescriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      pharmacy_pos_sales: {
        Row: {
          created_at: string | null
          hospital_id: string | null
          id: string
          items: Json | null
          patient_id: string | null
          patient_name: string | null
          payment_method: string | null
          sale_no: string | null
          status: string | null
          total: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          hospital_id?: string | null
          id?: string
          items?: Json | null
          patient_id?: string | null
          patient_name?: string | null
          payment_method?: string | null
          sale_no?: string | null
          status?: string | null
          total?: number | null
        }
        Update: {
          created_at?: string | null
          hospital_id?: string | null
          id?: string
          items?: Json | null
          patient_id?: string | null
          patient_name?: string | null
          payment_method?: string | null
          sale_no?: string | null
          status?: string | null
          total?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "pharmacy_pos_sales_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pharmacy_pos_sales_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      pharmacy_wholesale: {
        Row: {
          created_at: string | null
          hospital_id: string | null
          id: string
          items: Json | null
          order_no: string | null
          status: string | null
          supplier: string
          total_amount: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          hospital_id?: string | null
          id?: string
          items?: Json | null
          order_no?: string | null
          status?: string | null
          supplier: string
          total_amount?: number | null
        }
        Update: {
          created_at?: string | null
          hospital_id?: string | null
          id?: string
          items?: Json | null
          order_no?: string | null
          status?: string | null
          supplier?: string
          total_amount?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "pharmacy_wholesale_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pharmacy_wholesale_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      policy_acceptances: {
        Row: {
          accepted_at: string
          id: string
          policy_kind: string
          policy_version: string
          source_hint: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string
          id?: string
          policy_kind: string
          policy_version: string
          source_hint?: string | null
          user_id: string
        }
        Update: {
          accepted_at?: string
          id?: string
          policy_kind?: string
          policy_version?: string
          source_hint?: string | null
          user_id?: string
        }
        Relationships: []
      }
      prescriptions: {
        Row: {
          booking_id: string | null
          created_at: string
          dispensed_at: string | null
          dosage: string
          duration: string
          frequency: string
          id: string
          instructions: string | null
          is_controlled: boolean
          line_order: number
          medication: string
          patient_id: string | null
          patient_user_id: string | null
          pharmacy_note: string | null
          provider_id: string | null
          provider_user_id: string | null
          rx_group_id: string | null
          rx_version: number
          signed_at: string | null
          status: string
          superseded_at: string | null
          updated_at: string
          valid_until: string
        }
        ComputedFields: never
        Insert: {
          booking_id?: string | null
          created_at?: string
          dispensed_at?: string | null
          dosage: string
          duration: string
          frequency: string
          id?: string
          instructions?: string | null
          is_controlled?: boolean
          line_order?: number
          medication: string
          patient_id?: string | null
          patient_user_id?: string | null
          pharmacy_note?: string | null
          provider_id?: string | null
          provider_user_id?: string | null
          rx_group_id?: string | null
          rx_version?: number
          signed_at?: string | null
          status?: string
          superseded_at?: string | null
          updated_at?: string
          valid_until?: string
        }
        Update: {
          booking_id?: string | null
          created_at?: string
          dispensed_at?: string | null
          dosage?: string
          duration?: string
          frequency?: string
          id?: string
          instructions?: string | null
          is_controlled?: boolean
          line_order?: number
          medication?: string
          patient_id?: string | null
          patient_user_id?: string | null
          pharmacy_note?: string | null
          provider_id?: string | null
          provider_user_id?: string | null
          rx_group_id?: string | null
          rx_version?: number
          signed_at?: string | null
          status?: string
          superseded_at?: string | null
          updated_at?: string
          valid_until?: string
        }
        Relationships: [
          {
            foreignKeyName: "prescriptions_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prescriptions_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patient_cashier_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prescriptions_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prescriptions_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "v_nhis_hmo_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prescriptions_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "providers"
            referencedColumns: ["id"]
          },
        ]
      }
      private_bill_items: {
        Row: {
          bill_id: string | null
          created_at: string | null
          id: string
          item_name: string | null
          quantity: number | null
          total_price: number | null
          unit_price: number | null
        }
        ComputedFields: never
        Insert: {
          bill_id?: string | null
          created_at?: string | null
          id?: string
          item_name?: string | null
          quantity?: number | null
          total_price?: number | null
          unit_price?: number | null
        }
        Update: {
          bill_id?: string | null
          created_at?: string | null
          id?: string
          item_name?: string | null
          quantity?: number | null
          total_price?: number | null
          unit_price?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "private_bill_items_bill_id_fkey"
            columns: ["bill_id"]
            isOneToOne: false
            referencedRelation: "private_bills"
            referencedColumns: ["id"]
          },
        ]
      }
      private_bills: {
        Row: {
          amount_paid: number | null
          balance: number | null
          bill_number: string | null
          created_at: string | null
          hospital_id: string | null
          id: string
          patient_id: string | null
          payment_method: string | null
          status: string | null
          total_amount: number | null
          wallet_deduction: number | null
        }
        ComputedFields: never
        Insert: {
          amount_paid?: number | null
          balance?: number | null
          bill_number?: string | null
          created_at?: string | null
          hospital_id?: string | null
          id?: string
          patient_id?: string | null
          payment_method?: string | null
          status?: string | null
          total_amount?: number | null
          wallet_deduction?: number | null
        }
        Update: {
          amount_paid?: number | null
          balance?: number | null
          bill_number?: string | null
          created_at?: string | null
          hospital_id?: string | null
          id?: string
          patient_id?: string | null
          payment_method?: string | null
          status?: string | null
          total_amount?: number | null
          wallet_deduction?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "private_bills_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "private_bills_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
          {
            foreignKeyName: "private_bills_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patient_cashier_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "private_bills_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "private_bills_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "v_nhis_hmo_list"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          a11y_high_contrast: boolean
          a11y_reduced_motion: boolean
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          institution_id: string | null
          phone: string | null
          profile_number: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          a11y_high_contrast?: boolean
          a11y_reduced_motion?: boolean
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          institution_id?: string | null
          phone?: string | null
          profile_number?: string | null
          updated_at?: string
        }
        Update: {
          a11y_high_contrast?: boolean
          a11y_reduced_motion?: boolean
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          institution_id?: string | null
          phone?: string | null
          profile_number?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
        ]
      }
      provider_availability: {
        Row: {
          active: boolean
          created_at: string
          day_of_week: number
          end_time: string
          id: string
          provider_id: string
          slot_minutes: number
          start_time: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          day_of_week: number
          end_time: string
          id?: string
          provider_id: string
          slot_minutes?: number
          start_time: string
        }
        Update: {
          active?: boolean
          created_at?: string
          day_of_week?: number
          end_time?: string
          id?: string
          provider_id?: string
          slot_minutes?: number
          start_time?: string
        }
        Relationships: [
          {
            foreignKeyName: "provider_availability_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "providers"
            referencedColumns: ["id"]
          },
        ]
      }
      provider_blackouts: {
        Row: {
          created_at: string
          ends_at: string
          id: string
          provider_id: string
          reason: string | null
          starts_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ends_at: string
          id?: string
          provider_id: string
          reason?: string | null
          starts_at: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          ends_at?: string
          id?: string
          provider_id?: string
          reason?: string | null
          starts_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "provider_blackouts_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "providers"
            referencedColumns: ["id"]
          },
        ]
      }
      provider_ratings: {
        Row: {
          booking_id: string
          comment: string | null
          created_at: string
          id: string
          patient_user_id: string
          provider_user_id: string
          rating: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          comment?: string | null
          created_at?: string
          id?: string
          patient_user_id: string
          provider_user_id: string
          rating: number
          updated_at?: string
        }
        Update: {
          booking_id?: string
          comment?: string | null
          created_at?: string
          id?: string
          patient_user_id?: string
          provider_user_id?: string
          rating?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "provider_ratings_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      provider_verification_audit: {
        Row: {
          action: string
          actor_user_id: string | null
          checklist: Json | null
          created_at: string
          id: string
          new_status: string | null
          note: string | null
          paystack_subaccount_code: string | null
          previous_status: string | null
          provider_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_user_id?: string | null
          checklist?: Json | null
          created_at?: string
          id?: string
          new_status?: string | null
          note?: string | null
          paystack_subaccount_code?: string | null
          previous_status?: string | null
          provider_id: string
        }
        Update: {
          action?: string
          actor_user_id?: string | null
          checklist?: Json | null
          created_at?: string
          id?: string
          new_status?: string | null
          note?: string | null
          paystack_subaccount_code?: string | null
          previous_status?: string | null
          provider_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "provider_verification_audit_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "providers"
            referencedColumns: ["id"]
          },
        ]
      }
      providers: {
        Row: {
          bank_code: string
          bank_name: string | null
          cac_document_url: string | null
          cac_rc_number: string | null
          consultation_fee_kobo: number
          created_at: string
          deactivated_at: string | null
          deactivation_reason: string | null
          degree_certificate_url: string | null
          email: string
          expiry_alerts_sent: NonNullable<Json>
          fellowship_certificate_url: string | null
          full_name: string
          gov_id_document_url: string | null
          gov_id_number: string | null
          gov_id_type: string | null
          id: string
          indemnity_document_url: string | null
          indemnity_expiry_date: string | null
          is_active: boolean
          is_consultant: boolean
          license_document_url: string | null
          license_expiry_date: string | null
          license_expiry_reminder_sent_at: string | null
          mdcn_folio: string | null
          mdcn_full_reg_certificate_url: string | null
          mdcn_license_expiry_date: string | null
          mdcn_license_issue_date: string | null
          medical_director_mdcn: string | null
          medical_director_name: string | null
          ndpc_document_url: string | null
          ndpc_registration_number: string | null
          nuban_account_number: string
          paystack_subaccount_code: string | null
          photo_url: string | null
          provider_type: string
          signature_url: string | null
          smoh_license_number: string | null
          specialty: string | null
          user_id: string | null
          verification_status: string
        }
        ComputedFields: never
        Insert: {
          bank_code: string
          bank_name?: string | null
          cac_document_url?: string | null
          cac_rc_number?: string | null
          consultation_fee_kobo?: number
          created_at?: string
          deactivated_at?: string | null
          deactivation_reason?: string | null
          degree_certificate_url?: string | null
          email: string
          expiry_alerts_sent?: NonNullable<Json>
          fellowship_certificate_url?: string | null
          full_name: string
          gov_id_document_url?: string | null
          gov_id_number?: string | null
          gov_id_type?: string | null
          id?: string
          indemnity_document_url?: string | null
          indemnity_expiry_date?: string | null
          is_active?: boolean
          is_consultant?: boolean
          license_document_url?: string | null
          license_expiry_date?: string | null
          license_expiry_reminder_sent_at?: string | null
          mdcn_folio?: string | null
          mdcn_full_reg_certificate_url?: string | null
          mdcn_license_expiry_date?: string | null
          mdcn_license_issue_date?: string | null
          medical_director_mdcn?: string | null
          medical_director_name?: string | null
          ndpc_document_url?: string | null
          ndpc_registration_number?: string | null
          nuban_account_number: string
          paystack_subaccount_code?: string | null
          photo_url?: string | null
          provider_type: string
          signature_url?: string | null
          smoh_license_number?: string | null
          specialty?: string | null
          user_id?: string | null
          verification_status?: string
        }
        Update: {
          bank_code?: string
          bank_name?: string | null
          cac_document_url?: string | null
          cac_rc_number?: string | null
          consultation_fee_kobo?: number
          created_at?: string
          deactivated_at?: string | null
          deactivation_reason?: string | null
          degree_certificate_url?: string | null
          email?: string
          expiry_alerts_sent?: NonNullable<Json>
          fellowship_certificate_url?: string | null
          full_name?: string
          gov_id_document_url?: string | null
          gov_id_number?: string | null
          gov_id_type?: string | null
          id?: string
          indemnity_document_url?: string | null
          indemnity_expiry_date?: string | null
          is_active?: boolean
          is_consultant?: boolean
          license_document_url?: string | null
          license_expiry_date?: string | null
          license_expiry_reminder_sent_at?: string | null
          mdcn_folio?: string | null
          mdcn_full_reg_certificate_url?: string | null
          mdcn_license_expiry_date?: string | null
          mdcn_license_issue_date?: string | null
          medical_director_mdcn?: string | null
          medical_director_name?: string | null
          ndpc_document_url?: string | null
          ndpc_registration_number?: string | null
          nuban_account_number?: string
          paystack_subaccount_code?: string | null
          photo_url?: string | null
          provider_type?: string
          signature_url?: string | null
          smoh_license_number?: string | null
          specialty?: string | null
          user_id?: string | null
          verification_status?: string
        }
        Relationships: []
      }
      radiology_orders: {
        Row: {
          body_part: string | null
          clinical_notes: string | null
          created_at: string | null
          exam_type: string
          hospital_id: string
          id: string
          ordered_by: string | null
          patient_id: string | null
          patient_name: string | null
          priority: string | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          body_part?: string | null
          clinical_notes?: string | null
          created_at?: string | null
          exam_type: string
          hospital_id: string
          id?: string
          ordered_by?: string | null
          patient_id?: string | null
          patient_name?: string | null
          priority?: string | null
          status?: string | null
        }
        Update: {
          body_part?: string | null
          clinical_notes?: string | null
          created_at?: string | null
          exam_type?: string
          hospital_id?: string
          id?: string
          ordered_by?: string | null
          patient_id?: string | null
          patient_name?: string | null
          priority?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "radiology_orders_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "radiology_orders_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
          {
            foreignKeyName: "radiology_orders_ordered_by_fkey"
            columns: ["ordered_by"]
            isOneToOne: false
            referencedRelation: "hospital_staff"
            referencedColumns: ["id"]
          },
        ]
      }
      radiology_results: {
        Row: {
          created_at: string | null
          findings: string
          hospital_id: string
          id: string
          impression: string | null
          order_id: string
          reported_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          findings: string
          hospital_id: string
          id?: string
          impression?: string | null
          order_id: string
          reported_by?: string | null
        }
        Update: {
          created_at?: string | null
          findings?: string
          hospital_id?: string
          id?: string
          impression?: string | null
          order_id?: string
          reported_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "radiology_results_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "radiology_results_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
          {
            foreignKeyName: "radiology_results_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "radiology_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "radiology_results_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "radiology_queue"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "radiology_results_reported_by_fkey"
            columns: ["reported_by"]
            isOneToOne: false
            referencedRelation: "hospital_staff"
            referencedColumns: ["id"]
          },
        ]
      }
      radiology_scans: {
        Row: {
          body_part: string
          created_at: string | null
          dicom_url: string | null
          hospital_id: string | null
          id: string
          modality: string
          ordered_by: string | null
          pacs_id: string | null
          patient_id: string
          patient_name: string
          priority: string
          report_text: string | null
          status: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          body_part: string
          created_at?: string | null
          dicom_url?: string | null
          hospital_id?: string | null
          id?: string
          modality: string
          ordered_by?: string | null
          pacs_id?: string | null
          patient_id: string
          patient_name: string
          priority?: string
          report_text?: string | null
          status?: string
          updated_at?: string | null
        }
        Update: {
          body_part?: string
          created_at?: string | null
          dicom_url?: string | null
          hospital_id?: string | null
          id?: string
          modality?: string
          ordered_by?: string | null
          pacs_id?: string | null
          patient_id?: string
          patient_name?: string
          priority?: string
          report_text?: string | null
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "radiology_scans_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "radiology_scans_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      service_prices: {
        Row: {
          category: string | null
          created_at: string | null
          id: string
          is_active: boolean | null
          price: number
          service_key: string
          service_label: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          price: number
          service_key: string
          service_label: string
        }
        Update: {
          category?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          price?: number
          service_key?: string
          service_label?: string
        }
        Relationships: []
      }
      sms_logs: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_body: string | null
          message_type: string
          recipient_phone: string
          sent_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_body?: string | null
          message_type: string
          recipient_phone: string
          sent_at?: string | null
          status: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_body?: string | null
          message_type?: string
          recipient_phone?: string
          sent_at?: string | null
          status?: string
        }
        Relationships: []
      }
      staff_conversations: {
        Row: {
          created_at: string | null
          hospital_id: string | null
          id: string
          last_message: string | null
          last_message_at: string | null
          participant_1: string | null
          participant_2: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          hospital_id?: string | null
          id?: string
          last_message?: string | null
          last_message_at?: string | null
          participant_1?: string | null
          participant_2?: string | null
        }
        Update: {
          created_at?: string | null
          hospital_id?: string | null
          id?: string
          last_message?: string | null
          last_message_at?: string | null
          participant_1?: string | null
          participant_2?: string | null
        }
        Relationships: []
      }
      staff_messages: {
        Row: {
          audio_duration: number | null
          audio_url: string | null
          conversation_id: string | null
          created_at: string | null
          id: string
          is_read: boolean | null
          message_text: string | null
          sender_id: string | null
        }
        ComputedFields: never
        Insert: {
          audio_duration?: number | null
          audio_url?: string | null
          conversation_id?: string | null
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          message_text?: string | null
          sender_id?: string | null
        }
        Update: {
          audio_duration?: number | null
          audio_url?: string | null
          conversation_id?: string | null
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          message_text?: string | null
          sender_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "staff_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "staff_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_presence: {
        Row: {
          ai_enabled: boolean | null
          avatar_url: string | null
          full_name: string | null
          hospital_id: string | null
          is_online: boolean | null
          last_seen: string | null
          role: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_enabled?: boolean | null
          avatar_url?: string | null
          full_name?: string | null
          hospital_id?: string | null
          is_online?: boolean | null
          last_seen?: string | null
          role?: string | null
          user_id: string
        }
        Update: {
          ai_enabled?: boolean | null
          avatar_url?: string | null
          full_name?: string | null
          hospital_id?: string | null
          is_online?: boolean | null
          last_seen?: string | null
          role?: string | null
          user_id?: string
        }
        Relationships: []
      }
      super_admin_settings: {
        Row: {
          description: string | null
          key: string
          updated_at: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          key: string
          updated_at?: string | null
          value: NonNullable<Json>
        }
        Update: {
          description?: string | null
          key?: string
          updated_at?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      support_messages: {
        Row: {
          admin_notes: string | null
          consent_given: boolean
          consent_text: string
          created_at: string
          email: string
          full_name: string
          handled_at: string | null
          handled_by: string | null
          id: string
          message: string
          phone: string | null
          policy_version: string
          routed_inbox: string
          source_hint: string | null
          status: string
          submitted_user_id: string | null
          topic: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          consent_given?: boolean
          consent_text: string
          created_at?: string
          email: string
          full_name: string
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          message: string
          phone?: string | null
          policy_version?: string
          routed_inbox: string
          source_hint?: string | null
          status?: string
          submitted_user_id?: string | null
          topic: string
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          consent_given?: boolean
          consent_text?: string
          created_at?: string
          email?: string
          full_name?: string
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          message?: string
          phone?: string | null
          policy_version?: string
          routed_inbox?: string
          source_hint?: string | null
          status?: string
          submitted_user_id?: string | null
          topic?: string
          updated_at?: string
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
      surgical_cases: {
        Row: {
          anesthetist: string | null
          case_no: string | null
          created_at: string | null
          duration_min: number | null
          hospital_id: string | null
          id: string
          ot_room: string | null
          patient_id: string
          patient_name: string
          procedure_name: string
          scheduled_at: string | null
          status: string | null
          surgeon: string | null
        }
        ComputedFields: never
        Insert: {
          anesthetist?: string | null
          case_no?: string | null
          created_at?: string | null
          duration_min?: number | null
          hospital_id?: string | null
          id?: string
          ot_room?: string | null
          patient_id: string
          patient_name: string
          procedure_name: string
          scheduled_at?: string | null
          status?: string | null
          surgeon?: string | null
        }
        Update: {
          anesthetist?: string | null
          case_no?: string | null
          created_at?: string | null
          duration_min?: number | null
          hospital_id?: string | null
          id?: string
          ot_room?: string | null
          patient_id?: string
          patient_name?: string
          procedure_name?: string
          scheduled_at?: string | null
          status?: string | null
          surgeon?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "surgical_cases_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "surgical_cases_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      system_announcements: {
        Row: {
          created_at: string
          created_by: string | null
          ends_at: string | null
          id: string
          kind: string
          message: string
          starts_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          ends_at?: string | null
          id?: string
          kind?: string
          message: string
          starts_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          ends_at?: string | null
          id?: string
          kind?: string
          message?: string
          starts_at?: string
        }
        Relationships: []
      }
      system_settings: {
        Row: {
          id: string
          platform_commission_percent: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          platform_commission_percent?: number
          updated_at?: string
        }
        Update: {
          id?: string
          platform_commission_percent?: number
          updated_at?: string
        }
        Relationships: []
      }
      telemedicine_sessions: {
        Row: {
          consultation_type: string | null
          created_at: string | null
          doctor_name: string | null
          duration_min: number | null
          fee: number | null
          hospital_id: string | null
          id: string
          patient_id: string
          patient_name: string | null
          session_id: string | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          consultation_type?: string | null
          created_at?: string | null
          doctor_name?: string | null
          duration_min?: number | null
          fee?: number | null
          hospital_id?: string | null
          id?: string
          patient_id: string
          patient_name?: string | null
          session_id?: string | null
          status?: string | null
        }
        Update: {
          consultation_type?: string | null
          created_at?: string | null
          doctor_name?: string | null
          duration_min?: number | null
          fee?: number | null
          hospital_id?: string | null
          id?: string
          patient_id?: string
          patient_name?: string | null
          session_id?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "telemedicine_sessions_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "telemedicine_sessions_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      triage_sessions: {
        Row: {
          booking_id: string | null
          created_at: string
          id: string
          patient_user_id: string
          red_flags: string[] | null
          suggested_specialty: string | null
          summary: string | null
          transcript: NonNullable<Json>
          updated_at: string
          urgency: string
        }
        ComputedFields: never
        Insert: {
          booking_id?: string | null
          created_at?: string
          id?: string
          patient_user_id: string
          red_flags?: string[] | null
          suggested_specialty?: string | null
          summary?: string | null
          transcript?: NonNullable<Json>
          updated_at?: string
          urgency?: string
        }
        Update: {
          booking_id?: string | null
          created_at?: string
          id?: string
          patient_user_id?: string
          red_flags?: string[] | null
          suggested_specialty?: string | null
          summary?: string | null
          transcript?: NonNullable<Json>
          updated_at?: string
          urgency?: string
        }
        Relationships: [
          {
            foreignKeyName: "triage_sessions_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      wallet_transactions: {
        Row: {
          amount: number
          amount_kobo: number | null
          created_at: string | null
          created_by: string | null
          description: string | null
          hospital_id: string | null
          id: string
          new_balance: number
          patient_id: string
          payment_method: string | null
          paystack_reference: string | null
          previous_balance: number
          reference_id: string | null
          service_key: string | null
          service_label: string | null
          status: string | null
          type: string
          wallet_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          amount_kobo?: number | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          hospital_id?: string | null
          id?: string
          new_balance: number
          patient_id: string
          payment_method?: string | null
          paystack_reference?: string | null
          previous_balance: number
          reference_id?: string | null
          service_key?: string | null
          service_label?: string | null
          status?: string | null
          type: string
          wallet_id?: string | null
        }
        Update: {
          amount?: number
          amount_kobo?: number | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          hospital_id?: string | null
          id?: string
          new_balance?: number
          patient_id?: string
          payment_method?: string | null
          paystack_reference?: string | null
          previous_balance?: number
          reference_id?: string | null
          service_key?: string | null
          service_label?: string | null
          status?: string | null
          type?: string
          wallet_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wallet_transactions_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "wallets"
            referencedColumns: ["id"]
          },
        ]
      }
      wallets: {
        Row: {
          balance: number
          created_at: string | null
          currency: string | null
          id: string
          patient_id: string
          patient_name: string | null
          status: string | null
          total_spent: number | null
          total_topped_up: number | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          balance?: number
          created_at?: string | null
          currency?: string | null
          id?: string
          patient_id: string
          patient_name?: string | null
          status?: string | null
          total_spent?: number | null
          total_topped_up?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          balance?: number
          created_at?: string | null
          currency?: string | null
          id?: string
          patient_id?: string
          patient_name?: string | null
          status?: string | null
          total_spent?: number | null
          total_topped_up?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      ward_admissions: {
        Row: {
          admission_type: string | null
          admitted_at: string | null
          bed_no: string
          diagnosis: string | null
          discharged_at: string | null
          hospital_id: string | null
          id: string
          patient_id: string
          patient_name: string
          status: string | null
          ward_name: string
        }
        ComputedFields: never
        Insert: {
          admission_type?: string | null
          admitted_at?: string | null
          bed_no: string
          diagnosis?: string | null
          discharged_at?: string | null
          hospital_id?: string | null
          id?: string
          patient_id: string
          patient_name: string
          status?: string | null
          ward_name: string
        }
        Update: {
          admission_type?: string | null
          admitted_at?: string | null
          bed_no?: string
          diagnosis?: string | null
          discharged_at?: string | null
          hospital_id?: string | null
          id?: string
          patient_id?: string
          patient_name?: string
          status?: string | null
          ward_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "ward_admissions_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ward_admissions_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
        ]
      }
      webhook_events: {
        Row: {
          event_id: string
          event_type: string | null
          id: string
          processed_at: string
          provider: string
          raw: Json | null
          reference: string | null
        }
        ComputedFields: never
        Insert: {
          event_id: string
          event_type?: string | null
          id?: string
          processed_at?: string
          provider: string
          raw?: Json | null
          reference?: string | null
        }
        Update: {
          event_id?: string
          event_type?: string | null
          id?: string
          processed_at?: string
          provider?: string
          raw?: Json | null
          reference?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      doctor_review_queue: {
        Row: {
          created_at: string | null
          encounter_id: string | null
          encounter_number: string | null
          encounter_status: string | null
          hospital_id: string | null
          hospital_patient_id: string | null
          order_id: string | null
          order_kind: string | null
          patient_name: string | null
          result_notes: string | null
          result_status: string | null
          tests: string[] | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "hospital_diagnostic_orders_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_diagnostic_orders_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
          {
            foreignKeyName: "hospital_encounters_hospital_patient_id_fkey"
            columns: ["hospital_patient_id"]
            isOneToOne: false
            referencedRelation: "hospital_patients"
            referencedColumns: ["id"]
          },
        ]
      }
      hospital_transaction_ledger: {
        Row: {
          amount: number | null
          created_at: string | null
          current_balance: number | null
          patient_id: string | null
          paystack_ref: string | null
          reference: string | null
          status: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      hospital_wallet_dashboard: {
        Row: {
          balance: number | null
          created_at: string | null
          email: string | null
          last_transaction: string | null
          net_flow: number | null
          patient_id: string | null
          patient_name: string | null
          total_credited: number | null
          total_debited: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "patient_wallets_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: true
            referencedRelation: "patient_cashier_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_wallets_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: true
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_wallets_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: true
            referencedRelation: "v_nhis_hmo_list"
            referencedColumns: ["id"]
          },
        ]
      }
      lab_queue: {
        Row: {
          amount_due_kobo: number | null
          amount_paid_kobo: number | null
          clinical_notes: string | null
          copay_percent: number | null
          created_at: string | null
          doctor_review_note: string | null
          encounter_id: string | null
          encounter_number: string | null
          full_name: string | null
          handled_by: string | null
          hospital_id: string | null
          id: string | null
          invoice_id: string | null
          order_kind: string | null
          ordered_by: string | null
          payer_type: string | null
          preauth_code: string | null
          price_kobo: number | null
          release_status: string | null
          result_notes: string | null
          result_path: string | null
          result_uploaded_at: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          sample_collected_at: string | null
          status: string | null
          tests: string[] | null
          updated_at: string | null
          vetted_at: string | null
          vetted_by: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "hospital_diagnostic_orders_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "doctor_review_queue"
            referencedColumns: ["encounter_id"]
          },
          {
            foreignKeyName: "hospital_diagnostic_orders_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "hospital_encounters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_diagnostic_orders_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "nurse_triage_queue"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_diagnostic_orders_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_diagnostic_orders_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
          {
            foreignKeyName: "hospital_diagnostic_orders_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "hospital_invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      nurse_triage_queue: {
        Row: {
          assigned_doctor_staff_id: string | null
          chief_complaint: string | null
          closed_at: string | null
          created_at: string | null
          department_id: string | null
          encounter_number: string | null
          full_name: string | null
          hospital_id: string | null
          hospital_patient_id: string | null
          id: string | null
          opened_by: string | null
          stage: Database["public"]["Enums"]["hospital_encounter_stage"] | null
          status: string | null
          updated_at: string | null
          visit_type: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "hospital_encounters_assigned_doctor_staff_id_fkey"
            columns: ["assigned_doctor_staff_id"]
            isOneToOne: false
            referencedRelation: "hospital_staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_encounters_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "hospital_departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_encounters_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hospital_encounters_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
          {
            foreignKeyName: "hospital_encounters_hospital_patient_id_fkey"
            columns: ["hospital_patient_id"]
            isOneToOne: false
            referencedRelation: "hospital_patients"
            referencedColumns: ["id"]
          },
        ]
      }
      patient_cashier_view: {
        Row: {
          created_at: string | null
          credit_balance: number | null
          full_name: string | null
          hospital_file_number: string | null
          id: string | null
          phone_number: string | null
          status: Database["public"]["Enums"]["admission_status_type"] | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          credit_balance?: never
          full_name?: string | null
          hospital_file_number?: string | null
          id?: string | null
          phone_number?: string | null
          status?: Database["public"]["Enums"]["admission_status_type"] | null
        }
        Update: {
          created_at?: string | null
          credit_balance?: never
          full_name?: string | null
          hospital_file_number?: string | null
          id?: string | null
          phone_number?: string | null
          status?: Database["public"]["Enums"]["admission_status_type"] | null
        }
        Relationships: []
      }
      radiology_queue: {
        Row: {
          body_part: string | null
          clinical_notes: string | null
          created_at: string | null
          exam_type: string | null
          full_name: string | null
          hospital_id: string | null
          id: string | null
          ordered_by: string | null
          patient_id: string | null
          patient_name: string | null
          priority: string | null
          status: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "radiology_orders_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "hospitals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "radiology_orders_hospital_id_fkey"
            columns: ["hospital_id"]
            isOneToOne: false
            referencedRelation: "v_hospital_ai_low_balance"
            referencedColumns: ["hospital_id"]
          },
          {
            foreignKeyName: "radiology_orders_ordered_by_fkey"
            columns: ["ordered_by"]
            isOneToOne: false
            referencedRelation: "hospital_staff"
            referencedColumns: ["id"]
          },
        ]
      }
      v_hospital_ai_low_balance: {
        Row: {
          blocked_reason: string | null
          credits_remaining: number | null
          hospital_id: string | null
          hospital_name: string | null
          needs_topup: boolean | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_nhis_hmo_list: {
        Row: {
          created_at: string | null
          email: string | null
          full_name: string | null
          hmo_id: string | null
          hospital_file_number: string | null
          id: string | null
          nhis_number: string | null
          payment_type: string | null
          phone_number: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          hmo_id?: string | null
          hospital_file_number?: string | null
          id?: string | null
          nhis_number?: string | null
          payment_type?: string | null
          phone_number?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          hmo_id?: string | null
          hospital_file_number?: string | null
          id?: string | null
          nhis_number?: string | null
          payment_type?: string | null
          phone_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "patients_hmo_id_fkey"
            columns: ["hmo_id"]
            isOneToOne: false
            referencedRelation: "hmos"
            referencedColumns: ["id"]
          },
        ]
      }
      view_daily_deposits: {
        Row: {
          day: string | null
          total_amount_naira: number | null
          total_deposits: number | null
          unique_patients: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      view_hospital_income: {
        Row: {
          hospital_id: string | null
          total_charged: number | null
          total_deposited: number | null
          total_transactions: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      view_it_dashboard: {
        Row: {
          open_chats: number | null
          server_configs: number | null
          today_patients: number | null
          total_patients: number | null
          total_staff: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      view_top_depositors: {
        Row: {
          deposit_count: number | null
          last_deposit: string | null
          patient_id: string | null
          total_deposited: number | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      booking_queue_status: {
        Args: { _booking_id: string }
        Returns: {
          ahead: number
          called: boolean
          est_wait_minutes: number
          now_serving: string
          queue_number: string
          queue_seq: number
        }[]
      }
      credit_patient_wallet: {
        Args: {
          p_amount: number
          p_patient_id: string
          p_paystack_ref?: string
          p_reference: string
        }
        Returns: Json
      }
      debit_patient_wallet: {
        Args: {
          p_amount: number
          p_patient_id: string
          p_reference: string
          p_service: string
        }
        Returns: Json
      }
      deduct_wallet: {
        Args: {
          p_amount: number
          p_desc: string
          p_patient_id: string
          p_reference_id: string
          p_service_key: string
          p_service_label: string
        }
        Returns: Json
      }
      deposit_to_patient_wallet: {
        Args: {
          p_amount_kobo: number
          p_hospital_id: string
          p_patient_id: string
          p_reference: string
        }
        Returns: number
      }
      get_hospital_wallet_stats: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_patient_wallet_balance: {
        Args: { p_family_code: string; p_phone: string }
        Returns: {
          balance_kobo: number
          hospital_id: string
          patient_id: string
          patient_name: string
        }[]
      }
      get_role_abbr: { Args: { role_text: string }; Returns: string }
      get_unread_count: {
        Args: { conv_id: string; user_id: string }
        Returns: number
      }
      get_wallet_reports: { Args: { p_hospital_id?: string }; Returns: Json }
      has_hospital_role: {
        Args: { _hospital_id: string; _roles: string[]; _user_id: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      hms_add_nhis_invoice_service: {
        Args: {
          _encounter_id: string
          _hospital_id: string
          _price_id: string
          _quantity?: number
        }
        Returns: string
      }
      hms_bill_prescription: {
        Args: { _rx_id: string; _unit_price_kobo: number }
        Returns: undefined
      }
      hms_can_use_ai: {
        Args: { _admin_only?: boolean; _hospital_id: string; _user_id: string }
        Returns: boolean
      }
      hms_collect_payment: {
        Args: {
          _amount_kobo: number
          _kind: string
          _method: string
          _order_id: string
        }
        Returns: undefined
      }
      hms_complete_injection: { Args: { _rx_id: string }; Returns: undefined }
      hms_confirm_hospital_wallet_topup: {
        Args: { _amount_kobo: number; _reference: string }
        Returns: boolean
      }
      hms_credit_ai_topup: {
        Args: {
          _amount_kobo: number
          _hospital_id: string
          _reference: string
          _user_id: string
        }
        Returns: Json
      }
      hms_dispense_prescription: {
        Args: { _hospital_id: string; _rx_id: string }
        Returns: Json
      }
      hms_finish_ai_review: {
        Args: {
          _block_status?: number
          _error?: string
          _hospital_id: string
          _id: string
          _success: boolean
          _text?: string
          _user_id: string
        }
        Returns: Json
      }
      hms_generate_nhis_claim_batch: {
        Args: { _hospital_id: string; _invoice_ids: string[] }
        Returns: string
      }
      hms_insurance_only_staff: {
        Args: { _hospital_id: string }
        Returns: boolean
      }
      hms_oxygen_event: {
        Args: {
          _event: string
          _lpm: number
          _notes: string
          _order_id: string
          _source: string
        }
        Returns: undefined
      }
      hms_oxygen_pay: {
        Args: { _method: string; _order_id: string }
        Returns: undefined
      }
      hms_oxygen_vet: {
        Args: { _copay_percent: number; _order_id: string; _preauth: string }
        Returns: undefined
      }
      hms_record_invoice_collection: {
        Args: {
          _amount_kobo: number
          _hospital_id: string
          _invoice_id: string
          _method: string
        }
        Returns: boolean
      }
      hms_reject_insurance_rx: {
        Args: { _hospital_id: string; _reason: string; _rx_id: string }
        Returns: undefined
      }
      hms_release_vetted_rx: { Args: { _rx_id: string }; Returns: string }
      hms_reserve_ai_review: {
        Args: { _hospital_id: string; _id: string; _user_id: string }
        Returns: Json
      }
      hms_review_diagnostic_order: {
        Args: { _hospital_id: string; _order_id: string; _review_note: string }
        Returns: Json
      }
      hms_seed_nhis_catalog: {
        Args: { _hospital_id: string }
        Returns: undefined
      }
      hms_settle_verified_invoice: {
        Args: {
          _amount_kobo: number
          _invoice_id: string
          _method: string
          _reference: string
        }
        Returns: boolean
      }
      hms_use_ai_credit: {
        Args: { _hospital_id: string; _units?: number }
        Returns: boolean
      }
      hms_vet_order: {
        Args: {
          _copay_percent: number
          _kind: string
          _order_id: string
          _preauth: string
          _total_kobo: number
        }
        Returns: undefined
      }
      hms_vet_pharmacy_batch: {
        Args: {
          _batch_number: string
          _encounter_id: string
          _hospital_id: string
          _items: Json
          _notes: string
        }
        Returns: undefined
      }
      hospital_has_module: {
        Args: { _hospital_id: string; _module: string }
        Returns: boolean
      }
      institution_access_approved: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_care_staff: { Args: { _uid: string }; Returns: boolean }
      is_clinical_staff: { Args: { user_uid: string }; Returns: boolean }
      is_hospital_admin: {
        Args: { _hospital_id: string; _user_id: string }
        Returns: boolean
      }
      is_hospital_staff: {
        Args: { _hospital_id: string; _user_id: string }
        Returns: boolean
      }
      list_nurse_directory: {
        Args: Record<PropertyKey, never>
        Returns: {
          consultation_fee_kobo: number
          full_name: string
          id: string
          photo_url: string
          specialty: string
          user_id: string
          verification_status: string
        }[]
      }
      list_provider_directory: {
        Args: Record<PropertyKey, never>
        Returns: {
          account_role: string
          availability_set: boolean
          consultation_fee_kobo: number
          full_name: string
          id: string
          photo_url: string
          provider_type: string
          specialty: string
          user_id: string
          verification_status: string
        }[]
      }
      make_password_safe: { Args: { p: string }; Returns: string }
      make_pwd_safe: { Args: { p: string }; Returns: string }
      nurse_owns_booking: {
        Args: { _booking_id: string; _nurse_user_id: string }
        Returns: boolean
      }
      patient_belongs_to_user: {
        Args: { _patient_id: string; _user_id: string }
        Returns: boolean
      }
      provider_cares_for_patient: {
        Args: { _patient_id: string; _provider_user_id: string }
        Returns: boolean
      }
      provider_owns_booking: {
        Args: { _booking_id: string; _provider_user_id: string }
        Returns: boolean
      }
      provider_owns_consult_booking: {
        Args: {
          _booking_id: string
          _patient_user_id: string
          _provider_user_id: string
        }
        Returns: boolean
      }
      record_admin_alert: {
        Args: {
          _actor_user_id?: string
          _booking_id?: string
          _context: Json
          _fingerprint?: string
          _kind: string
          _message: string
          _severity: string
          _title: string
        }
        Returns: string
      }
      seed_hospital_extra_prices: {
        Args: { _hospital_id: string }
        Returns: undefined
      }
      send_dcoramed_email: {
        Args: {
          target_email: string
          target_name: string
          target_password: string
          target_role: string
        }
        Returns: number
      }
      set_consult_validity_days: {
        Args: { _days: number; _hospital_id: string }
        Returns: undefined
      }
      super_admin_set_ai_price: { Args: { _price: number }; Returns: undefined }
      topup_wallet:
        | {
            Args: {
              p_amount: number
              p_desc?: string
              p_method?: string
              p_patient_id: string
            }
            Returns: Json
          }
        | {
            Args: {
              p_amount: number
              p_desc: string
              p_method: string
              p_patient_id: string
            }
            Returns: undefined
          }
      verify_and_credit_paystack: {
        Args: {
          p_amount: number
          p_patient_id: string
          p_paystack_ref: string
          p_reference: string
        }
        Returns: Json
      }
    }
    Enums: {
      admission_status_type:
        | "outpatient"
        | "observation"
        | "admitted"
        | "discharged"
      app_role:
        | "patient"
        | "doctor"
        | "nurse"
        | "hospital_admin"
        | "pharmacy_admin"
        | "lab_admin"
        | "hmo_admin"
        | "platform_admin"
        | "hospital_staff"
        | "radiology_admin"
        | "it_admin"
      consultation_type: "physical" | "online"
      hospital_encounter_stage:
        | "reception"
        | "triage"
        | "doctor"
        | "diagnostics"
        | "review"
        | "pharmacy"
        | "billing"
        | "completed"
      hospital_job_role:
        | "hospital_admin"
        | "receptionist"
        | "nurse"
        | "doctor"
        | "lab_scientist"
        | "radiographer"
        | "pharmacist"
        | "cashier"
        | "records_officer"
        | "accountant"
        | "nhis_front_desk"
        | "billing_officer"
        | "nhis_billing_officer"
        | "IT"
      institution_kind: "hospital" | "clinic" | "pharmacy" | "lab" | "hmo"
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
      admission_status_type: [
        "outpatient",
        "observation",
        "admitted",
        "discharged",
      ],
      app_role: [
        "patient",
        "doctor",
        "nurse",
        "hospital_admin",
        "pharmacy_admin",
        "lab_admin",
        "hmo_admin",
        "platform_admin",
        "hospital_staff",
        "radiology_admin",
        "it_admin",
      ],
      consultation_type: ["physical", "online"],
      hospital_encounter_stage: [
        "reception",
        "triage",
        "doctor",
        "diagnostics",
        "review",
        "pharmacy",
        "billing",
        "completed",
      ],
      hospital_job_role: [
        "hospital_admin",
        "receptionist",
        "nurse",
        "doctor",
        "lab_scientist",
        "radiographer",
        "pharmacist",
        "cashier",
        "records_officer",
        "accountant",
        "nhis_front_desk",
        "billing_officer",
        "nhis_billing_officer",
        "IT",
      ],
      institution_kind: ["hospital", "clinic", "pharmacy", "lab", "hmo"],
    },
  },
} as const
