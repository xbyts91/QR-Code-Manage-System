# QRコード入場管理システム - 開発計画

## デザインガイドライン

### デザイン参考
- **スタイル**: モダンミニマリズム + モバイルファースト
- **カラーパレット**:
  - Primary: #10B981 (緑 - 入場可)
  - Secondary: #3B82F6 (青 - 入場中)
  - Warning: #F59E0B (オレンジ - 退出中)
  - Danger: #EF4444 (赤 - 未振り込み)
  - Background: #FFFFFF (白)
  - Text: #1F2937 (ダークグレー)

### タイポグラフィ
- Heading1: Noto Sans JP font-weight 700 (32px)
- Heading2: Noto Sans JP font-weight 600 (24px)
- Body: Noto Sans JP font-weight 400 (16px)
- Button: Noto Sans JP font-weight 600 (18px)

### 主要コンポーネントスタイル
- **ステータスカード**: 大きなカード、ステータスに応じた背景色、丸角12px
- **ボタン**: フルワイドボタン、高さ56px、丸角8px
- **ドロップダウン**: 大きなタッチターゲット、最小高さ48px

### レイアウト & スペーシング
- モバイル最適化: 最小タッチターゲット48x48px
- パディング: 24px
- カード間隔: 16px

## 開発タスク

1. **セットアップ & 構造** - Shadcn-uiテンプレートの初期化、依存関係のインストール
2. **Google Sheets API統合** - Google Sheets APIの設定、データ読み取り・更新機能の実装
3. **QRコードスキャナー** - カメラアクセス、QRコード読み取り機能の実装
4. **ステータス表示画面** - 参加者情報とステータスの表示、ステータス編集UI
5. **データ同期** - Google Sheetsとのリアルタイム同期機能
6. **エラーハンドリング** - QRコード未検出、参加者ID不一致などのエラー処理
7. **レスポンシブデザイン** - モバイル最適化、タッチ操作対応
8. **テスト** - 各機能の動作確認、エラーケースのテスト
9. **最終チェック** - Lint、ビルド、デプロイ準備

## 技術スタック
- React + TypeScript
- Shadcn-ui (UI components)
- html5-qrcode (QRコードスキャン)
- Google Sheets API v4
- Tailwind CSS

## ファイル構成
- `src/App.tsx` - メインアプリケーション
- `src/components/QRScanner.tsx` - QRコードスキャナーコンポーネント
- `src/components/StatusDisplay.tsx` - ステータス表示・編集コンポーネント
- `src/lib/googleSheets.ts` - Google Sheets API連携
- `src/types/index.ts` - 型定義