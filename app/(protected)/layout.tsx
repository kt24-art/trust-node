import { PropsWithChildren } from 'react'
import { ensureSupabaseUser } from '@/lib/supabase/auth-helpers'
import { redirect } from 'next/navigation'
import { auth } from '@clerk/nextjs/server'

export default async function ProtectedLayout({ children }: PropsWithChildren) {
  const { userId } = await auth()
  
  if (!userId) {
    redirect('/sign-in')
  }

  try {
    await ensureSupabaseUser()
  } catch (error) {
    console.error('Failed to sync user:', error)
    // Continue anyway to allow navigation, or error page
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {children}
    </div>
  )
}

