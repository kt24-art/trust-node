import { PostCard } from "@/components/ui/post-card";
import { PostInput } from "@/components/ui/post-input";
import { createClient } from "@/lib/supabase/server";

export default async function HomePage() {
  const supabase = await createClient();
  
  const { data: posts, error } = await supabase
    .from('posts')
    .select(`
      *,
      users (
        trust_id,
        rank
      ),
      evaluations (
        type
      )
    `)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching posts:', error);
  }

  // Transform posts to count evaluations
  const transformedPosts = posts?.map(post => {
    const evals = post.evaluations as { type: string }[] || [];
    return {
      ...post,
      evaluations: {
        correct: evals.filter(e => e.type === 'Correct').length,
        useful: evals.filter(e => e.type === 'Useful').length,
        constructive: evals.filter(e => e.type === 'Constructive').length,
      }
    };
  });

  return (
    <div className="max-w-2xl mx-auto space-y-10 py-4">
      <section className="space-y-4">
        <div className="flex items-center gap-2 px-1">
          <div className="w-1 h-6 bg-slate-900 rounded-full" />
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">知見を共有する</h2>
        </div>
        <PostInput />
      </section>

      <div className="space-y-8">
        <div className="flex items-center justify-between border-b border-slate-200/60 overflow-x-auto scrollbar-hide">
          <div className="flex gap-8">
            {["すべての投稿", "フォロー中", "高スコア限定"].map((tab, i) => (
              <button
                key={tab}
                className={`pb-4 text-[13px] font-bold transition-all relative whitespace-nowrap tracking-wide uppercase ${
                  i === 0 ? "text-slate-900" : "text-slate-400 hover:text-slate-600"
                }`}
              >
                {tab}
                {i === 0 && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-slate-900 rounded-full" />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-6">
          {transformedPosts && transformedPosts.length > 0 ? (
            transformedPosts.map((post) => (
              <PostCard key={post.id} post={post as any} />
            ))
          ) : (
            <div className="text-center py-16 bg-slate-50 rounded-2xl border border-slate-100 border-dashed">
              <p className="text-slate-500 font-medium">まだ投稿がありません。最初の知見を共有しましょう！</p>
            </div>
          )}
        </div>

        <div className="flex justify-center pt-4">
          <button className="px-6 py-2.5 text-sm font-bold text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all">
            もっと見る
          </button>
        </div>
      </div>
    </div>
  );
}


