import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, CheckCircle2, AlertTriangle } from "lucide-react";
import { mockManagementStatus, mockKPIData } from "@/data/mockData";
import { AgencyStatus } from "@/types";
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
  const getStatusConfig = (
    status: AgencyStatus
  ): { icon: any; label: string; color: string; variant: any } => {
    switch (status) {
      case "critical":
        return {
          icon: AlertCircle,
          label: "要対応",
          color: "text-destructive",
          variant: "destructive",
        };
      case "warning":
        return {
          icon: AlertTriangle,
          label: "経過観察",
          color: "text-warning",
          variant: "default",
        };
      case "good":
        return {
          icon: CheckCircle2,
          label: "良好",
          color: "text-success",
          variant: "secondary",
        };
    }
  };

  const StatusItem = ({
    title,
    status,
  }: {
    title: string;
    status: AgencyStatus;
  }) => {
    const config = getStatusConfig(status);
    const Icon = config.icon;

    return (
      <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
        <div className="flex items-center gap-3">
          <Icon className={`h-5 w-5 ${config.color}`} />
          <span className="font-medium text-foreground">{title}</span>
        </div>
        <Badge variant={config.variant}>{config.label}</Badge>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>経営課題ステータス</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <StatusItem title="① 事業計画" status={mockManagementStatus.businessPlan} />
          <StatusItem title="② 組織・人材" status={mockManagementStatus.organization} />
          <StatusItem title="③ 業務・財務" status={mockManagementStatus.operations} />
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
