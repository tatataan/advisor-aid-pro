export type AgencyStatus = "critical" | "warning" | "good";
export type Priority = "high" | "medium" | "low";
export type TopicCategory = "business_plan" | "organization" | "operations" | "industry" | "region" | "icebreaker";

export interface Agency {
  id: string;
  name: string;
  managerName: string;
  avatarUrl?: string;
  alerts: Alert[];
}

export interface Alert {
  category: "事業承継" | "人材育成" | "コンプライアンス";
  status: "未着手" | "進行中" | "対応済み";
}

export interface ConversationTopic {
  id: string;
  category: TopicCategory;
  categoryLabel: string;
  priority: Priority;
  title: string;
  summary: string;
  background: string;
  proposedAction: string;
  supportMeasures: string;
  referenceUrl?: string;
  relatedHistoryIds?: string[];
}

export interface ManagementStatus {
  businessPlan: AgencyStatus;
  organization: AgencyStatus;
  operations: AgencyStatus;
}

export interface KPIData {
  // 成果に関する指標
  achievementRateANP: { month: string; monthly: number; cumulative: number }[]; // 新契約ANP達成率（月別・累計）
  achievementRateContracts: { month: string; monthly: number; cumulative: number }[]; // 新規契約件数達成率（月別・累計）
  
  // 育成・品質に関する指標
  qualityScore: { month: string; value: number }[]; // 募集品質スコア
  trainingParticipation: { category: string; value: number; fill: string }[]; // 研修参加状況
  retentionRate: number; // 定着・継続率
  
  // 活動に関する指標
  visitFrequency: { month: string; planned: number; actual: number }[]; // 訪問実績
  proposalSupport: { month: string; value: number }[]; // 提案実行支援件数
  policyAdoptionRate: number; // 本部施策の浸透率
}

export interface HearingHistory {
  id: string;
  category: "経営者情報" | "事業計画" | "組織・人材" | "業務・財務";
  content: string;
  staffName: string;
  date: string;
}

export interface StatusUpdateForm {
  businessPlan: {
    status: AgencyStatus;
    reason: string;
  };
  organization: {
    status: AgencyStatus;
    reason: string;
  };
  operations: {
    status: AgencyStatus;
    reason: string;
  };
}
