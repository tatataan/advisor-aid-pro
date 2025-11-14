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
  "品質・事務",
  "人材・育成",
  "関係性・要望",
  "アイスブレイク",
];

/**
 * Sort items by major theme order
 * @param items Array of items with majorTheme property
 * @returns Sorted array following MAJOR_THEME_ORDER
 */
export function sortByMajorThemeOrder<T extends { majorTheme: MajorTheme }>(
  items: T[]
): T[] {
  return [...items].sort((a, b) => {
    const indexA = MAJOR_THEME_ORDER.indexOf(a.majorTheme);
    const indexB = MAJOR_THEME_ORDER.indexOf(b.majorTheme);
    
    // Handle items not in the order array (should not happen, but safe fallback)
    if (indexA === -1 && indexB === -1) return 0;
    if (indexA === -1) return 1;
    if (indexB === -1) return -1;
    
    return indexA - indexB;
  });
}

/**
 * Compare two major themes by their order
 * @param a First major theme
 * @param b Second major theme
 * @returns Comparison result for sorting
 */
export function compareMajorThemes(a: MajorTheme, b: MajorTheme): number {
  const indexA = MAJOR_THEME_ORDER.indexOf(a);
  const indexB = MAJOR_THEME_ORDER.indexOf(b);
  
  // Handle items not in the order array (should not happen, but safe fallback)
  if (indexA === -1 && indexB === -1) return 0;
  if (indexA === -1) return 1;
  if (indexB === -1) return -1;
  
  return indexA - indexB;
}
