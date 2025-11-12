import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ConversationTopics from "@/components/ConversationTopics";
import AgencySummary from "@/components/AgencySummary";
import HearingHistoryView from "@/components/HearingHistoryView";
import { AgencyInfo } from "@/components/AgencyInfo";
import { useAgency } from "@/hooks/useAgencies";
import { AnalyzeHearingButton } from "@/components/AnalyzeHearingButton";

const AgencyDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: agency, isLoading } = useAgency(id || "");

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div>読み込み中...</div>
      </div>
    );
  }

  if (!agency) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div>代理店が見つかりませんでした</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-4 md:p-8">
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate("/")}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            代理店一覧に戻る
          </Button>
          <AnalyzeHearingButton />
        </div>

        <div className="flex items-center gap-6 mb-8">
          <Avatar className="h-24 w-24">
            <AvatarImage src={agency.avatarUrl} alt={agency.name} />
            <AvatarFallback>{agency.name[0]}</AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-3xl font-bold mb-2">{agency.name}</h1>
            <p className="text-xl text-muted-foreground">
              担当部長：{agency.managerName}
            </p>
          </div>
        </div>

        <Tabs defaultValue="topics" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="topics">代理店サポートテーマ</TabsTrigger>
            <TabsTrigger value="info">代理店情報</TabsTrigger>
            <TabsTrigger value="summary">代理店サマリ</TabsTrigger>
          </TabsList>

          <TabsContent value="topics" className="space-y-6">
            <ConversationTopics agencyId={agency.id} />
          </TabsContent>

          <TabsContent value="info" className="space-y-6">
            <AgencyInfo agency={agency} />
          </TabsContent>

          <TabsContent value="summary" className="space-y-6">
            <AgencySummary agencyId={agency.id} />
            <HearingHistoryView agencyId={agency.id} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AgencyDetail;
