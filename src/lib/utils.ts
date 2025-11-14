import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { MajorTheme, MajorThemeDb } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Mapping from database values to display values
export const MAJOR_THEME_MAP: Record<MajorThemeDb, MajorTheme> = {
  "経営・戦略": "I. 経営・戦略",
  "販売・市場": "II. 販売・市場",
  "人材・育成": "III. 人材・育成",
  "品質・事務": "IV. 品質・事務",
  "関係性・要望": "V. 関係性・要望",
  "アイスブレイク": "アイスブレイク",
};

// Convert database value to display value
export function toDisplayTheme(dbValue: string): MajorTheme {
  return MAJOR_THEME_MAP[dbValue as MajorThemeDb] || (dbValue as MajorTheme);
}

// Order for display (with Roman numerals)
export const MAJOR_THEME_ORDER: MajorTheme[] = [
  "I. 経営・戦略",
  "II. 販売・市場",
  "III. 人材・育成",
  "IV. 品質・事務",
  "V. 関係性・要望",
  "アイスブレイク",
];
