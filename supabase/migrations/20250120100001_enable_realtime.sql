-- ============================================
-- Migration: Realtime Triggers
-- Purpose: posts テーブルのリアルタイム更新を有効化
-- ============================================

-- Realtime publication にテーブルを追加
alter publication supabase_realtime add table public.posts;
alter publication supabase_realtime add table public.evaluations;

-- 必要であれば broadcast trigger も設定できますが、
-- 基本的な postgres_changes 購読で十分な場合が多いです。
-- ここでは supabase_realtime パブリケーションへの追加のみを行います。

