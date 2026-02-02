'use client'

import { useTransition, useState } from 'react'
import { createPost } from '@/app/actions/posts'
import { useRouter } from 'next/navigation'

export function PostForm() {
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    
    const formData = new FormData(e.currentTarget)
    const form = e.currentTarget

    startTransition(async () => {
      try {
        const result = await createPost(formData)

        if (result.success) {
          form.reset()
          router.refresh()
        } else {
          setError(result.error || '操作に失敗しました')
        }
      } catch (err) {
        setError('予期しないエラーが発生しました')
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-white p-8 rounded-[2rem] border border-slate-200/60 shadow-sm hover:shadow-md transition-all duration-300">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <div className="w-2 h-6 bg-slate-900 rounded-full" />
          新規投稿
        </h3>
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Post to TrustNode</span>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-[13px] font-bold animate-in fade-in slide-in-from-top-2">
          {error}
        </div>
      )}

      <div className="relative group">
        <textarea
          name="content"
          required
          placeholder="信頼を積み上げる知見を共有しましょう..."
          rows={4}
          className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:bg-white focus:border-slate-300 focus:ring-4 focus:ring-slate-900/5 transition-all outline-none resize-none text-[15px] font-medium text-slate-700 placeholder:text-slate-400"
          disabled={isPending}
        />
        <div className="absolute bottom-4 right-4 text-[10px] font-bold text-slate-300 group-focus-within:text-slate-400">
          Markdown Supported
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={isPending}
          className="flex items-center gap-2 px-8 py-3 bg-slate-900 text-white rounded-2xl hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-bold text-sm shadow-lg shadow-slate-900/10 active:scale-[0.98]"
        >
          {isPending ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              投稿中...
            </>
          ) : (
            '知見を公開する'
          )}
        </button>
      </div>
    </form>
  )
}

