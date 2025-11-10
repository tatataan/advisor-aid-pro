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

const AgencySummary = () => {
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

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">ANP推移</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={mockKPIData.anp}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="value" fill="hsl(var(--chart-1))" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">保有契約高推移</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={mockKPIData.contracts}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="hsl(var(--chart-2))"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">13ヶ月目継続率</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={mockKPIData.retention}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={2}
                dataKey="value"
              >
                {mockKPIData.retention.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
          <p className="text-center text-2xl font-bold text-foreground mt-2">
            82%
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default AgencySummary;
