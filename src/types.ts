export enum ItemCategory {
  ARTICLE = 'article',
  FILM = 'film',
  BOOK = 'book',
  GAME = 'game',
  RECIPE = 'recipe',
  GIFT = 'gift',
}

export type CustomCategoryIcon =
  | 'bookmark'
  | 'music'
  | 'camera'
  | 'map'
  | 'briefcase'
  | 'heart'
  | 'compass'
  | 'star'
  | 'coffee'
  | 'folder';

export const CUSTOM_CATEGORY_ICONS: Array<{ key: CustomCategoryIcon; label: string }> = [
  { key: 'bookmark', label: 'Закладка' },
  { key: 'music', label: 'Музыка' },
  { key: 'camera', label: 'Фото' },
  { key: 'map', label: 'Места' },
  { key: 'briefcase', label: 'Работа' },
  { key: 'heart', label: 'Личное' },
  { key: 'compass', label: 'Поездки' },
  { key: 'star', label: 'Особое' },
  { key: 'coffee', label: 'Уют' },
  { key: 'folder', label: 'Разное' },
];

export interface CustomCategory {
  id: string;
  ownerId: string;
  name: string;
  icon: CustomCategoryIcon;
  defaultUnit: string;
  createdAt?: TimestampLike | null;
  updatedAt?: TimestampLike | null;
}

export enum ItemStatus {
  INBOX = 'inbox',
  ACTIVE = 'active',
  LATER = 'later',
  DONE = 'done',
}

export enum ItemPriority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
}

export enum CoverPreset {
  NONE = 'none',
  CINEMA = 'cinema',
  BOOK = 'book',
  RECIPE = 'recipe',
  GAME = 'game',
  GIFT = 'gift',
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface IngredientItem {
  text: string;
  done: boolean;
}

export interface TimestampLike {
  toMillis: () => number;
  toDate: () => Date;
}

export interface UserProfile {
  ownerId: string;
  displayName: string;
  email: string;
  theme: 'light' | 'dark';
  seededStarter: boolean;
  createdAt?: TimestampLike | null;
  updatedAt?: TimestampLike | null;
}

export interface CollectionShelf {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  createdAt?: TimestampLike | null;
  updatedAt?: TimestampLike | null;
}

export interface FavoriteItem {
  id: string;
  ownerId: string;
  title: string;
  category: string;
  status: ItemStatus;
  priority: ItemPriority;
  coverPreset: CoverPreset;
  url: string;
  domain: string;
  collectionId: string;
  authorOrSource: string;
  checkpoint: string;
  progressCurrent: number;
  progressTotal: number;
  progressUnit: string;
  rating: number;
  note: string;
  takeaway: string;
  recipient: string;
  priceEstimate: string;
  occasion: string;
  cookTimeMinutes: number;
  tags: string[];
  ingredients: IngredientItem[];
  createdAt?: TimestampLike | null;
  updatedAt?: TimestampLike | null;
}

export interface FavoriteDraft {
  title: string;
  category: string;
  status: ItemStatus;
  priority: ItemPriority;
  coverPreset: CoverPreset;
  url: string;
  collectionId: string;
  authorOrSource: string;
  checkpoint: string;
  progressCurrent: number;
  progressTotal: number;
  progressUnit: string;
  rating: number;
  note: string;
  takeaway: string;
  recipient: string;
  priceEstimate: string;
  occasion: string;
  cookTimeMinutes: number;
  tags: string[];
  ingredients: IngredientItem[];
}

export type SortOption = 'updated_desc' | 'forgotten_asc' | 'title_asc' | 'progress_desc' | 'priority_desc';

export type NavView =
  | { type: 'overview' }
  | { type: 'all' }
  | { type: 'archive' }
  | { type: 'category'; category: string }
  | { type: 'collection'; collectionId: string };

export const HERO_IMAGE_PATH = '/src/assets/images/hero_living_shelf_1798343336458.jpg';

export const COVER_PRESET_META: Record<
  CoverPreset,
  { label: string; src: string | null }
> = {
  [CoverPreset.NONE]: { label: 'Без фото', src: null },
  [CoverPreset.CINEMA]: {
    label: 'Кино',
    src: '/src/assets/images/cover_cinema_film_1798343337303.jpg',
  },
  [CoverPreset.BOOK]: {
    label: 'Книги',
    src: '/src/assets/images/cover_book_reading_1798343337134.jpg',
  },
  [CoverPreset.RECIPE]: {
    label: 'Кухня',
    src: '/src/assets/images/cover_recipe_kitchen_1798343337975.jpg',
  },
  [CoverPreset.GAME]: {
    label: 'Игры',
    src: '/src/assets/images/cover_game_object_1798343337625.jpg',
  },
  [CoverPreset.GIFT]: {
    label: 'Подарок',
    src: '/src/assets/images/cover_gift_object_1798343337289.jpg',
  },
};

export const CATEGORY_META: Record<
  ItemCategory,
  {
    label: string;
    shortLabel: string;
    defaultUnit: string;
    defaultCover: CoverPreset;
    authorLabel: string;
    authorPlaceholder: string;
    checkpointPlaceholder: string;
    stepSize: number;
  }
> = {
  [ItemCategory.ARTICLE]: {
    label: 'Статьи и ссылки',
    shortLabel: 'Статьи',
    defaultUnit: 'мин.',
    defaultCover: CoverPreset.NONE,
    authorLabel: 'Источник или автор',
    authorPlaceholder: 'Например: habr.com или имя автора',
    checkpointPlaceholder: 'Например: раздел про привычки',
    stepSize: 5,
  },
  [ItemCategory.FILM]: {
    label: 'Фильмы и сериалы',
    shortLabel: 'Кино',
    defaultUnit: 'серия',
    defaultCover: CoverPreset.CINEMA,
    authorLabel: 'Режиссёр / платформа',
    authorPlaceholder: 'Например: Дени Вильнёв',
    checkpointPlaceholder: 'Например: С02 Е04, 18-я минута',
    stepSize: 1,
  },
  [ItemCategory.BOOK]: {
    label: 'Книги',
    shortLabel: 'Книги',
    defaultUnit: 'стр.',
    defaultCover: CoverPreset.BOOK,
    authorLabel: 'Автор',
    authorPlaceholder: 'Например: Харуки Мураками',
    checkpointPlaceholder: 'Например: глава 6',
    stepSize: 15,
  },
  [ItemCategory.GAME]: {
    label: 'Игры',
    shortLabel: 'Игры',
    defaultUnit: 'ч.',
    defaultCover: CoverPreset.GAME,
    authorLabel: 'Платформа / студия',
    authorPlaceholder: 'Например: PC, Switch, PS5',
    checkpointPlaceholder: 'Например: открыл северный регион',
    stepSize: 1,
  },
  [ItemCategory.RECIPE]: {
    label: 'Рецепты',
    shortLabel: 'Рецепты',
    defaultUnit: 'порц.',
    defaultCover: CoverPreset.RECIPE,
    authorLabel: 'Откуда рецепт',
    authorPlaceholder: 'Например: от мамы или сайт',
    checkpointPlaceholder: 'Например: попробовать с тимьяном',
    stepSize: 1,
  },
  [ItemCategory.GIFT]: {
    label: 'Идеи подарков',
    shortLabel: 'Подарки',
    defaultUnit: 'шт.',
    defaultCover: CoverPreset.GIFT,
    authorLabel: 'Магазин или бренд',
    authorPlaceholder: 'Например: локальная керамика',
    checkpointPlaceholder: 'Например: уточнить размер',
    stepSize: 1,
  },
};

export const STATUS_META: Record<ItemStatus, { label: string; tone: string }> = {
  [ItemStatus.INBOX]: {
    label: 'Разобрать',
    tone: 'text-[#8C5B12] dark:text-[#E0A955]',
  },
  [ItemStatus.ACTIVE]: {
    label: 'В процессе',
    tone: 'text-[#1F4D45] dark:text-[#6BB3A5]',
  },
  [ItemStatus.LATER]: {
    label: 'На потом',
    tone: 'text-[#5A6065] dark:text-[#9CA3A8]',
  },
  [ItemStatus.DONE]: {
    label: 'Готово',
    tone: 'text-[#2D6247] dark:text-[#78C299]',
  },
};

export const PRIORITY_META: Record<ItemPriority, { label: string; weight: number }> = {
  [ItemPriority.HIGH]: { label: 'Высокий', weight: 3 },
  [ItemPriority.NORMAL]: { label: 'Обычный', weight: 2 },
  [ItemPriority.LOW]: { label: 'Спокойный', weight: 1 },
};

export const CATEGORY_LIST: ItemCategory[] = [
  ItemCategory.ARTICLE,
  ItemCategory.FILM,
  ItemCategory.BOOK,
  ItemCategory.GAME,
  ItemCategory.RECIPE,
  ItemCategory.GIFT,
];

export const STATUS_LIST: ItemStatus[] = [
  ItemStatus.INBOX,
  ItemStatus.ACTIVE,
  ItemStatus.LATER,
  ItemStatus.DONE,
];

export const PRIORITY_LIST: ItemPriority[] = [
  ItemPriority.HIGH,
  ItemPriority.NORMAL,
  ItemPriority.LOW,
];

export function isBuiltInCategory(key: string): key is ItemCategory {
  return Object.values(ItemCategory).includes(key as ItemCategory);
}

export interface ResolvedCategoryMeta {
  key: string;
  label: string;
  shortLabel: string;
  defaultUnit: string;
  defaultCover: CoverPreset;
  authorLabel: string;
  authorPlaceholder: string;
  checkpointPlaceholder: string;
  stepSize: number;
  isCustom: boolean;
  customIcon?: CustomCategoryIcon;
}

export function resolveCategoryMeta(
  categoryKey: string,
  customCategories: CustomCategory[]
): ResolvedCategoryMeta {
  if (isBuiltInCategory(categoryKey)) {
    return {
      key: categoryKey,
      ...CATEGORY_META[categoryKey],
      isCustom: false,
    };
  }
  const custom = customCategories.find((c) => c.id === categoryKey);
  if (custom) {
    return {
      key: custom.id,
      label: custom.name,
      shortLabel: custom.name,
      defaultUnit: custom.defaultUnit || 'шт.',
      defaultCover: CoverPreset.NONE,
      authorLabel: 'Источник или заметка',
      authorPlaceholder: 'Откуда эта запись',
      checkpointPlaceholder: 'На чём остановился',
      stepSize: 1,
      isCustom: true,
      customIcon: custom.icon,
    };
  }
  return {
    key: ItemCategory.ARTICLE,
    ...CATEGORY_META[ItemCategory.ARTICLE],
    isCustom: false,
  };
}
