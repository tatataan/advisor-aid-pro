import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, User } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { mockAgencies } from "@/data/mockData";
import ConversationTopics from "@/components/ConversationTopics";
import AgencySummary from "@/components/AgencySummary";
import HearingHistoryView from "@/components/HearingHistoryView";

const AgencyDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("topics");

  const agency = mockAgencies.find((a) => a.id === id);

  if (!agency) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">代理店が見つかりません</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card px-6 py-4">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate("/")}
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarImage src={agency.avatarUrl} />
                  <AvatarFallback className="bg-accent text-accent-foreground">
                    <User className="h-5 w-5" />
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h1 className="text-xl font-bold text-foreground">
                    {agency.name}
                  </h1>
                  <p className="text-sm text-muted-foreground">
                    {agency.managerName}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="topics">代理店サポート テーマ一覧</TabsTrigger>
            <TabsTrigger value="summary">代理店概況</TabsTrigger>
          </TabsList>

          <TabsContent value="topics">
            <ConversationTopics />
          </TabsContent>

          <TabsContent value="summary">
            <div className="space-y-6">
              <AgencySummary />
              <HearingHistoryView />
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default AgencyDetail;
