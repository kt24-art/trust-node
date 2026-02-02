"use client";

import { useState, useTransition } from "react";
import { Send, AlertTriangle, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { createPost } from "@/app/actions/posts";
import { useRouter } from "next/navigation";

export function PostInput() {
  const [content, setContent] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handlePost = async () => {
    if (!content.trim() || isPending) return;
    
    startTransition(async () => {
      const formData = new FormData();
      formData.append("content", content);
      
      try {
        const result = await createPost(formData);
        
        if (result.success) {
          setContent("");
          setSuggestion(null);
          router.refresh();
        } else {
          alert(result.error || "投稿に失敗しました");
        }
      } catch (err) {
        alert("予期せぬエラーが発生しました");
      }
    });
  };

  const handleAnalyze = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      setIsAnalyzing(false);
      setSuggestion("「〜だ」よりも「〜ではないでしょうか」とすることで、より建設的な印象になります。");
    }, 800);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200/60 rounded-2xl overflow-hidden focus-within:border-slate-300 focus-within:shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="信頼を積み上げる知見を共有しましょう..."
          className="w-full p-5 min-h-[140px] resize-none border-none focus:ring-0 text-[15px] text-slate-800 placeholder:text-slate-400 font-medium"
        />
        
        {suggestion && (
          <div className="mx-4 mb-4 p-4 bg-blue-50/50 border border-blue-100/50 rounded-xl flex items-start gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
            <Sparkles className="h-5 w-5 text-blue-500 mt-0.5" />
            <div className="flex-1">
              <p className="text-[11px] text-blue-600 font-bold uppercase tracking-wider mb-1">AI Recommendation</p>
              <p className="text-[13px] text-slate-700 leading-relaxed font-medium">{suggestion}</p>
            </div>
            <button 
              onClick={() => setSuggestion(null)}
              className="px-3 py-1.5 bg-white border border-blue-200 text-[12px] text-blue-600 font-bold rounded-lg hover:bg-blue-50 transition-colors shadow-sm active:scale-95"
            >
              適用する
            </button>
          </div>
        )}

        <div className="px-5 py-3 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={handleAnalyze}
              disabled={!content || isAnalyzing}
              className="flex items-center gap-2 px-3 py-2 text-[13px] font-bold text-slate-500 hover:text-slate-900 hover:bg-white rounded-xl disabled:opacity-50 transition-all border border-transparent hover:border-slate-200 active:scale-95"
            >
              <Sparkles className={cn("h-4 w-4 text-blue-500", isAnalyzing && "animate-spin")} />
              {isAnalyzing ? "解析中..." : "AI校閲"}
            </button>
            <div className="w-px h-4 bg-slate-200 mx-1" />
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-tighter">
              {content.length} characters
            </span>
          </div>
          
          <button
            onClick={handlePost}
            disabled={!content || isPending}
            className="flex items-center gap-2 bg-slate-900 text-white px-6 py-2.5 rounded-xl text-[13px] font-bold hover:bg-slate-800 disabled:opacity-50 transition-all active:scale-95 shadow-sm hover:shadow-lg hover:shadow-slate-900/10"
          >
            {isPending ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            {isPending ? "投稿中..." : "投稿する"}
          </button>
        </div>
      </div>
    </div>
  );
}


