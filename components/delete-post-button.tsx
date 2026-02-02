'use client'

import { useTransition, useState } from 'react'
import { deletePost } from '@/app/actions/posts'
import { useRouter } from 'next/navigation'
import { Trash2 } from 'lucide-react'

export function DeletePostButton({ 
  postId, 
}: { 
  postId: string
}) {
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  const handleDelete = () => {
    if (!confirm('本当に削除しますか？')) return

    startTransition(async () => {
      const result = await deletePost(postId)
      
      if (result.success) {
        router.refresh()
      } else {
        alert(result.error || '削除に失敗しました')
      }
    })
  }

  return (
    <button
      onClick={handleDelete}
      disabled={isPending}
      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
      title="削除"
    >
      <Trash2 className="w-4 h-4" />
    </button>
  )
}

