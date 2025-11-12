import { Agency, ConversationTopic, ManagementStatus, KPIData, HearingHistory } from "@/types";

export const mockAgencies: Agency[] = [
  {
    id: "1",
    name: "町田パートナーズ",
    managerName: "田中太郎",
    alerts: [
      { category: "事業承継", status: "未着手" },
    ],
  },
  {
    id: "2",
    name: "横浜総合代理店",
    managerName: "佐藤花子",
    alerts: [
      { category: "人材育成", status: "進行中" },
    ],
  },
  {
    id: "3",
    name: "川崎サポート",
    managerName: "鈴木一郎",
    alerts: [],
  },
  {
    id: "4",
    name: "相模原エージェンシー",
    managerName: "高橋美咲",
    alerts: [
      { category: "コンプライアンス", status: "未着手" },
    ],
  },
];

// モックデータは使用しません（データベースから取得）
export const mockTopics: ConversationTopic[] = [];

export const mockManagementStatus: ManagementStatus = {
  businessPlan: "critical",
  organization: "warning",
  operations: "good",
};

export const mockKPIData: KPIData = {
  // 成果に関する指標
  achievementRateANP: [
    { month: "4月", monthly: 92, cumulative: 92 },
    { month: "5月", monthly: 95, cumulative: 93.5 },
    { month: "6月", monthly: 98, cumulative: 95 },
    { month: "7月", monthly: 103, cumulative: 97 },
    { month: "8月", monthly: 107, cumulative: 99 },
    { month: "9月", monthly: 112, cumulative: 101.2 },
  ],
  achievementRateContracts: [
    { month: "4月", monthly: 88, cumulative: 88 },
    { month: "5月", monthly: 94, cumulative: 91 },
    { month: "6月", monthly: 102, cumulative: 94.7 },
    { month: "7月", monthly: 98, cumulative: 95.5 },
    { month: "8月", monthly: 105, cumulative: 97.4 },
    { month: "9月", monthly: 110, cumulative: 99.5 },
  ],
  
  // 育成・品質に関する指標
  qualityScore: [
    { month: "4月", value: 78 },
    { month: "5月", value: 80 },
    { month: "6月", value: 82 },
    { month: "7月", value: 85 },
    { month: "8月", value: 87 },
    { month: "9月", value: 89 },
  ],
  trainingParticipation: [
    { category: "参加", value: 85, fill: "hsl(var(--chart-2))" },
    { category: "未参加", value: 15, fill: "hsl(var(--muted))" },
  ],
  retentionRate: 94,
  retentionRateTrend: [
    { month: "4月", value: 92 },
    { month: "5月", value: 93 },
    { month: "6月", value: 94 },
    { month: "7月", value: 94 },
    { month: "8月", value: 95 },
    { month: "9月", value: 94 },
  ],
  
  // 活動に関する指標
  visitFrequency: [
    { month: "4月", planned: 12, actual: 11 },
    { month: "5月", planned: 12, actual: 12 },
    { month: "6月", planned: 12, actual: 13 },
    { month: "7月", planned: 12, actual: 12 },
    { month: "8月", planned: 12, actual: 14 },
    { month: "9月", planned: 12, actual: 13 },
  ],
  proposalSupport: [
    { month: "4月", value: 8 },
    { month: "5月", value: 9 },
    { month: "6月", value: 11 },
    { month: "7月", value: 10 },
    { month: "8月", value: 13 },
    { month: "9月", value: 12 },
  ],
  policyAdoptionRate: 78,
};

// モックデータは使用しません（データベースから取得）
export const mockHearingHistory: HearingHistory[] = [];
