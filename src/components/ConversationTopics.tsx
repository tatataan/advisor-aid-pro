import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertCircle } from "lucide-react";
import TopicDetailModal from "./TopicDetailModal";
import { ConversationTopic } from "@/types";
import { useThemes } from "@/hooks/useThemes";

const ConversationTopics = () => {
  const [sortBy, setSortBy] = useState<"priority" | "category">("priority");
  const [selectedTopic, setSelectedTopic] = useState<ConversationTopic | null>(null);
  const { data: topics = [], isLoading } = useThemes();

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

  // 大テーマ・中テーマでグループ化
  const groupedTopics = sortedTopics.reduce((acc, topic) => {
    const majorKey = topic.majorTheme;
    const middleKey = topic.middleTheme;
    
    if (!acc[majorKey]) {
      acc[majorKey] = {};
    }
    if (!acc[majorKey][middleKey]) {
      acc[majorKey][middleKey] = [];
    }
    acc[majorKey][middleKey].push(topic);
    
    return acc;
  }, {} as Record<string, Record<string, ConversationTopic[]>>);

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
        <CardContent className="space-y-6">
          {Object.entries(groupedTopics).map(([majorTheme, middleThemes]) => (
            <div key={majorTheme} className="space-y-4">
              <div className="flex items-center gap-2">
                <h2 className="font-bold text-lg text-foreground">{majorTheme}</h2>
              </div>
              
              {Object.entries(middleThemes).map(([middleTheme, topicList]) => (
                <div key={middleTheme} className="ml-4 space-y-3">
                  <h3 className="font-semibold text-base text-foreground border-l-4 border-primary pl-3">
                    {middleTheme}
                  </h3>
                  
                  <div className="ml-4 grid gap-3">
                    {topicList.map((topic) => (
                      <Card
                        key={topic.id}
                        className="cursor-pointer hover:shadow-md transition-shadow"
                        onClick={() => setSelectedTopic(topic)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <Badge variant={getPriorityBadgeVariant(topic.priority)} className="text-xs">
                                  優先度: {getPriorityLabel(topic.priority)}
                                </Badge>
                              </div>
                              <h4 className="font-semibold mb-2 text-foreground">{topic.title}</h4>
                              <p className="text-sm text-muted-foreground line-clamp-2">
                                {topic.summary}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ))}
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
