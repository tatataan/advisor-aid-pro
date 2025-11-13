import { useState } from "react";
import { Filter, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

export interface FilterState {
  priorities: Set<string>;
  statuses: Set<string>;
  majorThemes: Set<string>;
}

interface TopicFiltersProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  availableMajorThemes: string[];
}

export const TopicFilters = ({ filters, onFilterChange, availableMajorThemes }: TopicFiltersProps) => {
  const [open, setOpen] = useState(false);
  
  const priorities = [
    { value: "high", label: "高" },
    { value: "medium", label: "中" },
    { value: "low", label: "低" },
  ];
  
  const statuses = [
    { value: "未着手", label: "未着手" },
    { value: "進行中", label: "進行中" },
    { value: "対応済み", label: "対応済み" },
  ];
  
  const toggleFilter = (category: keyof FilterState, value: string) => {
    const newSet = new Set(filters[category]);
    if (newSet.has(value)) {
      newSet.delete(value);
    } else {
      newSet.add(value);
    }
    onFilterChange({ ...filters, [category]: newSet });
  };
  
  const clearAllFilters = () => {
    onFilterChange({
      priorities: new Set(),
      statuses: new Set(),
      majorThemes: new Set(),
    });
  };
  
  const activeFilterCount = filters.priorities.size + filters.statuses.size + filters.majorThemes.size;
  
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Filter className="h-4 w-4" />
          フィルター
          {activeFilterCount > 0 && (
            <Badge variant="secondary" className="ml-1 rounded-full px-2">
              {activeFilterCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 z-50 bg-background" align="end">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-sm">フィルター</h4>
            {activeFilterCount > 0 && (
              <Button variant="ghost" size="sm" onClick={clearAllFilters}>
                <X className="h-4 w-4 mr-1" />
                クリア
              </Button>
            )}
          </div>
          
          <Separator />
          
          {/* Priority Filter */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">優先度</Label>
            {priorities.map((priority) => (
              <div key={priority.value} className="flex items-center space-x-2">
                <Checkbox
                  id={`priority-${priority.value}`}
                  checked={filters.priorities.has(priority.value)}
                  onCheckedChange={() => toggleFilter("priorities", priority.value)}
                />
                <label
                  htmlFor={`priority-${priority.value}`}
                  className="text-sm cursor-pointer"
                >
                  {priority.label}
                </label>
              </div>
            ))}
          </div>
          
          <Separator />
          
          {/* Status Filter */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">ステータス</Label>
            {statuses.map((status) => (
              <div key={status.value} className="flex items-center space-x-2">
                <Checkbox
                  id={`status-${status.value}`}
                  checked={filters.statuses.has(status.value)}
                  onCheckedChange={() => toggleFilter("statuses", status.value)}
                />
                <label
                  htmlFor={`status-${status.value}`}
                  className="text-sm cursor-pointer"
                >
                  {status.label}
                </label>
              </div>
            ))}
          </div>
          
          <Separator />
          
          {/* Major Theme Filter */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">大テーマ</Label>
            <div className="max-h-48 overflow-y-auto space-y-2">
              {availableMajorThemes.map((theme) => (
                <div key={theme} className="flex items-center space-x-2">
                  <Checkbox
                    id={`theme-${theme}`}
                    checked={filters.majorThemes.has(theme)}
                    onCheckedChange={() => toggleFilter("majorThemes", theme)}
                  />
                  <label
                    htmlFor={`theme-${theme}`}
                    className="text-sm cursor-pointer"
                  >
                    {theme}
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};
