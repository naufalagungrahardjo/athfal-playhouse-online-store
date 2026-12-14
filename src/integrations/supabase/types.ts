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
    PostgrestVersion: "12.2.3"
  }
  public: {
    Tables: {
      about_content: {
        Row: {
          content: NonNullable<Json>
          id: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          content: NonNullable<Json>
          id?: string
          updated_at?: string | null
        }
        Update: {
          content?: NonNullable<Json>
          id?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      admin_accounts: {
        Row: {
          allowed_menus: string[] | null
          created_at: string | null
          email: string
          id: string
          order_alerts: boolean
          role: Database["public"]["Enums"]["admin_role"]
        }
        ComputedFields: never
        Insert: {
          allowed_menus?: string[] | null
          created_at?: string | null
          email: string
          id?: string
          order_alerts?: boolean
          role: Database["public"]["Enums"]["admin_role"]
        }
        Update: {
          allowed_menus?: string[] | null
          created_at?: string | null
          email?: string
          id?: string
          order_alerts?: boolean
          role?: Database["public"]["Enums"]["admin_role"]
        }
        Relationships: []
      }
      admin_logs: {
        Row: {
          action: string
          created_at: string | null
          email: string
          id: string
          role: Database["public"]["Enums"]["admin_role"]
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string | null
          email: string
          id?: string
          role: Database["public"]["Enums"]["admin_role"]
        }
        Update: {
          action?: string
          created_at?: string | null
          email?: string
          id?: string
          role?: Database["public"]["Enums"]["admin_role"]
        }
        Relationships: []
      }
      admin_users: {
        Row: {
          created_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      backup_attendance_20260703: {
        Row: {
          attendance_status: string | null
          bahasa: string | null
          created_at: string | null
          date: string | null
          enrollment_id: string | null
          id: string | null
          kemandirian: string | null
          kognisi: string | null
          meeting_number: number | null
          motorik_halus: string | null
          motorik_kasar: string | null
          session_date: string | null
          sosial_emosional: string | null
          tahfidz: string | null
          tahsin: string | null
          teacher_email: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          attendance_status?: string | null
          bahasa?: string | null
          created_at?: string | null
          date?: string | null
          enrollment_id?: string | null
          id?: string | null
          kemandirian?: string | null
          kognisi?: string | null
          meeting_number?: number | null
          motorik_halus?: string | null
          motorik_kasar?: string | null
          session_date?: string | null
          sosial_emosional?: string | null
          tahfidz?: string | null
          tahsin?: string | null
          teacher_email?: string | null
          updated_at?: string | null
        }
        Update: {
          attendance_status?: string | null
          bahasa?: string | null
          created_at?: string | null
          date?: string | null
          enrollment_id?: string | null
          id?: string | null
          kemandirian?: string | null
          kognisi?: string | null
          meeting_number?: number | null
          motorik_halus?: string | null
          motorik_kasar?: string | null
          session_date?: string | null
          sosial_emosional?: string | null
          tahfidz?: string | null
          tahsin?: string | null
          teacher_email?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_checkinout_20260703: {
        Row: {
          created_at: string | null
          enrollment_id: string | null
          event_time: string | null
          event_type: string | null
          id: string | null
          meeting_number: number | null
          photo_storage: string | null
          photo_url: string | null
          program_id: string | null
          session_date: string | null
          student_id: string | null
          teacher_email: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          enrollment_id?: string | null
          event_time?: string | null
          event_type?: string | null
          id?: string | null
          meeting_number?: number | null
          photo_storage?: string | null
          photo_url?: string | null
          program_id?: string | null
          session_date?: string | null
          student_id?: string | null
          teacher_email?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          enrollment_id?: string | null
          event_time?: string | null
          event_type?: string | null
          id?: string | null
          meeting_number?: number | null
          photo_storage?: string | null
          photo_url?: string | null
          program_id?: string | null
          session_date?: string | null
          student_id?: string | null
          teacher_email?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_enrollments_20260703: {
        Row: {
          created_at: string | null
          id: string | null
          program_id: string | null
          student_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string | null
          program_id?: string | null
          student_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string | null
          program_id?: string | null
          student_id?: string | null
        }
        Relationships: []
      }
      backup_final_reports_20260703: {
        Row: {
          content: string | null
          field_key: string | null
          id: string | null
          student_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          field_key?: string | null
          id?: string | null
          student_id?: string | null
          updated_at?: string | null
        }
        Update: {
          content?: string | null
          field_key?: string | null
          id?: string | null
          student_id?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_students_20260703: {
        Row: {
          created_at: string | null
          id: string | null
          name: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string | null
          name?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string | null
          name?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      banners: {
        Row: {
          active: boolean
          created_at: string
          expiry_date: string | null
          id: string
          image: string
          subtitle: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          expiry_date?: string | null
          id?: string
          image: string
          subtitle?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          expiry_date?: string | null
          id?: string
          image?: string
          subtitle?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      billing_notice_assignments: {
        Row: {
          created_at: string
          email_reminder_enabled: boolean
          email_reminder_sent_at: string | null
          generated_order_id: string | null
          id: string
          notice_id: string
          order_id: string
          paid_at: string | null
          payment_method: string | null
          payment_status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email_reminder_enabled?: boolean
          email_reminder_sent_at?: string | null
          generated_order_id?: string | null
          id?: string
          notice_id: string
          order_id: string
          paid_at?: string | null
          payment_method?: string | null
          payment_status?: string
        }
        Update: {
          created_at?: string
          email_reminder_enabled?: boolean
          email_reminder_sent_at?: string | null
          generated_order_id?: string | null
          id?: string
          notice_id?: string
          order_id?: string
          paid_at?: string | null
          payment_method?: string | null
          payment_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "billing_notice_assignments_notice_id_fkey"
            columns: ["notice_id"]
            isOneToOne: false
            referencedRelation: "billing_notices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "billing_notice_assignments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      billing_notices: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          description: string | null
          due_at: string | null
          due_date: string
          id: string
          send_at: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string
          created_by?: string | null
          description?: string | null
          due_at?: string | null
          due_date: string
          id?: string
          send_at?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          description?: string | null
          due_at?: string | null
          due_date?: string
          id?: string
          send_at?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      billing_reminder_logs: {
        Row: {
          assignment_id: string | null
          created_at: string
          error_message: string | null
          id: string
          notice_id: string | null
          order_id: string | null
          recipient_email: string | null
          sent_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          assignment_id?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          notice_id?: string | null
          order_id?: string | null
          recipient_email?: string | null
          sent_at?: string
          status?: string
        }
        Update: {
          assignment_id?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          notice_id?: string | null
          order_id?: string | null
          recipient_email?: string | null
          sent_at?: string
          status?: string
        }
        Relationships: []
      }
      blogs: {
        Row: {
          author: string
          category: string
          content: string
          created_at: string
          date: string
          expiry_date: string | null
          id: string
          image: string
          is_ai_content: boolean
          is_parent_reference: boolean
          meta_description: string | null
          published: boolean
          slug: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author: string
          category: string
          content: string
          created_at?: string
          date: string
          expiry_date?: string | null
          id: string
          image: string
          is_ai_content?: boolean
          is_parent_reference?: boolean
          meta_description?: string | null
          published?: boolean
          slug?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          author?: string
          category?: string
          content?: string
          created_at?: string
          date?: string
          expiry_date?: string | null
          id?: string
          image?: string
          is_ai_content?: boolean
          is_parent_reference?: boolean
          meta_description?: string | null
          published?: boolean
          slug?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      capital_inflows: {
        Row: {
          amount: number
          created_at: string
          date: string
          detail: string
          from_fund_source_id: string | null
          fund_source_id: string | null
          id: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string
          date?: string
          detail: string
          from_fund_source_id?: string | null
          fund_source_id?: string | null
          id?: string
          type?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          date?: string
          detail?: string
          from_fund_source_id?: string | null
          fund_source_id?: string | null
          id?: string
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "capital_inflows_from_fund_source_id_fkey"
            columns: ["from_fund_source_id"]
            isOneToOne: false
            referencedRelation: "expense_fund_sources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "capital_inflows_fund_source_id_fkey"
            columns: ["fund_source_id"]
            isOneToOne: false
            referencedRelation: "expense_fund_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          bg_color: string
          created_at: string | null
          description: string
          id: string
          image: string
          order_num: number
          slug: string
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          bg_color?: string
          created_at?: string | null
          description?: string
          id?: string
          image: string
          order_num?: number
          slug: string
          title: string
          updated_at?: string | null
        }
        Update: {
          bg_color?: string
          created_at?: string | null
          description?: string
          id?: string
          image?: string
          order_num?: number
          slug?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      class_materials: {
        Row: {
          created_at: string
          detail: string
          id: string
          link: string
          program_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          detail?: string
          id?: string
          link?: string
          program_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          detail?: string
          id?: string
          link?: string
          program_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_materials_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "class_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      class_programs: {
        Row: {
          created_at: string | null
          end_date: string
          id: string
          name: string
          num_meetings: number
          source_product_names: string[]
          start_date: string
          students_hidden: boolean
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          end_date: string
          id?: string
          name: string
          num_meetings?: number
          source_product_names?: string[]
          start_date: string
          students_hidden?: boolean
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          end_date?: string
          id?: string
          name?: string
          num_meetings?: number
          source_product_names?: string[]
          start_date?: string
          students_hidden?: boolean
          updated_at?: string | null
        }
        Relationships: []
      }
      collaborators: {
        Row: {
          created_at: string
          id: string
          logo: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          logo: string
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          logo?: string
          name?: string
        }
        Relationships: []
      }
      cron_secrets: {
        Row: {
          created_at: string
          name: string
          secret: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          name: string
          secret: string
        }
        Update: {
          created_at?: string
          name?: string
          secret?: string
        }
        Relationships: []
      }
      expense_categories: {
        Row: {
          created_at: string
          id: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      expense_fund_sources: {
        Row: {
          created_at: string
          id: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      expense_share_links: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          is_active: boolean
          token: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          token?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          token?: string
          updated_at?: string
        }
        Relationships: []
      }
      expenses: {
        Row: {
          amount: number
          category_id: string | null
          check_notes: string | null
          created_at: string
          date: string
          description: string
          discount: number
          fund_source_id: string | null
          id: string
          is_checked: boolean
          order_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          category_id?: string | null
          check_notes?: string | null
          created_at?: string
          date?: string
          description: string
          discount?: number
          fund_source_id?: string | null
          id?: string
          is_checked?: boolean
          order_id?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          category_id?: string | null
          check_notes?: string | null
          created_at?: string
          date?: string
          description?: string
          discount?: number
          fund_source_id?: string | null
          id?: string
          is_checked?: boolean
          order_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "expenses_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "expense_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_fund_source_id_fkey"
            columns: ["fund_source_id"]
            isOneToOne: false
            referencedRelation: "expense_fund_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      faqs: {
        Row: {
          answer_en: string
          answer_id: string
          category: string
          created_at: string
          id: string
          order_num: number
          question_en: string
          question_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answer_en: string
          answer_id: string
          category?: string
          created_at?: string
          id?: string
          order_num?: number
          question_en: string
          question_id: string
          updated_at?: string
        }
        Update: {
          answer_en?: string
          answer_id?: string
          category?: string
          created_at?: string
          id?: string
          order_num?: number
          question_en?: string
          question_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      order_items: {
        Row: {
          created_at: string | null
          id: string
          installment_plan_id: string | null
          installment_plan_name: string | null
          order_id: string
          product_id: string
          product_name: string
          product_price: number
          quantity: number
          session_id: string | null
          session_name: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          installment_plan_id?: string | null
          installment_plan_name?: string | null
          order_id: string
          product_id: string
          product_name: string
          product_price: number
          quantity: number
          session_id?: string | null
          session_name?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          installment_plan_id?: string | null
          installment_plan_name?: string | null
          order_id?: string
          product_id?: string
          product_name?: string
          product_price?: number
          quantity?: number
          session_id?: string | null
          session_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_payments: {
        Row: {
          amount: number
          created_at: string
          due_date: string | null
          evidence_url: string | null
          id: string
          last_reminder_sent_at: string | null
          notes: string | null
          order_id: string
          paid_at: string | null
          payment_number: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string
          due_date?: string | null
          evidence_url?: string | null
          id?: string
          last_reminder_sent_at?: string | null
          notes?: string | null
          order_id: string
          paid_at?: string | null
          payment_number: number
          status?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          due_date?: string | null
          evidence_url?: string | null
          id?: string
          last_reminder_sent_at?: string | null
          notes?: string | null
          order_id?: string
          paid_at?: string | null
          payment_number?: number
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_payments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          amount_paid: number
          child_age: string | null
          child_birthdate: string | null
          child_gender: string | null
          child_name: string | null
          created_at: string | null
          customer_address: string | null
          customer_email: string
          customer_name: string
          customer_phone: string
          discount_amount: number | null
          guardian_status: string | null
          id: string
          lookup_token: string | null
          notes: string | null
          order_alert_sent_at: string | null
          payment_confirmed: boolean
          payment_method: string
          payment_note: string | null
          promo_code: string | null
          promo_usage_counted: boolean
          status: string
          stock_deducted: boolean
          subtotal: number
          tax_amount: number
          total_amount: number
          transaction_date: string | null
          unique_code: number | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount_paid?: number
          child_age?: string | null
          child_birthdate?: string | null
          child_gender?: string | null
          child_name?: string | null
          created_at?: string | null
          customer_address?: string | null
          customer_email: string
          customer_name: string
          customer_phone: string
          discount_amount?: number | null
          guardian_status?: string | null
          id?: string
          lookup_token?: string | null
          notes?: string | null
          order_alert_sent_at?: string | null
          payment_confirmed?: boolean
          payment_method: string
          payment_note?: string | null
          promo_code?: string | null
          promo_usage_counted?: boolean
          status?: string
          stock_deducted?: boolean
          subtotal: number
          tax_amount: number
          total_amount: number
          transaction_date?: string | null
          unique_code?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          amount_paid?: number
          child_age?: string | null
          child_birthdate?: string | null
          child_gender?: string | null
          child_name?: string | null
          created_at?: string | null
          customer_address?: string | null
          customer_email?: string
          customer_name?: string
          customer_phone?: string
          discount_amount?: number | null
          guardian_status?: string | null
          id?: string
          lookup_token?: string | null
          notes?: string | null
          order_alert_sent_at?: string | null
          payment_confirmed?: boolean
          payment_method?: string
          payment_note?: string | null
          promo_code?: string | null
          promo_usage_counted?: boolean
          status?: string
          stock_deducted?: boolean
          subtotal?: number
          tax_amount?: number
          total_amount?: number
          transaction_date?: string | null
          unique_code?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      other_income: {
        Row: {
          amount: number
          created_at: string
          date: string
          description: string
          fund_source_id: string | null
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string
          date?: string
          description: string
          fund_source_id?: string | null
          id?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          date?: string
          description?: string
          fund_source_id?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "other_income_fund_source_id_fkey"
            columns: ["fund_source_id"]
            isOneToOne: false
            referencedRelation: "expense_fund_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      parent_documents: {
        Row: {
          created_at: string
          description: string | null
          file_name: string | null
          file_type: string
          file_url: string
          id: string
          recipient_emails: string[]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          file_name?: string | null
          file_type?: string
          file_url: string
          id?: string
          recipient_emails?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          file_name?: string | null
          file_type?: string
          file_url?: string
          id?: string
          recipient_emails?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      parent_message_reads: {
        Row: {
          id: string
          last_read_at: string
          thread_id: string
          user_email: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          last_read_at?: string
          thread_id: string
          user_email: string
        }
        Update: {
          id?: string
          last_read_at?: string
          thread_id?: string
          user_email?: string
        }
        Relationships: [
          {
            foreignKeyName: "parent_message_reads_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "parent_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      parent_message_replies: {
        Row: {
          body: string
          created_at: string
          id: string
          sender_email: string
          sender_name: string | null
          sender_role: string
          thread_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          sender_email: string
          sender_name?: string | null
          sender_role: string
          thread_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          sender_email?: string
          sender_name?: string | null
          sender_role?: string
          thread_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "parent_message_replies_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "parent_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      parent_messages: {
        Row: {
          body: string
          created_at: string
          id: string
          last_activity_at: string
          message_type: string
          parent_email: string
          parent_name: string | null
          parent_user_id: string | null
          recipient_teacher_email: string | null
          recipient_teacher_name: string | null
          subject: string
          topic: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          last_activity_at?: string
          message_type: string
          parent_email: string
          parent_name?: string | null
          parent_user_id?: string | null
          recipient_teacher_email?: string | null
          recipient_teacher_name?: string | null
          subject: string
          topic: string
          updated_at?: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          last_activity_at?: string
          message_type?: string
          parent_email?: string
          parent_name?: string | null
          parent_user_id?: string | null
          recipient_teacher_email?: string | null
          recipient_teacher_name?: string | null
          subject?: string
          topic?: string
          updated_at?: string
        }
        Relationships: []
      }
      payment_methods: {
        Row: {
          account_name: string
          account_number: string
          active: boolean
          bank_name: string
          created_at: string
          id: string
          image: string | null
          mdr_rate: number
          payment_steps: Json | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_name: string
          account_number: string
          active?: boolean
          bank_name: string
          created_at?: string
          id?: string
          image?: string | null
          mdr_rate?: number
          payment_steps?: Json | null
          updated_at?: string
        }
        Update: {
          account_name?: string
          account_number?: string
          active?: boolean
          bank_name?: string
          created_at?: string
          id?: string
          image?: string | null
          mdr_rate?: number
          payment_steps?: Json | null
          updated_at?: string
        }
        Relationships: []
      }
      product_installment_plans: {
        Row: {
          created_at: string
          id: string
          name: string
          num_payments: number
          order_num: number
          payment_amounts: NonNullable<Json>
          product_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          num_payments?: number
          order_num?: number
          payment_amounts?: NonNullable<Json>
          product_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          num_payments?: number
          order_num?: number
          payment_amounts?: NonNullable<Json>
          product_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_installment_plans_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_sessions: {
        Row: {
          created_at: string
          id: string
          is_sold_out: boolean
          name: string
          order_num: number
          product_id: string
          stock: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_sold_out?: boolean
          name: string
          order_num?: number
          product_id: string
          stock?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_sold_out?: boolean
          name?: string
          order_num?: number
          product_id?: string
          stock?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_sessions_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_variants: {
        Row: {
          created_at: string
          id: string
          is_sold_out: boolean
          name: string
          order_num: number
          price: number
          price_divisions: NonNullable<Json>
          product_id: string
          quota_limit: number | null
          quota_sold: number
          stock: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_sold_out?: boolean
          name: string
          order_num?: number
          price: number
          price_divisions?: NonNullable<Json>
          product_id: string
          quota_limit?: number | null
          quota_sold?: number
          stock?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_sold_out?: boolean
          name?: string
          order_num?: number
          price?: number
          price_divisions?: NonNullable<Json>
          product_id?: string
          quota_limit?: number | null
          quota_sold?: number
          stock?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          active_from: string | null
          active_until: string | null
          admission_date: string | null
          category: string
          created_at: string | null
          description: string
          first_payment: number
          hide_full_payment: boolean
          id: string
          image: string
          installment: number
          installment_months: number
          is_hidden: boolean
          is_sold_out: boolean
          is_unlisted: boolean
          media: Json | null
          name: string
          payment_reminders_enabled: boolean
          price: number
          product_id: string
          schedule: Json | null
          stock: number
          tax: number
          updated_at: string | null
          use_sessions: boolean
        }
        ComputedFields: never
        Insert: {
          active_from?: string | null
          active_until?: string | null
          admission_date?: string | null
          category: string
          created_at?: string | null
          description: string
          first_payment?: number
          hide_full_payment?: boolean
          id?: string
          image: string
          installment?: number
          installment_months?: number
          is_hidden?: boolean
          is_sold_out?: boolean
          is_unlisted?: boolean
          media?: Json | null
          name: string
          payment_reminders_enabled?: boolean
          price: number
          product_id: string
          schedule?: Json | null
          stock?: number
          tax?: number
          updated_at?: string | null
          use_sessions?: boolean
        }
        Update: {
          active_from?: string | null
          active_until?: string | null
          admission_date?: string | null
          category?: string
          created_at?: string | null
          description?: string
          first_payment?: number
          hide_full_payment?: boolean
          id?: string
          image?: string
          installment?: number
          installment_months?: number
          is_hidden?: boolean
          is_sold_out?: boolean
          is_unlisted?: boolean
          media?: Json | null
          name?: string
          payment_reminders_enabled?: boolean
          price?: number
          product_id?: string
          schedule?: Json | null
          stock?: number
          tax?: number
          updated_at?: string | null
          use_sessions?: boolean
        }
        Relationships: []
      }
      program_session_dates: {
        Row: {
          created_at: string
          id: string
          program_id: string
          session_date: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          program_id: string
          session_date: string
        }
        Update: {
          created_at?: string
          id?: string
          program_id?: string
          session_date?: string
        }
        Relationships: []
      }
      promo_codes: {
        Row: {
          applicable_category_slugs: string[] | null
          applicable_product_ids: string[] | null
          applies_to: string
          code: string
          created_at: string | null
          description: string | null
          discount_amount: number
          discount_percentage: number
          discount_type: string
          id: string
          is_active: boolean | null
          updated_at: string | null
          usage_count: number
          usage_limit: number | null
          valid_from: string | null
          valid_until: string | null
        }
        ComputedFields: never
        Insert: {
          applicable_category_slugs?: string[] | null
          applicable_product_ids?: string[] | null
          applies_to?: string
          code: string
          created_at?: string | null
          description?: string | null
          discount_amount?: number
          discount_percentage?: number
          discount_type?: string
          id?: string
          is_active?: boolean | null
          updated_at?: string | null
          usage_count?: number
          usage_limit?: number | null
          valid_from?: string | null
          valid_until?: string | null
        }
        Update: {
          applicable_category_slugs?: string[] | null
          applicable_product_ids?: string[] | null
          applies_to?: string
          code?: string
          created_at?: string | null
          description?: string | null
          discount_amount?: number
          discount_percentage?: number
          discount_type?: string
          id?: string
          is_active?: boolean | null
          updated_at?: string | null
          usage_count?: number
          usage_limit?: number | null
          valid_from?: string | null
          valid_until?: string | null
        }
        Relationships: []
      }
      student_attendance: {
        Row: {
          attendance_status: string
          bahasa: string | null
          created_at: string | null
          date: string
          enrollment_id: string
          id: string
          kemandirian: string | null
          kognisi: string | null
          meeting_number: number
          motorik_halus: string | null
          motorik_kasar: string | null
          session_date: string | null
          sosial_emosional: string | null
          tahfidz: string | null
          tahsin: string | null
          teacher_email: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          attendance_status?: string
          bahasa?: string | null
          created_at?: string | null
          date?: string
          enrollment_id: string
          id?: string
          kemandirian?: string | null
          kognisi?: string | null
          meeting_number: number
          motorik_halus?: string | null
          motorik_kasar?: string | null
          session_date?: string | null
          sosial_emosional?: string | null
          tahfidz?: string | null
          tahsin?: string | null
          teacher_email: string
          updated_at?: string | null
        }
        Update: {
          attendance_status?: string
          bahasa?: string | null
          created_at?: string | null
          date?: string
          enrollment_id?: string
          id?: string
          kemandirian?: string | null
          kognisi?: string | null
          meeting_number?: number
          motorik_halus?: string | null
          motorik_kasar?: string | null
          session_date?: string | null
          sosial_emosional?: string | null
          tahfidz?: string | null
          tahsin?: string | null
          teacher_email?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "student_attendance_enrollment_id_fkey"
            columns: ["enrollment_id"]
            isOneToOne: false
            referencedRelation: "student_enrollments"
            referencedColumns: ["id"]
          },
        ]
      }
      student_checkinout: {
        Row: {
          created_at: string
          enrollment_id: string
          event_time: string
          event_type: string
          id: string
          meeting_number: number
          photo_storage: string | null
          photo_url: string | null
          program_id: string
          session_date: string | null
          student_id: string
          teacher_email: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          enrollment_id: string
          event_time?: string
          event_type: string
          id?: string
          meeting_number: number
          photo_storage?: string | null
          photo_url?: string | null
          program_id: string
          session_date?: string | null
          student_id: string
          teacher_email: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          enrollment_id?: string
          event_time?: string
          event_type?: string
          id?: string
          meeting_number?: number
          photo_storage?: string | null
          photo_url?: string | null
          program_id?: string
          session_date?: string | null
          student_id?: string
          teacher_email?: string
          updated_at?: string
        }
        Relationships: []
      }
      student_enrollments: {
        Row: {
          created_at: string | null
          id: string
          program_id: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          program_id: string
          student_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          program_id?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_enrollments_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "class_programs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_enrollments_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      student_final_reports: {
        Row: {
          content: string
          field_key: string
          id: string
          student_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          field_key: string
          id?: string
          student_id: string
          updated_at?: string
        }
        Update: {
          content?: string
          field_key?: string
          id?: string
          student_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_final_reports_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      student_report_assets: {
        Row: {
          created_at: string
          id: string
          image_url: string
          page_key: string | null
          program_id: string | null
          scope: string
          student_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          image_url: string
          page_key?: string | null
          program_id?: string | null
          scope: string
          student_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string
          page_key?: string | null
          program_id?: string | null
          scope?: string
          student_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_report_assets_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "class_programs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "student_report_assets_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      students: {
        Row: {
          created_at: string | null
          id: string
          name: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          name: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      teacher_attendance: {
        Row: {
          arrival_time: string | null
          created_at: string | null
          date: string
          evidence_url: string | null
          id: string
          leave_time: string | null
          remarks: string | null
          sessions: string[] | null
          teacher_email: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          arrival_time?: string | null
          created_at?: string | null
          date?: string
          evidence_url?: string | null
          id?: string
          leave_time?: string | null
          remarks?: string | null
          sessions?: string[] | null
          teacher_email: string
          updated_at?: string | null
        }
        Update: {
          arrival_time?: string | null
          created_at?: string | null
          date?: string
          evidence_url?: string | null
          id?: string
          leave_time?: string | null
          remarks?: string | null
          sessions?: string[] | null
          teacher_email?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      teacher_leaves: {
        Row: {
          created_at: string | null
          end_date: string
          id: string
          remarks: string | null
          start_date: string
          status: string
          teacher_email: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          end_date: string
          id?: string
          remarks?: string | null
          start_date: string
          status?: string
          teacher_email: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          end_date?: string
          id?: string
          remarks?: string | null
          start_date?: string
          status?: string
          teacher_email?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      teacher_settings: {
        Row: {
          created_at: string | null
          google_drive_folder: string | null
          id: string
          teacher_email: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          google_drive_folder?: string | null
          id?: string
          teacher_email: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          google_drive_folder?: string | null
          id?: string
          teacher_email?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      testimonials: {
        Row: {
          active: boolean
          avatar: string | null
          created_at: string
          id: string
          name: string
          order_num: number
          rating: number
          text: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          avatar?: string | null
          created_at?: string
          id?: string
          name: string
          order_num?: number
          rating?: number
          text: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          avatar?: string | null
          created_at?: string
          id?: string
          name?: string
          order_num?: number
          rating?: number
          text?: string
          updated_at?: string
        }
        Relationships: []
      }
      users: {
        Row: {
          address: string | null
          created_at: string | null
          email: string
          id: string
          name: string
          phone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          created_at?: string | null
          email: string
          id?: string
          name: string
          phone?: string | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string | null
          email?: string
          id?: string
          name?: string
          phone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      website_copy: {
        Row: {
          content: NonNullable<Json>
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content?: NonNullable<Json>
          id?: string
          updated_at?: string
        }
        Update: {
          content?: NonNullable<Json>
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      _create_mdr_expense_for_order_impl: {
        Args: { p_order_id: string }
        Returns: boolean
      }
      _deduct_stock_for_order_impl: {
        Args: { p_order_id: string }
        Returns: boolean
      }
      _restore_stock_for_order_impl: {
        Args: { p_order_id: string }
        Returns: boolean
      }
      _setup_order_payments_for_order_impl: {
        Args: { p_order_id: string }
        Returns: boolean
      }
      add_expense_via_share: {
        Args: {
          p_amount: number
          p_category_id?: string
          p_date?: string
          p_description: string
          p_discount?: number
          p_fund_source_id?: string
          p_token: string
        }
        Returns: string
      }
      add_program_session_date: {
        Args: { p_program_id: string; p_session_date: string }
        Returns: string
      }
      assign_order_unique_code: {
        Args: { p_order_id: string }
        Returns: number
      }
      auto_cancel_stale_orders: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      auto_enroll_order_to_active_programs: {
        Args: { p_order_id: string }
        Returns: number
      }
      can_access_parent_portal: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      can_access_student_menu: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      can_finalize_checkout_order: {
        Args: { p_order_id: string }
        Returns: boolean
      }
      can_insert_order_item: { Args: { p_order_id: string }; Returns: boolean }
      can_insert_order_payment: {
        Args: { p_order_id: string }
        Returns: boolean
      }
      can_manage_parent_documents: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      can_view_checkin_photo: { Args: { p_name: string }; Returns: boolean }
      can_view_financials: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      create_mdr_expense_for_order: {
        Args: { p_order_id: string }
        Returns: boolean
      }
      deduct_stock_for_order: { Args: { p_order_id: string }; Returns: boolean }
      ensure_program_session_date: {
        Args: { p_program_id: string; p_session_date: string }
        Returns: string
      }
      ensure_student_from_child_name: {
        Args: { p_child_name: string }
        Returns: string
      }
      get_active_expense_share_link: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          is_active: boolean
          token: string
        }[]
      }
      get_admin_payment_methods: {
        Args: Record<PropertyKey, never>
        Returns: {
          account_name: string
          account_number: string
          active: boolean
          bank_name: string
          created_at: string
          id: string
          image: string | null
          mdr_rate: number
          payment_steps: Json | null
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "payment_methods"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_expense_share_data: { Args: { p_token: string }; Returns: Json }
      get_my_child_attendance: {
        Args: Record<PropertyKey, never>
        Returns: {
          attendance_date: string
          attendance_status: string
          event_time: string
          event_type: string
          meeting_number: number
          photo_url: string
          program_id: string
          program_name: string
          record_id: string
          record_kind: string
          session_date: string
          student_id: string
          student_name: string
          teacher_email: string
        }[]
      }
      get_order_by_token: {
        Args: { p_order_id: string; p_token: string }
        Returns: {
          created_at: string
          customer_address: string
          customer_email: string
          customer_name: string
          customer_phone: string
          discount_amount: number
          id: string
          lookup_token: string
          notes: string
          payment_method: string
          promo_code: string
          status: string
          stock_deducted: boolean
          subtotal: number
          tax_amount: number
          total_amount: number
          unique_code: number
          updated_at: string
          user_id: string
        }[]
      }
      get_order_items_by_token: {
        Args: { p_order_id: string; p_token: string }
        Returns: {
          created_at: string
          id: string
          order_id: string
          product_id: string
          product_name: string
          product_price: number
          quantity: number
        }[]
      }
      get_order_lookup_token: { Args: { p_order_id: string }; Returns: string }
      get_order_payments_by_token: {
        Args: { p_order_id: string; p_token: string }
        Returns: {
          amount: number
          created_at: string
          id: string
          notes: string
          order_id: string
          paid_at: string
          payment_number: number
          status: string
        }[]
      }
      get_session_number: {
        Args: { p_program_id: string; p_session_date: string }
        Returns: number
      }
      get_storage_usage: {
        Args: Record<PropertyKey, never>
        Returns: {
          bucket_id: string
          file_count: number
          total_bytes: number
        }[]
      }
      get_teacher_display_names: {
        Args: { emails: string[] }
        Returns: {
          email: string
          name: string
        }[]
      }
      increment_promo_usage: {
        Args: { expected_count: number; promo_id: string }
        Returns: boolean
      }
      increment_promo_usage_by_code: {
        Args: { promo_code_value: string }
        Returns: boolean
      }
      increment_promo_usage_for_order: {
        Args: { p_order_id: string }
        Returns: boolean
      }
      is_admin_account: { Args: { email: string }; Returns: boolean }
      is_admin_account_ci: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      is_admin_user: { Args: { user_id: string }; Returns: boolean }
      is_class_super: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_division_order_item: {
        Args: { p_product_id: string }
        Returns: boolean
      }
      is_non_teacher_admin: { Args: { email: string }; Returns: boolean }
      is_product_deleter: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_product_manager: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_super_admin: { Args: { email: string }; Returns: boolean }
      is_valid_expense_share_token: {
        Args: { p_token: string }
        Returns: boolean
      }
      list_parent_document_recipients: {
        Args: Record<PropertyKey, never>
        Returns: {
          child_names: string
          email: string
          name: string
        }[]
      }
      list_teacher_recipients: {
        Args: Record<PropertyKey, never>
        Returns: {
          email: string
          name: string
        }[]
      }
      normalize_student_program_text: {
        Args: { p_text: string }
        Returns: string
      }
      order_item_promo_eligible: {
        Args: {
          p_applies_to: string
          p_category: string
          p_category_slugs: string[]
          p_product_id: string
          p_product_ids: string[]
        }
        Returns: boolean
      }
      program_matches_product_names: {
        Args: { p_product_name: string; p_source_product_names: string[] }
        Returns: boolean
      }
      regenerate_expense_share_link: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      rename_student: {
        Args: { p_new_name: string; p_student_id: string }
        Returns: boolean
      }
      restore_stock_for_order: {
        Args: { p_order_id: string }
        Returns: boolean
      }
      revoke_expense_share_link: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      setup_order_payments_for_order: {
        Args: { p_order_id: string }
        Returns: boolean
      }
      sync_program_enrollments: {
        Args: { p_program_id: string; p_source_product_names?: string[] }
        Returns: number
      }
      validate_promo_code: {
        Args: { code_input: string }
        Returns: {
          applicable_category_slugs: string[]
          applicable_product_ids: string[]
          applies_to: string
          code: string
          discount_amount: number
          discount_percentage: number
          discount_type: string
          id: string
          is_valid: boolean
        }[]
      }
    }
    Enums: {
      admin_role:
        | "super_admin"
        | "orders_manager"
        | "order_staff"
        | "content_manager"
        | "content_staff"
        | "teacher"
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
      admin_role: [
        "super_admin",
        "orders_manager",
        "order_staff",
        "content_manager",
        "content_staff",
        "teacher",
      ],
    },
  },
} as const
