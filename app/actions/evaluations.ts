'use server'

import { auth } from '@clerk/nextjs/server'
import { revalidatePath } from 'next/cache'
import { createServiceRoleClient } from '@/lib/supabase/service-role'
import { ensureSupabaseUser } from '@/lib/supabase/auth-helpers'

export type EvaluationType = 'Correct' | 'Useful' | 'Constructive'

export async function createEvaluation(postId: string, type: EvaluationType) {
  try {
    const { userId: clerkUserId } = await auth()
    if (!clerkUserId) throw new Error('認証が必要です')

    const user = await ensureSupabaseUser()
    if (!user) throw new Error('ユーザーが見つかりません')

    const supabase = createServiceRoleClient()

    // 1. Get the post to find the author
    const { data: post, error: postError } = await supabase
      .from('posts')
      .select('user_id')
      .eq('id', postId)
      .single()

    if (postError || !post) throw new Error('投稿が見つかりません')

    // Prevent self-evaluation
    if (post.user_id === user.id) {
      throw new Error('自分の投稿は評価できません')
    }

    // 2. Insert evaluation
    const { error: evalError } = await supabase
      .from('evaluations')
      .insert({
        post_id: postId,
        user_id: user.id,
        type: type,
      })

    if (evalError) {
      if (evalError.code === '23505') {
        throw new Error('既に評価済みです')
      }
      throw evalError
    }

    // 3. Update scores for the author
    const scoreUpdate: any = {
      updated_at: new Date().toISOString(),
    }

    if (type === 'Correct') {
      scoreUpdate.accuracy_points = 10
      scoreUpdate.total_score = 10
    } else if (type === 'Useful') {
      scoreUpdate.reputation_points = 5
      scoreUpdate.total_score = 5
    } else if (type === 'Constructive') {
      scoreUpdate.constructiveness_points = 5
      scoreUpdate.total_score = 5
    }

    // Use RPC or a complex update to increment points
    // For simplicity, we use a raw query-like update or just fetch and update
    // But incrementing is safer. Since we don't have a specific RPC yet, we'll do a fetch-then-update
    // or better, use Supabase's increment feature if possible via JS client.
    // supabase.from('scores').update({ count: count + 1 }) is not atomic.
    // Actually, we can use the following trick for atomic increment in Supabase:
    // .update({ column: () => 'column + 1' }) is not supported in JS client directly.
    // We should use an RPC.

    // Let's check if we have an RPC for this. If not, I'll create one or just use a simple update for now.
    // Wait, I can't create RPCs via code. I'll use a transaction-like update.
    
    const { data: currentScore, error: fetchError } = await supabase
      .from('scores')
      .select('*')
      .eq('user_id', post.user_id)
      .single()

    if (fetchError && fetchError.code !== 'PGRST116') throw fetchError

    const newScore = {
      user_id: post.user_id,
      total_score: (currentScore?.total_score || 0) + (scoreUpdate.total_score || 0),
      accuracy_points: (currentScore?.accuracy_points || 0) + (scoreUpdate.accuracy_points || 0),
      reputation_points: (currentScore?.reputation_points || 0) + (scoreUpdate.reputation_points || 0),
      constructiveness_points: (currentScore?.constructiveness_points || 0) + (scoreUpdate.constructiveness_points || 0),
      updated_at: new Date().toISOString(),
    }

    const { error: scoreError } = await supabase
      .from('scores')
      .upsert(newScore)

    if (scoreError) throw scoreError

    revalidatePath('/')
    revalidatePath('/dashboard')
    
    return { success: true }
  } catch (error) {
    console.error('Evaluation error:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : '評価に失敗しました' 
    }
  }
}

