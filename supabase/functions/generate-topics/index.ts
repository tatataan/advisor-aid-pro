import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    console.log("Starting topic generation...");

    // Get all themes
    const { data: themes, error: themesError } = await supabase
      .from("themes")
      .select("*");

    if (themesError) throw themesError;
    console.log(`Loaded ${themes.length} themes`);

    // Get all agencies
    const { data: agencies, error: agenciesError } = await supabase
      .from("agencies")
      .select("*");

    if (agenciesError) throw agenciesError;
    console.log(`Loaded ${agencies.length} agencies`);

    // Get all hearing history
    const { data: hearingHistory, error: hearingError } = await supabase
      .from("hearing_history")
      .select("*");

    if (hearingError) throw hearingError;
    console.log(`Loaded ${hearingHistory.length} hearing history entries`);

    const topicsToInsert: any[] = [];

    for (const agency of agencies) {
      console.log(`Processing agency: ${agency.name}`);
      
      // Get hearing history for this agency
      const agencyHearings = hearingHistory.filter(h => h.agency_id === agency.id);
      const heardMiddleThemes = new Set(agencyHearings.map(h => h.middle_theme));

      // Group themes by major and middle theme
      const themesByMajor: Record<string, Record<string, any[]>> = {};
      for (const theme of themes) {
        if (!theme.major_theme.startsWith("VI.")) { // Handle I-V first
          if (!themesByMajor[theme.major_theme]) {
            themesByMajor[theme.major_theme] = {};
          }
          if (!themesByMajor[theme.major_theme][theme.middle_theme]) {
            themesByMajor[theme.major_theme][theme.middle_theme] = [];
          }
          themesByMajor[theme.major_theme][theme.middle_theme].push(theme);
        }
      }

      // Generate topics for I-V themes
      for (const [majorTheme, middleThemes] of Object.entries(themesByMajor)) {
        for (const [middleTheme, themeList] of Object.entries(middleThemes)) {
          if (heardMiddleThemes.has(middleTheme)) {
            // Individual topics for heard themes
            const relevantHearings = agencyHearings.filter(
              h => h.major_theme === majorTheme && h.middle_theme === middleTheme
            );
            
            for (const theme of themeList) {
              const hearingSummary = relevantHearings
                .map(h => h.content)
                .join("\n\n");

              topicsToInsert.push({
                agency_id: agency.id,
                theme_ids: [theme.id],
                title: `${middleTheme}の状況確認`,
                background: hearingSummary || `${middleTheme}について、これまでのヒアリング内容を踏まえて状況を確認させてください。`,
                manager_script: theme.manager_script,
                recruiter_script: theme.recruiter_script,
                proposed_action: `・現状の課題点を整理\n・具体的な改善策を提案\n・実行支援とフォローアップ`,
                reference_links: [],
                priority: theme.priority,
                status: "未着手",
              });
            }
          } else {
            // Grouped topic for unheard themes
            const themeIds = themeList.map(t => t.id);
            const detailThemes = themeList.map(t => t.detail_theme).join("、");
            
            topicsToInsert.push({
              agency_id: agency.id,
              theme_ids: themeIds,
              title: `${middleTheme}の実態把握`,
              background: `${middleTheme}について、具体的な取り組み状況や課題をお聞かせください。\n\n【確認項目】\n${themeList.map(t => `・${t.detail_theme}`).join("\n")}`,
              manager_script: `「${middleTheme}について、現状を詳しく教えていただけますか？」\n「特に力を入れている点、課題に感じている点があればお聞かせください」`,
              recruiter_script: themeList[0].recruiter_script,
              proposed_action: `・${middleTheme}の現状を詳細ヒアリング\n・課題の優先順位付け\n・具体的な改善提案の実施`,
              reference_links: [],
              priority: themeList[0].priority,
              status: "未着手",
            });
          }
        }
      }

      // Generate VI (Icebreaker) topics
      const icebreakerThemes = themes.filter(t => t.major_theme.startsWith("VI."));
      
      // Impactful icebreakers (common for all agencies)
      const impactfulMiddleThemes = ["法改正・制度変更", "市場トレンド", "成功事例共有"];
      for (const middleTheme of impactfulMiddleThemes) {
        const relevantThemes = icebreakerThemes.filter(t => t.middle_theme === middleTheme);
        if (relevantThemes.length > 0) {
          const theme = relevantThemes[0];
          topicsToInsert.push({
            agency_id: agency.id,
            theme_ids: [theme.id],
            title: `【情報共有】${middleTheme}について`,
            background: `最近の${middleTheme}について、情報共有とディスカッションの機会を設けたいと思います。`,
            manager_script: theme.manager_script,
            recruiter_script: theme.recruiter_script,
            proposed_action: `・最新情報の共有\n・影響範囲の確認\n・必要な対応の検討`,
            reference_links: [],
            priority: theme.priority,
            status: "未着手",
          });
        }
      }

      // Personalized icebreakers (based on agency info)
      if (agency.hobbies && agency.hobbies.length > 0) {
        const hobbyTheme = icebreakerThemes.find(t => t.middle_theme === "趣味・関心事");
        if (hobbyTheme) {
          topicsToInsert.push({
            agency_id: agency.id,
            theme_ids: [hobbyTheme.id],
            title: `【雑談】${agency.hobbies[0]}の話`,
            background: `${agency.manager_name}部長が${agency.hobbies[0]}を楽しまれているとお聞きしました。最近の状況など、お話しできればと思います。`,
            manager_script: `「${agency.hobbies[0]}、最近はいかがですか？」`,
            recruiter_script: hobbyTheme.recruiter_script,
            proposed_action: "",
            reference_links: [],
            priority: "low",
            status: "未着手",
          });
        }
      }

      if (agency.family_structure) {
        const familyTheme = icebreakerThemes.find(t => t.middle_theme === "家族の話題");
        if (familyTheme) {
          topicsToInsert.push({
            agency_id: agency.id,
            theme_ids: [familyTheme.id],
            title: "【雑談】ご家族の近況",
            background: `ご家族の近況などお伺いできればと思います。`,
            manager_script: "「ご家族の皆さん、お元気ですか？」",
            recruiter_script: familyTheme.recruiter_script,
            proposed_action: "",
            reference_links: [],
            priority: "low",
            status: "未着手",
          });
        }
      }

      if (agency.local_topics && agency.local_topics.length > 0) {
        const localTheme = icebreakerThemes.find(t => t.middle_theme === "地域イベント情報");
        if (localTheme) {
          topicsToInsert.push({
            agency_id: agency.id,
            theme_ids: [localTheme.id],
            title: `【地域情報】${agency.local_topics[0]}`,
            background: `${agency.local_topics[0]}について、情報交換できればと思います。`,
            manager_script: `「${agency.local_topics[0]}について、何かご予定はありますか？」`,
            recruiter_script: localTheme.recruiter_script,
            proposed_action: "",
            reference_links: [],
            priority: "low",
            status: "未着手",
          });
        }
      }

      // Season greeting
      const seasonTheme = icebreakerThemes.find(t => t.middle_theme === "季節の挨拶");
      if (seasonTheme) {
        topicsToInsert.push({
          agency_id: agency.id,
          theme_ids: [seasonTheme.id],
          title: "【季節の挨拶】体調管理にお気をつけください",
          background: "季節の変わり目ですので、体調管理にはお気をつけください。",
          manager_script: "「最近、寒暖差が激しいですが、お体の調子はいかがですか？」",
          recruiter_script: seasonTheme.recruiter_script,
          proposed_action: "",
          reference_links: [],
          priority: "low",
          status: "未着手",
        });
      }
    }

    console.log(`Inserting ${topicsToInsert.length} topics...`);

    // Insert all topics
    const { error: insertError } = await supabase
      .from("conversation_topics")
      .insert(topicsToInsert);

    if (insertError) throw insertError;

    return new Response(
      JSON.stringify({
        success: true,
        message: `Generated ${topicsToInsert.length} conversation topics for ${agencies.length} agencies`,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});