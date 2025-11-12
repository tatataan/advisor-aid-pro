import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.81.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("Starting hearing theme analysis...");

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const lovableApiKey = Deno.env.get('LOVABLE_API_KEY')!;

    const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

    // Fetch all themes
    const { data: themes, error: themesError } = await supabase
      .from('themes')
      .select('*');

    if (themesError) throw themesError;
    console.log(`Loaded ${themes.length} themes`);

    // Fetch all hearing history records without detail_theme
    const { data: hearingHistory, error: hearingError } = await supabase
      .from('hearing_history')
      .select('*')
      .is('detail_theme', null);

    if (hearingError) throw hearingError;
    console.log(`Found ${hearingHistory.length} hearing records to analyze`);

    if (hearingHistory.length === 0) {
      return new Response(
        JSON.stringify({ 
          message: "No hearing records need analysis",
          processed: 0
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Process records in batches to avoid rate limits
    const batchSize = 5;
    let processed = 0;
    let failed = 0;

    for (let i = 0; i < hearingHistory.length; i += batchSize) {
      const batch = hearingHistory.slice(i, i + batchSize);
      
      await Promise.all(batch.map(async (record) => {
        try {
          // Find available detail_theme options for this major_theme and middle_theme
          const detailThemeOptions = themes
            .filter(t => 
              t.major_theme === record.major_theme && 
              t.middle_theme === record.middle_theme
            )
            .map(t => t.detail_theme);

          if (detailThemeOptions.length === 0) {
            console.log(`No detail theme options found for ${record.major_theme} - ${record.middle_theme}`);
            return;
          }

          // Use AI to analyze and suggest detail_theme
          const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${lovableApiKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              model: 'google/gemini-2.5-flash',
              messages: [
                {
                  role: 'system',
                  content: 'You are an expert at analyzing business hearing records and categorizing them into specific themes. Return ONLY the exact theme name from the options provided, nothing else.'
                },
                {
                  role: 'user',
                  content: `分析対象：
大テーマ: ${record.major_theme}
中テーマ: ${record.middle_theme}
詳細テーマ選択肢: ${detailThemeOptions.join(', ')}

ヒアリング内容: ${record.content}

上記の内容に最も適した詳細テーマを選択肢から1つ選んで、その名前だけを返してください。`
                }
              ]
            })
          });

          if (!aiResponse.ok) {
            console.error(`AI request failed for record ${record.id}: ${aiResponse.status}`);
            failed++;
            return;
          }

          const aiData = await aiResponse.json();
          const suggestedTheme = aiData.choices[0].message.content.trim();

          // Verify the suggested theme is in the options
          const matchedTheme = detailThemeOptions.find(opt => 
            opt === suggestedTheme || opt.includes(suggestedTheme) || suggestedTheme.includes(opt)
          );

          const finalTheme = matchedTheme || detailThemeOptions[0];

          console.log(`Record ${record.id}: Suggested "${suggestedTheme}" → Assigned "${finalTheme}"`);

          // Update the record
          const { error: updateError } = await supabase
            .from('hearing_history')
            .update({ detail_theme: finalTheme })
            .eq('id', record.id);

          if (updateError) {
            console.error(`Failed to update record ${record.id}:`, updateError);
            failed++;
          } else {
            processed++;
          }
        } catch (error) {
          console.error(`Error processing record ${record.id}:`, error);
          failed++;
        }
      }));

      // Add a small delay between batches to avoid rate limits
      if (i + batchSize < hearingHistory.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    console.log(`Hearing analysis complete: ${processed} processed, ${failed} failed`);

    // Step 2: Generate ice-breaking topics
    console.log("Starting ice-breaking topic generation...");

    // Fetch all ice-breaking themes
    const { data: iceBreakingThemes, error: iceThemesError } = await supabase
      .from('themes')
      .select('*')
      .eq('major_theme', 'アイスブレイク');

    if (iceThemesError) throw iceThemesError;
    console.log(`Loaded ${iceBreakingThemes.length} ice-breaking themes`);

    // Fetch all agencies with their personal information
    const { data: agencies, error: agenciesError } = await supabase
      .from('agencies')
      .select('id, name, manager_name, hobbies, family_structure, local_topics, business_type');

    if (agenciesError) throw agenciesError;
    console.log(`Loaded ${agencies.length} agencies`);

    // Delete existing ice-breaking topics
    const iceBreakingThemeIds = iceBreakingThemes.map(t => t.id);
    
    const { error: deleteError } = await supabase
      .from('conversation_topics')
      .delete()
      .contains('theme_ids', iceBreakingThemeIds);

    if (deleteError) {
      console.error('Error deleting existing ice-breaking topics:', deleteError);
    } else {
      console.log('Deleted existing ice-breaking topics');
    }

    // Generate new ice-breaking topics
    let iceBreakingGenerated = 0;
    let iceBreakingFailed = 0;

    for (const agency of agencies) {
      const topicsToInsert = [];

      for (const theme of iceBreakingThemes) {
        try {
          // Build context for AI
          const agencyContext = [
            agency.hobbies?.length ? `趣味: ${agency.hobbies.join('、')}` : '',
            agency.family_structure ? `家族構成: ${agency.family_structure}` : '',
            agency.local_topics?.length ? `地域トピック: ${agency.local_topics.join('、')}` : '',
            agency.business_type ? `業種: ${agency.business_type}` : ''
          ].filter(Boolean).join('\n');

          // Use AI to generate personalized content
          const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${lovableApiKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              model: 'google/gemini-2.5-flash',
              messages: [
                {
                  role: 'system',
                  content: 'You are an expert at creating personalized ice-breaking conversation topics for business relationships. Return ONLY valid JSON with the specified fields, nothing else.'
                },
                {
                  role: 'user',
                  content: `代理店情報：
営業所名: ${agency.name}
所長名: ${agency.manager_name}
${agencyContext}

テーマ詳細: ${theme.detail_theme}
サンプルデータ: ${theme.sample_data}

上記の情報を基に、この営業所との関係構築に適したアイスブレイク用の会話トピックを生成してください。

以下のJSON形式で返してください：
{
  "title": "短く魅力的なトピックタイトル（20文字以内）",
  "background": "このトピックがこの営業所に適している理由（100文字程度）",
  "proposed_action": "具体的な会話の切り出し方や質問（50文字程度）"
}`
                }
              ]
            })
          });

          if (!aiResponse.ok) {
            console.error(`AI request failed for agency ${agency.id}, theme ${theme.id}: ${aiResponse.status}`);
            iceBreakingFailed++;
            continue;
          }

          const aiData = await aiResponse.json();
          const contentStr = aiData.choices[0].message.content.trim();
          
          // Extract JSON from response (handle markdown code blocks)
          let generatedContent;
          try {
            const jsonMatch = contentStr.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              generatedContent = JSON.parse(jsonMatch[0]);
            } else {
              generatedContent = JSON.parse(contentStr);
            }
          } catch (parseError) {
            console.error(`Failed to parse AI response for agency ${agency.id}:`, contentStr);
            iceBreakingFailed++;
            continue;
          }

          // Create topic object
          const topic = {
            agency_id: agency.id,
            theme_ids: [theme.id],
            title: generatedContent.title,
            background: generatedContent.background,
            manager_script: theme.manager_script,
            recruiter_script: theme.recruiter_script,
            proposed_action: generatedContent.proposed_action,
            priority: 'low',
            status: '未着手',
            reference_links: []
          };

          topicsToInsert.push(topic);
          console.log(`Generated ice-breaking topic for agency ${agency.name}: ${generatedContent.title}`);

        } catch (error) {
          console.error(`Error generating topic for agency ${agency.id}, theme ${theme.id}:`, error);
          iceBreakingFailed++;
        }
      }

      // Insert all topics for this agency
      if (topicsToInsert.length > 0) {
        const { error: insertError } = await supabase
          .from('conversation_topics')
          .insert(topicsToInsert);

        if (insertError) {
          console.error(`Failed to insert topics for agency ${agency.id}:`, insertError);
          iceBreakingFailed += topicsToInsert.length;
        } else {
          iceBreakingGenerated += topicsToInsert.length;
        }
      }

      // Small delay between agencies to avoid rate limits
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    console.log(`Ice-breaking generation complete: ${iceBreakingGenerated} generated, ${iceBreakingFailed} failed`);

    return new Response(
      JSON.stringify({ 
        message: `Successfully analyzed ${processed} hearing records and generated ${iceBreakingGenerated} ice-breaking topics`,
        hearingRecords: { processed, failed },
        iceBreakingTopics: { generated: iceBreakingGenerated, failed: iceBreakingFailed, agencies: agencies.length }
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in analyze-hearing-themes function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
