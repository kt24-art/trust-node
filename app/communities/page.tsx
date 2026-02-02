import { Lock, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/server";
import { JoinCommunityButton } from "@/components/join-community-button";

export default async function CommunitiesPage() {
  const supabase = await createClient();
  
  // 1. Fetch communities
  let { data: communities } = await supabase
    .from('communities')
    .select(`
      *,
      community_members (count)
    `);

  // 2. Fetch user score
  const { data: userData } = await supabase.auth.getUser();
  let userScore = 0;
  let joinedCommunities: string[] = [];

  if (userData.user) {
    const { data: userProfile } = await supabase
      .from('users')
      .select('id')
      .eq('clerk_user_id', userData.user.id)
      .single();

    if (userProfile) {
      const { data: scoreData } = await supabase
        .from('scores')
        .select('total_score')
        .eq('user_id', userProfile.id)
        .single();
      
      userScore = scoreData?.total_score || 0;

      const { data: members } = await supabase
        .from('community_members')
        .select('community_id')
        .eq('user_id', userProfile.id);
      
      joinedCommunities = members?.map(m => m.community_id) || [];
    }
  }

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
        {communities?.map((comm) => {
          const isLocked = userScore < comm.required_score;
          const isJoined = joinedCommunities.includes(comm.id);
          const memberCount = comm.community_members?.[0]?.count || 0;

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
                    <span className="text-xs font-bold">{memberCount} members</span>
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
                <JoinCommunityButton 
                  communityId={comm.id} 
                  isLocked={isLocked} 
                  isJoined={isJoined} 
                />
              </div>
            </div>
          );
        })}
        {(!communities || communities.length === 0) && (
          <div className="col-span-full text-center py-12 text-slate-500">
            コミュニティがまだありません。
          </div>
        )}
      </div>
    </div>
  );
}



