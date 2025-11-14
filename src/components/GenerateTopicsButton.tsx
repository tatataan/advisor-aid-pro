import { Button } from "@/components/ui/button";
import { Loader2, Wrench } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export const GenerateTopicsButton = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [progressMessage, setProgressMessage] = useState("");

  const handleGenerate = async () => {
    setIsGenerating(true);
    setProgressMessage("開始中...");
    
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-topics`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
        }
      );

      if (!response.ok || !response.body) {
        throw new Error("Failed to start generation");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              
              if (data.error) {
                throw new Error(data.error);
              }
              
              if (data.message) {
                setProgressMessage(data.message);
              }
              
              if (data.complete) {
                toast.success(data.message);
                setTimeout(() => {
                  window.location.reload();
                }, 1000);
              }
            } catch (e) {
              if (e instanceof Error && e.message !== "Unexpected end of JSON input") {
                throw e;
              }
            }
          }
        }
      }
    } catch (error) {
      console.error("Error generating topics:", error);
      toast.error("代理店サポートテーマの生成に失敗しました");
    } finally {
      setIsGenerating(false);
      setProgressMessage("");
    }
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            onClick={handleGenerate}
            disabled={isGenerating}
            size="icon"
            variant="ghost"
            className="fixed bottom-4 right-4 h-9 w-9 rounded-full bg-yellow-100/80 hover:bg-yellow-200 dark:bg-yellow-900/30 dark:hover:bg-yellow-900/50 border border-yellow-500/50 shadow-sm opacity-50 hover:opacity-100 transition-opacity z-50"
          >
            {isGenerating ? (
              <Loader2 className="h-4 w-4 animate-spin text-yellow-700 dark:text-yellow-500" />
            ) : (
              <Wrench className="h-4 w-4 text-yellow-700 dark:text-yellow-500" />
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent side="left" className="max-w-xs">
          <p className="text-xs font-medium">代理店サポートテーマを生成 (開発用)</p>
          {isGenerating && progressMessage && (
            <p className="text-xs text-muted-foreground mt-1">{progressMessage}</p>
          )}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};