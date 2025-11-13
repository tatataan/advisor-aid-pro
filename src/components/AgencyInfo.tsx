import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Agency } from "@/types";
import { Building2, Users, Calendar, Heart } from "lucide-react";

interface AgencyInfoProps {
  agency: Agency;
}

export const AgencyInfo = ({ agency }: AgencyInfoProps) => {
  const formatLastVisit = (dateString?: string) => {
    if (!dateString) return "未訪問";
    const date = new Date(dateString);
    return `${date.getMonth() + 1}/${date.getDate()}`;
  };

  return (
    <div className="space-y-6">
      {/* Last Visit Date */}
      {agency.lastVisitDate && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              最終訪問日
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{formatLastVisit(agency.lastVisitDate)}</p>
          </CardContent>
        </Card>
      )}

      {/* Staff Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            募集人員情報
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {agency.staffCount && (
            <div>
              <p className="text-sm text-muted-foreground">募集人員数</p>
              <p className="text-2xl font-bold">{agency.staffCount}名</p>
            </div>
          )}
          {agency.averageAge && (
            <div>
              <p className="text-sm text-muted-foreground">平均年齢</p>
              <p className="text-2xl font-bold">{agency.averageAge}歳</p>
            </div>
          )}
          {agency.averageTenure && (
            <div>
              <p className="text-sm text-muted-foreground">平均在籍年数</p>
              <p className="text-2xl font-bold">{agency.averageTenure}年</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Business Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            事業情報
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {agency.businessType && (
            <div>
              <p className="text-sm text-muted-foreground mb-2">事業タイプ</p>
              <Badge variant="secondary">{agency.businessType}</Badge>
            </div>
          )}
          {agency.mainProducts && agency.mainProducts.length > 0 && (
            <div>
              <p className="text-sm text-muted-foreground mb-2">主力商品</p>
              <div className="flex flex-wrap gap-2">
                {agency.mainProducts.map((product, index) => (
                  <Badge key={index} variant="outline">
                    {product}
                  </Badge>
                ))}
              </div>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {agency.annualAnp && (
              <div>
                <p className="text-sm text-muted-foreground">年間ANP目標</p>
                <p className="text-xl font-bold">
                  {agency.annualAnp.toLocaleString()}万円
                </p>
              </div>
            )}
            {agency.annualContracts && (
              <div>
                <p className="text-sm text-muted-foreground">年間契約件数目標</p>
                <p className="text-xl font-bold">{agency.annualContracts}件</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Personal Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5" />
            パーソナル情報
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {agency.hobbies && agency.hobbies.length > 0 && (
            <div>
              <p className="text-sm text-muted-foreground mb-2">趣味・関心事</p>
              <div className="flex flex-wrap gap-2">
                {agency.hobbies.map((hobby, index) => (
                  <Badge key={index} variant="secondary">
                    {hobby}
                  </Badge>
                ))}
              </div>
            </div>
          )}
          {agency.familyStructure && (
            <div>
              <p className="text-sm text-muted-foreground mb-2">家族構成</p>
              <p className="text-base">{agency.familyStructure}</p>
            </div>
          )}
          {agency.localTopics && agency.localTopics.length > 0 && (
            <div>
              <p className="text-sm text-muted-foreground mb-2">地域性・ローカル話題</p>
              <div className="flex flex-wrap gap-2">
                {agency.localTopics.map((topic, index) => (
                  <Badge key={index} variant="outline">
                    {topic}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
