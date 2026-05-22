export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string | null;
          full_name: string | null;
          company_name: string | null;
          user_type: string | null;
          plan: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email?: string | null;
          full_name?: string | null;
          company_name?: string | null;
          user_type?: string | null;
          plan?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: [];
      };
      debt_cases: {
        Row: {
          id: string;
          user_id: string;
          case_name: string | null;
          creditor: string | null;
          debt_type: string | null;
          original_amount: number | null;
          current_balance: number | null;
          monthly_payment: number | null;
          interest_rate: number | null;
          is_overdue: boolean;
          overdue_days: number;
          collateral_type: string | null;
          person_type: string | null;
          monthly_revenue: number | null;
          monthly_expenses: number | null;
          max_monthly_payment: number | null;
          goal: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          case_name?: string | null;
          creditor?: string | null;
          debt_type?: string | null;
          original_amount?: number | null;
          current_balance?: number | null;
          monthly_payment?: number | null;
          interest_rate?: number | null;
          is_overdue?: boolean;
          overdue_days?: number;
          collateral_type?: string | null;
          person_type?: string | null;
          monthly_revenue?: number | null;
          monthly_expenses?: number | null;
          max_monthly_payment?: number | null;
          goal?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["debt_cases"]["Insert"]>;
        Relationships: [];
      };
      ai_analyses: {
        Row: {
          id: string;
          user_id: string;
          debt_case_id: string | null;
          input_data: Json | null;
          ai_response: string | null;
          risk_level: string | null;
          recommended_strategy: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          debt_case_id?: string | null;
          input_data?: Json | null;
          ai_response?: string | null;
          risk_level?: string | null;
          recommended_strategy?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["ai_analyses"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "ai_analyses_debt_case_id_fkey";
            columns: ["debt_case_id"];
            isOneToOne: false;
            referencedRelation: "debt_cases";
            referencedColumns: ["id"];
          },
        ];
      };
      chat_messages: {
        Row: {
          id: string;
          user_id: string;
          debt_case_id: string | null;
          role: string;
          content: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          debt_case_id?: string | null;
          role: string;
          content: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["chat_messages"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "chat_messages_debt_case_id_fkey";
            columns: ["debt_case_id"];
            isOneToOne: false;
            referencedRelation: "debt_cases";
            referencedColumns: ["id"];
          },
        ];
      };
      usage_limits: {
        Row: {
          id: string;
          user_id: string;
          month: string;
          diagnosis_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          month: string;
          diagnosis_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["usage_limits"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: { [key: string]: never };
    Functions: {
      increment_diagnosis_usage: {
        Args: { p_month: string };
        Returns: number;
      };
    };
    Enums: { [key: string]: never };
    CompositeTypes: { [key: string]: never };
  };
}

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];
