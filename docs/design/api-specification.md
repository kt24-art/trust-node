# API仕様書: TrustNode

## 1. 目的
本ドキュメントは、TrustNodeのフロントエンドとバックエンド（Next.js API Routes / Supabase Edge Functions）間の通信仕様、および外部AIサービスとの連携仕様を定義します。

## 2. 設計原則
- **プロトコル**: HTTPS
- **フォーマット**: JSON (Application/json)
- **原則**: RESTful APIの原則に従う。
- **エラーハンドリング**: 標準的なHTTPステータスコードを使用し、エラー時は `{ "error": "メッセージ" }` 形式でレスポンスを返す。

## 3. 認証・認可
- **方式**: ClerkによるJWT認証。
- **実装**: フロントエンドからのリクエストヘッダーに `Authorization: Bearer <JWT>` を含める。バックエンド（Clerk SDK）でトークンを検証し、`userId` を特定する。

## 4. エンドポイント一覧

### 4.1 投稿関連

#### ① POST `/api/posts/analyze`
投稿前にAIによる校閲と分析を行います。
- **概要**: 感情分析、攻撃性検知、建設的表現の提案。
- **認証**: 必須
- **Request**:
    ```json
    {
      "content": "匿名でSNSを運営する際の懸念点について..."
    }
    ```
- **Response (200 OK)**:
    ```json
    {
      "is_appropriate": true,
      "sentiment_score": 0.85,
      "suggestions": [
        "「〜だ」よりも「〜ではないでしょうか」とすることで、より建設的な印象になります。"
      ],
      "analysis_id": "uuid-1234-5678"
    }
    ```

#### ② POST `/api/posts`
ユーザーがテキストのみ・画像付き・動画付きいずれかの投稿を作成・編集・削除できる機能
- **概要**: 投稿内容（テキスト、メディアURL）の保存と、AIによる初期正確性スコアの付与。
- **認証**: 必須
- **Request**:
    ```json
    {
      "content": "投稿の本文...",
      "media_urls": ["https://...", "https://..."],
      "media_type": "image", 
      "analysis_id": "uuid-1234-5678"
    }
    ```
- **Response (201 Created)**:
    ```json
    {
      "id": "post-uuid",
      "status": "published"
    }
    ```

#### ③ PUT `/api/posts/{id}`
既存の投稿を編集します。
- **概要**: 本文やメディアの更新。
- **認証**: 必須（投稿者本人のみ）
- **Request**:
    ```json
    {
      "content": "更新後の本文...",
      "media_urls": ["https://..."]
    }
    ```
- **Response (200 OK)**:
    ```json
    {
      "id": "post-uuid",
      "status": "updated"
    }
    ```

#### ④ DELETE `/api/posts/{id}`
投稿を削除します。
- **概要**: 投稿の論理削除または物理削除。
- **認証**: 必須（投稿者本人のみ）
- **Response (204 No Content)**: 空のレスポンス

### 4.2 評価・スコア関連

#### ① POST `/api/evaluations`
投稿に対して評価（有益/正確/建設的）を送ります。
- **概要**: 評価の記録と、バックグラウンドでの受信者スコア更新のトリガー。
- **認証**: 必須
- **Request**:
    ```json
    {
      "post_id": "post-uuid",
      "type": "Correct" 
    }
    ```
- **Response (200 OK)**:
    ```json
    {
      "success": true,
      "new_count": 13
    }
    ```

#### ② GET `/api/users/me/dashboard`
自分の信用スコアと統計情報を取得します。
- **概要**: レーダーチャート用データ、ランク、スコア推移。
- **認証**: 必須
- **Response (200 OK)**:
    ```json
    {
      "rank": "A",
      "total_score": 750,
      "stats": {
        "accuracy": 80,
        "constructiveness": 70,
        "reputation": 95
      },
      "history": [
        { "date": "2024-01-01", "score": 740 },
        { "date": "2024-01-02", "score": 750 }
      ]
    }
    ```

### 4.3 コミュニティ関連

#### ① GET `/api/communities`
参加可能なコミュニティ一覧を取得します。
- **認証**: 必須
- **Response (200 OK)**:
    ```json
    [
      {
        "id": "comm-1",
        "name": "シニアエンジニアの知恵袋",
        "required_score": 600,
        "is_joined": false
      }
    ]
    ```

## 5. 外部サービス連携 (Webhooks / Edge Functions)
- **Supabase Edge Function (`update-user-score`)**:
    - 評価が追加されるたびに、評価者のスコアと被評価者の過去データを基に、非同期で `SCORES` テーブルを更新。
    - アルゴリズムの秘匿性を保つため、DB内部のFunctionとして実装。

## 6. ステータスコード定義
| コード | 意味 | 内容 |
| :--- | :--- | :--- |
| 200 | OK | リクエスト成功。 |
| 201 | Created | リソースの作成成功。 |
| 400 | Bad Request | リクエストパラメータが不正。 |
| 401 | Unauthorized | 認証エラー（JWT無効など）。 |
| 403 | Forbidden | 権限不足（スコア不足のコミュニティへのアクセスなど）。 |
| 500 | Internal Server Error | サーバー内部エラー。 |
| 503 | Service Unavailable | OpenAI APIなどの外部サービスダウン。 |

