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
} from "recharts";

interface AgencySummaryProps {
  agencyId: string;
}

const AgencySummary = ({ agencyId }: AgencySummaryProps) => {
  const { data: themesData, isLoading } = useThemesWithHistory(agencyId);

  // Filter out アイスブレーク theme
  const filteredThemesData = themesData?.filter(
    group => group.majorTheme !== "アイスブレーク" as any
  );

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

  const aggregateMajorThemeStatus = (middleThemes: typeof filteredThemesData[0]['middleThemes']): MiddleThemeStatus => {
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
    middleThemes: typeof filteredThemesData[0]['middleThemes'];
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
          ) : filteredThemesData && filteredThemesData.length > 0 ? (
            filteredThemesData.map((themeGroup) => (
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

      {/* 成果に関する指標 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">1. 成果に関する指標</CardTitle>
          <p className="text-sm text-muted-foreground">代理店のパフォーマンス</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-6 md:grid-cols-3">
            <div>
              <h4 className="text-sm font-medium mb-3 text-foreground">新契約ANP達成率（目標比%）</h4>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={mockKPIData.achievementRateANP}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} domain={[80, 120]} />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="monthly"
                    stroke="hsl(var(--chart-1))"
                    strokeWidth={2}
                    name="月別"
                  />
                  <Line
                    type="monotone"
                    dataKey="cumulative"
                    stroke="hsl(var(--chart-2))"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    name="年間累計"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3 text-foreground">新規契約件数達成率（目標比%）</h4>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={mockKPIData.achievementRateContracts}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} domain={[80, 120]} />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="monthly"
                    stroke="hsl(var(--chart-3))"
                    strokeWidth={2}
                    name="月別"
                  />
                  <Line
                    type="monotone"
                    dataKey="cumulative"
                    stroke="hsl(var(--chart-4))"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    name="年間累計"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3 text-foreground">継続率推移</h4>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={mockKPIData.retentionRateTrend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} domain={[85, 100]} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="hsl(var(--chart-5))"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
              <p className="text-center text-2xl font-bold text-foreground mt-2">
                {mockKPIData.retentionRate}%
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
              <h4 className="text-sm font-medium mb-3 text-foreground">募集品質スコア</h4>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={mockKPIData.qualityScore}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} domain={[70, 100]} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="hsl(var(--chart-4))"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3 text-foreground">研修参加状況</h4>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={mockKPIData.trainingParticipation}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {mockKPIData.trainingParticipation.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
              <p className="text-center text-2xl font-bold text-foreground mt-2">
                {mockKPIData.trainingParticipation[0].value}%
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
              <h4 className="text-sm font-medium mb-3 text-foreground">提案実行支援件数</h4>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={mockKPIData.proposalSupport}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="value" fill="hsl(var(--chart-1))" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="font-medium text-foreground">本部施策の浸透率</span>
              <span className="text-2xl font-bold text-foreground">{mockKPIData.policyAdoptionRate}%</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AgencySummary;
