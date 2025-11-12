import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface StatusSelectProps {
  value: string;
  onChange: (value: string) => void;
  onClick?: (e: React.MouseEvent) => void;
  size?: "sm" | "default";
}

export const StatusSelect = ({ value, onChange, onClick, size = "default" }: StatusSelectProps) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "未着手":
        return "text-gray-600 bg-gray-100 border-gray-300";
      case "進行中":
        return "text-blue-600 bg-blue-100 border-blue-300";
      case "対応済み":
        return "text-green-600 bg-green-100 border-green-300";
      default:
        return "text-gray-600 bg-gray-100 border-gray-300";
    }
  };

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger 
        className={cn(
          "border rounded-md font-medium",
          getStatusColor(value),
          size === "sm" ? "h-7 text-xs px-2 w-[100px]" : "h-8 text-sm w-[120px]"
        )}
        onClick={onClick}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="z-50 bg-background">
        <SelectItem value="未着手" className="text-gray-600">
          未着手
        </SelectItem>
        <SelectItem value="進行中" className="text-blue-600">
          進行中
        </SelectItem>
        <SelectItem value="対応済み" className="text-green-600">
          対応済み
        </SelectItem>
      </SelectContent>
    </Select>
  );
};
