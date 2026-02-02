# データベース設計書: TrustNode

## 1. 目的
本ドキュメントは、TrustNodeで使用されるデータベース（PostgreSQL / Supabase）の構造、各テーブルの定義、およびエンティティ間のリレーションシップを定義します。

## 2. ER図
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
        timestamp created_at
    }
    POSTS {
        string id PK
        string user_id FK
        text content
        float ai_score_accuracy "AIによる初期正確性スコア"
        float ai_score_constructiveness "AIによる初期建設性スコア"
        jsonb ai_analysis_raw "OpenAI APIの生のレスポンス"
        timestamp created_at
    }
    EVALUATIONS {
        string id PK
        string post_id FK
        string user_id FK "Evaluator"
        enum type "Correct, Useful, Constructive"
        timestamp created_at
    }
    SCORES {
        string user_id PK, FK
        integer total_score "総合信用スコア"
        integer accuracy_points "正確性ポイント累計"
        integer constructiveness_points "建設性ポイント累計"
        integer reputation_points "有益性ポイント累計"
        timestamp updated_at
    }
    COMMUNITIES {
        string id PK
        string name
        string description
        integer required_score "参加に必要な最低スコア"
        string creator_id FK
        timestamp created_at
    }
    COMMUNITY_MEMBERS {
        string community_id PK, FK
        string user_id PK, FK
        timestamp joined_at
    }
```

## 3. テーブル定義

### 3.1 `USERS` (ユーザー情報)
ユーザーの基本情報を管理します。

| カラム名 | 型 | 制約 | 説明 |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PK, Default: uuid_generate_v4() | 内部システム用ID。 |
| `clerk_id` | VARCHAR | UK, NOT NULL | Clerkの `user_id`。 |
| `trust_id` | VARCHAR | UK, NOT NULL | 表示用の匿名ID（例: User_9a2b）。 |
| `rank` | VARCHAR | NOT NULL, Default: 'D' | 信用ランク (S, A, B, C, D)。 |
| `created_at` | TIMESTAMP | NOT NULL, Default: NOW() | 作成日時。 |

### 3.2 `POSTS` (投稿)
ユーザーが作成した投稿内容とAIによる初期解析結果を保持します。

| カラム名 | 型 | 制約 | 説明 |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PK, Default: uuid_generate_v4() | 投稿ID。 |
| `user_id` | UUID | FK(USERS.id), NOT NULL | 投稿者ID。 |
| `content` | TEXT | NOT NULL | 投稿内容。 |
| `ai_score_accuracy` | FLOAT | Default: 0 | AIによる正確性の初期スコア。 |
| `ai_score_constructiveness` | FLOAT | Default: 0 | AIによる建設性の初期スコア。 |
| `ai_analysis_raw` | JSONB | - | AI解析の生データ。 |
| `created_at` | TIMESTAMP | NOT NULL, Default: NOW() | 投稿日時。 |

### 3.3 `EVALUATIONS` (3軸評価)
投稿に対する他ユーザーからの評価を記録します。

| カラム名 | 型 | 制約 | 説明 |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PK, Default: uuid_generate_v4() | 評価ID。 |
| `post_id` | UUID | FK(POSTS.id), NOT NULL | 評価対象の投稿。 |
| `user_id` | UUID | FK(USERS.id), NOT NULL | 評価を実行したユーザー。 |
| `type` | VARCHAR | CHECK (type IN ('Correct', 'Useful', 'Constructive')) | 評価の種類。 |
| `created_at` | TIMESTAMP | NOT NULL, Default: NOW() | 評価日時。 |

### 3.4 `SCORES` (信用スコア)
各ユーザーの集計済みスコアを保持します。

| カラム名 | 型 | 制約 | 説明 |
| :--- | :--- | :--- | :--- |
| `user_id` | UUID | PK, FK(USERS.id) | ユーザーID。 |
| `total_score` | INTEGER | Default: 0 | 総合スコア。 |
| `accuracy_points` | INTEGER | Default: 0 | 正確性ポイント。 |
| `constructiveness_points` | INTEGER | Default: 0 | 建設性ポイント。 |
| `reputation_points` | INTEGER | Default: 0 | 有益性（レピュテーション）ポイント。 |
| `updated_at` | TIMESTAMP | NOT NULL, Default: NOW() | 最終更新日時。 |

### 3.5 `COMMUNITIES` (限定コミュニティ)
スコア制限のあるコミュニティ情報を管理します。

| カラム名 | 型 | 制約 | 説明 |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PK, Default: uuid_generate_v4() | コミュニティID。 |
| `name` | VARCHAR | NOT NULL | コミュニティ名。 |
| `description` | TEXT | - | 説明文。 |
| `required_score` | INTEGER | NOT NULL | 参加に必要なスコア。 |
| `creator_id` | UUID | FK(USERS.id) | 作成者。 |
| `created_at` | TIMESTAMP | NOT NULL, Default: NOW() | 作成日時。 |

## 4. インデックス設計
- `USERS(clerk_id)`: ログイン時の検索。
- `POSTS(user_id)`: 特定ユーザーの投稿一覧表示。
- `EVALUATIONS(post_id)`: 投稿に紐付く評価の取得。
- `COMMUNITY_MEMBERS(user_id, community_id)`: ユーザーが参加しているコミュニティの検索。

## 5. RLS (Row Level Security)
- `USERS`: 自分のレコードのみ更新可能。他者のレコードは読み取り専用。
- `POSTS`: 全ユーザーが読み取り可能。作成者のみ削除可能。
- `EVALUATIONS`: 自分が投稿した評価のみ更新/削除可能。他ユーザーは重複評価禁止。
- `SCORES`: システム（Service Role）のみ更新可能。全ユーザーが読み取り可能。





