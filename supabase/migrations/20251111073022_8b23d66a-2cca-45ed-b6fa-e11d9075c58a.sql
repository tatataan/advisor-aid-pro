-- Create conversation_topics table for agency-customized content
CREATE TABLE public.conversation_topics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  theme_id UUID REFERENCES public.themes(id),
  agency_id TEXT NOT NULL,
  title TEXT NOT NULL,
  background TEXT NOT NULL,
  manager_script TEXT NOT NULL,
  recruiter_script TEXT,
  proposed_action TEXT NOT NULL,
  reference_links JSONB NOT NULL DEFAULT '[]'::jsonb,
  priority TEXT NOT NULL DEFAULT 'medium',
  status TEXT NOT NULL DEFAULT '未着手',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.conversation_topics ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Conversation topics are viewable by everyone" 
ON public.conversation_topics 
FOR SELECT 
USING (true);

CREATE POLICY "Conversation topics are insertable by everyone" 
ON public.conversation_topics 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Conversation topics are updatable by everyone" 
ON public.conversation_topics 
FOR UPDATE 
USING (true);

-- Add trigger for timestamps
CREATE TRIGGER update_conversation_topics_updated_at
BEFORE UPDATE ON public.conversation_topics
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert customized topics for 町田パートナーズ (agency_id: "1")
INSERT INTO public.conversation_topics (theme_id, agency_id, title, background, manager_script, recruiter_script, proposed_action, reference_links, priority, status) 
SELECT 
  t.id,
  '1',
  CASE 
    WHEN t.detail_theme = '1-1. 経営理念・ビジョンの明確化' THEN '町田パートナーズの経営理念再構築プロジェクト'
    WHEN t.detail_theme = '1-2. 事業承継計画の策定' THEN '5年後の事業承継に向けた後継者育成計画'
    WHEN t.detail_theme = '2-1. 組織体制の最適化' THEN '営業部門の再編成と役割明確化'
    WHEN t.detail_theme = '3-1. 人材育成計画の策定' THEN '次世代リーダー養成プログラムの導入'
    WHEN t.detail_theme = '3-2. 採用戦略の見直し' THEN '新卒採用チャネルの多様化戦略'
    WHEN t.detail_theme = '4-1. 新規顧客開拓戦略' THEN '法人マーケット進出のための営業体制構築'
    WHEN t.detail_theme = '4-2. 既存顧客深耕策' THEN '顧客ライフステージ別アプローチの体系化'
    WHEN t.detail_theme = '5-1. 業績管理の高度化' THEN 'KPI可視化ダッシュボードの導入'
    WHEN t.detail_theme = '6-1. 商品ラインナップの見直し' THEN '医療保険・がん保険の提案強化'
    WHEN t.detail_theme = '7-1. 顧客満足度向上施策' THEN 'アフターフォロー体制の強化'
    WHEN t.detail_theme = '8-1. デジタル化の推進' THEN 'オンライン面談システムの本格導入'
    WHEN t.detail_theme = '9-1. コンプライアンス体制強化' THEN '募集品質チェック体制の構築'
    WHEN t.detail_theme = '10-1. リスク管理体制の構築' THEN '情報セキュリティ対策の強化'
    WHEN t.detail_theme = '11-1. 社内コミュニケーション活性化' THEN '月次全体ミーティングの定例化'
    WHEN t.detail_theme = '12-1. ワークライフバランス推進' THEN 'フレックスタイム制度の導入検討'
  END,
  CASE 
    WHEN t.detail_theme = '1-1. 経営理念・ビジョンの明確化' THEN '町田パートナーズ様では創業15年を迎え、組織が拡大する中で経営理念が浸透しきれていない状況です。募集人一人ひとりが理念に基づいて行動できるよう、再定義と浸透施策が必要です。'
    WHEN t.detail_theme = '1-2. 事業承継計画の策定' THEN '田中社長が5年以内の承継を計画されているものの、後継者候補が未定の状況です。早期の後継者選定と育成プログラムの開始が急務となっています。'
    WHEN t.detail_theme = '2-1. 組織体制の最適化' THEN '営業部門が拡大する中で、役割分担が曖昧になり、効率性が低下しています。明確な組織図と役割定義、権限委譲の仕組みが必要です。'
    WHEN t.detail_theme = '3-1. 人材育成計画の策定' THEN '中堅募集人の育成が課題となっており、次世代リーダー候補が不足しています。体系的な育成プログラムの導入が必要です。'
    WHEN t.detail_theme = '3-2. 採用戦略の見直し' THEN '新卒採用が紹介中心で、優秀な人材の確保が困難になっています。採用チャネルの多様化と採用ブランディングの強化が必要です。'
    WHEN t.detail_theme = '4-1. 新規顧客開拓戦略' THEN '個人顧客中心の営業から、法人マーケットへの進出を検討されています。法人営業のノウハウ習得と体制構築が課題です。'
    WHEN t.detail_theme = '4-2. 既存顧客深耕策' THEN '既存顧客へのアプローチが場当たり的で、ライフイベントに応じた提案ができていません。顧客情報の体系的管理と計画的アプローチが必要です。'
    WHEN t.detail_theme = '5-1. 業績管理の高度化' THEN '業績データがExcelベースで管理されており、リアルタイムな状況把握が困難です。可視化ツールの導入が必要です。'
    WHEN t.detail_theme = '6-1. 商品ラインナップの見直し' THEN '生命保険中心の提案で、医療・がん保険の提案率が低い状況です。商品知識の向上と提案プロセスの見直しが必要です。'
    WHEN t.detail_theme = '7-1. 顧客満足度向上施策' THEN '契約後のフォロー体制が不十分で、解約率がやや高い傾向にあります。アフターフォローの仕組み化が必要です。'
    WHEN t.detail_theme = '8-1. デジタル化の推進' THEN 'コロナ禍で導入したオンライン面談が十分に活用されていません。ツールの使いこなしと顧客への提案力向上が課題です。'
    WHEN t.detail_theme = '9-1. コンプライアンス体制強化' THEN '募集品質のチェック体制が属人的で、ミスが散見されています。ダブルチェック体制の構築が必要です。'
    WHEN t.detail_theme = '10-1. リスク管理体制の構築' THEN '顧客情報の管理がUSBメモリ等で行われており、情報漏洩リスクがあります。クラウドベースの管理への移行が必要です。'
    WHEN t.detail_theme = '11-1. 社内コミュニケーション活性化' THEN '組織拡大に伴い、募集人間のコミュニケーションが希薄化しています。定期的な情報共有の場の設定が必要です。'
    WHEN t.detail_theme = '12-1. ワークライフバランス推進' THEN '長時間労働が常態化しており、離職の一因となっています。柔軟な働き方の導入が必要です。'
  END,
  CASE 
    WHEN t.detail_theme = '1-1. 経営理念・ビジョンの明確化' THEN '田中社長、創業15年の節目に、改めて町田パートナーズの経営理念を再定義しませんか？本部のブランディング専門チームと一緒に、募集人全員が共感できる理念とビジョンを作成し、浸透施策まで一貫してサポートいたします。来月、キックオフミーティングを設定しましょう。'
    WHEN t.detail_theme = '1-2. 事業承継計画の策定' THEN '田中社長、5年後の承継を見据えた後継者育成を最優先課題として取り組みませんか？本部のM&A専門部署から、社内承継・外部承継の両面で選択肢をご提案させていただきます。まずは来月、後継者候補のリストアップと育成ロードマップの作成から始めましょう。'
    WHEN t.detail_theme = '2-1. 組織体制の最適化' THEN '田中社長、営業部門を「新規開拓チーム」「既存深耕チーム」「法人営業チーム」の3つに再編成し、各チームリーダーに権限委譲することで、意思決定のスピードを上げませんか？組織図の作成から役割定義まで、本部の組織コンサルタントがサポートします。'
    WHEN t.detail_theme = '3-1. 人材育成計画の策定' THEN '田中社長、次世代リーダー候補5名を選抜し、本部の「エグゼクティブリーダー養成プログラム」に派遣しませんか？半年間で経営視点、マネジメントスキル、戦略思考を習得できます。来期からのリーダー登用に向けて、今から準備を始めましょう。'
    WHEN t.detail_theme = '3-2. 採用戦略の見直し' THEN '田中社長、新卒採用を大学キャリアセンター、就職サイト、インターンシップの3本柱で展開しませんか？本部の採用支援チームが、町田パートナーズ様専用の採用ブランディング資料とインターンプログラムを作成します。来年度は5名の新卒採用を目指しましょう。'
    WHEN t.detail_theme = '4-1. 新規顧客開拓戦略' THEN '田中社長、法人マーケット進出の第一歩として、まずは従業員20名規模の中小企業向け福利厚生プランの提案から始めませんか？本部の法人営業専門チームが、営業ツールの提供と同行訪問で全面サポートします。初年度は10社の契約獲得を目指しましょう。'
    WHEN t.detail_theme = '4-2. 既存顧客深耕策' THEN '田中社長、既存顧客2,000名を「結婚」「出産」「住宅購入」「子供の独立」などライフステージ別に分類し、それぞれに最適なタイミングで提案するアプローチ体系を構築しませんか？本部のCRMシステムを活用すれば、効率的な管理が可能です。'
    WHEN t.detail_theme = '5-1. 業績管理の高度化' THEN '田中社長、業績データをリアルタイムで可視化するダッシュボードを導入しませんか？募集人別・商品別・エリア別の実績が一目で分かり、迅速な意思決定が可能になります。本部のデータアナリストが、初期設定と運用トレーニングを提供します。'
    WHEN t.detail_theme = '6-1. 商品ラインナップの見直し' THEN '田中社長、医療保険・がん保険の提案率を現在の20%から50%に引き上げることを目標に、募集人向けの商品研修を実施しませんか？本部の商品専門講師が、セールストークの作り方まで実践的にトレーニングします。'
    WHEN t.detail_theme = '7-1. 顧客満足度向上施策' THEN '田中社長、契約後の「3ヶ月・6ヶ月・1年」のタイミングで自動的にフォローメールが送信される仕組みを導入しませんか？本部のカスタマーサクセスチームが、テンプレート作成と運用サポートを提供します。解約率を現在の8%から5%に削減することを目指しましょう。'
    WHEN t.detail_theme = '8-1. デジタル化の推進' THEN '田中社長、オンライン面談を月間面談数の50%まで引き上げることを目標に、募集人向けのオンライン営業スキル研修を実施しませんか？Zoom活用術、画面共有での提案方法、オンラインでの信頼構築など、実践的なスキルを習得できます。'
    WHEN t.detail_theme = '9-1. コンプライアンス体制強化' THEN '田中社長、契約前の重要事項説明書チェックを、営業担当と事務担当のダブルチェック体制にしませんか？本部のコンプライアンス部門が、チェックリストの提供と運用マニュアルの作成をサポートします。募集品質の向上と信頼性の確保を実現しましょう。'
    WHEN t.detail_theme = '10-1. リスク管理体制の構築' THEN '田中社長、顧客情報を本部提供のクラウド型顧客管理システムに移行しませんか？セキュリティ対策が万全で、どこからでも安全にアクセスできます。USBメモリでの持ち出しリスクをゼロにし、情報漏洩を防ぎましょう。移行作業は本部のITサポートチームが全面支援します。'
    WHEN t.detail_theme = '11-1. 社内コミュニケーション活性化' THEN '田中社長、毎月第一月曜日に全体ミーティングを定例化し、業績共有・成功事例発表・本部からの情報提供を行いませんか？募集人同士の横のつながりが強化され、モチベーション向上にもつながります。本部からも毎回、最新情報をお届けします。'
    WHEN t.detail_theme = '12-1. ワークライフバランス推進' THEN '田中社長、コアタイム10時～15時のフレックスタイム制度を試験導入してみませんか？子育て中の募集人や、顧客の都合に合わせた柔軟な働き方が可能になり、離職率の低下も期待できます。本部の労務コンサルタントが、制度設計から就業規則の変更までサポートします。'
  END,
  CASE 
    WHEN t.detail_theme = '1-1. 経営理念・ビジョンの明確化' THEN 'あなたも経営理念策定ワークショップに参加しませんか？町田パートナーズの未来を一緒に考える貴重な機会です。田中社長も、現場の声を大切にしたいと考えています。'
    WHEN t.detail_theme = '1-2. 事業承継計画の策定' THEN '将来、管理職として活躍するため、経営視点を学ぶ研修に参加しませんか？田中社長も次世代リーダーの育成に力を入れており、あなたは有力候補の一人として期待されています。'
    WHEN t.detail_theme = '2-1. 組織体制の最適化' THEN '新しい組織体制では、あなたの得意分野を活かせるチームに配属される予定です。チームリーダーとしてのキャリアパスも用意されており、成長の機会が広がります。'
    WHEN t.detail_theme = '3-1. 人材育成計画の策定' THEN '本部の次世代リーダー養成プログラムへの推薦を検討しています。半年間の集中トレーニングで、マネジメントスキルと経営視点を習得できます。キャリアアップのチャンスです。'
    WHEN t.detail_theme = '3-2. 採用戦略の見直し' THEN '新卒採用の面接官や、インターンシップのメンターを募集しています。後輩育成に関わることで、あなた自身の成長にもつながります。'
    WHEN t.detail_theme = '4-1. 新規顧客開拓戦略' THEN '法人営業に興味はありませんか？本部の専門チームが同行訪問でサポートしてくれるので、未経験でも安心です。新しいスキルを身につけて、キャリアの幅を広げましょう。'
    WHEN t.detail_theme = '4-2. 既存顧客深耕策' THEN '既存顧客へのライフステージ別アプローチ手法を学ぶ研修に参加しませんか？提案の質が上がり、成約率アップにつながります。'
    WHEN t.detail_theme = '5-1. 業績管理の高度化' THEN '新しいダッシュボードでは、あなたの実績がリアルタイムで確認できます。目標達成までの進捗が可視化されるので、モチベーション管理がしやすくなります。'
    WHEN t.detail_theme = '6-1. 商品ラインナップの見直し' THEN '医療保険・がん保険の専門研修を受講して、商品提案の幅を広げませんか？顧客のニーズに応える力が高まり、収入アップにもつながります。'
    WHEN t.detail_theme = '7-1. 顧客満足度向上施策' THEN 'アフターフォローの自動化システムが導入されます。あなたの手間が減り、より質の高いフォローに時間を使えるようになります。'
    WHEN t.detail_theme = '8-1. デジタル化の推進' THEN 'オンライン営業スキル研修で、Zoomを使った効果的な提案方法を学びませんか？移動時間が削減でき、より多くの顧客と面談できるようになります。'
    WHEN t.detail_theme = '9-1. コンプライアンス体制強化' THEN 'ダブルチェック体制により、あなたの募集業務の品質が向上します。ミスが減り、安心して営業活動に集中できる環境を整えます。'
    WHEN t.detail_theme = '10-1. リスク管理体制の構築' THEN '新しいクラウドシステムでは、スマホからでも顧客情報にアクセスできます。外出先でもスムーズに情報確認でき、営業効率が上がります。'
    WHEN t.detail_theme = '11-1. 社内コミュニケーション活性化' THEN '月次ミーティングで、あなたの成功事例を発表してもらえませんか？他のメンバーにとって貴重な学びになりますし、あなたの実績も評価されます。'
    WHEN t.detail_theme = '12-1. ワークライフバランス推進' THEN 'フレックスタイム制度が導入されれば、子供の送迎や習い事の時間に合わせて働けます。仕事と家庭の両立がしやすくなります。'
  END,
  CASE 
    WHEN t.detail_theme = '1-1. 経営理念・ビジョンの明確化' THEN '経営理念策定ワークショップの日程調整｜理念浸透計画の策定｜全募集人向け説明会の開催'
    WHEN t.detail_theme = '1-2. 事業承継計画の策定' THEN '後継者候補リストアップ会議の設定｜本部M&A部門との面談調整｜事業承継ロードマップ作成'
    WHEN t.detail_theme = '2-1. 組織体制の最適化' THEN '組織再編計画書の作成｜チームリーダー候補との面談｜権限委譲ルールの明文化'
    WHEN t.detail_theme = '3-1. 人材育成計画の策定' THEN '次世代リーダー候補の選抜｜本部研修プログラムへの申込｜育成計画書の作成'
    WHEN t.detail_theme = '3-2. 採用戦略の見直し' THEN '採用ブランディング資料の作成依頼｜大学キャリアセンター訪問計画｜インターンシッププログラム設計'
    WHEN t.detail_theme = '4-1. 新規顧客開拓戦略' THEN '法人営業研修への参加申込｜営業ツールの提供依頼｜本部専門チームとの同行訪問調整'
    WHEN t.detail_theme = '4-2. 既存顧客深耕策' THEN '顧客データのライフステージ分類｜CRMシステム導入の検討｜アプローチ計画の策定'
    WHEN t.detail_theme = '5-1. 業績管理の高度化' THEN 'ダッシュボードツールのデモ依頼｜データ連携の設定｜運用トレーニングの実施'
    WHEN t.detail_theme = '6-1. 商品ラインナップの見直し' THEN '医療・がん保険研修の開催依頼｜セールストーク集の作成｜提案プロセスの見直し'
    WHEN t.detail_theme = '7-1. 顧客満足度向上施策' THEN 'フォローメール自動送信システムの導入｜テンプレート作成｜解約率改善目標の設定'
    WHEN t.detail_theme = '8-1. デジタル化の推進' THEN 'オンライン営業スキル研修の開催｜Zoom活用マニュアルの作成｜オンライン面談目標の設定'
    WHEN t.detail_theme = '9-1. コンプライアンス体制強化' THEN 'ダブルチェック体制の構築｜チェックリストの作成｜運用マニュアルの整備'
    WHEN t.detail_theme = '10-1. リスク管理体制の構築' THEN 'クラウドシステムへの移行計画｜セキュリティポリシーの策定｜移行作業の実施'
    WHEN t.detail_theme = '11-1. 社内コミュニケーション活性化' THEN '月次ミーティングの日程設定｜アジェンダテンプレートの作成｜成功事例発表者の選定'
    WHEN t.detail_theme = '12-1. ワークライフバランス推進' THEN 'フレックスタイム制度の試験導入｜就業規則の変更手続き｜運用ガイドラインの作成'
  END,
  CASE 
    WHEN t.detail_theme = '1-1. 経営理念・ビジョンの明確化' THEN '["本部ブランディング支援プログラム", "経営理念策定ガイドライン", "理念浸透成功事例集"]'::jsonb
    WHEN t.detail_theme = '1-2. 事業承継計画の策定' THEN '["事業承継ガイドライン", "本部M&Aサポートプログラム", "後継者育成プログラム案内"]'::jsonb
    WHEN t.detail_theme = '2-1. 組織体制の最適化' THEN '["組織設計コンサルティングサービス", "権限委譲マニュアル", "組織改革成功事例"]'::jsonb
    WHEN t.detail_theme = '3-1. 人材育成計画の策定' THEN '["エグゼクティブリーダー養成プログラム", "本部研修体系図", "育成計画テンプレート"]'::jsonb
    WHEN t.detail_theme = '3-2. 採用戦略の見直し' THEN '["採用ブランディング支援サービス", "新卒採用成功事例", "インターンシッププログラムサンプル"]'::jsonb
    WHEN t.detail_theme = '4-1. 新規顧客開拓戦略' THEN '["法人営業研修プログラム", "中小企業向け福利厚生プラン資料", "法人営業ツールキット"]'::jsonb
    WHEN t.detail_theme = '4-2. 既存顧客深耕策' THEN '["CRMシステム紹介資料", "ライフステージ別提案ガイド", "顧客深耕成功事例"]'::jsonb
    WHEN t.detail_theme = '5-1. 業績管理の高度化' THEN '["業績ダッシュボードデモ動画", "データ分析活用ガイド", "KPI管理マニュアル"]'::jsonb
    WHEN t.detail_theme = '6-1. 商品ラインナップの見直し' THEN '["医療・がん保険セールスガイド", "商品研修プログラム案内", "提案率向上事例集"]'::jsonb
    WHEN t.detail_theme = '7-1. 顧客満足度向上施策' THEN '["カスタマーサクセスプログラム", "フォローメールテンプレート集", "解約率改善事例"]'::jsonb
    WHEN t.detail_theme = '8-1. デジタル化の推進' THEN '["オンライン営業スキル研修案内", "Zoom活用マニュアル", "デジタル営業成功事例"]'::jsonb
    WHEN t.detail_theme = '9-1. コンプライアンス体制強化' THEN '["コンプライアンスチェックリスト", "募集品質管理マニュアル", "本部コンプライアンス研修"]'::jsonb
    WHEN t.detail_theme = '10-1. リスク管理体制の構築' THEN '["クラウド顧客管理システム紹介", "情報セキュリティガイドライン", "セキュリティ対策事例集"]'::jsonb
    WHEN t.detail_theme = '11-1. 社内コミュニケーション活性化' THEN '["効果的なミーティング運営ガイド", "社内コミュニケーション活性化事例", "成功事例発表テンプレート"]'::jsonb
    WHEN t.detail_theme = '12-1. ワークライフバランス推進' THEN '["フレックスタイム制度導入ガイド", "労務コンサルティングサービス", "働き方改革成功事例"]'::jsonb
  END,
  CASE 
    WHEN t.detail_theme IN ('1-2. 事業承継計画の策定', '3-1. 人材育成計画の策定', '4-1. 新規顧客開拓戦略') THEN 'high'
    WHEN t.detail_theme IN ('2-1. 組織体制の最適化', '5-1. 業績管理の高度化', '7-1. 顧客満足度向上施策', '9-1. コンプライアンス体制強化', '10-1. リスク管理体制の構築') THEN 'medium'
    ELSE 'low'
  END,
  '未着手'
FROM public.themes t
WHERE t.detail_theme IN (
  '1-1. 経営理念・ビジョンの明確化',
  '1-2. 事業承継計画の策定',
  '2-1. 組織体制の最適化',
  '3-1. 人材育成計画の策定',
  '3-2. 採用戦略の見直し',
  '4-1. 新規顧客開拓戦略',
  '4-2. 既存顧客深耕策',
  '5-1. 業績管理の高度化',
  '6-1. 商品ラインナップの見直し',
  '7-1. 顧客満足度向上施策',
  '8-1. デジタル化の推進',
  '9-1. コンプライアンス体制強化',
  '10-1. リスク管理体制の構築',
  '11-1. 社内コミュニケーション活性化',
  '12-1. ワークライフバランス推進'
);
