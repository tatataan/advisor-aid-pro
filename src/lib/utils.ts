import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { MajorTheme } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Major theme ordering utility
export const MAJOR_THEME_ORDER: MajorTheme[] = [
  "I. 経営・戦略",
  "II. 販売・市場",
  "IV. 品質・事務",
  "III. 人材・育成",
  "V. 関係性・要望",
  "アイスブレイク",
];

export const getMajorThemeOrder = (theme: MajorTheme): number => {
  const index = MAJOR_THEME_ORDER.indexOf(theme);
  return index === -1 ? 999 : index;
};

export const sortByMajorThemeOrder = <T extends { majorTheme: MajorTheme }>(items: T[]): T[] => {
  return [...items].sort((a, b) => 
    getMajorThemeOrder(a.majorTheme) - getMajorThemeOrder(b.majorTheme)
  );
};
