import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertCircle, Tag, Hash } from "lucide-react";
import TopicDetailModal from "./TopicDetailModal";
import { ConversationTopic } from "@/types";
import { useConversationTopics } from "@/hooks/useConversationTopics";
import { cn } from "@/lib/utils";

interface ConversationTopicsProps {
  agencyId: string;
}

const ConversationTopics = ({ agencyId }: ConversationTopicsProps) => {
  const [sortBy, setSortBy] = useState<"priority" | "category">("priority");
  const [selectedTopic, setSelectedTopic] = useState<ConversationTopic | null>(null);
  const { data: topics = [], isLoading } = useConversationTopics(agencyId);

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

  const sortedTopics = [...topics].sort((a, b) => {
    if (sortBy === "priority") {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    } else {
      if (a.majorTheme !== b.majorTheme) {
        return a.majorTheme.localeCompare(b.majorTheme);
      }
      return a.middleTheme.localeCompare(b.middleTheme);
    }
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>会話テーマ一覧</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">読み込み中...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              会話テーマ一覧
            </CardTitle>
            <Select value={sortBy} onValueChange={(value: "priority" | "category") => setSortBy(value)}>
              <SelectTrigger className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="priority">優先度順</SelectItem>
                <SelectItem value="category">カテゴリ順</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid gap-3">
            {sortedTopics.map((topic) => {
              const majorThemeColors = getMajorThemeColor(topic.majorTheme);
              
              return (
                <Card
                  key={topic.id}
                  className={cn(
                    "cursor-pointer hover:shadow-md transition-all duration-200 hover:border-primary/50 border-l-4",
                    majorThemeColors.border
                  )}
                  onClick={() => setSelectedTopic(topic)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-2">
                        {/* Major theme indicator - small dot + text */}
                        <div className="flex items-center gap-1.5 mb-2">
                          <div className={cn("h-2 w-2 rounded-full", majorThemeColors.bg)} />
                          <span className={cn("text-xs font-medium", majorThemeColors.text)}>
                            {topic.majorTheme}
                          </span>
                        </div>
                        
                        {/* Middle & Detail theme badges with visual hierarchy */}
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
                            {getPriorityLabel(topic.priority)}
                          </Badge>
                          
                          {/* Status badge */}
                          {topic.status && (
                            <Badge variant="secondary" className="text-xs">
                              {topic.status}
                            </Badge>
                          )}
                        </div>
                        
                        <h4 className="font-semibold text-base leading-tight">
                          {topic.title}
                        </h4>
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {topic.background}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <TopicDetailModal
        topic={selectedTopic}
        onClose={() => setSelectedTopic(null)}
      />
    </>
  );
};

export default ConversationTopics;
