import { auth } from '@clerk/nextjs/server'
import { createClient } from '@/lib/supabase/server'
import { DeletePostButton } from './delete-post-button'

export async function PostsList() {
  const { userId } = await auth()
  if (!userId) return null

  const supabase = await createClient()
  
  // Get Supabase user ID from Clerk ID
  const { data: user } = await supabase
    .from('users')
    .select('id')
    .eq('clerk_user_id', userId)
    .single()

  if (!user) return (
    <div className="text-center py-10 text-slate-500">ユーザー情報が見つかりません。再読み込みしてください。</div>
  )

  const { data: posts } = await supabase
    .from('posts')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (!posts || posts.length === 0) {
    return (
      <div className="text-center py-16 bg-slate-50 rounded-lg border border-slate-200 border-dashed">
        <p className="text-slate-500">
          まだ投稿がありません
        </p>
      </div>
    )
  }

  return (
    <div className="grid gap-6">
      {posts.map((post) => (
        <article 
          key={post.id} 
          className="group bg-white border border-slate-200/60 rounded-3xl p-8 hover:border-slate-300 hover:shadow-[0_20px_40px_rgba(0,0,0,0.03)] transition-all duration-300"
        >
          <div className="flex items-start justify-between gap-6">
            <div className="flex-1 min-w-0 space-y-6">
              <p className="text-slate-700 text-[15px] leading-relaxed font-medium whitespace-pre-wrap">
                {post.content}
              </p>
              
              <div className="flex flex-wrap items-center gap-4 pt-6 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                  <span className="text-[11px] font-bold text-slate-400 tracking-tighter uppercase">
                    {new Date(post.created_at).toLocaleDateString('ja-JP', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                
                <div className="flex gap-3">
                  <div className="flex items-center gap-2 px-3 py-1 bg-emerald-50/50 rounded-full border border-emerald-100/50">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                    <span className="text-[10px] font-black text-emerald-600 tracking-wide uppercase">Accuracy {post.ai_score_accuracy?.toFixed(1) ?? '0.0'}</span>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1 bg-blue-50/50 rounded-full border border-blue-100/50">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                    <span className="text-[10px] font-black text-blue-600 tracking-wide uppercase">Constructive {post.ai_score_constructiveness?.toFixed(1) ?? '0.0'}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="opacity-0 group-hover:opacity-100 transition-opacity">
              <DeletePostButton postId={post.id} />
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}

