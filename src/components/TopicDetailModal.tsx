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
import { MessageSquare, Users, ExternalLink, Tag, Hash } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { StatusSelect } from "./StatusSelect";
import { useUpdateTopicStatus } from "@/hooks/useConversationTopics";

interface TopicDetailModalProps {
  topic: ConversationTopic | null;
  onClose: () => void;
}

const TopicDetailModal = ({ topic, onClose }: TopicDetailModalProps) => {
  const [showReactionForm, setShowReactionForm] = useState(false);
  const [reaction, setReaction] = useState("");
  const { toast } = useToast();
  const updateStatus = useUpdateTopicStatus();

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

  const getMajorThemeColor = (majorTheme: string) => {
    switch (majorTheme) {
      case "経営・戦略":
        return { border: "border-l-chart-1", text: "text-chart-1", bg: "bg-chart-1" };
      case "販売・市場":
        return { border: "border-l-chart-2", text: "text-chart-2", bg: "bg-chart-2" };
      case "人材・育成":
        return { border: "border-l-chart-3", text: "text-chart-3", bg: "bg-chart-3" };
      case "品質・事務":
        return { border: "border-l-chart-4", text: "text-chart-4", bg: "bg-chart-4" };
      case "関係性・要望":
        return { border: "border-l-chart-5", text: "text-chart-5", bg: "bg-chart-5" };
      case "アイスブレイク":
        return { border: "border-l-blue-500", text: "text-blue-600", bg: "bg-blue-100" };
      default:
        return { border: "border-l-gray-300", text: "text-gray-600", bg: "bg-gray-100" };
    }
  };

  return (
    <Dialog open={!!topic} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="space-y-3">
            {/* Major theme indicator with colored dot */}
            <div className="flex items-center gap-1.5">
              <div className={cn("h-2 w-2 rounded-full", getMajorThemeColor(topic.majorTheme).bg)} />
              <span className={cn("text-xs font-medium", getMajorThemeColor(topic.majorTheme).text)}>
                {topic.majorTheme}
              </span>
            </div>
            
            <div className="flex items-center gap-2 flex-wrap">
              {/* Middle theme - prominent */}
              <Badge className="bg-primary/10 text-primary border-primary/30 text-sm">
                <Tag className="h-3 w-3 mr-1" />
                {topic.middleTheme}
              </Badge>
              
              {/* Detail theme - subtle */}
              {topic.detailTheme && (
                <Badge variant="outline" className="bg-muted text-muted-foreground text-xs">
                  <Hash className="h-3 w-3 mr-1" />
                  {topic.detailTheme}
                </Badge>
              )}
              
              {/* Priority badge */}
              <Badge variant={getPriorityBadgeVariant(topic.priority)}>
                優先度: {getPriorityLabel(topic.priority)}
              </Badge>
            </div>
            <DialogTitle className="text-xl">{topic.title}</DialogTitle>
            
            {/* Status selector in modal */}
            <div className="flex items-center gap-2 pt-2">
              <span className="text-sm text-muted-foreground">ステータス:</span>
              {topic.status && (
                <StatusSelect
                  value={topic.status}
                  onChange={(newStatus) => {
                    updateStatus.mutateAsync({
                      topicId: topic.id,
                      status: newStatus,
                    }).then(() => {
                      toast({
                        title: "更新完了",
                        description: "ステータスを更新しました",
                      });
                    }).catch((error) => {
                      console.error("Error updating status:", error);
                      toast({
                        title: "エラー",
                        description: "ステータスの更新に失敗しました",
                        variant: "destructive",
                      });
                    });
                  }}
                  size="default"
                />
              )}
            </div>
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
            <h3 className="font-semibold mb-2 text-foreground">推薦実施事項</h3>
            <div className="bg-muted/50 p-4 rounded-lg">
              <p className="text-sm leading-relaxed whitespace-pre-wrap">
                {topic.recommendedActions}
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
