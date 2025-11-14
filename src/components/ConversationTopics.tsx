import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertCircle, Tag, Hash, Pin } from "lucide-react";
import TopicDetailModal from "./TopicDetailModal";
import { ConversationTopic } from "@/types";
import { useConversationTopics, useToggleTopicPin, useUpdateTopicStatus } from "@/hooks/useConversationTopics";
import { cn, MAJOR_THEME_ORDER } from "@/lib/utils";
import { TopicFilters, FilterState } from "./TopicFilters";
import { toast } from "sonner";
import { StatusSelect } from "./StatusSelect";

interface ConversationTopicsProps {
  agencyId: string;
}

const ConversationTopics = ({ agencyId }: ConversationTopicsProps) => {
  const [sortBy, setSortBy] = useState<"priority" | "category">("priority");
  const [selectedTopic, setSelectedTopic] = useState<ConversationTopic | null>(null);
  const [filters, setFilters] = useState<FilterState>({
    priorities: new Set(),
    statuses: new Set(),
    majorThemes: new Set(),
  });
  const { data: topics = [], isLoading } = useConversationTopics(agencyId);
  const togglePin = useToggleTopicPin();
  const updateStatus = useUpdateTopicStatus();

  const availableMajorThemes = [...new Set(topics.map(t => t.majorTheme))].sort((a, b) => {
    const indexA = MAJOR_THEME_ORDER.indexOf(a as any);
    const indexB = MAJOR_THEME_ORDER.indexOf(b as any);
    return indexA - indexB;
  });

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

  // Filter topics
  const filteredTopics = topics.filter((topic) => {
    // Priority filter
    if (filters.priorities.size > 0 && !filters.priorities.has(topic.priority)) {
      return false;
    }
    
    // Status filter
    if (filters.statuses.size > 0 && topic.status && !filters.statuses.has(topic.status)) {
      return false;
    }
    
    // Major theme filter
    if (filters.majorThemes.size > 0 && !filters.majorThemes.has(topic.majorTheme)) {
      return false;
    }
    
    return true;
  });

  // Sort topics with pinned always at top
  const sortedTopics = [...filteredTopics].sort((a, b) => {
    // Pinned topics always come first
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    
    // Then apply sorting logic
    if (sortBy === "priority") {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    } else {
      if (a.majorTheme !== b.majorTheme) {
        const indexA = MAJOR_THEME_ORDER.indexOf(a.majorTheme as any);
        const indexB = MAJOR_THEME_ORDER.indexOf(b.majorTheme as any);
        return indexA - indexB;
      }
      return a.middleTheme.localeCompare(b.middleTheme);
    }
  });

  const handleTogglePin = async (e: React.MouseEvent, topicId: string, currentPinned: boolean) => {
    e.stopPropagation(); // Prevent opening the modal
    
    try {
      await togglePin.mutateAsync({
        topicId,
        pinned: !currentPinned,
      });
      toast.success(currentPinned ? "ピン留めを解除しました" : "ピン留めしました");
    } catch (error) {
      console.error("Error toggling pin:", error);
      toast.error("ピン留めの更新に失敗しました");
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>テーマ一覧</CardTitle>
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
              テーマ一覧
            </CardTitle>
            <div className="flex items-center gap-2">
              <TopicFilters
                filters={filters}
                onFilterChange={setFilters}
                availableMajorThemes={availableMajorThemes}
              />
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
          </div>
          {(filters.priorities.size > 0 || filters.statuses.size > 0 || filters.majorThemes.size > 0) && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>フィルター適用中: {filteredTopics.length}件 / {topics.length}件</span>
            </div>
          )}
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
                        </div>
                        
                        <h4 className="font-semibold text-base leading-tight">
                          {topic.title}
                        </h4>
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {topic.background}
                        </p>
                      </div>
                      
                      {/* Action area: Status + Pin */}
                      <div className="flex flex-col items-end gap-2 flex-shrink-0">
                        {/* Status selector */}
                        {topic.status && (
                          <div onClick={(e) => e.stopPropagation()}>
                            <StatusSelect
                              value={topic.status}
                              onChange={(newStatus) => {
                                updateStatus.mutateAsync({
                                  topicId: topic.id,
                                  status: newStatus,
                                }).then(() => {
                                  toast.success("ステータスを更新しました");
                                }).catch((error) => {
                                  console.error("Error updating status:", error);
                                  toast.error("ステータスの更新に失敗しました");
                                });
                              }}
                              size="sm"
                            />
                          </div>
                        )}
                        
                        {/* Pin button */}
                        <Button
                          variant="ghost"
                          size="icon"
                          className={cn(
                            "h-8 w-8",
                            topic.pinned && "text-primary"
                          )}
                          onClick={(e) => handleTogglePin(e, topic.id, topic.pinned || false)}
                        >
                          <Pin className={cn("h-4 w-4", topic.pinned && "fill-current")} />
                        </Button>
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
