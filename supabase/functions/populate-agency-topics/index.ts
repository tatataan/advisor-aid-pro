import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.81.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

type MiddleThemeStatus = "ヒアリング前" | "良好" | "経過観察" | "要対応";

const assignStatus = (hasHistory: boolean): MiddleThemeStatus => {
  if (!hasHistory) return "ヒアリング前";
  const statuses: MiddleThemeStatus[] = ["良好", "経過観察", "要対応"];
  return statuses[Math.floor(Math.random() * statuses.length)];
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch all themes and hearing history
    const [themesResult, historyResult] = await Promise.all([
      supabase.from("themes").select("*"),
      supabase.from("hearing_history").select("*")
    ]);

    if (themesResult.error) throw themesResult.error;
    if (historyResult.error) throw historyResult.error;

    const themes = themesResult.data || [];
    const allHistory = historyResult.data || [];

    // Get unique agency IDs
    const agencyIds = [...new Set(allHistory.map(h => h.agency_id))];

    const agencyTopicsToInsert = [];

    // For each agency and theme, determine status and create records
    for (const agencyId of agencyIds) {
      const agencyHistory = allHistory.filter(h => h.agency_id === agencyId);

      for (const theme of themes) {
        // Skip アイスブレーク theme
        if (theme.major_theme === "アイスブレーク") continue;

        // Check if this middle theme has history for this agency
        const hasHistory = agencyHistory.some(
          h => h.major_theme === theme.major_theme && 
               h.middle_theme === theme.middle_theme
        );

        const status = assignStatus(hasHistory);

        agencyTopicsToInsert.push({
          agency_id: agencyId,
          theme_id: theme.id,
          status,
          notes: null
        });
      }
    }

    // Insert all records
    const { error: insertError } = await supabase
      .from('agency_topics')
      .insert(agencyTopicsToInsert);

    if (insertError) throw insertError;

    return new Response(
      JSON.stringify({
        success: true,
        message: `Populated ${agencyTopicsToInsert.length} agency topic records`,
        count: agencyTopicsToInsert.length
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
