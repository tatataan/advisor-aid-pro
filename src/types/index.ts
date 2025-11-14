export type AgencyStatus = "critical" | "warning" | "good";
export type Priority = "high" | "medium" | "low";
export type TopicCategory = "business_plan" | "organization" | "operations" | "industry" | "region" | "icebreaker";

// Database type (values stored in DB without Roman numerals)
export type MajorThemeDb = 
  | "経営・戦略"
  | "販売・市場"
  | "人材・育成"
  | "品質・事務"
  | "関係性・要望"
  | "アイスブレイク";

// Display type (UI-friendly with Roman numerals)
export type MajorTheme = 
  | "I. 経営・戦略"
  | "II. 販売・市場"
  | "III. 人材・育成"
  | "IV. 品質・事務"
  | "V. 関係性・要望"
  | "アイスブレイク";

export interface Agency {
  id: string;
  name: string;
  managerName: string;
  avatarUrl?: string;
  alerts: Alert[];
  
  // Staff information
  staffCount?: number;
  averageAge?: number;
  averageTenure?: number;
  
  // Business information
  businessType?: string;
  mainProducts?: string[];
  annualAnp?: number;
  annualContracts?: number;
  
  // Personal information for icebreaker
  hobbies?: string[];
  familyStructure?: string;
  localTopics?: string[];
  
  createdAt?: string;
  updatedAt?: string;
}

export interface Alert {
  category: string; // MajorTheme value
  status: "未着手" | "進行中" | "対応済み" | "要対応" | "経過観察" | "良好" | "ヒアリング前";
}

// テーママスター（データベース定義）
export interface ThemeMaster {
  id: string;
  major_theme: MajorTheme;
  middle_theme: string;
  detail_theme: string;
  sample_data: string;
  manager_script: string;
  recruiter_script?: string;
  created_at: string;
  updated_at: string;
}

// 会話トピック（UIで使用）
export interface ConversationTopic {
  id: string;
  themeIds: string[];
  agencyId: string;
  majorTheme: MajorTheme;
  middleTheme: string;
  detailTheme: string;
  
  title: string;
  background: string;
  managerScript: string;
  recruiterScript?: string;
  recommendedActions: string;
  referenceLinks: string[];
  
  priority: Priority;
  status?: "未着手" | "進行中" | "対応済み";
  notes?: string;
  pinned?: boolean;
}

export interface ManagementStatus {
  businessPlan: AgencyStatus;
  organization: AgencyStatus;
  operations: AgencyStatus;
}

export interface KPIData {
  // 成果に関する指標
  achievementRateANP: { month: string; actual: number; planned: number; achievementRate: number }[]; // 新契約ANP（実績・計画・達成率）
  achievementRateContracts: { month: string; actual: number; planned: number; achievementRate: number }[]; // 新規契約件数（実績・計画・達成率）
  
  // 育成・品質に関する指標
  qualityScore: { month: string; actual: number; target: number; achievementRate: number }[]; // 募集品質スコア（実績・目標・達成率）
  trainingParticipation: { month: string; attended: number; required: number; attendanceRate: number }[]; // 研修参加状況（月次推移）
  retentionRateTrend: { month: string; actual: number; planned: number; achievementRate: number }[]; // 継続率推移（実績・目標・達成率）
  
  // 活動に関する指標
  visitFrequency: { month: string; planned: number; actual: number }[]; // 訪問実績
  proposalSupport: { month: string; actual: number; planned: number; achievementRate: number }[]; // 提案実行支援件数（実績・計画・達成率）
  policyAdoptionRate: { month: string; actual: number; target: number }[]; // 本部施策の浸透率（月次推移）
}

export interface HearingHistory {
  id: string;
  agency_id: string;
  major_theme: MajorTheme;
  middle_theme: string;
  detail_theme?: string;
  content: string;
  staff_name: string;
  date: string;
  created_at: string;
  updated_at: string;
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
