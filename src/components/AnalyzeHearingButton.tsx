import { Button } from "@/components/ui/button";
import { Loader2, Brain } from "lucide-react";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const AnalyzeHearingButton = () => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    try {
      const { data, error } = await supabase.functions.invoke("analyze-hearing-themes");
      
      if (error) throw error;
      
      toast.success(data.message || "ヒアリング履歴の分析が完了しました");
      
      // Reload the page to show updated data
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (error) {
      console.error("Error analyzing hearing themes:", error);
      toast.error("ヒアリング履歴の分析に失敗しました");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <Button
      onClick={handleAnalyze}
      disabled={isAnalyzing}
      className="gap-2"
      variant="secondary"
    >
      {isAnalyzing ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          分析中...
        </>
      ) : (
        <>
          <Brain className="h-4 w-4" />
          AI分析を実行
        </>
      )}
    </Button>
  );
};
