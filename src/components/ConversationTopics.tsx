import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { mockTopics } from "@/data/mockData";
import { ConversationTopic } from "@/types";
import TopicDetailModal from "./TopicDetailModal";

const ConversationTopics = () => {
  const [sortBy, setSortBy] = useState<"priority" | "category">("priority");
  const [selectedTopic, setSelectedTopic] = useState<ConversationTopic | null>(null);

  const getPriorityBadgeVariant = (priority: string) => {
    switch (priority) {
      case "high":
        return "destructive";
      case "medium":
        return "default";
      default:
        return "secondary";
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case "high":
        return "高";
      case "medium":
        return "中";
      default:
        return "低";
    }
  };

  const sortedTopics = [...mockTopics].sort((a, b) => {
    if (sortBy === "priority") {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    } else {
      return a.categoryLabel.localeCompare(b.categoryLabel);
    }
  });

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">
            代理店サポート テーマ一覧
          </h2>
          <Select value={sortBy} onValueChange={(v: any) => setSortBy(v)}>
            <SelectTrigger className="w-[200px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="priority">AI優先度順</SelectItem>
              <SelectItem value="category">カテゴリ順</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-4">
          {sortedTopics.map((topic) => (
            <Card
              key={topic.id}
              className="cursor-pointer transition-all hover:shadow-lg hover:border-primary/50"
              onClick={() => setSelectedTopic(topic)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline" className="text-xs">
                        {topic.categoryLabel}
                      </Badge>
                      <Badge
                        variant={getPriorityBadgeVariant(topic.priority)}
                        className="text-xs"
                      >
                        優先度: {getPriorityLabel(topic.priority)}
                      </Badge>
                    </div>
                    <CardTitle className="text-base">{topic.title}</CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{topic.summary}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <TopicDetailModal
        topic={selectedTopic}
        onClose={() => setSelectedTopic(null)}
      />
    </>
  );
};

export default ConversationTopics;
