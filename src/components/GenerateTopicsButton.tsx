import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Wrench } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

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
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <Button
          onClick={handleGenerate}
          disabled={isGenerating}
          variant="outline"
          className="w-full gap-2 border-dashed border-2 border-yellow-500 text-yellow-700 hover:bg-yellow-50 hover:text-yellow-800 dark:border-yellow-600 dark:text-yellow-500 dark:hover:bg-yellow-950 dark:hover:text-yellow-400"
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              生成中...
            </>
          ) : (
            <>
              <Wrench className="h-4 w-4" />
              代理店サポートテーマを生成
            </>
          )}
        </Button>
        <Badge variant="outline" className="border-yellow-500 text-yellow-700 bg-yellow-50 dark:border-yellow-600 dark:text-yellow-500 dark:bg-yellow-950">
          開発用
        </Badge>
      </div>
      {isGenerating && progressMessage && (
        <p className="text-sm text-muted-foreground animate-pulse">
          {progressMessage}
        </p>
      )}
    </div>
  );
};