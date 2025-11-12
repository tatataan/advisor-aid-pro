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

    // Create a ReadableStream for SSE progress updates
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const sendProgress = (message: string) => {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ message })}\n\n`));
        };

        try {
          sendProgress("トピック生成を開始しています...");
          console.log("Starting topic generation...");

          // Get all themes
          const { data: themes, error: themesError } = await supabase
            .from("themes")
            .select("*");

          if (themesError) throw themesError;
          sendProgress(`${themes.length}件のテーマを読み込みました`);
          console.log(`Loaded ${themes.length} themes`);

          // Get all agencies
          const { data: agencies, error: agenciesError } = await supabase
            .from("agencies")
            .select("*");

          if (agenciesError) throw agenciesError;
          sendProgress(`${agencies.length}件の代理店を読み込みました`);
          console.log(`Loaded ${agencies.length} agencies`);

          // Get all hearing history
          const { data: hearingHistory, error: hearingError } = await supabase
            .from("hearing_history")
            .select("*");

          if (hearingError) throw hearingError;
          console.log(`Loaded ${hearingHistory.length} hearing history entries`);

          // Extract agency processing logic into a reusable function
          const processAgency = async (
            agency: any,
            themes: any[],
            hearingHistory: any[],
            supabaseClient: any,
            sendProgress: (msg: string) => void
          ): Promise<any[]> => {
            const agencyTopics: any[] = [];
            
            try {
              sendProgress(`${agency.name}を処理中...`);
              console.log(`Processing agency: ${agency.name}`);
        
              // Get hearing history for this agency
              const agencyHearings = hearingHistory.filter(h => h.agency_id === agency.id);

              // Group themes by major and middle theme (non-icebreaker themes)
              const themesByMajorAndMiddle: Record<string, Record<string, any[]>> = {};
              for (const theme of themes) {
                if (theme.major_theme !== "アイスブレイク") {
                  if (!themesByMajorAndMiddle[theme.major_theme]) {
                    themesByMajorAndMiddle[theme.major_theme] = {};
                  }
                  if (!themesByMajorAndMiddle[theme.major_theme][theme.middle_theme]) {
                    themesByMajorAndMiddle[theme.major_theme][theme.middle_theme] = [];
                  }
                  themesByMajorAndMiddle[theme.major_theme][theme.middle_theme].push(theme);
                }
              }

              // Collect all AI call promises for parallel execution
              const aiCallPromises: Promise<void>[] = [];

              // Start ice-breaking generation immediately (runs in parallel with business topics)
              const icebreakerPromise = (async () => {
                const allIcebreakerThemes = themes.filter(t => t.major_theme === "アイスブレイク");
                
                // Select only 4 themes for variety and speed
                const icebreakerThemes = allIcebreakerThemes
                  .sort(() => Math.random() - 0.5)
                  .slice(0, 4);
                
                if (icebreakerThemes.length > 0) {
                  try {
                    const agencyContext = {
                      manager_name: agency.manager_name,
                      hobbies: agency.hobbies || [],
                      family_structure: agency.family_structure || "",
                      local_topics: agency.local_topics || [],
                      business_type: agency.business_type || "",
                    };

                    const themesPrompt = icebreakerThemes.map((theme, idx) => 
                      `${idx + 1}. Theme: ${theme.detail_theme}\n   Sample: ${theme.sample_data}\n   Theme ID: ${theme.id}`
                    ).join("\n\n");

                    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
                      method: "POST",
                      headers: {
                        "Authorization": `Bearer ${Deno.env.get("LOVABLE_API_KEY")}`,
                        "Content-Type": "application/json",
                      },
                      body: JSON.stringify({
                        model: "google/gemini-2.5-flash",
                        messages: [
                          {
                            role: "system",
                            content: "You are an expert at creating personalized ice-breaking conversation topics for business relationships. Generate natural, engaging content that relates to the specific agency context. Create ONE topic for EACH theme provided."
                          },
                          {
                            role: "user",
                            content: `Create personalized ice-breaking topics for all ${icebreakerThemes.length} themes below.

Agency Context:
- Manager: ${agencyContext.manager_name}
- Business Type: ${agencyContext.business_type}
- Hobbies: ${agencyContext.hobbies.join(", ") || "不明"}
- Family: ${agencyContext.family_structure || "不明"}
- Local Topics: ${agencyContext.local_topics.join(", ") || "不明"}

Themes to generate topics for:
${themesPrompt}

For EACH theme, generate:
1. **Title**: Engaging, personal topic title
2. **Background**: Context about why this matters for relationship building
3. **Recommended Actions (推薦実施事項)**: 2 bullet points (each starting with "・") on how to use this topic effectively
4. **Reference Information (参考情報)**: 2 bullet points (each starting with "・") of conversation starters or cultural context
5. **Manager Script**: 3-4 casual, relationship-building bullet points (each starting with "・")
6. **Recruiter Script**: 3-4 friendly, approachable bullet points (each starting with "・")`
                          }
                        ],
                        tools: [{
                          type: "function",
                          function: {
                            name: "generate_icebreakers",
                            description: "Generate multiple personalized ice-breaking topics",
                            parameters: {
                              type: "object",
                              properties: {
                                topics: {
                                  type: "array",
                                  items: {
                                    type: "object",
                                    properties: {
                                      theme_number: { type: "integer", description: "Theme number (1-indexed)" },
                                      title: { type: "string", description: "Short, engaging topic title" },
                                      background: { type: "string", description: "Why this topic is relevant for this agency" },
                                      recommended_actions: { type: "string", description: "How to use this topic (bullet points)" },
                                      reference_info: { type: "string", description: "Conversation starters or context (bullet points)" },
                                      manager_script: { type: "string", description: "Casual questions for manager (bullet points)" },
                                      recruiter_script: { type: "string", description: "Friendly questions for recruiters (bullet points)" }
                                    },
                                    required: ["theme_number", "title", "background", "recommended_actions", "reference_info", "manager_script", "recruiter_script"]
                                  }
                                }
                              },
                              required: ["topics"]
                            }
                          }
                        }],
                        tool_choice: { type: "function", function: { name: "generate_icebreakers" } }
                      }),
                    });

                    if (aiResponse.ok) {
                      const aiData = await aiResponse.json();
                      const toolCall = aiData.choices[0]?.message?.tool_calls?.[0];
                      
                      if (toolCall && toolCall.function?.arguments) {
                        const args = JSON.parse(toolCall.function.arguments);
                        
                        for (const generatedTopic of args.topics) {
                          const themeIndex = generatedTopic.theme_number - 1;
                          if (themeIndex >= 0 && themeIndex < icebreakerThemes.length) {
                            const iceTheme = icebreakerThemes[themeIndex];
                            
                            const referenceLinks = generatedTopic.reference_info
                              .split(/\n/)
                              .filter((line: string) => line.trim().startsWith('・'))
                              .map((line: string) => line.trim());
                            
                            agencyTopics.push({
                              agency_id: agency.id,
                              theme_ids: [iceTheme.id],
                              title: generatedTopic.title,
                              background: generatedTopic.background,
                              manager_script: generatedTopic.manager_script,
                              recruiter_script: generatedTopic.recruiter_script,
                              recommended_actions: generatedTopic.recommended_actions,
                              reference_links: referenceLinks,
                              status: "未着手",
                              major_theme: "アイスブレイク",
                            });
                          }
                        }

                        console.log(`Generated ${args.topics.length} ice-breaking topics for ${agency.name}`);
                      }
                    }
                  } catch (error) {
                    console.error(`Error generating ice-breaking topics for ${agency.name}: ${error}`);
                    
                    // Fallback to template-based generation
                    for (const iceTheme of icebreakerThemes) {
                      agencyTopics.push({
                        agency_id: agency.id,
                        theme_ids: [iceTheme.id],
                        title: `${iceTheme.detail_theme}について`,
                        background: iceTheme.sample_data,
                        manager_script: iceTheme.manager_script,
                        recruiter_script: iceTheme.recruiter_script,
                        recommended_actions: `・${iceTheme.detail_theme}について会話を始める\n・相手の関心に合わせて話題を展開する`,
                        reference_links: [`会話のきっかけ:${iceTheme.detail_theme}`, `関連トピック集`],
                        status: "未着手",
                        major_theme: "アイスブレイク",
                      });
                    }
                  }
                }
              })();

              aiCallPromises.push(icebreakerPromise);

              // Generate topics with granular detail-theme level
              for (const [majorTheme, middleThemes] of Object.entries(themesByMajorAndMiddle)) {
                for (const [middleTheme, detailThemes] of Object.entries(middleThemes)) {
                  
                  // Track detail themes with and without hearing
                  const detailThemesWithHearing: any[] = [];
                  const detailThemesWithoutHearing: any[] = [];

                  for (const detailTheme of detailThemes) {
                    const hearingForDetail = agencyHearings.filter(h =>
                      h.major_theme === majorTheme &&
                      h.middle_theme === middleTheme &&
                      h.detail_theme === detailTheme.detail_theme
                    );

                    if (hearingForDetail.length > 0) {
                      const hearingContent = hearingForDetail.map(h => h.content).join('\n\n');
                      detailThemesWithHearing.push({
                        detailTheme,
                        hearingContent,
                        majorTheme,
                      });
                    } else {
                      detailThemesWithoutHearing.push(detailTheme);
                    }
                  }

                  // Generate AI-powered topics for detail themes WITH hearing (PARALLEL)
                  if (detailThemesWithHearing.length > 0) {
                    const promise = (async () => {
                      try {
                        const hearingTopicsPrompt = detailThemesWithHearing.map((item, idx) =>
                          `${idx + 1}. Detail Theme: ${item.detailTheme.detail_theme}
   Major Theme: ${item.majorTheme}
   Middle Theme: ${middleTheme}
   Hearing Content:
${item.hearingContent}
   Theme ID: ${item.detailTheme.id}`
                        ).join("\n\n---\n\n");

                        const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
                          method: "POST",
                          headers: {
                            "Authorization": `Bearer ${Deno.env.get("LOVABLE_API_KEY")}`,
                            "Content-Type": "application/json",
                          },
                          body: JSON.stringify({
                            model: "google/gemini-2.5-flash",
                            messages: [
                              {
                                role: "system",
                                content: "You are an expert business consultant specializing in analyzing agency operations and providing actionable recommendations. Generate comprehensive, realistic content that salespeople can use."
                              },
                              {
                                role: "user",
                                content: `Analyze hearing history and create business topics for ${agency.name} (Manager: ${agency.manager_name}).

Generate ${detailThemesWithHearing.length} comprehensive topics based on the hearing history below:

${hearingTopicsPrompt}

For EACH topic, provide:
1. **Title**: Actionable title (max 30 characters)
2. **Background (背景)**: Start with "ヒアリング履歴より、[specific issue interpretation]。" Then explain:
   - What issue can be interpreted (2-3 sentences)
   - Consequences if not addressed (1-2 sentences)
   - Possible root causes (1-2 sentences)
   - Direction for resolution (1-2 sentences)
3. **Recommended Actions (推薦実施事項)**: At least 2 bullet points (each starting with "・") on specific actions for the salesperson
4. **Reference Information (参考情報)**: At least 2 bullet points (each starting with "・") of useful data, benchmarks, or best practices
5. **Manager Script (経営者向けトークスクリプト)**: 3-5 realistic bullet points (each starting with "・") for talking with the manager
6. **Recruiter Script (募集人向けトークスクリプト)**: 3-5 realistic bullet points (each starting with "・") for talking with recruiters`
                              }
                            ],
                            tools: [{
                              type: "function",
                              function: {
                                name: "generate_hearing_topics",
                                description: "Generate business topics with comprehensive analysis",
                                parameters: {
                                  type: "object",
                                  properties: {
                                    topics: {
                                      type: "array",
                                      items: {
                                        type: "object",
                                        properties: {
                                          topic_number: { type: "integer", description: "Topic number (1-indexed)" },
                                          title: { type: "string" },
                                          background: { type: "string" },
                                          recommended_actions: { type: "string" },
                                          reference_info: { type: "string" },
                                          manager_script: { type: "string" },
                                          recruiter_script: { type: "string" }
                                        },
                                        required: ["topic_number", "title", "background", "recommended_actions", "reference_info", "manager_script", "recruiter_script"]
                                      }
                                    }
                                  },
                                  required: ["topics"]
                                }
                              }
                            }],
                            tool_choice: { type: "function", function: { name: "generate_hearing_topics" } }
                          }),
                        });

                        if (aiResponse.ok) {
                          const aiData = await aiResponse.json();
                          const toolCall = aiData.choices[0]?.message?.tool_calls?.[0];
                          
                          if (toolCall && toolCall.function?.arguments) {
                            const args = JSON.parse(toolCall.function.arguments);
                            
                            for (const generatedTopic of args.topics) {
                              const themeIndex = generatedTopic.topic_number - 1;
                              if (themeIndex >= 0 && themeIndex < detailThemesWithHearing.length) {
                                const item = detailThemesWithHearing[themeIndex];
                                
                                // Convert reference_info bullet points to array
                                const referenceLinks = generatedTopic.reference_info
                                  .split(/\n/)
                                  .filter((line: string) => line.trim().startsWith('・'))
                                  .map((line: string) => line.trim());
                                
                                agencyTopics.push({
                                  agency_id: agency.id,
                                  theme_ids: [item.detailTheme.id],
                                  title: generatedTopic.title,
                                  background: generatedTopic.background,
                                  manager_script: generatedTopic.manager_script,
                                  recruiter_script: generatedTopic.recruiter_script,
                                  recommended_actions: generatedTopic.recommended_actions,
                                  reference_links: referenceLinks,
                                  status: "未着手",
                                  major_theme: item.majorTheme,
                                });
                              }
                            }

                            console.log(`Generated ${args.topics.length} AI-powered topics with hearing for ${agency.name}`);
                          } else {
                            throw new Error("No tool call in AI response");
                          }
                        } else {
                          throw new Error(`AI request failed: ${aiResponse.status}`);
                        }
                      } catch (error) {
                        console.error(`Error generating AI topics with hearing for ${agency.name}: ${error}`);
                        
                        // Fallback to template-based generation
                        for (const item of detailThemesWithHearing) {
                          agencyTopics.push({
                            agency_id: agency.id,
                            theme_ids: [item.detailTheme.id],
                            title: `${item.detailTheme.detail_theme}の現状確認`,
                            background: `ヒアリング履歴より、${item.detailTheme.detail_theme}に関する情報が確認されました。\n\n${item.hearingContent}`,
                            manager_script: item.detailTheme.manager_script,
                            recruiter_script: item.detailTheme.recruiter_script,
                            recommended_actions: `・${item.detailTheme.detail_theme}について詳細なフォローアップを実施\n・現状の課題を明確化し、改善策を提案`,
                            reference_links: [],
                            status: "未着手",
                            major_theme: item.majorTheme,
                          });
                        }
                      }
                    })();
                    
                    aiCallPromises.push(promise);
                  }

                  // Create 1 grouped topic for ALL detail_themes WITHOUT hearing in this middle_theme (PARALLEL)
                  if (detailThemesWithoutHearing.length > 0) {
                    const promise = (async () => {
                      try {
                        const themeIds = detailThemesWithoutHearing.map(dt => dt.id);
                        const detailThemeList = detailThemesWithoutHearing.map(dt => `・${dt.detail_theme}`).join('\n');
                        
                        const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
                          method: "POST",
                          headers: {
                            "Authorization": `Bearer ${Deno.env.get("LOVABLE_API_KEY")}`,
                            "Content-Type": "application/json",
                          },
                          body: JSON.stringify({
                            model: "google/gemini-2.5-flash",
                            messages: [
                              {
                                role: "system",
                                content: "You are an expert business consultant. Generate exploration-focused content that encourages investigating unheard topics."
                              },
                              {
                                role: "user",
                                content: `For ${agency.name} (Manager: ${agency.manager_name}), we haven't conducted hearing on these topics yet:

Middle Theme: ${middleTheme}
Detail Themes:
${detailThemeList}

Generate an exploration-focused topic that encourages investigation:

1. **Title**: Encouraging title about exploring these areas (max 30 characters)
2. **Background (背景)**: 
   - Explain why these themes are important to explore
   - Describe potential benefits of understanding these areas
   - Note typical challenges agencies face in these areas
3. **Recommended Actions (推薦実施事項)**: At least 2 bullet points (each starting with "・") focused on investigation and dialogue
4. **Reference Information (参考情報)**: At least 2 bullet points (each starting with "・") of industry insights or best practices
5. **Manager Script**: 3-5 realistic question-focused bullet points (each starting with "・") to open dialogue
6. **Recruiter Script**: 3-5 realistic supportive, exploratory bullet points (each starting with "・")`
                              }
                            ],
                            tools: [{
                              type: "function",
                              function: {
                                name: "generate_exploration_topic",
                                description: "Generate exploration-focused topic for unheard themes",
                                parameters: {
                                  type: "object",
                                  properties: {
                                    title: { type: "string" },
                                    background: { type: "string" },
                                    recommended_actions: { type: "string" },
                                    reference_info: { type: "string" },
                                    manager_script: { type: "string" },
                                    recruiter_script: { type: "string" }
                                  },
                                  required: ["title", "background", "recommended_actions", "reference_info", "manager_script", "recruiter_script"]
                                }
                              }
                            }],
                            tool_choice: { type: "function", function: { name: "generate_exploration_topic" } }
                          }),
                        });

                        if (aiResponse.ok) {
                          const aiData = await aiResponse.json();
                          const toolCall = aiData.choices[0]?.message?.tool_calls?.[0];
                          
                          if (toolCall && toolCall.function?.arguments) {
                            const args = JSON.parse(toolCall.function.arguments);
                            
                            // Convert reference_info bullet points to array
                            const referenceLinks = args.reference_info
                              .split(/\n/)
                              .filter((line: string) => line.trim().startsWith('・'))
                              .map((line: string) => line.trim());
                            
                            agencyTopics.push({
                              agency_id: agency.id,
                              theme_ids: themeIds,
                              title: args.title,
                              background: args.background,
                              manager_script: args.manager_script,
                              recruiter_script: args.recruiter_script,
                              recommended_actions: args.recommended_actions,
                              reference_links: referenceLinks,
                              status: "未着手",
                              major_theme: majorTheme,
                            });

                            console.log(`Generated AI-powered exploration topic for ${middleTheme} without hearing`);
                          } else {
                            throw new Error("No tool call in AI response");
                          }
                        } else {
                          throw new Error(`AI request failed: ${aiResponse.status}`);
                        }
                      } catch (error) {
                        console.error(`Error generating AI exploration topic for ${middleTheme}: ${error}`);
                        
                        // Fallback to template-based generation
                        const themeIds = detailThemesWithoutHearing.map(dt => dt.id);
                        const detailThemeList = detailThemesWithoutHearing.map(dt => `・${dt.detail_theme}`).join('\n');
                        
                        agencyTopics.push({
                          agency_id: agency.id,
                          theme_ids: themeIds,
                          title: `${middleTheme}の実態把握`,
                          background: `以下の項目についてヒアリングが未実施です:\n\n${detailThemeList}\n\nこれらの項目について把握することで、代理店の現状をより深く理解し、適切な支援が可能になります。`,
                          manager_script: `・「${middleTheme}について、現状を詳しく教えていただけますか?」\n・「特に力を入れている点、課題に感じている点があればお聞かせください」\n・「他の代理店での取り組み事例も参考になるかもしれません」`,
                          recruiter_script: `・「${middleTheme}について、日々感じていることを教えてください」\n・「改善したい点や、もっとこうしたいという点はありますか?」`,
                          recommended_actions: `・${middleTheme}に関する現状ヒアリングを実施\n・課題と改善機会を特定し、優先順位をつける`,
                          reference_links: [`業界ベストプラクティス:${middleTheme}`, `他社事例集:${middleTheme}の改善`],
                          status: "未着手",
                          major_theme: majorTheme,
                        });
                      }
                    })();
                    
                    aiCallPromises.push(promise);
                  }
                }
              }

              // Execute all AI calls in parallel for this agency (business + ice-breaking)
              sendProgress(`${agency.name}の全トピックを並列生成中...`);
              await Promise.all(aiCallPromises);
              sendProgress(`${agency.name}の全トピック生成完了`);
              
              return agencyTopics;
            } catch (error) {
              console.error(`Error processing agency ${agency.name}: ${error}`);
              sendProgress(`${agency.name}の処理中にエラーが発生しました`);
              return [];
            }
          };

          // Process agencies in parallel batches
          const BATCH_SIZE = 2;
          const topicsToInsert: any[] = [];
          
          const agencyBatches: any[][] = [];
          for (let i = 0; i < agencies.length; i += BATCH_SIZE) {
            agencyBatches.push(agencies.slice(i, i + BATCH_SIZE));
          }

          console.log(`Processing ${agencies.length} agencies in ${agencyBatches.length} batches (${BATCH_SIZE} per batch)`);
          
          for (let batchIndex = 0; batchIndex < agencyBatches.length; batchIndex++) {
            const batch = agencyBatches[batchIndex];
            sendProgress(`バッチ ${batchIndex + 1}/${agencyBatches.length} を処理中 (${batch.map(a => a.name).join(', ')})...`);
            
            // Process agencies in this batch in parallel
            const batchResults = await Promise.all(
              batch.map(agency => processAgency(agency, themes, hearingHistory, supabase, sendProgress))
            );
            
            // Flatten and collect topics from all agencies in batch
            for (const agencyTopics of batchResults) {
              topicsToInsert.push(...agencyTopics);
            }
            
            console.log(`Batch ${batchIndex + 1}/${agencyBatches.length} complete. Total topics so far: ${topicsToInsert.length}`);
            
            // Add delay between batches (except after last batch) to respect rate limits
            if (batchIndex < agencyBatches.length - 1) {
              await new Promise(resolve => setTimeout(resolve, 100));
            }
          }

          sendProgress(`${topicsToInsert.length}件のトピックを生成しました。AI分析を開始しています...`);
          console.log(`Generated ${topicsToInsert.length} topics. Starting AI analysis...`);

          // AI-powered priority assignment
          const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
          if (!LOVABLE_API_KEY) {
            console.error("LOVABLE_API_KEY not configured");
            throw new Error("AI analysis not available");
          }

          // Separate ice-breaking from business topics
          const businessTopics = topicsToInsert.filter(t => t.major_theme !== 'アイスブレイク');
          const iceBreakingTopics = topicsToInsert.filter(t => t.major_theme === 'アイスブレイク');

          sendProgress(`${businessTopics.length}件のビジネストピックをAI分析中...`);
          console.log(`Analyzing ${businessTopics.length} business topics with AI (skipping ${iceBreakingTopics.length} ice-breaking topics)...`);

          // Analyze topics with AI to get urgency and impact scores
          interface AnalyzedTopic {
            urgency: number;
            impact: number;
            index: number;
          }

          // Create function to analyze a single batch
          const analyzeBatch = async (
            batch: any[],
            batchStartIndex: number,
            batchNumber: number
          ): Promise<AnalyzedTopic[]> => {
            const analysisPrompt = batch.map((topic, idx) => 
              `Topic ${batchStartIndex + idx + 1}:\nTitle: ${topic.title}\nBackground: ${topic.background}\nRecommended Actions: ${topic.recommended_actions}\n`
            ).join("\n---\n");

            try {
              const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
                method: "POST",
                headers: {
                  "Authorization": `Bearer ${LOVABLE_API_KEY}`,
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  model: "google/gemini-2.5-flash-lite",
                  messages: [
                    {
                      role: "system",
                      content: "You are an expert business analyst. For each topic, analyze the urgency (1-5, how soon action is needed) and impact (1-5, potential business impact). Consider factors like: risk of inaction, revenue impact, compliance issues, strategic importance."
                    },
                    {
                      role: "user",
                      content: `Analyze these ${batch.length} business topics and rate their urgency and impact:\n\n${analysisPrompt}`
                    }
                  ],
                  tools: [{
                    type: "function",
                    function: {
                      name: "analyze_topics",
                      description: "Analyze business topics for urgency and impact",
                      parameters: {
                        type: "object",
                        properties: {
                          analyses: {
                            type: "array",
                            items: {
                              type: "object",
                              properties: {
                                topic_number: { type: "integer" },
                                urgency: { type: "integer", minimum: 1, maximum: 5 },
                                impact: { type: "integer", minimum: 1, maximum: 5 }
                              },
                              required: ["topic_number", "urgency", "impact"]
                            }
                          }
                        },
                        required: ["analyses"]
                      }
                    }
                  }],
                  tool_choice: { type: "function", function: { name: "analyze_topics" } }
                }),
              });

              if (!aiResponse.ok) {
                console.error(`AI analysis failed for batch ${batchNumber}: ${aiResponse.status}`);
                // Fallback to default scores
                return batch.map((_, j) => ({ urgency: 3, impact: 3, index: batchStartIndex + j }));
              }

              const aiData = await aiResponse.json();
              const toolCall = aiData.choices[0]?.message?.tool_calls?.[0];
              
              if (toolCall && toolCall.function?.arguments) {
                const args = JSON.parse(toolCall.function.arguments);
                return args.analyses.map((analysis: any) => ({
                  urgency: analysis.urgency,
                  impact: analysis.impact,
                  index: batchStartIndex + analysis.topic_number - 1
                }));
              } else {
                // Fallback
                return batch.map((_, j) => ({ urgency: 3, impact: 3, index: batchStartIndex + j }));
              }
            } catch (error) {
              console.error(`Error analyzing batch ${batchNumber}: ${error}`);
              // Fallback to default scores
              return batch.map((_, j) => ({ urgency: 3, impact: 3, index: batchStartIndex + j }));
            }
          };

          // Process analysis batches in parallel (3 concurrent batches)
          const analysisBatchSize = 25;
          const concurrentBatches = 3;
          const analyzedTopics: AnalyzedTopic[] = [];
          
          // Create all batch tasks
          const analysisBatchTasks: Array<{ batch: any[], startIndex: number, batchNum: number }> = [];
          for (let i = 0; i < businessTopics.length; i += analysisBatchSize) {
            const batch = businessTopics.slice(i, Math.min(i + analysisBatchSize, businessTopics.length));
            analysisBatchTasks.push({
              batch,
              startIndex: i,
              batchNum: Math.floor(i / analysisBatchSize) + 1
            });
          }

          console.log(`Processing ${businessTopics.length} business topics in ${analysisBatchTasks.length} analysis batches (${concurrentBatches} concurrent batches)`);

          // Process batches in groups of concurrentBatches
          for (let groupStart = 0; groupStart < analysisBatchTasks.length; groupStart += concurrentBatches) {
            const group = analysisBatchTasks.slice(groupStart, Math.min(groupStart + concurrentBatches, analysisBatchTasks.length));
            
            sendProgress(`AI分析中... (バッチ ${groupStart + 1}-${groupStart + group.length}/${analysisBatchTasks.length})`);
            
            // Process this group of batches in parallel
            const groupResults = await Promise.all(
              group.map(task => analyzeBatch(task.batch, task.startIndex, task.batchNum))
            );
            
            // Flatten and collect results
            for (const batchResults of groupResults) {
              analyzedTopics.push(...batchResults);
            }
            
            console.log(`Completed analysis batches ${groupStart + 1}-${groupStart + group.length}/${analysisBatchTasks.length}. Total analyzed: ${analyzedTopics.length}`);
            
            // Small delay between groups to respect rate limits
            if (groupStart + concurrentBatches < analysisBatchTasks.length) {
              await new Promise(resolve => setTimeout(resolve, 100));
            }
          }

          sendProgress("AI分析が完了しました。優先度を割り当てています...");
          console.log("AI analysis complete. Assigning priorities...");

          // Group topics by agency for per-agency priority constraints
          const topicsByAgency: Record<string, any[]> = {};
          
          // Add business topics with AI analysis
          for (let i = 0; i < businessTopics.length; i++) {
            const topic = businessTopics[i];
            const analysis = analyzedTopics[i];
            
            if (!topicsByAgency[topic.agency_id]) {
              topicsByAgency[topic.agency_id] = [];
            }
            
            topicsByAgency[topic.agency_id].push({
              ...topic,
              urgency: analysis.urgency,
              impact: analysis.impact,
            });
          }

          // Add ice-breaking topics with default low scores
          for (const topic of iceBreakingTopics) {
            if (!topicsByAgency[topic.agency_id]) {
              topicsByAgency[topic.agency_id] = [];
            }
            
            topicsByAgency[topic.agency_id].push({
              ...topic,
              urgency: 1,
              impact: 1,
            });
          }

          // Assign priorities per agency with constraints
          const finalTopics: any[] = [];
          
          for (const [agencyId, agencyTopics] of Object.entries(topicsByAgency)) {
            // Sort by urgency (desc), then impact (desc), then random
            agencyTopics.sort((a, b) => {
              if (b.urgency !== a.urgency) return b.urgency - a.urgency;
              if (b.impact !== a.impact) return b.impact - a.impact;
              return Math.random() - 0.5;
            });

            const priorityCounts: Record<string, { high: number, medium: number }> = {};

            for (const topic of agencyTopics) {
              const majorTheme = topic.major_theme;
              
              // Force ice-breaking topics to always have low priority
              if (majorTheme === "アイスブレイク") {
                topic.priority = "low";
              } else {
                if (!priorityCounts[majorTheme]) {
                  priorityCounts[majorTheme] = { high: 0, medium: 0 };
                }
                
                const counts = priorityCounts[majorTheme];
                const totalHigh = Object.values(priorityCounts).reduce((sum, c) => sum + c.high, 0);
                const totalMedium = Object.values(priorityCounts).reduce((sum, c) => sum + c.medium, 0);
                
                // Assign priority with constraints (6 high, 12 medium, rest low)
                if (totalHigh < 6 && counts.high < 1) {
                  topic.priority = "high";
                  counts.high++;
                } else if (totalMedium < 12 && counts.medium < 2) {
                  topic.priority = "medium";
                  counts.medium++;
                } else {
                  topic.priority = "low";
                }
              }

              // Remove temporary fields
              delete topic.urgency;
              delete topic.impact;
              delete topic.major_theme;
              
              finalTopics.push(topic);
            }
          }

          sendProgress(`${finalTopics.length}件のトピックをデータベースに保存しています...`);
          console.log(`Inserting ${finalTopics.length} topics with AI-assigned priorities...`);

          // Insert all topics
          const { error: insertError } = await supabase
            .from("conversation_topics")
            .insert(finalTopics);

          if (insertError) throw insertError;

          const successMessage = `${finalTopics.length}件の会話トピックを生成しました（${agencies.length}件の代理店）`;
          sendProgress(successMessage);
          
          // Send completion signal
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ complete: true, message: successMessage })}\n\n`));
          controller.close();
        } catch (error) {
          console.error("Error:", error);
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" })}\n\n`));
          controller.close();
        }
      }
    });

    return new Response(stream, {
      headers: {
        ...corsHeaders,
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        "Connection": "keep-alive",
      },
    });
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
