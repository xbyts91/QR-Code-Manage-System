import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode, Html5QrcodeScannerState } from 'html5-qrcode';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Camera, X, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface QRScannerProps {
  onScanSuccess: (decodedText: string) => void;
  onScanError?: (error: string) => void;
}

export default function QRScanner({ onScanSuccess, onScanError }: QRScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string>('');
  const [debugInfo, setDebugInfo] = useState<string>('');
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const elementIdRef = useRef(`qr-reader-${Date.now()}`);

  const startScanning = async () => {
    try {
      setError('');
      setDebugInfo('カメラを起動中...');

      // 既存のスキャナーをクリーンアップ
      if (scannerRef.current) {
        try {
          const state = scannerRef.current.getState();
          if (state === Html5QrcodeScannerState.SCANNING || state === Html5QrcodeScannerState.PAUSED) {
            await scannerRef.current.stop();
          }
          scannerRef.current.clear();
        } catch (e) {
          console.log('Cleanup error (can be ignored):', e);
        }
        scannerRef.current = null;
        await new Promise(resolve => setTimeout(resolve, 300));
      }

      const elementId = elementIdRef.current;
      const html5QrCode = new Html5Qrcode(elementId);
      scannerRef.current = html5QrCode;

      setDebugInfo('カメラ権限を要求中...');

      // より互換性の高い設定
      const qrCodeSuccessCallback = (decodedText: string) => {
        console.log('QR Code detected:', decodedText);
        setDebugInfo(`QRコード検出: ${decodedText}`);
        onScanSuccess(decodedText);
        stopScanning();
      };

      const config = {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.777778,
        disableFlip: false,
        videoConstraints: {
          facingMode: 'environment',
          advanced: [{ focusMode: 'continuous' }]
        }
      };

      // まずカメラIDを取得してから起動
      const devices = await Html5Qrcode.getCameras();
      console.log('Available cameras:', devices);
      
      if (devices && devices.length > 0) {
        // 背面カメラを優先的に選択
        const backCamera = devices.find(device => 
          device.label.toLowerCase().includes('back') || 
          device.label.toLowerCase().includes('rear') ||
          device.label.toLowerCase().includes('environment')
        ) || devices[devices.length - 1];

        setDebugInfo(`カメラを起動中: ${backCamera.label}`);

        await html5QrCode.start(
          backCamera.id,
          config,
          qrCodeSuccessCallback,
          (errorMessage) => {
            if (!errorMessage.includes('NotFoundException')) {
              console.warn('QR scan error:', errorMessage);
            }
          }
        );

        setIsScanning(true);
        setDebugInfo('スキャン中... QRコードをカメラに向けてください');
      } else {
        throw new Error('利用可能なカメラが見つかりませんでした');
      }
    } catch (err) {
      console.error('Error starting scanner:', err);
      let errorMsg = 'カメラへのアクセスに失敗しました。';
      
      if (err instanceof Error) {
        if (err.message.includes('Permission denied') || err.message.includes('NotAllowedError')) {
          errorMsg = 'カメラの権限が拒否されました。ブラウザの設定でカメラへのアクセスを許可してください。';
        } else if (err.message.includes('NotFoundError') || err.message.includes('利用可能なカメラ')) {
          errorMsg = 'カメラが見つかりませんでした。デバイスにカメラが接続されているか確認してください。';
        } else if (err.message.includes('NotReadableError') || err.message.includes('Could not start video source')) {
          errorMsg = 'カメラが他のアプリケーションで使用中です。他のアプリを閉じてから再試行してください。';
        } else {
          errorMsg = `エラー: ${err.message}`;
        }
      }
      
      setError(errorMsg);
      setDebugInfo('');
      setIsScanning(false);
      if (onScanError) {
        onScanError(errorMsg);
      }
    }
  };

  const stopScanning = async () => {
    if (scannerRef.current) {
      try {
        const state = scannerRef.current.getState();
        if (state === Html5QrcodeScannerState.SCANNING || state === Html5QrcodeScannerState.PAUSED) {
          await scannerRef.current.stop();
        }
        scannerRef.current.clear();
      } catch (err) {
        console.error('Error stopping scanner:', err);
      }
      scannerRef.current = null;
    }
    setIsScanning(false);
    setDebugInfo('');
  };

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        stopScanning();
      }
    };
  }, []);

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center">QRコードスキャン</CardTitle>
        <CardDescription className="text-center">
          参加者のQRコードをスキャンしてください
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* カメラプレビューエリア - 常に表示 */}
        <div className="relative w-full bg-black rounded-lg overflow-hidden" style={{ minHeight: '400px' }}>
          <div
            id={elementIdRef.current}
            className="w-full h-full"
          />
          
          {/* スキャン中のオーバーレイ情報 */}
          {isScanning && (
            <div className="absolute bottom-4 left-0 right-0 flex justify-center px-4">
              <div className="bg-black/70 text-white px-4 py-2 rounded-full text-sm max-w-full text-center">
                📷 QRコードを枠内に合わせてください
              </div>
            </div>
          )}
          
          {/* スキャン開始前のプレースホルダー */}
          {!isScanning && !error && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-white/70">
                <Camera className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-sm">カメラを起動してください</p>
              </div>
            </div>
          )}
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>エラー</AlertTitle>
            <AlertDescription className="text-sm">{error}</AlertDescription>
          </Alert>
        )}

        {debugInfo && !error && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-sm">{debugInfo}</AlertDescription>
          </Alert>
        )}

        {!isScanning && !error && (
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="font-semibold text-sm text-blue-900 mb-2">📱 使用方法</h4>
            <ul className="text-xs text-blue-800 space-y-1">
              <li>• 「スキャン開始」ボタンをタップ</li>
              <li>• カメラへのアクセスを許可</li>
              <li>• カメラプレビューが表示されます</li>
              <li>• QRコードを枠内に合わせる</li>
              <li>• 自動的に読み取られます</li>
            </ul>
          </div>
        )}

        <div className="flex gap-2">
          {!isScanning ? (
            <Button onClick={startScanning} className="w-full h-14 text-lg" size="lg">
              <Camera className="mr-2 h-5 w-5" />
              スキャン開始
            </Button>
          ) : (
            <Button
              onClick={stopScanning}
              variant="destructive"
              className="w-full h-14 text-lg"
              size="lg"
            >
              <X className="mr-2 h-5 w-5" />
              スキャン停止
            </Button>
          )}
        </div>

        {/* トラブルシューティングヒント */}
        {!isScanning && !error && (
          <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
            <p className="text-xs text-gray-700">
              <strong>💡 カメラが表示されない場合:</strong>
              <br />• ブラウザを再読み込みしてください
              <br />• 他のカメラアプリを閉じてください
              <br />• HTTPSまたはlocalhostでアクセスしているか確認してください
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}