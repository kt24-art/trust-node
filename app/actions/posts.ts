'use server'

import { auth } from '@clerk/nextjs/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { createServiceRoleClient } from '@/lib/supabase/service-role'
import { ensureSupabaseUser } from '@/lib/supabase/auth-helpers'
import { createClient } from '@/lib/supabase/server'

// バリデーションスキーマ
const createPostSchema = z.object({
  content: z.string().min(1, '内容は必須です'),
})

const updatePostSchema = createPostSchema.extend({
  // Add other fields if needed
})

// 投稿作成
export async function createPost(formData: FormData) {
  try {
    const { userId } = await auth()
    if (!userId) throw new Error('認証が必要です')

    // バリデーション
    const validated = createPostSchema.parse({
      content: formData.get('content'),
    })

    const supabase = createServiceRoleClient()
    const user = await ensureSupabaseUser()

    if (!user) throw new Error('ユーザーが見つかりません')

    const { data, error } = await supabase
      .from('posts')
      .insert({
        user_id: user.id,
        content: validated.content,
        // AI scores will be updated by a separate process or trigger ideally, or initially 0
      })
      .select()
      .single()

    if (error) throw error

    revalidatePath('/dashboard')
    return { success: true, data }
  } catch (error) {
    console.error('Create post error:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : '投稿の作成に失敗しました' 
    }
  }
}

// 投稿削除
export async function deletePost(postId: string) {
  try {
    const { userId } = await auth()
    if (!userId) throw new Error('認証が必要です')

    const supabase = await createClient()
    const { error } = await supabase
      .from('posts')
      .delete()
      .eq('id', postId)

    if (error) throw error

    revalidatePath('/dashboard')
    return { success: true }
  } catch (error) {
    console.error('Delete post error:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : '投稿の削除に失敗しました' 
    }
  }
}

