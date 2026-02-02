# システムアーキテクチャ設計書: TrustNode

## 1. 目的
本ドキュメントは、匿名信用蓄積型SNS「TrustNode」の全体的な技術構成、コンポーネント間の連携、およびフロントエンド・バックエンドの設計方針を定義することを目的とします。

## 2. 技術スタック
詳細要件に基づき、以下の技術を採用します。

| カテゴリ | 技術 | 選定理由 |
| :--- | :--- | :--- |
| **Frontend Framework** | Next.js (App Router) | Server Componentsによる高速な描画とSEO、開発効率の高さ。 |
| **Language** | TypeScript | 型安全性の確保、大規模開発における保守性の向上。 |
| **Authentication** | Clerk | 高度な認証機能（Google OAuth, セッション管理）の迅速な実装。 |
| **Database / Backend** | Supabase (PostgreSQL) | リアルタイム性、PostgreSQLの堅牢性、Auth/Storageとの統合。 |
| **Infrastructure** | Vercel | Next.jsとの親和性が最も高く、CI/CDが容易。 |
| **AI Integration** | OpenAI API (GPT-4o-mini) | 投稿内容の感情分析、建設性評価、変換案提示。 |
| **Styling** | Tailwind CSS | デザインシステムの一貫性と高速なスタイリング。 |

## 3. アーキテクチャ概要図
システムの全体像を以下の図に示します。

```mermaid
graph LR
    User((ユーザー)) <--> Vercel[Vercel / Next.js App Router]
    Vercel <--> Clerk[Clerk Auth]
    Vercel <--> OpenAI[OpenAI API]
    Vercel <--> Supabase[Supabase / PostgreSQL]
```

### コンポーネントの役割
- **Vercel / Next.js**: アプリケーション本体。SSR/SSG/ISR、API Routes、Edge Functionsのホスティング。
- **Clerk**: ユーザー認証およびプロフィール管理。TrustIDとの紐付けを管理。
- **OpenAI**: 投稿内容のバリデーション、校閲、スコアリングの補助ロジックを提供。
- **Supabase**: 永続化データ（投稿、評価、スコア）の保持。

## 4. コンポーネント設計
Next.jsの思想に基づき、Server/Client Componentsを適切に使い分けます。

### コンポーネント階層図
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

### 主要コンポーネントの定義
1. **Home / Dashboard (Server Components)**:
   - **役割**: Supabaseからの初期データフェッチ、メタデータの生成。
   - **状態管理**: `swr` または `React Query` によるサーバーサイドキャッシュ。
2. **PostCard (Client Components)**:
   - **役割**: 3軸評価ボタンのインタラクション、即時フィードバック。
   - **Props**: `post: PostType`, `initialEvaluations: EvaluationType[]`
3. **PostEditor (Client Components)**:
   - **役割**: 投稿入力、OpenAI APIを通じたリアルタイム校閲。
   - **状態管理**: `React Hook Form` によるフォーム管理。
4. **RadarChart (Client Components)**:
   - **役割**: ユーザーのスコア（有益/正確/建設的）をグラフ化。
   - **技術**: `Recharts` または `Chart.js` を使用。

## 5. 状態管理方針
- **グローバル状態**: 基本的に `swr` または `TanStack Query` でサーバーデータを同期。
- **UI状態**: 小規模な共有状態（通知、トースト、サイドバーの開閉等）には `Jotai` を使用。
- **認証状態**: `Clerk` の Hooks (`useUser`, `useAuth`) を使用。

## 6. セキュリティ設計
- **Edge Functions**: スコア計算などの機密ロジックは、クライアント側ではなく Supabase Edge Functions または Next.js API Routes で実行。
- **RLS (Row Level Security)**: SupabaseのRLSを有効にし、ユーザーが自分のデータ、あるいは許可されたデータのみにアクセスできるように制御。
- **Clerk IDとの分離**: DB内ではUUIDを使用し、Clerk IDとは内部的にのみ紐付けることで、外部への漏洩を防止。





