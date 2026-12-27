import { useState } from 'react';
import {
  CATEGORY_META,
  COVER_PRESET_META,
  CoverPreset,
  CustomCategoryIcon,
  isBuiltInCategory,
  ItemCategory,
} from '../types';
import { CategoryIcon } from './CategoryIcon';

interface CoverMediaProps {
  preset: CoverPreset;
  category: string;
  categoryLabel?: string;
  customIcon?: CustomCategoryIcon;
  title: string;
  aspectClass?: string;
}

const FALLBACK_BG: Record<ItemCategory, string> = {
  [ItemCategory.ARTICLE]: 'bg-[#ECEEEB] dark:bg-[#1E2322]',
  [ItemCategory.FILM]: 'bg-[#E9ECEF] dark:bg-[#1D2126]',
  [ItemCategory.BOOK]: 'bg-[#EEECE7] dark:bg-[#23211E]',
  [ItemCategory.GAME]: 'bg-[#EAEDF0] dark:bg-[#1E2226]',
  [ItemCategory.RECIPE]: 'bg-[#EDF0EA] dark:bg-[#1F241F]',
  [ItemCategory.GIFT]: 'bg-[#EFECE9] dark:bg-[#24201E]',
};

export function CoverMedia({
  preset,
  category,
  categoryLabel,
  customIcon,
  title,
  aspectClass = 'aspect-[4/3]',
}: CoverMediaProps) {
  const [failed, setFailed] = useState(false);
  const src = COVER_PRESET_META[preset]?.src ?? null;
  const fallbackBg = isBuiltInCategory(category)
    ? FALLBACK_BG[category]
    : 'bg-[#ECEEEB] dark:bg-[#1E2322]';
  const fallbackText =
    title ||
    categoryLabel ||
    (isBuiltInCategory(category) ? CATEGORY_META[category].shortLabel : 'Запись');

  if (!src || failed) {
    return (
      <div
        className={`relative ${aspectClass} w-full overflow-hidden rounded-lg ${fallbackBg} flex flex-col items-start justify-between p-4`}
      >
        <CategoryIcon
          category={category}
          customIcon={customIcon}
          className="w-5 h-5 text-[#5A6065] dark:text-[#9CA3A8]"
        />
        <span className="font-display text-base leading-snug text-[#181A1B]/80 dark:text-[#EDEDEA]/80 line-clamp-2">
          {fallbackText}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative ${aspectClass} w-full overflow-hidden rounded-lg bg-[#EFEFEB] dark:bg-[#1F2224]`}>
      <img
        src={src}
        alt={title}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
    </div>
  );
}
