import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit } from "lucide-react";
import { MajorTheme } from "@/types";
import StatusUpdateModal from "./StatusUpdateModal";
import { useThemesWithHistory, MiddleThemeStatus } from "@/hooks/useThemesWithHistory";

interface HearingHistoryViewProps {
  agencyId: string;
}

const HearingHistoryView = ({ agencyId }: HearingHistoryViewProps) => {
  const [showStatusModal, setShowStatusModal] = useState(false);
  const { data: themesData = [], isLoading } = useThemesWithHistory(agencyId);
  
  // Filter out アイスブレイク from display
  const filteredThemesData = themesData.filter(group => group.majorTheme !== "アイスブレイク");

  const getStatusConfig = (status: MiddleThemeStatus) => {
    switch (status) {
      case "ヒアリング前":
        return { 
          color: "bg-gray-100 text-gray-700 border-gray-300 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700", 
          icon: "📋" 
        };
      case "良好":
        return { 
          color: "bg-green-100 text-green-700 border-green-300 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800", 
          icon: "✅" 
        };
      case "経過観察":
        return { 
          color: "bg-yellow-100 text-yellow-700 border-yellow-300 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-800", 
          icon: "⚠️" 
        };
      case "要対応":
        return { 
          color: "bg-red-100 text-red-700 border-red-300 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800", 
          icon: "🚨" 
        };
    }
  };

  const getMajorThemeColor = (majorTheme: MajorTheme) => {
    switch (majorTheme) {
      case "経営・戦略":
        return "bg-chart-1/10 text-chart-1 border-chart-1/20";
      case "販売・市場":
        return "bg-chart-2/10 text-chart-2 border-chart-2/20";
      case "人材・育成":
        return "bg-chart-3/10 text-chart-3 border-chart-3/20";
      case "品質・事務":
        return "bg-chart-4/10 text-chart-4 border-chart-4/20";
      case "関係性・要望":
        return "bg-chart-5/10 text-chart-5 border-chart-5/20";
      case "アイスブレイク":
        return "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800/30";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>ヒアリング履歴</CardTitle>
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
            <CardTitle>ヒアリング履歴</CardTitle>
            <Button variant="outline" size="sm" onClick={() => setShowStatusModal(true)}>
              <Edit className="h-4 w-4 mr-2" />
              ステータス修正
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {filteredThemesData.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              テーマ情報がありません
            </p>
          ) : (
            filteredThemesData.map((majorThemeGroup) => (
              <div key={majorThemeGroup.majorTheme} className="space-y-4">
                <div className="flex items-center gap-2">
                  <Badge className={getMajorThemeColor(majorThemeGroup.majorTheme)} variant="outline">
                    {majorThemeGroup.majorTheme}
                  </Badge>
                </div>
                
                {majorThemeGroup.middleThemes.map((middleThemeData) => {
                  const statusConfig = getStatusConfig(middleThemeData.status);
                  
                  return (
                    <div key={middleThemeData.middleTheme} className="ml-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <h3 className="font-semibold text-sm text-foreground border-l-4 border-primary pl-3">
                            {middleThemeData.middleTheme}
                          </h3>
                          <Badge className={statusConfig.color} variant="outline">
                            {statusConfig.icon} {middleThemeData.status}
                          </Badge>
                        </div>
                        <Button size="sm" variant="outline">
                          <Plus className="h-4 w-4 mr-2" />
                          メモを追加
                        </Button>
                      </div>
                      
                      {!middleThemeData.hasHistory ? (
                        <div className="pl-4 ml-2">
                          <div className="bg-muted/30 border border-dashed rounded-lg p-6 text-center">
                            <p className="text-sm text-muted-foreground">
                              📭 情報なし - ヒアリング履歴がありません
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-3 pl-4 border-l-2 border-muted ml-2">
                          {middleThemeData.historyItems.map((item) => (
                            <div key={item.id} className="relative pl-4">
                              <div className="absolute left-0 top-2 w-2 h-2 bg-primary rounded-full -translate-x-[9px]" />
                              <div className="bg-card border rounded-lg p-4">
                                <div className="flex items-start justify-between gap-2 mb-2">
                                  <p className="text-sm text-foreground leading-relaxed flex-1">
                                    {item.content}
                                  </p>
                                  {item.detail_theme && (
                                    <Badge variant="secondary" className="text-xs shrink-0">
                                      {item.detail_theme}
                                    </Badge>
                                  )}
                                </div>
                                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                  <span>{item.staff_name}</span>
                                  <span>•</span>
                                  <span>{item.date}</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <StatusUpdateModal
        open={showStatusModal}
        onClose={() => setShowStatusModal(false)}
      />
    </>
  );
};

export default HearingHistoryView;
