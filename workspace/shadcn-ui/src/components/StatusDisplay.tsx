import { useState } from 'react';
import { Participant } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, XCircle, ArrowLeft, Save, Mail } from 'lucide-react';
import { toast } from 'sonner';

interface StatusDisplayProps {
  participant: Participant;
  onStatusUpdate: (newStatus: string) => Promise<void>;
  onBack: () => void;
}

export default function StatusDisplay({ participant, onStatusUpdate, onBack }: StatusDisplayProps) {
  const [selectedStatus, setSelectedStatus] = useState(participant.status);
  const [isUpdating, setIsUpdating] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case '未入場':
        return 'bg-gray-500';
      case '入場中':
        return 'bg-blue-500';
      case '退出中':
        return 'bg-orange-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case '未入場':
        return 'secondary';
      case '入場中':
        return 'default';
      case '退出中':
        return 'outline';
      default:
        return 'secondary';
    }
  };

  const handleSave = async () => {
    if (selectedStatus === participant.status) {
      toast.info('ステータスに変更はありません');
      return;
    }

    setIsUpdating(true);
    try {
      await onStatusUpdate(selectedStatus);
      toast.success('ステータスを更新しました');
    } catch (error) {
      toast.error('ステータスの更新に失敗しました');
      console.error('Error updating status:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-4">
      <Card className={`${getStatusColor(participant.status)} text-white`}>
        <CardHeader className="text-center pb-4">
          <CardTitle className="text-3xl font-bold">{participant.status}</CardTitle>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">参加者情報</CardTitle>
          <CardDescription className="flex items-center gap-1">
            <Mail className="h-3 w-3" />
            {participant.id}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between items-center py-2 border-b">
              <span className="font-medium text-gray-700">参加者名</span>
              <span className="font-bold text-lg">{participant.name}</span>
            </div>

            <div className="flex justify-between items-center py-2 border-b">
              <span className="font-medium text-gray-700">振り込み状況</span>
              <div className="flex items-center gap-2">
                {participant.paymentStatus ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                    <span className="font-bold text-green-600">振込済み</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-5 w-5 text-red-500" />
                    <span className="font-bold text-red-600">未振り込み</span>
                  </>
                )}
              </div>
            </div>

            <div className="flex justify-between items-center py-2">
              <span className="font-medium text-gray-700">現在のステータス</span>
              <Badge variant={getStatusBadgeVariant(participant.status)} className="text-sm px-3 py-1">
                {participant.status}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">ステータス変更</CardTitle>
          <CardDescription>新しいステータスを選択してください</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Select value={selectedStatus} onValueChange={setSelectedStatus}>
            <SelectTrigger className="h-14 text-lg">
              <SelectValue placeholder="ステータスを選択" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="未入場" className="text-lg py-3">
                未入場
              </SelectItem>
              <SelectItem value="入場中" className="text-lg py-3">
                入場中
              </SelectItem>
              <SelectItem value="退出中" className="text-lg py-3">
                退出中
              </SelectItem>
            </SelectContent>
          </Select>

          <Button
            onClick={handleSave}
            disabled={isUpdating || selectedStatus === participant.status}
            className="w-full h-14 text-lg"
            size="lg"
          >
            <Save className="mr-2 h-5 w-5" />
            {isUpdating ? '更新中...' : 'ステータスを保存'}
          </Button>
        </CardContent>
      </Card>

      <Button onClick={onBack} variant="outline" className="w-full h-14 text-lg" size="lg">
        <ArrowLeft className="mr-2 h-5 w-5" />
        戻る
      </Button>
    </div>
  );
}