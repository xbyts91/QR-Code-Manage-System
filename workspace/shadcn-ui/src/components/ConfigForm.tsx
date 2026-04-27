import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Upload, Info } from 'lucide-react';
import { ServiceAccountCredentials } from '@/types';

interface ConfigFormProps {
  onConfigSubmit: (spreadsheetId: string, range: string, credentials: ServiceAccountCredentials) => void;
}

export default function ConfigForm({ onConfigSubmit }: ConfigFormProps) {
  const [spreadsheetId, setSpreadsheetId] = useState('');
  const [range, setRange] = useState('当日用!A:D');
  const [credentials, setCredentials] = useState<ServiceAccountCredentials | null>(null);
  const [fileName, setFileName] = useState('');

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        setCredentials(json);
        setFileName(file.name);
      } catch (error) {
        console.error('Invalid JSON file:', error);
        alert('無効なJSONファイルです。正しいService Accountキーファイルを選択してください。');
      }
    };
    reader.readAsText(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!spreadsheetId || !range || !credentials) {
      alert('すべての項目を入力してください');
      return;
    }
    onConfigSubmit(spreadsheetId, range, credentials);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Google Sheets設定</CardTitle>
        <CardDescription>
          Service Accountキーファイルとスプレッドシート情報を入力してください
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              <div className="space-y-2 text-sm">
                <p className="font-semibold">セットアップ手順：</p>
                <ol className="list-decimal list-inside space-y-1 ml-2">
                  <li>Google Cloud ConsoleでService Accountを作成</li>
                  <li>JSONキーファイルをダウンロード</li>
                  <li>スプレッドシートをService Accountのメールアドレス（例：xxx@xxx.iam.gserviceaccount.com）と共有し、編集権限を付与</li>
                  <li>下記のフォームに情報を入力</li>
                </ol>
              </div>
            </AlertDescription>
          </Alert>

          <div className="space-y-2">
            <Label htmlFor="credentials">Service Accountキーファイル (JSON)</Label>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => document.getElementById('file-upload')?.click()}
              >
                <Upload className="mr-2 h-4 w-4" />
                {fileName || 'JSONファイルを選択'}
              </Button>
              <input
                id="file-upload"
                type="file"
                accept=".json"
                className="hidden"
                onChange={handleFileUpload}
              />
            </div>
            {credentials && (
              <p className="text-sm text-green-600">
                ✓ Service Account: {credentials.client_email}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="spreadsheetId">スプレッドシートID</Label>
            <Input
              id="spreadsheetId"
              placeholder="1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms"
              value={spreadsheetId}
              onChange={(e) => setSpreadsheetId(e.target.value)}
            />
            <p className="text-sm text-gray-500">
              URLの「/d/」と「/edit」の間の文字列
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="range">データ範囲</Label>
            <Input
              id="range"
              placeholder="当日用!A:D"
              value={range}
              onChange={(e) => setRange(e.target.value)}
            />
            <p className="text-sm text-gray-500">
              例: 当日用!A:D（A列=名前、B列=メール、C列=支払い、D列=ステータス）
            </p>
          </div>

          <Button type="submit" className="w-full" size="lg">
            接続
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}