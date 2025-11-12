import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit } from "lucide-react";
import { HearingHistory, MajorTheme } from "@/types";
import StatusUpdateModal from "./StatusUpdateModal";
import { useHearingHistory } from "@/hooks/useHearingHistory";

interface HearingHistoryViewProps {
  agencyId: string;
}

const HearingHistoryView = ({ agencyId }: HearingHistoryViewProps) => {
  const [showStatusModal, setShowStatusModal] = useState(false);
  const { data: historyData = [], isLoading } = useHearingHistory(agencyId);

  const getMajorThemeColor = (majorTheme: MajorTheme) => {
    switch (majorTheme) {
      case "I. 経営・戦略":
        return "bg-chart-1/10 text-chart-1 border-chart-1/20";
      case "II. 販売・市場":
        return "bg-chart-2/10 text-chart-2 border-chart-2/20";
      case "III. 人材・育成":
        return "bg-chart-3/10 text-chart-3 border-chart-3/20";
      case "IV. 品質・事務":
        return "bg-chart-4/10 text-chart-4 border-chart-4/20";
      case "V. 関係性・要望":
        return "bg-chart-5/10 text-chart-5 border-chart-5/20";
      case "VI. アイスブレイク・リレーション構築":
        return "bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/20 dark:text-purple-400 dark:border-purple-800/30";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  // 大テーマ・中テーマでグループ化
  const groupedHistory = historyData.reduce((acc, item) => {
    const majorKey = item.major_theme;
    const middleKey = item.middle_theme;
    
    if (!acc[majorKey]) {
      acc[majorKey] = {};
    }
    if (!acc[majorKey][middleKey]) {
      acc[majorKey][middleKey] = [];
    }
    acc[majorKey][middleKey].push(item);
    
    return acc;
  }, {} as Record<MajorTheme, Record<string, HearingHistory[]>>);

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
          {Object.keys(groupedHistory).length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              ヒアリング履歴がありません
            </p>
          ) : (
            Object.entries(groupedHistory).map(([majorTheme, middleThemes]) => (
              <div key={majorTheme} className="space-y-4">
                <div className="flex items-center gap-2">
                  <Badge className={getMajorThemeColor(majorTheme as MajorTheme)} variant="outline">
                    {majorTheme}
                  </Badge>
                </div>
                
                {Object.entries(middleThemes).map(([middleTheme, items]) => (
                  <div key={middleTheme} className="ml-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-sm text-foreground border-l-4 border-primary pl-3">
                        {middleTheme}
                      </h3>
                      <Button size="sm" variant="outline">
                        <Plus className="h-4 w-4 mr-2" />
                        メモを追加
                      </Button>
                    </div>
                    
                    <div className="space-y-3 pl-4 border-l-2 border-muted ml-2">
                      {items.map((item) => (
                        <div key={item.id} className="relative pl-4">
                          <div className="absolute left-0 top-2 w-2 h-2 bg-primary rounded-full -translate-x-[9px]" />
                          <div className="bg-card border rounded-lg p-4">
                            <p className="text-sm text-foreground mb-2 leading-relaxed">
                              {item.content}
                            </p>
                            <div className="flex items-center gap-3 text-xs text-muted-foreground">
                              <span>{item.staff_name}</span>
                              <span>•</span>
                              <span>{item.date}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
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
