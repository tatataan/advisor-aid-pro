import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ChevronRight, User, Calendar } from "lucide-react";
import { Agency, MajorTheme } from "@/types";
import { useThemesWithHistory, MiddleThemeStatus } from "@/hooks/useThemesWithHistory";
import { MAJOR_THEME_ORDER } from "@/lib/utils";
import { format } from "date-fns";
import { ja } from "date-fns/locale";

interface AgencyListItemProps {
  agency: Agency;
  onClick: () => void;
}

const AgencyListItem = ({ agency, onClick }: AgencyListItemProps) => {
  const { data: themesData } = useThemesWithHistory(agency.id);

  const getStatusBadgeVariant = (status: MiddleThemeStatus): "default" | "secondary" | "destructive" | "outline" => {
    switch (status) {
      case "要改善":
        return "destructive";
      case "経過観察":
        return "default";
      case "順調":
        return "secondary";
      case "要確認":
        return "outline";
    }
  };

  const aggregateMajorThemeStatus = (majorTheme: MajorTheme): MiddleThemeStatus => {
    const themeGroup = themesData?.find(t => t.majorTheme === majorTheme);
    if (!themeGroup) return "要確認";
    
    const middleThemes = themeGroup.middleThemes;
    if (middleThemes.some(mt => mt.status === "要改善")) return "要改善";
    if (middleThemes.some(mt => mt.status === "経過観察")) return "経過観察";
    if (middleThemes.some(mt => mt.status === "要確認")) return "要確認";
    return "順調";
  };

  const formatLastVisit = (dateString?: string) => {
    if (!dateString) return "未訪問";
    try {
      const date = new Date(dateString);
      return format(date, "MM/dd", { locale: ja });
    } catch {
      return "未訪問";
    }
  };

  // Get only the 5 major themes (excluding "アイスブレイク")
  const majorThemes = MAJOR_THEME_ORDER.filter(theme => theme !== "アイスブレイク");

  return (
    <Card
      className="cursor-pointer transition-all hover:shadow-lg hover:border-primary/50"
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-4 mb-4">
          <Avatar className="h-12 w-12 shrink-0">
            <AvatarImage src={agency.avatarUrl} />
            <AvatarFallback className="bg-primary/10 text-primary">
              <User className="h-6 w-6" />
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-bold text-foreground mb-0.5 truncate">
              {agency.name}
            </h3>
            <p className="text-sm text-muted-foreground mb-1 truncate">
              {agency.managerName}
            </p>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Calendar className="h-3 w-3" />
              <span>最終訪問: {formatLastVisit(agency.lastVisitDate)}</span>
            </div>
          </div>

          <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0" />
        </div>

        <div className="space-y-1.5">
          {majorThemes.map((majorTheme) => {
            const status = aggregateMajorThemeStatus(majorTheme);
            const variant = getStatusBadgeVariant(status);
            
            return (
              <div 
                key={majorTheme}
                className="flex items-center justify-between py-1"
              >
                <span className="text-xs text-foreground truncate flex-1 mr-2">
                  {majorTheme}
                </span>
                <Badge 
                  variant={variant}
                  className="text-xs shrink-0 min-w-[60px] justify-center"
                >
                  {status}
                </Badge>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export default AgencyListItem;
