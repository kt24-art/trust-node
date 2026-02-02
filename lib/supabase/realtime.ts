'use client'

import { useEffect, useRef } from 'react'
import { createClient } from './client'
import { RealtimeChannel } from '@supabase/supabase-js'

export function useRealtimeSubscription(
  table: string,
  onEvent: (payload: any) => void,
  event: 'INSERT' | 'UPDATE' | 'DELETE' | '*' = '*'
) {
  const channelRef = useRef<RealtimeChannel | null>(null)

  useEffect(() => {
    const supabase = createClient()

    const channel = supabase
      .channel(`public:${table}`)
      .on(
        'postgres_changes' as any,
        { event, schema: 'public', table },
        (payload: any) => {
          onEvent(payload)
        }
      )
      .subscribe()

    channelRef.current = channel

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current)
      }
    }
  }, [table, event, onEvent])
}

