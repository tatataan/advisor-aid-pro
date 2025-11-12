import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, CheckCircle2, AlertTriangle, ChevronDown, ChevronRight } from "lucide-react";
import { mockKPIData } from "@/data/mockData";
import { useThemesWithHistory, MiddleThemeStatus } from "@/hooks/useThemesWithHistory";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useState } from "react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  TooltipProps,
} from "recharts";

// Custom Tooltip Component for showing 達成率
const CustomAchievementTooltip = ({ active, payload }: TooltipProps<number, string>) => {
  if (active && payload && payload.length > 0) {
    const data = payload[0].payload as any;
    return (
      <div className="bg-background border border-border rounded-lg p-3 shadow-lg">
        <p className="font-medium text-foreground mb-1">{data.month}</p>
        <p className="text-sm text-muted-foreground">
          計画: {typeof data.planned === 'number' ? data.planned.toLocaleString() : data.planned}
        </p>
        <p className="text-sm text-muted-foreground">
          実績: {typeof data.actual === 'number' ? data.actual.toLocaleString() : data.actual}
        </p>
        <p className="text-sm font-bold text-primary mt-1">
          達成率: {data.achievementRate}%
        </p>
      </div>
    );
  }
  return null;
};

interface AgencySummaryProps {
  agencyId: string;
}

const AgencySummary = ({ agencyId }: AgencySummaryProps) => {
  const { data: themesData, isLoading } = useThemesWithHistory(agencyId);

  const getStatusConfig = (
    status: MiddleThemeStatus
  ): { icon: any; label: string; color: string; variant: any } => {
    switch (status) {
      case "要対応":
        return {
          icon: AlertCircle,
          label: "要対応",
          color: "text-destructive",
          variant: "destructive",
        };
      case "経過観察":
        return {
          icon: AlertTriangle,
          label: "経過観察",
          color: "text-warning",
          variant: "default",
        };
      case "良好":
        return {
          icon: CheckCircle2,
          label: "良好",
          color: "text-success",
          variant: "secondary",
        };
      case "ヒアリング前":
        return {
          icon: AlertCircle,
          label: "ヒアリング前",
          color: "text-muted-foreground",
          variant: "outline",
        };
    }
  };

  const aggregateMajorThemeStatus = (middleThemes: typeof themesData[0]['middleThemes']): MiddleThemeStatus => {
    if (middleThemes.some(mt => mt.status === "要対応")) return "要対応";
    if (middleThemes.some(mt => mt.status === "経過観察")) return "経過観察";
    if (middleThemes.some(mt => mt.status === "ヒアリング前")) return "ヒアリング前";
    return "良好";
  };

  const CollapsibleMajorThemeItem = ({
    majorTheme,
    middleThemes,
  }: {
    majorTheme: string;
    middleThemes: typeof themesData[0]['middleThemes'];
  }) => {
    const [isOpen, setIsOpen] = useState(false);
    const aggregatedStatus = aggregateMajorThemeStatus(middleThemes);
    const config = getStatusConfig(aggregatedStatus);
    const Icon = config.icon;

    return (
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger className="w-full">
          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg hover:bg-muted/70 transition-colors">
            <div className="flex items-center gap-3">
              {isOpen ? (
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              ) : (
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              )}
              <Icon className={`h-5 w-5 ${config.color}`} />
              <span className="font-medium text-foreground">{majorTheme}</span>
            </div>
            <Badge variant={config.variant}>{config.label}</Badge>
          </div>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="ml-4 mt-2 space-y-2 border-l-2 border-border pl-4">
            {middleThemes.map((middleTheme) => {
              const mtConfig = getStatusConfig(middleTheme.status);
              const MTIcon = mtConfig.icon;
              return (
                <div
                  key={middleTheme.middleTheme}
                  className="flex items-center justify-between p-3 bg-background rounded-md"
                >
                  <div className="flex items-center gap-2">
                    <MTIcon className={`h-4 w-4 ${mtConfig.color}`} />
                    <span className="text-sm text-foreground">{middleTheme.middleTheme}</span>
                  </div>
                  <Badge variant={mtConfig.variant} className="text-xs">
                    {mtConfig.label}
                  </Badge>
                </div>
              );
            })}
          </div>
        </CollapsibleContent>
      </Collapsible>
    );
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>経営課題ステータス</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">読み込み中...</div>
          ) : themesData && themesData.length > 0 ? (
            themesData
              .filter(themeGroup => themeGroup.majorTheme !== "VI. アイスブレイク・リレーション構築")
              .map((themeGroup) => (
                <CollapsibleMajorThemeItem
                  key={themeGroup.majorTheme}
                  majorTheme={themeGroup.majorTheme}
                  middleThemes={themeGroup.middleThemes}
                />
              ))
          ) : (
            <div className="text-center py-8 text-muted-foreground">データがありません</div>
          )}
        </CardContent>
      </Card>

      {/* パフォーマンス指標セクションヘッダー */}
      <Card className="bg-primary/5 border-primary/20">
        <CardHeader className="pb-3">
          <CardTitle className="text-xl flex items-center gap-2">
            📊 パフォーマンス指標
          </CardTitle>
          <p className="text-sm text-muted-foreground">代理店の業績・活動・品質に関する指標</p>
        </CardHeader>
      </Card>

      {/* 成果に関する指標 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">1. 成果に関する指標</CardTitle>
          <p className="text-sm text-muted-foreground">代理店のパフォーマンス</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-6 md:grid-cols-3">
            <div>
              <h4 className="text-sm font-medium mb-3 text-foreground">新契約ANP（計画 vs 実績）</h4>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={mockKPIData.achievementRateANP}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip content={<CustomAchievementTooltip />} />
                  <Legend />
                  <Bar dataKey="planned" fill="hsl(var(--muted))" name="計画" />
                  <Bar dataKey="actual" fill="hsl(var(--chart-1))" name="実績" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3 text-foreground">新規契約件数（計画 vs 実績）</h4>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={mockKPIData.achievementRateContracts}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip content={<CustomAchievementTooltip />} />
                  <Legend />
                  <Bar dataKey="planned" fill="hsl(var(--muted))" name="計画" />
                  <Bar dataKey="actual" fill="hsl(var(--chart-3))" name="実績" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3 text-foreground">継続率推移（目標 vs 実績）</h4>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={mockKPIData.retentionRateTrend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} domain={[85, 100]} />
                  <Tooltip content={<CustomAchievementTooltip />} />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="planned"
                    stroke="hsl(var(--muted-foreground))"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    name="目標"
                  />
                  <Line
                    type="monotone"
                    dataKey="actual"
                    stroke="hsl(var(--chart-5))"
                    strokeWidth={2}
                    name="実績"
                  />
                </LineChart>
              </ResponsiveContainer>
              <p className="text-center text-2xl font-bold text-foreground mt-2">
                {mockKPIData.retentionRateTrend[mockKPIData.retentionRateTrend.length - 1]?.actual}%
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 育成・品質に関する指標 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">2. 育成・品質に関する指標</CardTitle>
          <p className="text-sm text-muted-foreground">代理店の能力・コンプライアンス</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <h4 className="text-sm font-medium mb-3 text-foreground">募集品質スコア（目標 vs 実績）</h4>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={mockKPIData.qualityScore}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} domain={[70, 100]} />
                  <Tooltip content={<CustomAchievementTooltip />} />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="target"
                    stroke="hsl(var(--muted-foreground))"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    name="目標"
                  />
                  <Line
                    type="monotone"
                    dataKey="actual"
                    stroke="hsl(var(--chart-4))"
                    strokeWidth={2}
                    name="実績"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3 text-foreground">研修参加状況（月次推移）</h4>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={mockKPIData.trainingParticipation}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="required" fill="hsl(var(--muted))" name="必須" />
                  <Bar dataKey="attended" fill="hsl(var(--chart-2))" name="参加" />
                </BarChart>
              </ResponsiveContainer>
              <p className="text-center text-sm text-muted-foreground mt-2">
                平均参加率: {Math.round(mockKPIData.trainingParticipation.reduce((sum, item) => sum + item.attendanceRate, 0) / mockKPIData.trainingParticipation.length)}%
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 活動に関する指標 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">3. 活動に関する指標</CardTitle>
          <p className="text-sm text-muted-foreground">プロセス・効率性</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <h4 className="text-sm font-medium mb-3 text-foreground">訪問・面談頻度（計画vs実績）</h4>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={mockKPIData.visitFrequency}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="planned" fill="hsl(var(--muted))" name="計画" />
                  <Bar dataKey="actual" fill="hsl(var(--chart-5))" name="実績" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3 text-foreground">提案実行支援件数（計画 vs 実績）</h4>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={mockKPIData.proposalSupport}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip content={<CustomAchievementTooltip />} />
                  <Legend />
                  <Bar dataKey="planned" fill="hsl(var(--muted))" name="計画" />
                  <Bar dataKey="actual" fill="hsl(var(--chart-1))" name="実績" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium mb-3 text-foreground">本部施策の浸透率（月次推移）</h4>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={mockKPIData.policyAdoptionRate}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} domain={[0, 100]} />
                <Tooltip content={<CustomAchievementTooltip />} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="target"
                  stroke="hsl(var(--muted-foreground))"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  name="目標"
                />
                <Line
                  type="monotone"
                  dataKey="actual"
                  stroke="hsl(var(--chart-5))"
                  strokeWidth={2}
                  name="実績"
                />
              </LineChart>
            </ResponsiveContainer>
            <p className="text-center text-2xl font-bold text-foreground mt-2">
              {mockKPIData.policyAdoptionRate[mockKPIData.policyAdoptionRate.length - 1]?.actual}%
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AgencySummary;
