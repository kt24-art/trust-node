import { auth, currentUser } from '@clerk/nextjs/server'
import { createServiceRoleClient } from './service-role'

export async function getSupabaseUserByClerkId() {
  const { userId } = await auth()
  if (!userId) return null

  const supabase = createServiceRoleClient()
  const { data } = await supabase
    .from('users')
    .select('*')
    .eq('clerk_user_id', userId)
    .maybeSingle()

  return data ?? null
}

export async function ensureSupabaseUser() {
  const { userId } = await auth()
  if (!userId) return null

  const user = await currentUser()
  if (!user) return null

  const supabase = createServiceRoleClient()
  
  // Check if user exists first to preserve existing trust_id
  const { data: existingUser } = await supabase
    .from('users')
    .select('trust_id')
    .eq('clerk_user_id', userId)
    .maybeSingle()

  const trust_id = existingUser?.trust_id || `user_${Math.random().toString(36).substring(2, 10)}`

  const { data, error } = await supabase
    .from('users')
    .upsert(
      {
        clerk_user_id: userId,
        email: user.emailAddresses[0].emailAddress,
        full_name: `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || null,
        trust_id: trust_id,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'clerk_user_id' }
    )
    .select()
    .single()

  if (error) {
    console.error('Error syncing user to Supabase:', error)
    throw error
  }

  // Ensure scores record exists
  const { error: scoreError } = await supabase
    .from('scores')
    .upsert(
      {
        user_id: data.id,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    )

  if (scoreError) {
    console.error('Error ensuring score record:', scoreError)
    // We don't necessarily want to fail user sync if score fails, 
    // but it's better to keep them in sync.
  }
  
  return data
}

