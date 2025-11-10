import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { AgencyStatus } from "@/types";
import { toast } from "@/hooks/use-toast";
import { mockManagementStatus } from "@/data/mockData";

interface StatusUpdateModalProps {
  open: boolean;
  onClose: () => void;
}

const StatusUpdateModal = ({ open, onClose }: StatusUpdateModalProps) => {
  const [businessPlanStatus, setBusinessPlanStatus] = useState<AgencyStatus>(
    mockManagementStatus.businessPlan
  );
  const [businessPlanReason, setBusinessPlanReason] = useState("");
  const [organizationStatus, setOrganizationStatus] = useState<AgencyStatus>(
    mockManagementStatus.organization
  );
  const [organizationReason, setOrganizationReason] = useState("");
  const [operationsStatus, setOperationsStatus] = useState<AgencyStatus>(
    mockManagementStatus.operations
  );
  const [operationsReason, setOperationsReason] = useState("");

  const handleSave = () => {
    toast({
      title: "保存完了",
      description: "経営課題ステータスを更新しました",
    });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>経営課題ステータス修正</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="space-y-4 p-4 bg-muted/50 rounded-lg">
            <h3 className="font-semibold text-foreground">① 事業計画</h3>
            <div className="grid gap-4">
              <div className="space-y-2">
                <Label>ステータス</Label>
                <Select
                  value={businessPlanStatus}
                  onValueChange={(v: AgencyStatus) => setBusinessPlanStatus(v)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="critical">要対応</SelectItem>
                    <SelectItem value="warning">経過観察</SelectItem>
                    <SelectItem value="good">良好</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>主要因</Label>
                <Select
                  value={businessPlanReason}
                  onValueChange={setBusinessPlanReason}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="選択してください" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="succession">事業承継未着手</SelectItem>
                    <SelectItem value="strategy">戦略不明確</SelectItem>
                    <SelectItem value="market">市場環境変化</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="space-y-4 p-4 bg-muted/50 rounded-lg">
            <h3 className="font-semibold text-foreground">② 組織・人材</h3>
            <div className="grid gap-4">
              <div className="space-y-2">
                <Label>ステータス</Label>
                <Select
                  value={organizationStatus}
                  onValueChange={(v: AgencyStatus) => setOrganizationStatus(v)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="critical">要対応</SelectItem>
                    <SelectItem value="warning">経過観察</SelectItem>
                    <SelectItem value="good">良好</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>主要因</Label>
                <Select
                  value={organizationReason}
                  onValueChange={setOrganizationReason}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="選択してください" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="retention">人材定着率低下</SelectItem>
                    <SelectItem value="recruitment">採用難</SelectItem>
                    <SelectItem value="training">育成体制不足</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="space-y-4 p-4 bg-muted/50 rounded-lg">
            <h3 className="font-semibold text-foreground">③ 業務・財務</h3>
            <div className="grid gap-4">
              <div className="space-y-2">
                <Label>ステータス</Label>
                <Select
                  value={operationsStatus}
                  onValueChange={(v: AgencyStatus) => setOperationsStatus(v)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="critical">要対応</SelectItem>
                    <SelectItem value="warning">経過観察</SelectItem>
                    <SelectItem value="good">良好</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>主要因</Label>
                <Select
                  value={operationsReason}
                  onValueChange={setOperationsReason}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="選択してください" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="retention_rate">継続率低下</SelectItem>
                    <SelectItem value="efficiency">業務効率化遅れ</SelectItem>
                    <SelectItem value="compliance">コンプライアンス</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            キャンセル
          </Button>
          <Button onClick={handleSave}>この内容で保存する</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default StatusUpdateModal;
