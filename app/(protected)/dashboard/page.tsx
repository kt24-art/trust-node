import { auth } from '@clerk/nextjs/server'
import { createClient } from '@/lib/supabase/server'
import { PostForm } from '@/components/post-form'
import { PostsList } from '@/components/posts-list'
import { TrendingUp, Award, Zap, ShieldCheck } from "lucide-react"
import { cn } from "@/lib/utils"

export default async function DashboardPage() {
  const { userId } = await auth()
  if (!userId) return null

  const supabase = await createClient()
  
  const { data: user } = await supabase
    .from('users')
    .select('*, scores(*)')
    .eq('clerk_user_id', userId)
    .single()

  const scores = user?.scores || {
    total_score: 0,
    accuracy_points: 0,
    constructiveness_points: 0,
    reputation_points: 0
  }

  return (
    <div className="max-w-6xl mx-auto space-y-12 py-10 px-4">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200/60 pb-8">
        <div className="space-y-2">
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Trust Dashboard</h1>
          <p className="text-slate-500 font-medium text-lg">
            あなたの蓄積した信頼と知見の可視化。
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 bg-slate-100 rounded-xl text-sm font-bold text-slate-600 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Live Status
          </div>
          <div className="px-4 py-2 bg-slate-900 rounded-xl text-sm font-bold text-white shadow-lg shadow-slate-900/10">
            Share Stats
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        <div className="xl:col-span-1 p-8 bg-slate-900 text-white rounded-[2rem] flex flex-col justify-between shadow-2xl shadow-slate-900/20 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform duration-700" />
          
          <div className="relative space-y-2">
            <span className="text-slate-400 text-[11px] font-black uppercase tracking-widest">Trust Ranking</span>
            <div className="flex items-baseline gap-3">
              <span className="text-8xl font-black text-emerald-400 tracking-tighter drop-shadow-2xl">
                {user?.rank || 'D'}
              </span>
              <span className="text-slate-400 font-bold text-xl">Rank</span>
            </div>
          </div>
          
          <div className="relative space-y-6 mt-12">
            <div className="space-y-3">
              <div className="flex justify-between items-end">
                <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">Total Score</span>
                <span className="text-2xl font-black text-emerald-400">{scores.total_score}</span>
              </div>
              <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden p-0.5">
                <div 
                  className="h-full bg-gradient-to-r from-emerald-400 to-emerald-300 rounded-full shadow-[0_0_15px_rgba(52,211,153,0.5)] transition-all duration-1000" 
                  style={{ width: `${Math.min((scores.total_score / 1000) * 100, 100)}%` }} 
                />
              </div>
            </div>
            <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
              <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wide leading-tight text-center">
                Next Rankまであと <span className="text-emerald-400">{Math.max(0, 100 - (scores.total_score % 100))}</span> points
              </p>
            </div>
          </div>
        </div>

        <div className="xl:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            { label: "正確性", value: scores.accuracy_points, icon: ShieldCheck, color: "text-emerald-500", bg: "bg-emerald-50/50", border: "border-emerald-100", trend: "+12%" },
            { label: "建設性", value: scores.constructiveness_points, icon: Zap, color: "text-blue-500", bg: "bg-blue-50/50", border: "border-blue-100", trend: "+5%" },
            { label: "有益性", value: scores.reputation_points, icon: Award, color: "text-amber-500", bg: "bg-amber-50/50", border: "border-amber-100", trend: "+24%" },
          ].map((stat) => (
            <div key={stat.label} className={cn(
              "p-8 bg-white border border-slate-200/60 rounded-[2rem] flex flex-col items-start justify-between group hover:border-slate-300 hover:shadow-[0_20px_40px_rgba(0,0,0,0.03)] transition-all duration-300"
            )}>
              <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110 duration-300 shadow-sm", stat.bg)}>
                <stat.icon className={cn("h-7 w-7", stat.color)} />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</h4>
                  <span className="text-[10px] font-bold text-emerald-500 bg-emerald-50 px-1.5 py-0.5 rounded-md">{stat.trend}</span>
                </div>
                <p className="text-4xl font-black text-slate-900 tracking-tighter">{stat.value}</p>
              </div>
            </div>
          ))}
          
          <div className="sm:col-span-3 p-8 bg-slate-50 border border-slate-200/60 rounded-[2rem] flex items-center justify-between overflow-hidden relative group">
            <div className="space-y-1 relative z-10">
              <h4 className="text-xl font-bold text-slate-900 tracking-tight">特典と権限</h4>
              <p className="text-slate-500 font-medium text-sm">あなたのスコアで解放される機能とメリット</p>
            </div>
            <button className="px-6 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 shadow-sm hover:shadow-md transition-all active:scale-95 relative z-10">
              特典一覧を見る
            </button>
            <TrendingUp className="absolute right-[-20px] bottom-[-20px] w-48 h-48 text-slate-200/50 -rotate-12 group-hover:scale-110 transition-transform duration-700" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 pt-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="flex items-center gap-3">
            <div className="w-1.5 h-8 bg-slate-900 rounded-full" />
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">最近の投稿</h2>
          </div>
          <div className="space-y-8">
            <PostForm />
            <PostsList />
          </div>
        </div>
        
        <div className="space-y-8">
          <div className="flex items-center gap-3">
            <div className="w-1.5 h-8 bg-slate-900 rounded-full" />
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">お知らせ</h2>
          </div>
          <div className="bg-white p-8 rounded-[2rem] border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow">
            <div className="space-y-6">
              {[
                { date: "2026.01.20", title: "Rank Bへの到達おめでとうございます", type: "Achievement" },
                { date: "2026.01.18", title: "システムメンテナンスのお知らせ", type: "System" },
              ].map((news) => (
                <div key={news.title} className="space-y-2 group cursor-pointer">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black text-blue-500 bg-blue-50 px-2 py-0.5 rounded-md uppercase tracking-wider">{news.type}</span>
                    <span className="text-[10px] font-bold text-slate-400 tracking-tighter">{news.date}</span>
                  </div>
                  <p className="text-[14px] font-bold text-slate-700 group-hover:text-slate-900 transition-colors">{news.title}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

