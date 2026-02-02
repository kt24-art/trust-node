'use server'

import { auth } from '@clerk/nextjs/server'
import { revalidatePath } from 'next/cache'
import { createServiceRoleClient } from '@/lib/supabase/service-role'
import { ensureSupabaseUser } from '@/lib/supabase/auth-helpers'

export async function joinCommunity(communityId: string) {
  try {
    const { userId: clerkUserId } = await auth()
    if (!clerkUserId) throw new Error('認証が必要です')

    const user = await ensureSupabaseUser()
    if (!user) throw new Error('ユーザーが見つかりません')

    const supabase = createServiceRoleClient()

    // 1. Get community and check score requirement
    const { data: community, error: commError } = await supabase
      .from('communities')
      .select('*')
      .eq('id', communityId)
      .single()

    if (commError || !community) throw new Error('コミュニティが見つかりません')

    // Get user score
    const { data: score, error: scoreError } = await supabase
      .from('scores')
      .select('total_score')
      .eq('user_id', user.id)
      .single()

    const userTotalScore = score?.total_score || 0

    if (userTotalScore < community.required_score) {
      throw new Error(`スコアが不足しています（必要: ${community.required_score}, 現在: ${userTotalScore}）`)
    }

    // 2. Join community
    const { error: joinError } = await supabase
      .from('community_members')
      .insert({
        community_id: communityId,
        user_id: user.id,
      })

    if (joinError) {
      if (joinError.code === '23505') {
        throw new Error('既に参加しています')
      }
      throw joinError
    }

    revalidatePath('/communities')
    return { success: true }
  } catch (error) {
    console.error('Join community error:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : '参加に失敗しました' 
    }
  }
}

