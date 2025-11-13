import { useNavigate } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User } from "lucide-react";
import { mockAgencies } from "@/data/mockData";
import { useAgencies } from "@/hooks/useAgencies";
import { GenerateTopicsButton } from "@/components/GenerateTopicsButton";
import AgencyListItem from "@/components/AgencyListItem";

const AgencyList = () => {
  const navigate = useNavigate();
  const { data: agenciesFromDB, isLoading } = useAgencies();
  const agencies = agenciesFromDB && agenciesFromDB.length > 0 ? agenciesFromDB : mockAgencies;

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
        <div className="mb-6 flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            担当する代理店: {agencies.length}件
          </p>
          <GenerateTopicsButton />
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {isLoading ? (
            <div className="col-span-full text-center py-8">読み込み中...</div>
          ) : (
            agencies.map((agency) => (
              <AgencyListItem
                key={agency.id}
                agency={agency}
                onClick={() => navigate(`/agency/${agency.id}`)}
              />
            ))
          )}
        </div>
      </main>
    </div>
  );
};

export default AgencyList;
