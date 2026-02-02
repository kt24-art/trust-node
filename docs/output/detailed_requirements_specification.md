# 詳細要件定義書: 匿名信用蓄積型SNS「TrustNode」

## 1. プロジェクト概要

### 1.1 システム概要
TrustNodeは、「匿名性による表現の自由」と「スコアリングによる自律的な秩序」を両立させる、次世代の匿名信用蓄積型SNSです。既存SNSにおける誹謗中傷や情報過多、無責任な攻撃といった課題に対し、AIを活用した独自の信用スコアリングシステムと参加権限管理（Gated Access）を導入することで解決します。

### 1.2 システムの目的
- **解決する課題**: 既存SNSでの誹謗中傷、炎上リスク、情報の質の低下、無責任な匿名攻撃。
- **目標とする成果**: 質の高い情報が流通し、建設的な議論が行われる安全な匿名発信環境の構築。
- **期待されるビジネスインパクト**: 高LTV層を対象としたプレミアム広告市場の創出と、信頼に基づく高品質な人材マッチング。

---

## 2. ビジネス要件

### 2.1 リーンキャンバス要約 (仮定を含む)
- **課題**: 専門家が炎上を恐れて発信できない。匿名アカウントによる無差別な攻撃。情報の信憑性の欠如。
- **解決策**: AIによる投稿解析と信用スコアリング。高スコア者限定のコミュニティ機能。
- **独自の価値提案**: 匿名性を維持したまま、発信者の「信頼性」を数値化し、それがキャリアや特典に直結するエコシステム。
- **チャネル**: 特定分野（テック、経営、学術）のインフルエンサーを通じた招待制による拡大。
- **収益の流れ**: 限定コミュニティの決済手数料、企業向けヘッドハンティング・広告（将来）。

### 2.2 KPI / KGI
- **KGI (Key Goal Indicator)**:
    - スコア700以上の「高信頼ユーザー」の月間アクティブユーザー数 (High-Reputation MAU)。
- **KPI (Key Performance Indicator)**:
    - 総投稿数に対する違反報告率（0.1%以下を目標）。
    - 1ユーザーあたりの「有益/正確/建設的」評価の付与数。
    - 限定コミュニティへの参加率および継続率。

---

## 3. ユーザー要件

### 3.1 ペルソナ
1.  **佐藤 健一 (45歳, 経営コンサルタント)**
    - **悩み**: 実名SNSでは所属企業の立場があり、踏み込んだ専門的意見が言いにくい。
    - **ニーズ**: 匿名で知見を共有したいが、自分の情報の質が正しく評価される場所が欲しい。
2.  **田中 美咲 (28歳, ITエンジニア)**
    - **悩み**: X等のSNSではノイズが多く、信頼できる技術情報を探すのが大変。
    - **ニーズ**: 信用のおけるエキスパートの発言だけを効率よくフォローしたい。

### 3.2 ユーザーストーリー
- **発信者として**: 投稿時にAIから「この表現は攻撃的です」とアドバイスを受けることで、不本意な炎上を避け、建設的な議論を行いたい。
- **受信者として**: 投稿に付随する「正確性」や「論理性」のインジケーターを見ることで、その情報の信頼性を即座に判断したい。
- **コミュニティ管理者として**: スコアの高いユーザーだけを集めたクローズドな部屋を作り、質の高い議論を維持したい。

### 3.3 MVPの定義
- **コア体験**: Clerk認証によるログイン -> 投稿 -> 3軸評価（有益/正確/建設的） -> AIによるスコア計算 -> スコア表示。
- **初期リリース範囲**: 招待制。基本タイムライン、プロフ（ランク表示）、簡易スコアダッシュボード。

---

## 4. 機能要件

### 4.1 機能一覧 (MoSCoW分類)

| カテゴリ | 機能名 | MoSCoW | 概要 |
| :--- | :--- | :---: | :--- |
| 認証 | Clerk/Google認証 | Must | Googleアカウントに紐付いた匿名IDの発行。 |
| 投稿 | 投稿作成・表示 | Must | テキスト投稿、タイムライン表示。 |
| 評価 | 3軸評価システム | Must | 「有益」「正確」「建設的」の3指標で評価。 |
| スコア | AIスコアリング | Must | AIによる属性解析とスコア算出。 |
| UX | リアルタイムAI校閲 | Should | 投稿時の攻撃性検知と修正案提示。 |
| 権限 | Gated Access | Should | 低スコア者の制限、高スコア者のコミュニティ作成権。 |
| 分析 | スコアダッシュボード | Should | レーダーチャートによる信用可視化。 |
| 経済 | 匿名オファー受信 | Could | 企業からのスカウトメッセージ受信。 |

### 4.2 機能詳細仕様 (主要機能)

#### ① AIスコアリングエンジン
- **ユースケース**: ユーザーが投稿し、他者から評価された際にスコアが更新される。
- **正常系フロー**:
    1. ユーザーが投稿 -> AIが内容を解析（正確性、建設性を数値化）。
    2. 他ユーザーが「有益」ボタンを押下 -> 評価者のスコアを加味してポイント加算。
    3. バックグラウンドで総合スコア $S$ を再計算。
- **UI要件**: プロフィールにランク（S, A, B...）を表示。

#### ② リアルタイムAI校閲
- **正常系フロー**:
    1. 投稿入力中、AIが感情分析を実行。
    2. 攻撃的な単語や論理的破綻を検知した場合、フォーム上部に警告を表示。
    3. 「より建設的な表現への変換案」を提示。
- **例外系フロー**: 解析APIがダウンしている場合は、警告なしで投稿を許可（利便性優先）。

---

## 5. UI/UX設計

### 5.1 デザインコンセプト
- **コンセプト**: 「静かなる信頼 (Silent Trust)」
- **カラーパレット**:
    - **Main**: Trust Blue (`#0F172A`) - 深い紺色、誠実さ。
    - **Accent**: Score Green (`#10B981`) - 信頼の成長。
    - **Error**: Alert Orange (`#F59E0B`) - 警告、ナッジ。
- **タイポグラフィ**: Sans-serif (Inter等) を使用し、論理的で清潔感のある印象を与える。

### 5.2 画面一覧
1. **ウェルカム画面/ログイン**: プロダクト価値の訴求とClerk認証。
2. **ホーム(タイムライン)**: 投稿一覧。ランクバッジ、3軸評価ボタン。
3. **投稿作成画面**: AI校閲アシスタント付きエディタ。
4. **スコア詳細ダッシュボード**: レーダーチャート、スコア推移グラフ。
5. **限定コミュニティ検索・詳細**: 参加条件（スコア）確認、参加申請。

### 5.3 画面遷移図
```mermaid
graph TD
    Welcome[ウェルカム画面] --> Login[Clerk認証]
    Login --> Home[ホーム: タイムライン]
    
    Home --> PostCreate[投稿作成: AI校閲]
    Home --> Dashboard[スコア詳細]
    Home --> CommunityList[コミュニティ検索]
    
    Dashboard --> Benefits[特典一覧]
    CommunityList --> CommunityDetail[コミュニティ詳細]
    CommunityDetail --> ClosedThread[限定スレッド]
```

### 5.4 ワイヤーフレーム (主要画面)

#### ホーム画面
```
[ Header: TrustNode | Search | Profile(Rank S) ]
------------------------------------------------
[ Post Input Field (Quick Access) ]
------------------------------------------------
[ Feed ]
| [User: ID_9a2b (Rank A)]
| "AI時代の匿名性の価値について..."
| [正確: 12] [有益: 45] [建設的: 8]
|-----------------------------------------------
| [User: ID_f3e1 (Rank B)]
| "昨今の経済状況に関する考察..."
| [正確: 5] [有益: 12] [建設的: 3]
```

---

## 6. 非機能要件

- **パフォーマンス**:
    - 主要画面の描画: 2.0秒以内。
    - AI校閲のフィードバック: 1.0秒以内。
- **スケーラビリティ**: 初期1,000人、1年後50,000人をターゲット。Vercel/Supabaseによる水平スケーリング。
- **セキュリティ**: 
    - 個人情報の秘匿。Clerk内部IDとTrustIDの分離。
    - スコア計算ロジックの秘匿（Edge Functionsでの実行）。
- **可用性**: 稼働率 99.9% 以上。

---

## 7. データベース設計

### 7.1 ER図
```mermaid
erDiagram
    USERS ||--o{ POSTS : creates
    USERS ||--o{ EVALUATIONS : gives
    USERS ||--|| SCORES : has
    POSTS ||--o{ EVALUATIONS : receives
    COMMUNITIES ||--o{ COMMUNITY_MEMBERS : contains
    USERS ||--o{ COMMUNITY_MEMBERS : joins

    USERS {
        string id PK "Internal UUID"
        string clerk_id UK "Clerk Auth ID"
        string trust_id UK "Public Anonymous ID"
        string rank "S, A, B, C, D"
    }
    POSTS {
        string id PK
        string user_id FK
        text content
        float ai_score_accuracy
        float ai_score_constructiveness
        timestamp created_at
    }
    EVALUATIONS {
        string id PK
        string post_id FK
        string user_id FK "Evaluator"
        enum type "Correct, Useful, Constructive"
    }
    SCORES {
        string user_id PK, FK
        integer total_score
        integer accuracy_points
        integer constructiveness_points
        integer reputation_points
        timestamp updated_at
    }
```

### 7.2 主要テーブル定義 (仮定)
- **USERS**:
    - `id`: UUID (Primary Key)
    - `clerk_id`: VARCHAR (Unique, Clerkからの外部キー)
    - `trust_id`: VARCHAR (Unique, 表示用)
- **POSTS**:
    - `id`: UUID
    - `user_id`: UUID (FK)
    - `content`: TEXT
    - `ai_analysis_raw`: JSONB (AIの解析結果をそのまま保持)

---

## 8. インテグレーション要件

### 8.1 外部サービス連携
- **Clerk**: ユーザー認証、セッション管理、Google OAuth連携。
- **OpenAI API**: 投稿内容の感情分析、建設性評価、変換案提示。
- **Supabase**: データベース、ストレージ、Edge Functions（スコア計算用）。

### 8.2 API仕様 (主要機能)

#### POST /api/posts/analyze
- **概要**: 投稿前のAI解析。
- **Request**: `{ "content": "string" }`
- **Response**:
    ```json
    {
      "is_appropriate": true,
      "sentiment_score": 0.8,
      "suggestions": ["より丁寧な表現にしませんか？"],
      "analysis_id": "uuid"
    }
    ```

---

## 9. 技術選定とアーキテクチャ

### 9.1 アーキテクチャ概要図
```mermaid
graph LR
    User((ユーザー)) <--> Vercel[Vercel / Next.js App Router]
    Vercel <--> Clerk[Clerk Auth]
    Vercel <--> OpenAI[OpenAI API]
    Vercel <--> Supabase[Supabase / PostgreSQL]
```

### 9.2 コンポーネント階層図
```mermaid
graph TD
    Root[Layout] --> Nav[Navbar]
    Root --> Main[Main Content]
    
    Main --> Home[Home Page /Server]
    Home --> Feed[Post Feed /Server]
    Feed --> PostCard[Post Card /Client]
    
    Main --> PostEditor[Post Editor /Client]
    PostEditor --> AIChecker[AI Checker Hook /Client]
    
    Main --> Dashboard[Dashboard Page /Server]
    Dashboard --> RadarChart[Radar Chart /Client]
```

### 9.3 開発方針
- **Server/Clientコンポーネントの使い分け**:
    - **Server Components**: データフェッチ、SEO重視のページ（Home, Dashboard）。
    - **Client Components**: フォーム、インタラクティブな図（PostEditor, RadarChart）。
- **状態管理**: 
    - 基本的に Server Actions と `swr` または `React Query` で対応。
    - クライアント側での小規模な共有状態（通知等）は `Jotai` を使用。

---

## 10. リスクと課題

1. **技術的リスク**: OpenAIのAPIレイテンシやコスト。
    - **対策**: キャッシュ戦略の導入、軽量モデル（GPT-4o-mini等）の検討。
2. **ビジネス的リスク**: 招待制による成長の鈍化。
    - **対策**: インセンティブ付き招待枠の付与。
3. **運用的リスク**: スコア計算ロジックへのハッキング（チート）。
    - **対策**: アルゴリズムの段階的な複雑化と異常検知。

---

## 11. ランニング費用と運用方針 (概算)

- **インフラ**: 
    - Vercel (Pro Plan): $20/month
    - Supabase (Pro Plan): $25/month
    - Clerk (Free/Pro): $0〜
- **AI API**: OpenAI GPT-4o-mini (従量課金): ユーザー増に応じて月 $10〜$100。
- **運用体制**: 初期は開発者1名による自動化されたモニタリング。

---

## 12. 変更管理
- 本ドキュメントの変更は、GitHubのPRベースで行い、PMの承認を必須とする。

---

## 13. 参考資料
- [TrustNode_BRD.md](../input/TrustNode_BRD.md)
- [system_requirements.md](./system_requirements.md)
- [Clerk Documentation](https://clerk.com/docs)
- [Supabase Documentation](https://supabase.com/docs)





