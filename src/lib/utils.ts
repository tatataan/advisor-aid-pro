import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { MajorTheme } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Convert database value to MajorTheme (now they're the same, so just cast)
export function toDisplayTheme(dbValue: string): MajorTheme {
  return dbValue as MajorTheme;
}

// Display order for major themes
export const MAJOR_THEME_ORDER: MajorTheme[] = [
  "経営・戦略",
  "販売・市場",
  "人材・育成",
  "品質・事務",
  "関係性・要望",
  "アイスブレイク",
];
