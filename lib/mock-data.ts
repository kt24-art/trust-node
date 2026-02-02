export interface Post {
  id: string;
  user_id: string;
  trust_id: string;
  rank: "S" | "A" | "B" | "C" | "D";
  content: string;
  created_at: string;
  evaluations: {
    correct: number;
    useful: number;
    constructive: number;
  };
}

export const mockPosts: Post[] = [
  {
    id: "1",
    user_id: "user_1",
    trust_id: "ID_9a2b",
    rank: "A",
    content: "AIによる信用スコアリングがもたらす社会の変容について考察しました。匿名性を維持しながらも、情報の質を担保する仕組みは今後ますます重要になるでしょう。",
    created_at: "2024-01-13T10:00:00Z",
    evaluations: {
      correct: 12,
      useful: 45,
      constructive: 8,
    },
  },
  {
    id: "2",
    user_id: "user_2",
    trust_id: "ID_f3e1",
    rank: "B",
    content: "昨今の経済状況に関する考察。マクロ経済指標と個人の消費行動の乖離が広がっているように感じます。皆さんはどう思われますか？",
    created_at: "2024-01-13T09:30:00Z",
    evaluations: {
      correct: 5,
      useful: 12,
      constructive: 3,
    },
  },
  {
    id: "3",
    user_id: "user_3",
    trust_id: "ID_x7y8",
    rank: "S",
    content: "エンジニアとしてのキャリアパス。技術力だけでなく、いかに信頼を築くかが重要です。このSNSはその「信頼」を可視化する面白い試みですね。",
    created_at: "2024-01-13T08:15:00Z",
    evaluations: {
      correct: 25,
      useful: 88,
      constructive: 15,
    },
  },
];

export const mockUserStats = {
  rank: "S",
  total_score: 850,
  stats: {
    accuracy: 85,
    constructiveness: 78,
    reputation: 92,
  },
  history: [
    { date: "2024-01-07", score: 810 },
    { date: "2024-01-08", score: 815 },
    { date: "2024-01-09", score: 825 },
    { date: "2024-01-10", score: 830 },
    { date: "2024-01-11", score: 840 },
    { date: "2024-01-12", score: 845 },
    { date: "2024-01-13", score: 850 },
  ],
};





