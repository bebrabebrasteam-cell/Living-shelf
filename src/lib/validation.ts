import {
  CoverPreset,
  CUSTOM_CATEGORY_ICONS,
  CustomCategoryIcon,
  FavoriteDraft,
  IngredientItem,
  isBuiltInCategory,
  ItemCategory,
  ItemPriority,
  ItemStatus,
} from '../types';

/**
 * Exact volumetric boundaries synchronized with firebase-blueprint.json and firestore.rules.
 */
export const LIMITS = {
  idMax: 128,
  titleMin: 1,
  titleMax: 200,
  urlMax: 1000,
  domainMax: 120,
  authorMax: 160,
  checkpointMax: 160,
  progressMax: 100000,
  progressUnitMax: 32,
  noteMax: 4000,
  takeawayMax: 600,
  recipientMax: 120,
  priceMax: 60,
  occasionMax: 120,
  cookTimeMax: 1440,
  tagsMaxCount: 8,
  tagMaxLength: 40,
  ingredientsMaxCount: 30,
  ingredientMaxLength: 160,
  collectionNameMin: 1,
  collectionNameMax: 80,
  collectionDescMax: 240,
  categoryNameMin: 1,
  categoryNameMax: 40,
  displayNameMax: 120,
  emailMax: 254,
} as const;

export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
export const URL_PATTERN = /^https?:\/\/.+/;

export function clip(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function isSafeHttpUrl(url: string): boolean {
  if (!url) return true;
  if (!URL_PATTERN.test(url)) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed.slice(0, LIMITS.urlMax);
  }
  if (/^[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+/.test(trimmed)) {
    return `https://${trimmed}`.slice(0, LIMITS.urlMax);
  }
  return '';
}

export function extractDomain(url: string): string {
  if (!url || !isSafeHttpUrl(url)) return '';
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./i, '').slice(0, LIMITS.domainMax);
  } catch {
    return '';
  }
}

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value * 100) / 100));
}

export function parseTagsInput(raw: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of raw.split(',')) {
    const cleaned = part.trim().toLowerCase().slice(0, LIMITS.tagMaxLength);
    if (cleaned && !seen.has(cleaned)) {
      seen.add(cleaned);
      result.push(cleaned);
    }
    if (result.length >= LIMITS.tagsMaxCount) break;
  }
  return result;
}

export function sanitizeIngredients(items: IngredientItem[]): IngredientItem[] {
  const result: IngredientItem[] = [];
  for (const item of items) {
    const text = clip(item.text, LIMITS.ingredientMaxLength);
    if (text) {
      result.push({ text, done: Boolean(item.done) });
    }
    if (result.length >= LIMITS.ingredientsMaxCount) break;
  }
  return result;
}

export function sanitizeFavoriteDraft(
  draft: FavoriteDraft,
  validCollectionIds?: Set<string>,
  validCustomCategoryIds?: Set<string>
): Omit<FavoriteDraft, 'url'> & { url: string; domain: string } {
  const normalizedUrl = normalizeUrl(draft.url);
  const safeUrl = isSafeHttpUrl(normalizedUrl) ? normalizedUrl : '';
  const collectionId =
    draft.collectionId &&
    ID_PATTERN.test(draft.collectionId) &&
    draft.collectionId.length <= LIMITS.idMax &&
    (!validCollectionIds || validCollectionIds.has(draft.collectionId))
      ? draft.collectionId
      : '';

  const category = isBuiltInCategory(draft.category)
    ? draft.category
    : ID_PATTERN.test(draft.category) &&
        draft.category.length <= LIMITS.idMax &&
        (!validCustomCategoryIds || validCustomCategoryIds.has(draft.category))
      ? draft.category
      : ItemCategory.ARTICLE;
  const status = Object.values(ItemStatus).includes(draft.status)
    ? draft.status
    : ItemStatus.INBOX;
  const priority = Object.values(ItemPriority).includes(draft.priority)
    ? draft.priority
    : ItemPriority.NORMAL;
  const coverPreset = Object.values(CoverPreset).includes(draft.coverPreset)
    ? draft.coverPreset
    : CoverPreset.NONE;

  return {
    title: clip(draft.title, LIMITS.titleMax),
    category,
    status,
    priority,
    coverPreset,
    url: safeUrl,
    domain: extractDomain(safeUrl),
    collectionId,
    authorOrSource: clip(draft.authorOrSource, LIMITS.authorMax),
    checkpoint: clip(draft.checkpoint, LIMITS.checkpointMax),
    progressCurrent: clampNumber(draft.progressCurrent, 0, LIMITS.progressMax),
    progressTotal: clampNumber(draft.progressTotal, 0, LIMITS.progressMax),
    progressUnit: clip(draft.progressUnit, LIMITS.progressUnitMax),
    rating: clampNumber(draft.rating, 0, 5),
    note: draft.note.slice(0, LIMITS.noteMax).trim(),
    takeaway: clip(draft.takeaway, LIMITS.takeawayMax),
    recipient: clip(draft.recipient, LIMITS.recipientMax),
    priceEstimate: clip(draft.priceEstimate, LIMITS.priceMax),
    occasion: clip(draft.occasion, LIMITS.occasionMax),
    cookTimeMinutes: clampNumber(draft.cookTimeMinutes, 0, LIMITS.cookTimeMax),
    tags: draft.tags
      .map((t) => clip(t.toLowerCase(), LIMITS.tagMaxLength))
      .filter(Boolean)
      .slice(0, LIMITS.tagsMaxCount),
    ingredients: sanitizeIngredients(draft.ingredients),
  };
}

export function sanitizeCollectionDraft(name: string, description: string) {
  return {
    name: clip(name, LIMITS.collectionNameMax),
    description: clip(description, LIMITS.collectionDescMax),
  };
}

export function sanitizeCategoryDraft(
  name: string,
  icon: CustomCategoryIcon,
  defaultUnit: string
) {
  const allowedIcons = CUSTOM_CATEGORY_ICONS.map((i) => i.key);
  return {
    name: clip(name, LIMITS.categoryNameMax),
    icon: allowedIcons.includes(icon) ? icon : 'bookmark',
    defaultUnit: clip(defaultUnit, LIMITS.progressUnitMax),
  };
}

export function getProgressPercent(current: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((current / total) * 100)));
}

export function formatRelativeDate(millis?: number): string {
  if (!millis) return 'только что';
  const diffMs = Date.now() - millis;
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'только что';
  if (diffMins < 60) return `${diffMins} мин. назад`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} ч. назад`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'вчера';
  if (diffDays < 7) return `${diffDays} дн. назад`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} нед. назад`;
  const date = new Date(millis);
  return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
}
