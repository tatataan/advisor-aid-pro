import { useState } from "react";
import { ConversationTopic } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MessageSquare, Users, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface TopicDetailModalProps {
  topic: ConversationTopic | null;
  onClose: () => void;
}

const TopicDetailModal = ({ topic, onClose }: TopicDetailModalProps) => {
  const [showReactionForm, setShowReactionForm] = useState(false);
  const [reaction, setReaction] = useState("");
  const { toast } = useToast();

  if (!topic) return null;

  const handleSaveReaction = () => {
    if (!reaction.trim()) {
      toast({
        title: "エラー",
        description: "反応内容を入力してください",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "保存しました",
      description: "顧客の反応を記録しました",
    });
    
    setReaction("");
    setShowReactionForm(false);
    onClose();
  };

  const getPriorityBadgeVariant = (priority: string) => {
    switch (priority) {
      case "high":
        return "destructive";
      case "medium":
        return "default";
      case "low":
        return "secondary";
      default:
        return "outline";
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case "high":
        return "高";
      case "medium":
        return "中";
      case "low":
        return "低";
      default:
        return priority;
    }
  };

  return (
    <Dialog open={!!topic} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="space-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="outline" className="text-xs">
                {topic.majorTheme}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {topic.middleTheme}
              </Badge>
              <Badge variant={getPriorityBadgeVariant(topic.priority)}>
                優先度: {getPriorityLabel(topic.priority)}
              </Badge>
              {topic.status && (
                <Badge variant="secondary" className="text-xs">
                  {topic.status}
                </Badge>
              )}
            </div>
            <DialogTitle className="text-xl">{topic.title}</DialogTitle>
          </div>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div>
            <h3 className="font-semibold mb-2 text-foreground">背景</h3>
            <div className="bg-muted/50 p-4 rounded-lg">
              <p className="text-sm leading-relaxed whitespace-pre-wrap">
                {topic.background}
              </p>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-2 text-foreground">提案アクション</h3>
            <div className="bg-muted/50 p-4 rounded-lg">
              <p className="text-sm leading-relaxed whitespace-pre-wrap">
                {topic.proposedAction}
              </p>
            </div>
          </div>

          {topic.referenceLinks && topic.referenceLinks.length > 0 && (
            <div>
              <h3 className="font-semibold mb-2 text-foreground">参考リンク</h3>
              <div className="space-y-2">
                {topic.referenceLinks.map((link, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>{link}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <Tabs defaultValue="manager" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="manager" className="gap-2">
              <Users className="h-4 w-4" />
              経営者視点
            </TabsTrigger>
            <TabsTrigger value="recruiter" className="gap-2">
              <MessageSquare className="h-4 w-4" />
              募集人視点
            </TabsTrigger>
          </TabsList>

          <TabsContent value="manager" className="space-y-6 mt-6">
            <div>
              <h3 className="font-semibold mb-2 text-foreground">トークスクリプト</h3>
              <div className="bg-muted/50 p-4 rounded-lg">
                <p className="text-sm leading-relaxed whitespace-pre-wrap">
                  {topic.managerScript}
                </p>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="recruiter" className="space-y-6 mt-6">
            <div>
              <h3 className="font-semibold mb-2 text-foreground">トークスクリプト</h3>
              <div className="bg-muted/50 p-4 rounded-lg">
                <p className="text-sm leading-relaxed whitespace-pre-wrap">
                  {topic.recruiterScript || "募集人向けのスクリプトは登録されていません"}
                </p>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <div className="border-t pt-4">
          {!showReactionForm ? (
            <Button onClick={() => setShowReactionForm(true)} className="w-full">
              顧客の反応を記録する
            </Button>
          ) : (
            <div className="space-y-3">
              <Textarea
                placeholder="顧客の反応や次のアクションを入力してください..."
                value={reaction}
                onChange={(e) => setReaction(e.target.value)}
                rows={4}
              />
              <div className="flex gap-2">
                <Button onClick={handleSaveReaction} className="flex-1">
                  保存
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowReactionForm(false);
                    setReaction("");
                  }}
                  className="flex-1"
                >
                  キャンセル
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TopicDetailModal;
