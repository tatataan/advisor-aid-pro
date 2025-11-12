import { Button } from "@/components/ui/button";
import { Loader2, Sparkles } from "lucide-react";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const GenerateTopicsButton = () => {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-topics");
      
      if (error) throw error;
      
      toast.success(data.message || "会話トピックを生成しました");
      
      // Reload the page to show new topics
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (error) {
      console.error("Error generating topics:", error);
      toast.error("会話トピックの生成に失敗しました");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Button
      onClick={handleGenerate}
      disabled={isGenerating}
      className="gap-2"
    >
      {isGenerating ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          生成中...
        </>
      ) : (
        <>
          <Sparkles className="h-4 w-4" />
          会話トピックを生成
        </>
      )}
    </Button>
  );
};