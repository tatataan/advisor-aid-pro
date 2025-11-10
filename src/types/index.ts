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
  anp: { month: string; value: number }[];
  contracts: { month: string; value: number }[];
  retention: { category: string; value: number; fill: string }[];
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
