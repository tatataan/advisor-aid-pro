import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { AlertCircle, ChevronRight, User, CheckCircle2, Clock, AlertTriangle } from "lucide-react";
import { mockAgencies } from "@/data/mockData";
import { useAgencies } from "@/hooks/useAgencies";
import { GenerateTopicsButton } from "@/components/GenerateTopicsButton";
import { Agency } from "@/types";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const AgencyList = () => {
  const navigate = useNavigate();
  const { data: agenciesFromDB, isLoading } = useAgencies();
  const agencies = agenciesFromDB && agenciesFromDB.length > 0 ? agenciesFromDB : mockAgencies;

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "要対応":
        return {
          icon: AlertCircle,
          variant: "destructive" as const,
          bgClass: "bg-destructive/10",
          textClass: "text-destructive"
        };
      case "経過観察":
        return {
          icon: AlertTriangle,
          variant: "default" as const,
          bgClass: "bg-amber-50 dark:bg-amber-900/20",
          textClass: "text-amber-700 dark:text-amber-400"
        };
      case "良好":
        return {
          icon: CheckCircle2,
          variant: "outline" as const,
          bgClass: "bg-green-50 dark:bg-green-900/20",
          textClass: "text-green-700 dark:text-green-400",
          badgeClass: "bg-green-100 text-green-700 border-green-300 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800"
        };
      case "ヒアリング前":
        return {
          icon: Clock,
          variant: "outline" as const,
          bgClass: "bg-gray-50 dark:bg-gray-800/20",
          textClass: "text-muted-foreground"
        };
      default:
        return {
          icon: AlertCircle,
          variant: "outline" as const,
          bgClass: "bg-muted/50",
          textClass: "text-muted-foreground"
        };
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card px-6 py-4">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-foreground">担当代理店一覧</h1>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-medium text-foreground">山田 太郎</p>
                <p className="text-xs text-muted-foreground">営業担当</p>
              </div>
              <Avatar>
                <AvatarImage src="" />
                <AvatarFallback className="bg-primary text-primary-foreground">
                  <User className="h-5 w-5" />
                </AvatarFallback>
              </Avatar>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <div className="mb-6">
          <p className="text-sm text-muted-foreground">
            担当する代理店: {agencies.length}件
          </p>
        </div>

        <Accordion type="single" collapsible className="mb-6 w-full max-w-md">
          <AccordionItem value="dev-tools" className="border rounded-lg px-4">
            <AccordionTrigger className="text-sm text-muted-foreground hover:no-underline">
              開発ツール
            </AccordionTrigger>
            <AccordionContent>
              <GenerateTopicsButton />
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {isLoading ? (
            <div className="col-span-full text-center py-8">読み込み中...</div>
          ) : (
            agencies.map((agency) => (
            <Card
              key={agency.id}
              className="cursor-pointer transition-all hover:shadow-lg hover:border-primary/50"
              onClick={() => navigate(`/agency/${agency.id}`)}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-foreground mb-1">
                      {agency.name}
                    </h3>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <User className="h-3 w-3" />
                      {agency.managerName}
                    </p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </div>

                <div className="space-y-2">
                  {agency.alerts.map((alert, idx) => {
                    const config = getStatusConfig(alert.status);
                    const Icon = config.icon;
                    
                    return (
                      <div
                        key={idx}
                        className={`flex items-center gap-2 p-2 rounded-md ${config.bgClass}`}
                      >
                        <Icon className={`h-4 w-4 ${config.textClass} shrink-0`} />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-foreground truncate">
                            {alert.category}
                          </p>
                          <Badge
                            variant={config.variant}
                            className={`text-xs mt-1 ${config.badgeClass || ""}`}
                          >
                            {alert.status}
                          </Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
            ))
          )}
        </div>
      </main>
    </div>
  );
};

export default AgencyList;
