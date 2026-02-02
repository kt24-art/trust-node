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
      users: {
        Row: {
          id: string
          clerk_user_id: string
          trust_id: string
          rank: string
          email: string | null
          full_name: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          clerk_user_id: string
          trust_id: string
          rank?: string
          email?: string | null
          full_name?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          clerk_user_id?: string
          trust_id?: string
          rank?: string
          email?: string | null
          full_name?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      posts: {
        Row: {
          id: string
          user_id: string
          content: string
          ai_score_accuracy: number
          ai_score_constructiveness: number
          ai_analysis_raw: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          content: string
          ai_score_accuracy?: number
          ai_score_constructiveness?: number
          ai_analysis_raw?: Json | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          content?: string
          ai_score_accuracy?: number
          ai_score_constructiveness?: number
          ai_analysis_raw?: Json | null
          created_at?: string
        }
      }
      evaluations: {
        Row: {
          id: string
          post_id: string
          user_id: string
          type: 'Correct' | 'Useful' | 'Constructive'
          created_at: string
        }
        Insert: {
          id?: string
          post_id: string
          user_id: string
          type: 'Correct' | 'Useful' | 'Constructive'
          created_at?: string
        }
        Update: {
          id?: string
          post_id?: string
          user_id?: string
          type?: 'Correct' | 'Useful' | 'Constructive'
          created_at?: string
        }
      }
      scores: {
        Row: {
          user_id: string
          total_score: number
          accuracy_points: number
          constructiveness_points: number
          reputation_points: number
          updated_at: string
        }
        Insert: {
          user_id: string
          total_score?: number
          accuracy_points?: number
          constructiveness_points?: number
          reputation_points?: number
          updated_at?: string
        }
        Update: {
          user_id?: string
          total_score?: number
          accuracy_points?: number
          constructiveness_points?: number
          reputation_points?: number
          updated_at?: string
        }
      }
      communities: {
        Row: {
          id: string
          name: string
          description: string | null
          required_score: number
          creator_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          required_score?: number
          creator_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          required_score?: number
          creator_id?: string | null
          created_at?: string
        }
      }
      community_members: {
        Row: {
          community_id: string
          user_id: string
          joined_at: string
        }
        Insert: {
          community_id: string
          user_id: string
          joined_at?: string
        }
        Update: {
          community_id?: string
          user_id?: string
          joined_at?: string
        }
      }
    }
  }
}

