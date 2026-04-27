import { useState } from 'react';
import { Participant, GoogleSheetsConfig, ServiceAccountCredentials } from '@/types';
import { getParticipantData, updateParticipantStatus } from '@/lib/googleSheets';
import QRScanner from '@/components/QRScanner';
import StatusDisplay from '@/components/StatusDisplay';
import ConfigForm from '@/components/ConfigForm';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

type AppState = 'config' | 'scanner' | 'display';

export default function Index() {
  const [appState, setAppState] = useState<AppState>('config');
  const [config, setConfig] = useState<GoogleSheetsConfig | null>(null);
  const [participant, setParticipant] = useState<Participant | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleConfigSubmit = async (
    spreadsheetId: string,
    range: string,
    credentials: ServiceAccountCredentials
  ) => {
    setIsLoading(true);
    try {
      setConfig({ spreadsheetId, range, credentials });
      setAppState('scanner');
      toast.success('設定が完了しました');
    } catch (error) {
      toast.error('設定に失敗しました');
      console.error('Error in config:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQRScanSuccess = async (participantId: string) => {
    if (!config) return;

    setIsLoading(true);
    try {
      const data = await getParticipantData(
        config.spreadsheetId,
        config.range,
        participantId,
        config.credentials
      );
      
      if (data) {
        setParticipant(data);
        setAppState('display');
        toast.success('参加者情報を取得しました');
      } else {
        toast.error('参加者が見つかりませんでした');
      }
    } catch (error) {
      toast.error('データの取得に失敗しました');
      console.error('Error fetching participant:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusUpdate = async (newStatus: string) => {
    if (!config || !participant) return;

    const success = await updateParticipantStatus(
      config.spreadsheetId,
      config.range,
      participant.id,
      newStatus,
      config.credentials
    );

    if (success) {
      setParticipant({ ...participant, status: newStatus as Participant['status'] });
    } else {
      throw new Error('Update failed');
    }
  };

  const handleBack = () => {
    setParticipant(null);
    setAppState('scanner');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4 md:p-6">
      <div className="max-w-2xl mx-auto py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
            QRコード入場管理システム
          </h1>
          <p className="text-gray-600">
            参加者のQRコードをスキャンして入場状況を管理
          </p>
        </div>

        {isLoading && (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-12 w-12 animate-spin text-blue-500" />
          </div>
        )}

        {!isLoading && (
          <>
            {appState === 'config' && <ConfigForm onConfigSubmit={handleConfigSubmit} />}

            {appState === 'scanner' && (
              <QRScanner
                onScanSuccess={handleQRScanSuccess}
                onScanError={(error) => toast.error(error)}
              />
            )}

            {appState === 'display' && participant && (
              <StatusDisplay
                participant={participant}
                onStatusUpdate={handleStatusUpdate}
                onBack={handleBack}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}