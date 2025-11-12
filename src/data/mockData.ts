import { Agency, ConversationTopic, KPIData, HearingHistory } from "@/types";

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

export const mockKPIData: KPIData = {
  // 成果に関する指標
  achievementRateANP: [
    { month: "4月", actual: 850000, planned: 920000, achievementRate: 92 },
    { month: "5月", actual: 880000, planned: 920000, achievementRate: 96 },
    { month: "6月", actual: 900000, planned: 920000, achievementRate: 98 },
    { month: "7月", actual: 950000, planned: 920000, achievementRate: 103 },
    { month: "8月", actual: 980000, planned: 920000, achievementRate: 107 },
    { month: "9月", actual: 1030000, planned: 920000, achievementRate: 112 },
  ],
  achievementRateContracts: [
    { month: "4月", actual: 42, planned: 48, achievementRate: 88 },
    { month: "5月", actual: 45, planned: 48, achievementRate: 94 },
    { month: "6月", actual: 49, planned: 48, achievementRate: 102 },
    { month: "7月", actual: 47, planned: 48, achievementRate: 98 },
    { month: "8月", actual: 50, planned: 48, achievementRate: 104 },
    { month: "9月", actual: 53, planned: 48, achievementRate: 110 },
  ],
  
  // 育成・品質に関する指標
  qualityScore: [
    { month: "4月", actual: 78, target: 85, achievementRate: 92 },
    { month: "5月", actual: 80, target: 85, achievementRate: 94 },
    { month: "6月", actual: 82, target: 85, achievementRate: 96 },
    { month: "7月", actual: 85, target: 85, achievementRate: 100 },
    { month: "8月", actual: 87, target: 85, achievementRate: 102 },
    { month: "9月", actual: 89, target: 85, achievementRate: 105 },
  ],
  trainingParticipation: [
    { month: "4月", attended: 12, required: 15, attendanceRate: 80 },
    { month: "5月", attended: 14, required: 15, attendanceRate: 93 },
    { month: "6月", attended: 13, required: 15, attendanceRate: 87 },
    { month: "7月", attended: 15, required: 15, attendanceRate: 100 },
    { month: "8月", attended: 14, required: 15, attendanceRate: 93 },
    { month: "9月", attended: 13, required: 15, attendanceRate: 87 },
  ],
  retentionRateTrend: [
    { month: "4月", actual: 92, planned: 95, achievementRate: 97 },
    { month: "5月", actual: 93, planned: 95, achievementRate: 98 },
    { month: "6月", actual: 94, planned: 95, achievementRate: 99 },
    { month: "7月", actual: 94, planned: 95, achievementRate: 99 },
    { month: "8月", actual: 95, planned: 95, achievementRate: 100 },
    { month: "9月", actual: 94, planned: 95, achievementRate: 99 },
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
    { month: "4月", actual: 8, planned: 10, achievementRate: 80 },
    { month: "5月", actual: 9, planned: 10, achievementRate: 90 },
    { month: "6月", actual: 11, planned: 10, achievementRate: 110 },
    { month: "7月", actual: 10, planned: 10, achievementRate: 100 },
    { month: "8月", actual: 13, planned: 10, achievementRate: 130 },
    { month: "9月", actual: 12, planned: 10, achievementRate: 120 },
  ],
  policyAdoptionRate: [
    { month: "4月", actual: 72, target: 80 },
    { month: "5月", actual: 75, target: 80 },
    { month: "6月", actual: 77, target: 80 },
    { month: "7月", actual: 78, target: 80 },
    { month: "8月", actual: 80, target: 80 },
    { month: "9月", actual: 82, target: 80 },
  ],
};

// モックデータは使用しません（データベースから取得）
export const mockHearingHistory: HearingHistory[] = [];
