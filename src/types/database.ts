export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      goals: {
        Row: {
          id: string
          user_id: string
          title: string
          description: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          description?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          description?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      tasks: {
        Row: {
          id: string
          goal_id: string
          user_id: string
          title: string
          completed: boolean
          created_at: string
          updated_at: string
          due_day: number | null
          overdue_count: number | null
        }
        Insert: {
          id?: string
          goal_id: string
          user_id: string
          title: string
          completed?: boolean
          created_at?: string
          updated_at?: string
          due_day?: number | null
          overdue_count?: number | null
        }
        Update: {
          id?: string
          goal_id?: string
          user_id?: string
          title?: string
          completed?: boolean
          created_at?: string
          updated_at?: string
          due_day?: number | null
          overdue_count?: number | null
        }
      }
    }
  }
}
