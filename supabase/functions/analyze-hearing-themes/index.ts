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

    console.log(`Analysis complete: ${processed} processed, ${failed} failed`);

    return new Response(
      JSON.stringify({ 
        message: `Successfully analyzed ${processed} hearing records`,
        processed,
        failed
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
