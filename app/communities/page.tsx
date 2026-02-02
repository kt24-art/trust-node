import { Lock, Users, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

const communities = [
  {
    id: "1",
    name: "シニアエンジニアの知恵袋",
    description: "実務経験10年以上のエンジニアによる、深い技術論とキャリア相談の場。",
    required_score: 600,
    members: 124,
    tags: ["Tech", "Career"],
  },
  {
    id: "2",
    name: "次世代経営者サロン",
    description: "30代以下の若手経営者・起業家限定。匿名だからこそ話せる経営の悩み。",
    required_score: 750,
    members: 45,
    tags: ["Business", "Startup"],
  },
  {
    id: "3",
    name: "AI・データサイエンス深掘り会",
    description: "最新論文の解説や、実務でのAI活用事例を共有するコミュニティ。",
    required_score: 500,
    members: 230,
    tags: ["AI", "Tech"],
  },
];

export default function CommunitiesPage() {
  const userScore = 850;

  return (
    <div className="max-w-4xl mx-auto space-y-12 py-8 px-4">
      <header className="space-y-4 text-center max-w-2xl mx-auto">
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight sm:text-5xl">
          Communities
        </h1>
        <p className="text-slate-500 text-lg font-medium leading-relaxed">
          あなたの信用スコアは、質の高い議論への招待状です。<br />
          蓄積された信頼に基づき、限定されたコミュニティへ参加しましょう。
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {communities.map((comm) => {
          const isLocked = userScore < comm.required_score;
          return (
            <div 
              key={comm.id} 
              className={cn(
                "group relative p-8 bg-white border border-slate-200/60 rounded-3xl transition-all duration-300 flex flex-col justify-between",
                isLocked 
                  ? "opacity-60 bg-slate-50/50 grayscale-[0.3]" 
                  : "hover:border-slate-300 hover:shadow-[0_20px_40px_rgba(0,0,0,0.04)] hover:-translate-y-1"
              )}
            >
              <div className="space-y-5">
                <div className="flex items-start justify-between">
                  <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white font-bold shadow-lg shadow-slate-900/10">
                    {comm.name[0]}
                  </div>
                  <div className="flex gap-2">
                    {comm.tags.map(tag => (
                      <span key={tag} className="text-[10px] bg-slate-100 text-slate-500 px-2.5 py-1 rounded-lg font-bold uppercase tracking-wider">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="font-bold text-xl text-slate-900 tracking-tight group-hover:text-slate-900 transition-colors">
                    {comm.name}
                  </h3>
                  <p className="text-[14px] text-slate-500 leading-relaxed font-medium">
                    {comm.description}
                  </p>
                </div>

                <div className="flex items-center gap-6 pt-2">
                  <div className="flex items-center gap-2 text-slate-400">
                    <Users className="h-4 w-4" />
                    <span className="text-xs font-bold">{comm.members} members</span>
                  </div>
                  <div className={cn(
                    "flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold tracking-tight uppercase",
                    isLocked ? "bg-slate-100 text-slate-400" : "bg-emerald-50 text-emerald-600"
                  )}>
                    {isLocked ? <Lock className="h-3 w-3" /> : <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />}
                    Req. Score: {comm.required_score}+
                  </div>
                </div>
              </div>

              <div className="mt-8">
                {isLocked ? (
                  <div className="w-full text-center py-3 px-4 border border-slate-200 rounded-2xl bg-slate-50 text-slate-400 text-xs font-bold tracking-wide uppercase">
                    Locked
                  </div>
                ) : (
                  <button className="w-full flex items-center justify-center gap-2 bg-slate-900 text-white py-3.5 rounded-2xl text-sm font-bold hover:bg-slate-800 transition-all shadow-sm hover:shadow-lg hover:shadow-slate-900/10 active:scale-[0.98]">
                    Join Community
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}


