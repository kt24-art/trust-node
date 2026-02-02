'use client'

import { ArrowRight, Loader2 } from "lucide-react";
import { useState } from "react";
import { joinCommunity } from "@/app/actions/communities";

export function JoinCommunityButton({ communityId, isLocked, isJoined }: { communityId: string, isLocked: boolean, isJoined: boolean }) {
  const [isPending, setIsPending] = useState(false);

  if (isLocked) {
    return (
      <div className="w-full text-center py-3 px-4 border border-slate-200 rounded-2xl bg-slate-50 text-slate-400 text-xs font-bold tracking-wide uppercase">
        Locked
      </div>
    );
  }

  if (isJoined) {
    return (
      <div className="w-full text-center py-3 px-4 border border-emerald-100 rounded-2xl bg-emerald-50 text-emerald-600 text-xs font-bold tracking-wide uppercase">
        Joined
      </div>
    );
  }

  const handleJoin = async () => {
    setIsPending(true);
    try {
      const result = await joinCommunity(communityId);
      if (!result.success) {
        alert(result.error);
      }
    } catch (error) {
      alert("参加に失敗しました");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <button 
      onClick={handleJoin}
      disabled={isPending}
      className="w-full flex items-center justify-center gap-2 bg-slate-900 text-white py-3.5 rounded-2xl text-sm font-bold hover:bg-slate-800 transition-all shadow-sm hover:shadow-lg hover:shadow-slate-900/10 active:scale-[0.98] disabled:opacity-50"
    >
      {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Join Community"}
      <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
    </button>
  );
}

