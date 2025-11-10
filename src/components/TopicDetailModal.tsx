import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, MessageSquare } from "lucide-react";
import { ConversationTopic } from "@/types";
import { toast } from "@/hooks/use-toast";

interface TopicDetailModalProps {
  topic: ConversationTopic | null;
  onClose: () => void;
}

const TopicDetailModal = ({ topic, onClose }: TopicDetailModalProps) => {
  const [showReactionForm, setShowReactionForm] = useState(false);
  const [reaction, setReaction] = useState("");

  const handleSaveReaction = () => {
    if (!reaction.trim()) {
      toast({
        title: "入力エラー",
        description: "お客さまのご反応を入力してください",
        variant: "destructive",
      });
      return;
    }

    // ここで実際にはAPIにデータを送信
    toast({
      title: "記録完了",
      description: "お客さまのご反応をヒアリング履歴に登録しました",
    });

    setReaction("");
    setShowReactionForm(false);
    onClose();
  };

  if (!topic) return null;

  return (
    <Dialog open={!!topic} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline">{topic.categoryLabel}</Badge>
          </div>
          <DialogTitle className="text-xl">{topic.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div>
            <h3 className="font-semibold text-sm text-foreground mb-2">
              背景
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {topic.background}
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-sm text-foreground mb-2">
              提案アクション
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {topic.proposedAction}
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-sm text-foreground mb-2">
              支援策
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {topic.supportMeasures}
            </p>
          </div>

          {topic.referenceUrl && (
            <div>
              <h3 className="font-semibold text-sm text-foreground mb-2">
                参考情報
              </h3>
              <a
                href={topic.referenceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-primary hover:underline flex items-center gap-1"
              >
                詳細はこちら
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          )}

          <div className="border-t pt-4 space-y-4">
            {!showReactionForm ? (
              <Button
                onClick={() => setShowReactionForm(true)}
                className="w-full"
                size="lg"
              >
                <MessageSquare className="h-4 w-4 mr-2" />
                お客さまのご反応を記録
              </Button>
            ) : (
              <div className="space-y-3">
                <h3 className="font-semibold text-sm text-foreground">
                  お客さまのご反応
                </h3>
                <Textarea
                  placeholder="例: 社長はまだ早いと消極的だったが、無料試算のパンフレットは受け取った。来月改めて話題にする。"
                  value={reaction}
                  onChange={(e) => setReaction(e.target.value)}
                  rows={4}
                />
                <div className="flex gap-2">
                  <Button
                    onClick={handleSaveReaction}
                    className="flex-1"
                    variant="default"
                  >
                    この反応をヒアリング履歴に登録する
                  </Button>
                  <Button
                    onClick={() => {
                      setShowReactionForm(false);
                      setReaction("");
                    }}
                    variant="outline"
                  >
                    キャンセル
                  </Button>
                </div>
              </div>
            )}
          </div>

          {topic.relatedHistoryIds && topic.relatedHistoryIds.length > 0 && (
            <div>
              <Button variant="link" className="p-0 h-auto text-sm">
                関連するヒアリング履歴へ移動 →
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TopicDetailModal;
