"use client";

import { CheckCircle2, Lightbulb, MessageSquare, Reply, Share2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { createEvaluation, EvaluationType } from "@/app/actions/evaluations";
import { useState } from "react";

interface PostCardProps {
  post: {
    id: string;
    content: string;
    created_at: string;
    user_id: string;
    users?: {
      trust_id: string;
      rank: string;
    } | null;
    ai_score_accuracy?: number;
    ai_score_constructiveness?: number;
    // For backward compatibility or mock data
    trust_id?: string;
    rank?: string;
    evaluations?: {
      correct: number;
      useful: number;
      constructive: number;
    };
  };
}

function formatTimeDistance(date: Date) {
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return "たった今";
  
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes}分前`;
  
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}時間前`;
  
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 30) return `${diffInDays}日前`;
  
  return date.toLocaleDateString("ja-JP");
}

export function PostCard({ post }: PostCardProps) {
  const [isEvaluating, setIsEvaluating] = useState<string | null>(null);
  
  const trustId = post.users?.trust_id || post.trust_id || "Unknown";
  const rank = (post.users?.rank || post.rank || "D") as "S" | "A" | "B" | "C" | "D";
  
  const rankColors: Record<string, string> = {
    S: "bg-emerald-50 text-emerald-600 ring-emerald-500/20",
    A: "bg-blue-50 text-blue-600 ring-blue-500/20",
    B: "bg-slate-50 text-slate-600 ring-slate-500/20",
    C: "bg-orange-50 text-orange-600 ring-orange-500/20",
    D: "bg-red-50 text-red-600 ring-red-500/20",
  };

  const evaluations = post.evaluations || {
    correct: 0,
    useful: 0,
    constructive: 0,
  };

  const handleEvaluate = async (type: EvaluationType) => {
    setIsEvaluating(type);
    try {
      const result = await createEvaluation(post.id, type);
      if (!result.success) {
        alert(result.error);
      }
    } catch (error) {
      alert("評価に失敗しました");
    } finally {
      setIsEvaluating(null);
    }
  };

  return (
    <article className="group p-6 bg-white border border-slate-200/60 rounded-2xl hover:border-slate-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 border border-slate-200/50 flex items-center justify-center text-slate-400 font-bold text-xs shadow-sm">
          {trustId.substring(0, 2).toUpperCase()}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-900 text-sm tracking-tight">{trustId}</span>
            <span className={cn(
              "text-[10px] font-bold px-2 py-0.5 rounded-md ring-1 ring-inset",
              rankColors[rank] || rankColors.D
            )}>
              Rank {rank}
            </span>
          </div>
          <span className="text-slate-400 text-[11px] font-medium">
            {formatTimeDistance(new Date(post.created_at))}
          </span>
        </div>
      </div>

      <p className="text-slate-700 text-[15px] leading-relaxed mb-6 whitespace-pre-wrap font-medium">
        {post.content}
      </p>

      <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
        {[
          { icon: CheckCircle2, label: "正確", type: 'Correct' as EvaluationType, count: evaluations.correct, color: "text-emerald-500", bg: "hover:bg-emerald-50" },
          { icon: Lightbulb, label: "有益", type: 'Useful' as EvaluationType, count: evaluations.useful, color: "text-amber-500", bg: "hover:bg-amber-50" },
          { icon: MessageSquare, label: "建設的", type: 'Constructive' as EvaluationType, count: evaluations.constructive, color: "text-blue-500", bg: "hover:bg-blue-50" },
        ].map((item) => (
          <button
            key={item.label}
            onClick={() => handleEvaluate(item.type)}
            disabled={!!isEvaluating}
            className={cn(
              "flex items-center gap-2 px-3.5 py-2 rounded-xl transition-all text-slate-600 text-[13px] font-semibold border border-transparent",
              item.bg,
              "hover:border-slate-100 active:scale-95 disabled:opacity-50"
            )}
          >
            {isEvaluating === item.type ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <item.icon className={cn("h-4 w-4", item.color)} />
            )}
            <span>{item.label}</span>
            <span className="text-slate-400 font-medium ml-0.5">{item.count}</span>
          </button>
        ))}
        
        <div className="flex items-center gap-1 ml-auto">
          <button className="p-2.5 text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-all active:scale-90">
            <Reply className="h-5 w-5" />
          </button>
          <button className="p-2.5 text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-all active:scale-90">
            <Share2 className="h-5 w-5" />
          </button>
        </div>
      </div>
    </article>
  );
}


