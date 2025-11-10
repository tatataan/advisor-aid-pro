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

export const mockTopics: ConversationTopic[] = [
  {
    id: "t1",
    category: "business_plan",
    categoryLabel: "事業計画",
    priority: "high",
    title: "事業承継の準備について",
    summary: "後継者選定および自社株評価の試算をご提案します",
    background: "過去のヒアリングで「事業承継は未着手」という記録があります。また、社長は65歳を迎えられ、そろそろ具体的な準備が必要な時期に差し掛かっています。",
    proposedAction: "まずは自社株の評価額を試算し、後継者候補（ご子息または社内幹部）との対話を開始することをご提案します。",
    supportMeasures: "提携税理士による無料の自社株評価試算サービスをご利用いただけます。また、事業承継セミナーへのご招待も可能です。",
    referenceUrl: "https://example.com/succession-planning",
    relatedHistoryIds: ["h2"],
  },
  {
    id: "t2",
    category: "organization",
    categoryLabel: "組織・人材",
    priority: "medium",
    title: "若手社員の定着率向上施策",
    summary: "福利厚生の見直しと研修プログラムの導入",
    background: "前回の訪問時に「新卒社員が3年以内に退職してしまう」との課題をお聞きしました。",
    proposedAction: "福利厚生の拡充（資格取得支援、社内イベント費用補助）と、若手向けキャリアパス研修の導入をご提案します。",
    supportMeasures: "本社主催の「代理店向け人材定着支援プログラム」への無料参加が可能です。",
    relatedHistoryIds: ["h3"],
  },
  {
    id: "t3",
    category: "operations",
    categoryLabel: "業務・財務",
    priority: "medium",
    title: "13ヶ月目継続率の改善",
    summary: "顧客フォローアップ体制の強化",
    background: "直近3ヶ月の継続率が微減傾向にあります（85% → 82%）。",
    proposedAction: "契約後12ヶ月目のお客様に対する定期フォローコール体制の構築と、スクリプトのご提供をいたします。",
    supportMeasures: "継続率向上のベストプラクティス事例集と、フォローコール用のトークスクリプトテンプレートを提供します。",
  },
  {
    id: "t4",
    category: "industry",
    categoryLabel: "業界話題",
    priority: "low",
    title: "2024年保険業法改正への対応",
    summary: "情報提供義務の拡充に関する最新情報",
    background: "2024年4月施行の改正保険業法により、顧客への情報提供義務が拡充されます。",
    proposedAction: "改正内容の説明会資料と、社内勉強会の開催をご支援します。",
    supportMeasures: "本社法務部による無料相談窓口をご利用いただけます。",
    referenceUrl: "https://example.com/law-update-2024",
  },
  {
    id: "t5",
    category: "icebreaker",
    categoryLabel: "アイスブレイク",
    priority: "low",
    title: "ゴルフコンペのご案内",
    summary: "社長がゴルフ好きとの情報から",
    background: "以前、社長がゴルフをご趣味とされているとお聞きしました。",
    proposedAction: "来月開催予定の代理店親睦ゴルフコンペへのご招待をいたします。",
    supportMeasures: "他の代理店経営者との交流機会としてもご活用いただけます。",
    relatedHistoryIds: ["h4"],
  },
];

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

export const mockHearingHistory: HearingHistory[] = [
  {
    id: "h1",
    category: "経営者情報",
    content: "社長（65歳）は地元商工会の理事も務めており、地域での信頼が厚い。趣味はゴルフで、月2回程度ラウンドされている。",
    staffName: "山田営業",
    date: "2024-08-15",
  },
  {
    id: "h2",
    category: "事業計画",
    content: "事業承継については「まだ早い」とのお考え。後継者候補は長男（現在35歳、他社勤務）だが、本人の意向は未確認とのこと。",
    staffName: "山田営業",
    date: "2024-09-10",
  },
  {
    id: "h3",
    category: "組織・人材",
    content: "新卒採用を毎年2名程度実施しているが、3年以内の離職率が高い（約50%）。原因は明確でないが、キャリアパスが見えにくいのではないかとのご認識。",
    staffName: "山田営業",
    date: "2024-09-10",
  },
  {
    id: "h4",
    category: "業務・財務",
    content: "ANPは順調に伸びているが、13ヶ月目継続率が直近3ヶ月で微減傾向（85% → 82%）。顧客フォロー体制の見直しを検討中。",
    staffName: "山田営業",
    date: "2024-10-05",
  },
];
