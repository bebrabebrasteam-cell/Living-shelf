import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  Archive,
  Compass,
  FolderPlus,
  LayoutGrid,
  Library,
  List,
  LogOut,
  Menu,
  Moon,
  Plus,
  Search,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import {
  CATEGORY_LIST,
  CATEGORY_META,
  CollectionShelf,
  CustomCategory,
  CustomCategoryIcon,
  FavoriteDraft,
  FavoriteItem,
  IngredientItem,
  ItemCategory,
  ItemStatus,
  NavView,
  PRIORITY_META,
  resolveCategoryMeta,
  SortOption,
  STATUS_META,
  UserProfile,
} from './types';
import { auth, googleProvider } from './lib/firebase';
import {
  createCollectionShelf,
  createCustomCategory,
  createFavoriteItem,
  deleteCollectionShelf,
  deleteCustomCategory,
  deleteFavoriteItem,
  deleteItemsByIds,
  ensureUserProfile,
  fetchCollections,
  fetchCustomCategories,
  fetchFavoriteItems,
  updateCollectionShelf,
  updateCustomCategory,
  updateFavoriteIngredients,
  updateFavoriteItemFull,
  updateFavoriteProgress,
  updateFavoriteRating,
  updateFavoriteStatus,
  updateUserTheme,
} from './lib/firestoreApi';
import { formatRelativeDate, getProgressPercent } from './lib/validation';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingView } from './components/LandingView';
import { ItemGridCard, ItemListRow } from './components/ItemCard';
import { QuickAddModal } from './components/QuickAddModal';
import { ItemDrawer } from './components/ItemDrawer';
import { CollectionModal } from './components/CollectionModal';
import { CategoryModal } from './components/CategoryModal';
import { CategoryIcon } from './components/CategoryIcon';
import { OfflineBanner } from './components/OfflineBanner';
import { PrivacyPolicyView } from './components/PrivacyPolicyView';

function LivingFavoritesApp() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('jf_theme') === 'dark' ? 'dark' : 'light';
    }
    return 'light';
  });

  const [items, setItems] = useState<FavoriteItem[]>([]);
  const [collections, setCollections] = useState<CollectionShelf[]>([]);
  const [customCategories, setCustomCategories] = useState<CustomCategory[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const [navView, setNavView] = useState<NavView>({ type: 'overview' });
  const [statusFilter, setStatusFilter] = useState<'all' | ItemStatus>('all');
  const [sortOption, setSortOption] = useState<SortOption>('updated_desc');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<FavoriteItem | null>(null);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  const [collectionModalOpen, setCollectionModalOpen] = useState(false);
  const [editingCollection, setEditingCollection] = useState<CollectionShelf | null>(null);
  const [confirmDeleteShelfId, setConfirmDeleteShelfId] = useState<string | null>(null);

  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CustomCategory | null>(null);
  const [confirmDeleteCategoryId, setConfirmDeleteCategoryId] = useState<string | null>(null);

  const [showPrivacy, setShowPrivacy] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.location.pathname === '/privacy';
    }
    return false;
  });

  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('jf_theme', theme);
  }, [theme]);

  useEffect(() => {
    const onPopState = () => {
      setShowPrivacy(window.location.pathname === '/privacy');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const openPrivacy = () => {
    if (window.location.pathname !== '/privacy') {
      window.history.pushState({}, '', '/privacy');
    }
    setShowPrivacy(true);
  };

  const closePrivacy = () => {
    if (window.location.pathname === '/privacy') {
      window.history.pushState({}, '', '/');
    }
    setShowPrivacy(false);
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const showNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => {
      setNotice((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const loadLibrary = async () => {
    setLoadingData(true);
    setDataError(null);
    try {
      const [userProf, loadedItems, loadedShelves, loadedCategories] = await Promise.all([
        ensureUserProfile(),
        fetchFavoriteItems(),
        fetchCollections(),
        fetchCustomCategories(),
      ]);
      const starterIds = loadedItems
        .filter((it) => it.id.startsWith('starter_'))
        .map((it) => it.id);
      const cleanItems =
        starterIds.length > 0
          ? loadedItems.filter((it) => !it.id.startsWith('starter_'))
          : loadedItems;
      if (starterIds.length > 0) {
        await deleteItemsByIds(starterIds);
      }
      setProfile(userProf);
      setItems(cleanItems);
      setCollections(loadedShelves);
      setCustomCategories(loadedCategories);
      if (userProf.theme === 'dark' || userProf.theme === 'light') {
        setTheme(userProf.theme);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Не удалось загрузить библиотеку.';
      if (message.includes('Quota exceeded')) {
        setDataError('Дневной лимит запросов к базе исчерпан. Повторите завтра.');
      } else {
        setDataError('Не удалось загрузить записи. Попробуйте обновить страницу.');
      }
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (authReady && user) {
      void loadLibrary();
    } else if (authReady && !user) {
      setItems([]);
      setCollections([]);
      setCustomCategories([]);
      setProfile(null);
    }
  }, [authReady, user]);

  const handleSignIn = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Не удалось войти через Google. Проверьте, не заблокировано ли всплывающее окно.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setSelectedItemId(null);
  };

  const handleToggleTheme = () => {
    const next: 'light' | 'dark' = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    if (user) {
      void updateUserTheme(next).catch(() => {});
    }
  };

  const collectionMap = useMemo(() => {
    const map = new Map<string, CollectionShelf>();
    for (const c of collections) map.set(c.id, c);
    return map;
  }, [collections]);

  const selectedItem = useMemo(
    () => items.find((i) => i.id === selectedItemId) || null,
    [items, selectedItemId]
  );

  // Counters
  const counts = useMemo(() => {
    const byCategory = new Map<string, number>();
    for (const cat of CATEGORY_LIST) byCategory.set(cat, 0);
    for (const cat of customCategories) byCategory.set(cat.id, 0);
    const byCollection = new Map<string, number>();
    let active = 0;
    let inbox = 0;
    let done = 0;

    for (const it of items) {
      if (it.status === ItemStatus.DONE) {
        done += 1;
      } else {
        byCategory.set(it.category, (byCategory.get(it.category) || 0) + 1);
        if (it.status === ItemStatus.ACTIVE) active += 1;
        if (it.status === ItemStatus.INBOX) inbox += 1;
        if (it.collectionId) {
          byCollection.set(it.collectionId, (byCollection.get(it.collectionId) || 0) + 1);
        }
      }
    }
    return {
      totalAll: items.length,
      totalOpen: items.length - done,
      active,
      inbox,
      done,
      byCategory,
      byCollection,
    };
  }, [items, customCategories]);

  // Gentle resurface: oldest unfinished items in inbox or active
  const forgottenItems = useMemo(() => {
    const unfinished = items.filter(
      (i) => i.status === ItemStatus.ACTIVE || i.status === ItemStatus.INBOX
    );
    return [...unfinished]
      .sort((a, b) => (a.updatedAt?.toMillis?.() || 0) - (b.updatedAt?.toMillis?.() || 0))
      .slice(0, 3);
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = items.filter((item) => {
      // View scope
      if (navView.type === 'overview') {
        if (item.status === ItemStatus.DONE) return false;
      } else if (navView.type === 'archive') {
        if (item.status !== ItemStatus.DONE) return false;
      } else if (navView.type === 'category') {
        if (item.category !== navView.category) return false;
      } else if (navView.type === 'collection') {
        if (item.collectionId !== navView.collectionId) return false;
      }

      // Status tab (ignored inside archive)
      if (navView.type !== 'archive' && statusFilter !== 'all') {
        if (item.status !== statusFilter) return false;
      }

      if (q) {
        const shelfName = collectionMap.get(item.collectionId)?.name || '';
        const catLabel = resolveCategoryMeta(item.category, customCategories).label;
        const haystack = [
          item.title,
          item.authorOrSource,
          item.checkpoint,
          item.note,
          item.takeaway,
          item.recipient,
          item.occasion,
          item.domain,
          shelfName,
          catLabel,
          ...item.tags,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      switch (sortOption) {
        case 'forgotten_asc':
          return (a.updatedAt?.toMillis?.() || 0) - (b.updatedAt?.toMillis?.() || 0);
        case 'title_asc':
          return a.title.localeCompare(b.title, 'ru');
        case 'progress_desc':
          return (
            getProgressPercent(b.progressCurrent, b.progressTotal) -
            getProgressPercent(a.progressCurrent, a.progressTotal)
          );
        case 'priority_desc':
          return (
            PRIORITY_META[b.priority].weight - PRIORITY_META[a.priority].weight ||
            (b.updatedAt?.toMillis?.() || 0) - (a.updatedAt?.toMillis?.() || 0)
          );
        default:
          return (b.updatedAt?.toMillis?.() || 0) - (a.updatedAt?.toMillis?.() || 0);
      }
    });

    return sorted;
  }, [items, navView, statusFilter, searchQuery, sortOption, collectionMap, customCategories]);

  const handleSaveItem = async (draft: FavoriteDraft, editingId?: string) => {
    const validIds = new Set(collections.map((c) => c.id));
    const validCategoryIds = new Set(customCategories.map((c) => c.id));
    if (editingId) {
      await updateFavoriteItemFull(editingId, draft, validIds, validCategoryIds);
      showNotice('Запись обновлена');
    } else {
      await createFavoriteItem(draft, validIds, validCategoryIds);
      showNotice('Добавлено на полку');
    }
    const fresh = await fetchFavoriteItems();
    setItems(fresh);
  };

  const handleQuickStatus = async (item: FavoriteItem, nextStatus: ItemStatus) => {
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, status: nextStatus } : i))
    );
    try {
      await updateFavoriteStatus(item.id, nextStatus);
      showNotice(`Статус: ${STATUS_META[nextStatus].label}`);
      const fresh = await fetchFavoriteItems();
      setItems(fresh);
    } catch {
      const fresh = await fetchFavoriteItems();
      setItems(fresh);
    }
  };

  const handleProgressSave = async (
    item: FavoriteItem,
    checkpoint: string,
    current: number,
    total: number,
    unit: string
  ) => {
    const autoDone = total > 0 && current >= total && item.status === ItemStatus.ACTIVE;
    const nextStatus = autoDone ? ItemStatus.DONE : item.status;
    await updateFavoriteProgress(item.id, checkpoint, current, total, unit, nextStatus);
    const fresh = await fetchFavoriteItems();
    setItems(fresh);
    showNotice(autoDone ? 'Завершено и перенесено в архив' : 'Прогресс сохранён');
  };

  const handleIngredientsToggle = async (
    item: FavoriteItem,
    ingredients: IngredientItem[]
  ) => {
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, ingredients } : i))
    );
    await updateFavoriteIngredients(item.id, ingredients);
  };

  const handleRatingSave = async (
    item: FavoriteItem,
    rating: number,
    takeaway: string
  ) => {
    await updateFavoriteRating(item.id, rating, takeaway);
    const fresh = await fetchFavoriteItems();
    setItems(fresh);
    showNotice('Оценка и вывод сохранены');
  };

  const handleDeleteItem = async (item: FavoriteItem) => {
    await deleteFavoriteItem(item.id);
    setItems((prev) => prev.filter((i) => i.id !== item.id));
    showNotice('Запись удалена');
  };

  const handleSaveCollection = async (
    name: string,
    description: string,
    editingId?: string
  ) => {
    if (editingId) {
      await updateCollectionShelf(editingId, name, description);
      showNotice('Полка переименована');
    } else {
      await createCollectionShelf(name, description);
      showNotice('Полка создана');
    }
    const fresh = await fetchCollections();
    setCollections(fresh);
  };

  const handleDeleteCollection = async (shelfId: string) => {
    const attachedIds = items.filter((i) => i.collectionId === shelfId).map((i) => i.id);
    await deleteCollectionShelf(shelfId, attachedIds);
    const [freshShelves, freshItems] = await Promise.all([
      fetchCollections(),
      fetchFavoriteItems(),
    ]);
    setCollections(freshShelves);
    setItems(freshItems);
    setConfirmDeleteShelfId(null);
    if (navView.type === 'collection' && navView.collectionId === shelfId) {
      setNavView({ type: 'overview' });
    }
    showNotice('Полка удалена');
  };

  const handleSaveCategory = async (
    name: string,
    icon: CustomCategoryIcon,
    defaultUnit: string,
    editingId?: string
  ) => {
    if (editingId) {
      await updateCustomCategory(editingId, name, icon, defaultUnit);
      showNotice('Категория обновлена');
    } else {
      await createCustomCategory(name, icon, defaultUnit);
      showNotice('Категория создана');
    }
    const fresh = await fetchCustomCategories();
    setCustomCategories(fresh);
  };

  const handleDeleteCategory = async (catId: string) => {
    const attachedIds = items.filter((i) => i.category === catId).map((i) => i.id);
    await deleteCustomCategory(catId, attachedIds);
    const [freshCategories, freshItems] = await Promise.all([
      fetchCustomCategories(),
      fetchFavoriteItems(),
    ]);
    setCustomCategories(freshCategories);
    setItems(freshItems);
    setConfirmDeleteCategoryId(null);
    if (navView.type === 'category' && navView.category === catId) {
      setNavView({ type: 'overview' });
    }
    showNotice('Категория удалена, записи перенесены в «Статьи»');
  };

  if (showPrivacy) {
    return <PrivacyPolicyView onBack={closePrivacy} />;
  }

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6F6F3] dark:bg-[#111314]">
        <p className="text-sm text-[#5A6065] dark:text-[#9CA3A8]">Загружаем…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <LandingView
        onSignIn={handleSignIn}
        signingIn={signingIn}
        authError={authError}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenPrivacy={openPrivacy}
      />
    );
  }

  const currentCustomCategory =
    navView.type === 'category'
      ? customCategories.find((c) => c.id === navView.category) || null
      : null;

  const currentHeading = (() => {
    if (navView.type === 'overview') return 'Сейчас на полке';
    if (navView.type === 'all') return 'Все записи';
    if (navView.type === 'archive') return 'Архив готового';
    if (navView.type === 'category') {
      return resolveCategoryMeta(navView.category, customCategories).label;
    }
    return collectionMap.get(navView.collectionId)?.name || 'Полка';
  })();

  const currentShelf =
    navView.type === 'collection' ? collectionMap.get(navView.collectionId) : null;

  const selectNav = (next: NavView) => {
    setNavView(next);
    setStatusFilter('all');
    setSidebarOpen(false);
  };

  const navBtnCls = (active: boolean) =>
    `w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer whitespace-nowrap ${
      active
        ? 'bg-[#EFEFEB] dark:bg-[#222628] text-[#181A1B] dark:text-[#EDEDEA] font-medium'
        : 'text-[#5A6065] dark:text-[#9CA3A8] hover:text-[#181A1B] dark:hover:text-[#EDEDEA] hover:bg-[#F1F1ED] dark:hover:bg-[#1B1E20]'
    }`;

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-5 h-16 flex items-center justify-between border-b border-[#E3E3DE] dark:border-[#24282A]">
        <button
          type="button"
          onClick={() => selectNav({ type: 'overview' })}
          className="font-display text-lg font-semibold tracking-tight text-[#181A1B] dark:text-[#EDEDEA] whitespace-nowrap cursor-pointer"
        >
          Живое избранное
        </button>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Закрыть меню"
          className="lg:hidden p-1.5 text-[#5A6065] dark:text-[#9CA3A8] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <nav className="space-y-0.5">
          <button
            type="button"
            onClick={() => selectNav({ type: 'overview' })}
            className={navBtnCls(navView.type === 'overview')}
          >
            <span className="inline-flex items-center gap-2.5 truncate">
              <Compass className="w-4 h-4 shrink-0" strokeWidth={1.6} />
              Сейчас
            </span>
            <span className="font-mono text-xs tabular-nums text-[#5A6065] dark:text-[#8E959A]">
              {counts.totalOpen}
            </span>
          </button>

          <button
            type="button"
            onClick={() => selectNav({ type: 'all' })}
            className={navBtnCls(navView.type === 'all')}
          >
            <span className="inline-flex items-center gap-2.5 truncate">
              <Library className="w-4 h-4 shrink-0" strokeWidth={1.6} />
              Все записи
            </span>
            <span className="font-mono text-xs tabular-nums text-[#5A6065] dark:text-[#8E959A]">
              {counts.totalAll}
            </span>
          </button>

          <button
            type="button"
            onClick={() => selectNav({ type: 'archive' })}
            className={navBtnCls(navView.type === 'archive')}
          >
            <span className="inline-flex items-center gap-2.5 truncate">
              <Archive className="w-4 h-4 shrink-0" strokeWidth={1.6} />
              Архив
            </span>
            <span className="font-mono text-xs tabular-nums text-[#5A6065] dark:text-[#8E959A]">
              {counts.done}
            </span>
          </button>
        </nav>

        <div>
          <div className="px-3 mb-2 flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-[#5A6065] dark:text-[#8E959A]">
              Категории
            </p>
            <button
              type="button"
              aria-label="Создать категорию"
              title="Новая категория"
              onClick={() => {
                setEditingCategory(null);
                setCategoryModalOpen(true);
              }}
              className="p-1 rounded-md text-[#5A6065] hover:text-[#181A1B] dark:text-[#9CA3A8] dark:hover:text-[#EDEDEA] hover:bg-[#EFEFEB] dark:hover:bg-[#222628] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-0.5">
            {CATEGORY_LIST.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => selectNav({ type: 'category', category: cat })}
                className={navBtnCls(
                  navView.type === 'category' && navView.category === cat
                )}
              >
                <span className="inline-flex items-center gap-2.5 truncate">
                  <CategoryIcon category={cat} className="w-4 h-4 shrink-0" />
                  {CATEGORY_META[cat].shortLabel}
                </span>
                <span className="font-mono text-xs tabular-nums text-[#5A6065] dark:text-[#8E959A]">
                  {counts.byCategory.get(cat) || 0}
                </span>
              </button>
            ))}
            {customCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => selectNav({ type: 'category', category: cat.id })}
                className={navBtnCls(
                  navView.type === 'category' && navView.category === cat.id
                )}
              >
                <span className="inline-flex items-center gap-2.5 truncate">
                  <CategoryIcon
                    category={cat.id}
                    customIcon={cat.icon}
                    className="w-4 h-4 shrink-0"
                  />
                  {cat.name}
                </span>
                <span className="font-mono text-xs tabular-nums text-[#5A6065] dark:text-[#8E959A]">
                  {counts.byCategory.get(cat.id) || 0}
                </span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setEditingCategory(null);
                setCategoryModalOpen(true);
              }}
              className="w-full px-3 py-1.5 text-left text-xs text-[#5A6065] dark:text-[#8E959A] hover:text-[#181A1B] dark:hover:text-[#EDEDEA] cursor-pointer"
            >
              + Новая категория
            </button>
          </div>
        </div>

        <div>
          <div className="px-3 mb-2 flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-[#5A6065] dark:text-[#8E959A]">
              Мои полки
            </p>
            <button
              type="button"
              aria-label="Создать полку"
              title="Новая полка"
              onClick={() => {
                setEditingCollection(null);
                setCollectionModalOpen(true);
              }}
              className="p-1 rounded-md text-[#5A6065] hover:text-[#181A1B] dark:text-[#9CA3A8] dark:hover:text-[#EDEDEA] hover:bg-[#EFEFEB] dark:hover:bg-[#222628] cursor-pointer"
            >
              <FolderPlus className="w-3.5 h-3.5" />
            </button>
          </div>
          {collections.length === 0 ? (
            <button
              type="button"
              onClick={() => {
                setEditingCollection(null);
                setCollectionModalOpen(true);
              }}
              className="w-full px-3 py-2 text-left text-xs text-[#5A6065] dark:text-[#8E959A] hover:text-[#181A1B] dark:hover:text-[#EDEDEA] cursor-pointer"
            >
              + Добавить первую полку
            </button>
          ) : (
            <div className="space-y-0.5">
              {collections.map((shelf) => (
                <button
                  key={shelf.id}
                  type="button"
                  onClick={() => selectNav({ type: 'collection', collectionId: shelf.id })}
                  className={navBtnCls(
                    navView.type === 'collection' && navView.collectionId === shelf.id
                  )}
                >
                  <span className="truncate">{shelf.name}</span>
                  <span className="font-mono text-xs tabular-nums text-[#5A6065] dark:text-[#8E959A]">
                    {counts.byCollection.get(shelf.id) || 0}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="px-4 py-3.5 border-t border-[#E3E3DE] dark:border-[#24282A] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#181A1B] dark:text-[#EDEDEA] truncate">
              {profile?.displayName || user.displayName || 'Аккаунт'}
            </p>
            <p className="text-[11px] text-[#5A6065] dark:text-[#8E959A] truncate">
              {user.email}
            </p>
          </div>
          <button
            type="button"
            onClick={handleToggleTheme}
            aria-label="Переключить тему"
            title={theme === 'light' ? 'Тёмная тема' : 'Светлая тема'}
            className="p-2 rounded-lg text-[#5A6065] hover:text-[#181A1B] dark:text-[#9CA3A8] dark:hover:text-[#EDEDEA] hover:bg-[#EFEFEB] dark:hover:bg-[#222628] shrink-0 cursor-pointer"
          >
            {theme === 'light' ? (
              <Moon className="w-4 h-4" />
            ) : (
              <Sun className="w-4 h-4" />
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="w-full inline-flex items-center justify-center gap-2 px-3 py-1.5 text-xs font-medium text-[#5A6065] dark:text-[#9CA3A8] hover:text-[#181A1B] dark:hover:text-[#EDEDEA] border border-[#E3E3DE] dark:border-[#2A2E30] rounded-lg transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Выйти
        </button>

        <button
          type="button"
          onClick={() => {
            setSidebarOpen(false);
            openPrivacy();
          }}
          className="w-full text-center text-[11px] text-[#5A6065] dark:text-[#8E959A] hover:text-[#181A1B] dark:hover:text-[#EDEDEA] transition-colors cursor-pointer"
        >
          Политика конфиденциальности
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F6F6F3] dark:bg-[#111314] text-[#181A1B] dark:text-[#EDEDEA]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-[256px] shrink-0 border-r border-[#E3E3DE] dark:border-[#24282A] bg-[#FAFAF8] dark:bg-[#141617] sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-black/40"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="w-[272px] max-w-[85vw] h-full bg-[#FAFAF8] dark:bg-[#141617] border-r border-[#E3E3DE] dark:border-[#24282A]"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean workspace top bar */}
        <header className="sticky top-0 z-20 h-16 px-4 sm:px-8 border-b border-[#E3E3DE] dark:border-[#24282A] bg-[#F6F6F3]/95 dark:bg-[#111314]/95 backdrop-blur-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0 flex-1 max-w-lg">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Открыть меню"
              className="lg:hidden p-2 rounded-lg text-[#5A6065] hover:text-[#181A1B] dark:text-[#9CA3A8] dark:hover:text-[#EDEDEA] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-[#8E959A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Поиск по названию, тегам, мыслям…"
                className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-[#181B1C] border border-[#E3E3DE] dark:border-[#2A2E30] rounded-lg text-[#181A1B] dark:text-[#EDEDEA] placeholder:text-[#8E959A]"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingItem(null);
              setAddModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1F4D45] hover:bg-[#173B35] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Добавить
          </button>
        </header>

        <main className="flex-1 w-full max-w-[1220px] mx-auto px-4 sm:px-8 py-8">
          {/* Header & quiet metrics */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div className="min-w-0">
              <h1 className="font-display text-3xl sm:text-[34px] leading-tight font-medium tracking-tight text-[#181A1B] dark:text-[#EDEDEA]">
                {currentHeading}
              </h1>
              {currentShelf?.description && (
                <p className="mt-1.5 text-sm text-[#5A6065] dark:text-[#9CA3A8]">
                  {currentShelf.description}
                </p>
              )}
              <p className="mt-2 text-xs text-[#5A6065] dark:text-[#9CA3A8] tabular-nums">
                В процессе {counts.active} · Разобрать {counts.inbox} · Готово {counts.done}
              </p>
            </div>

            {currentCustomCategory && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setEditingCategory(currentCustomCategory);
                    setCategoryModalOpen(true);
                  }}
                  className="px-3 py-1.5 text-xs font-medium border border-[#E3E3DE] dark:border-[#2D3234] rounded-lg text-[#5A6065] hover:text-[#181A1B] dark:text-[#9CA3A8] dark:hover:text-[#EDEDEA] whitespace-nowrap cursor-pointer"
                >
                  Изменить категорию
                </button>
                {confirmDeleteCategoryId === currentCustomCategory.id ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(currentCustomCategory.id)}
                      className="px-3 py-1.5 text-xs font-medium text-white bg-[#B42318] hover:bg-[#912018] rounded-lg whitespace-nowrap cursor-pointer"
                    >
                      Подтвердить удаление
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteCategoryId(null)}
                      className="text-xs text-[#5A6065] dark:text-[#9CA3A8] cursor-pointer"
                    >
                      Отмена
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    aria-label="Удалить категорию"
                    onClick={() => setConfirmDeleteCategoryId(currentCustomCategory.id)}
                    className="p-2 rounded-lg text-[#5A6065] hover:text-[#B42318] dark:text-[#9CA3A8] dark:hover:text-[#F97066] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}

            {currentShelf && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setEditingCollection(currentShelf);
                    setCollectionModalOpen(true);
                  }}
                  className="px-3 py-1.5 text-xs font-medium border border-[#E3E3DE] dark:border-[#2D3234] rounded-lg text-[#5A6065] hover:text-[#181A1B] dark:text-[#9CA3A8] dark:hover:text-[#EDEDEA] whitespace-nowrap cursor-pointer"
                >
                  Изменить полку
                </button>
                {confirmDeleteShelfId === currentShelf.id ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDeleteCollection(currentShelf.id)}
                      className="px-3 py-1.5 text-xs font-medium text-white bg-[#B42318] hover:bg-[#912018] rounded-lg whitespace-nowrap cursor-pointer"
                    >
                      Подтвердить удаление
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteShelfId(null)}
                      className="text-xs text-[#5A6065] dark:text-[#9CA3A8] cursor-pointer"
                    >
                      Отмена
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    aria-label="Удалить полку"
                    onClick={() => setConfirmDeleteShelfId(currentShelf.id)}
                    className="p-2 rounded-lg text-[#5A6065] hover:text-[#B42318] dark:text-[#9CA3A8] dark:hover:text-[#F97066] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>

          {dataError && (
            <div className="mb-6 px-4 py-3 rounded-lg bg-[#FDF2F2] dark:bg-[#2A1919] border border-[#F5C2C0] dark:border-[#5E2826] text-sm text-[#B42318] dark:text-[#F97066]">
              {dataError}
            </div>
          )}

          {/* Gentle Resurface Strip on Overview */}
          {!loadingData &&
            navView.type === 'overview' &&
            !searchQuery &&
            forgottenItems.length > 0 && (
              <section className="mb-10 pb-8 border-b border-[#E3E3DE] dark:border-[#24282A]">
                <div className="flex items-baseline justify-between gap-4 mb-4">
                  <h2 className="text-sm font-semibold text-[#181A1B] dark:text-[#EDEDEA]">
                    Стоит вернуться
                  </h2>
                  <span className="text-xs text-[#5A6065] dark:text-[#9CA3A8]">
                    Давно не обновлялись
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {forgottenItems.map((it) => {
                    const meta = resolveCategoryMeta(it.category, customCategories);
                    return (
                    <button
                      key={it.id}
                      type="button"
                      onClick={() => setSelectedItemId(it.id)}
                      className="text-left p-4 rounded-xl bg-white dark:bg-[#181B1C] border border-[#E3E3DE] dark:border-[#272B2D] hover:border-[#C7C9C2] dark:hover:border-[#3D4346] transition-colors cursor-pointer"
                    >
                      <p className="text-xs text-[#5A6065] dark:text-[#9CA3A8] tabular-nums mb-1">
                        {meta.shortLabel} · {STATUS_META[it.status].label} ·{' '}
                        {formatRelativeDate(it.updatedAt?.toMillis?.())}
                      </p>
                      <p className="font-display text-base font-medium text-[#181A1B] dark:text-[#EDEDEA] line-clamp-1">
                        {it.title}
                      </p>
                      {it.checkpoint && (
                        <p className="mt-1 text-xs text-[#5A6065] dark:text-[#9CA3A8] line-clamp-1">
                          {it.checkpoint}
                        </p>
                      )}
                    </button>
                    );
                  })}
                </div>
              </section>
            )}

          {/* Filter / Sort / View Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            {navView.type !== 'archive' ? (
              <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#EAEAE5] dark:bg-[#1C2021]">
                {(
                  [
                    ['all', 'Все'],
                    [ItemStatus.INBOX, 'Разобрать'],
                    [ItemStatus.ACTIVE, 'В процессе'],
                    [ItemStatus.LATER, 'На потом'],
                    ...(navView.type === 'overview' ? [] : [[ItemStatus.DONE, 'Готово']]),
                  ] as Array<['all' | ItemStatus, string]>
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setStatusFilter(key)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      statusFilter === key
                        ? 'bg-white dark:bg-[#2A2F31] text-[#181A1B] dark:text-[#EDEDEA] shadow-sm'
                        : 'text-[#5A6065] dark:text-[#9CA3A8] hover:text-[#181A1B] dark:hover:text-[#EDEDEA]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#5A6065] dark:text-[#9CA3A8]">
                Завершённые книги, фильмы, рецепты и подаренные идеи
              </p>
            )}

            <div className="flex items-center gap-2 ml-auto">
              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value as SortOption)}
                aria-label="Сортировка"
                className="px-3 py-1.5 text-xs font-medium bg-white dark:bg-[#181B1C] border border-[#E3E3DE] dark:border-[#2A2E30] rounded-lg text-[#181A1B] dark:text-[#EDEDEA] cursor-pointer"
              >
                <option value="updated_desc">Сначала недавние</option>
                <option value="forgotten_asc">Давно не открывал</option>
                <option value="priority_desc">По приоритету</option>
                <option value="progress_desc">По прогрессу</option>
                <option value="title_asc">По названию (А–Я)</option>
              </select>

              <div className="flex items-center p-0.5 rounded-lg border border-[#E3E3DE] dark:border-[#2A2E30] bg-white dark:bg-[#181B1C]">
                <button
                  type="button"
                  aria-label="Сетка"
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-md cursor-pointer ${
                    viewMode === 'grid'
                      ? 'bg-[#EFEFEB] dark:bg-[#2A2F31] text-[#181A1B] dark:text-[#EDEDEA]'
                      : 'text-[#5A6065] dark:text-[#9CA3A8]'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Список"
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-md cursor-pointer ${
                    viewMode === 'list'
                      ? 'bg-[#EFEFEB] dark:bg-[#2A2F31] text-[#181A1B] dark:text-[#EDEDEA]'
                      : 'text-[#5A6065] dark:text-[#9CA3A8]'
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Content Area */}
          {loadingData ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3, 4, 5, 6].map((idx) => (
                <div
                  key={idx}
                  className="bg-white dark:bg-[#181B1C] border border-[#E3E3DE] dark:border-[#272B2D] rounded-xl p-4 animate-pulse"
                >
                  <div className="aspect-[4/3] rounded-lg bg-[#EAEAE5] dark:bg-[#24282A]" />
                  <div className="mt-4 h-3 w-24 rounded bg-[#EAEAE5] dark:bg-[#24282A]" />
                  <div className="mt-2 h-5 w-3/4 rounded bg-[#EAEAE5] dark:bg-[#24282A]" />
                  <div className="mt-3 h-3 w-1/2 rounded bg-[#EAEAE5] dark:bg-[#24282A]" />
                </div>
              ))}
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="py-16 px-6 text-center bg-white dark:bg-[#181B1C] border border-[#E3E3DE] dark:border-[#272B2D] rounded-xl">
              <h3 className="font-display text-2xl font-medium text-[#181A1B] dark:text-[#EDEDEA] mb-2">
                {items.length === 0
                  ? 'Ваша полка пока пуста'
                  : 'Под эти фильтры ничего не нашлось'}
              </h3>
              <p className="text-sm leading-relaxed text-[#5A6065] dark:text-[#9CA3A8] max-w-xl mx-auto mb-6">
                {items.length === 0
                  ? 'Здесь удобно собирать всё, к чему хочется вернуться. Например: книгу («Дюна: Мессия», 124 / 320 стр., глава 7), сериал («Разделение», 2 сезон, 3 серия), игру (Dredge, дошёл до второго острова), рецепт (тартин с зеленью и лимонным маслом, 15 мин. и список продуктов), идею подарка (керамическая ваза для Ани, ~3 800 ₽ на день рождения) или статью с одной строкой, зачем вы её сохранили.'
                  : 'Попробуйте сбросить поиск или переключить вкладку статуса.'}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setEditingItem(null);
                    setAddModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1F4D45] hover:bg-[#173B35] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Добавить первую запись
                </button>

                {items.length > 0 && (searchQuery || statusFilter !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setStatusFilter('all');
                    }}
                    className="px-4 py-2.5 text-sm font-medium text-[#5A6065] dark:text-[#9CA3A8] hover:text-[#181A1B] dark:hover:text-[#EDEDEA] cursor-pointer"
                  >
                    Сбросить фильтры
                  </button>
                )}
              </div>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredItems.map((item) => {
                const meta = resolveCategoryMeta(item.category, customCategories);
                return (
                  <ItemGridCard
                    key={item.id}
                    item={item}
                    categoryLabel={meta.shortLabel}
                    customIcon={meta.customIcon}
                    collectionName={collectionMap.get(item.collectionId)?.name}
                    onSelect={(it) => setSelectedItemId(it.id)}
                    onQuickStatus={handleQuickStatus}
                  />
                );
              })}
            </div>
          ) : (
            <div className="bg-white dark:bg-[#181B1C] border border-[#E3E3DE] dark:border-[#272B2D] rounded-xl overflow-hidden">
              <div className="hidden sm:grid grid-cols-12 gap-3 px-4 py-2.5 border-b border-[#E3E3DE] dark:border-[#272B2D] text-xs font-medium text-[#5A6065] dark:text-[#9CA3A8] bg-[#FAFAF8] dark:bg-[#141617]">
                <div className="col-span-5">Название</div>
                <div className="col-span-2">Статус</div>
                <div className="col-span-2">Прогресс</div>
                <div className="col-span-2 text-right">Обновлено</div>
                <div className="col-span-1" />
              </div>
              {filteredItems.map((item) => {
                const meta = resolveCategoryMeta(item.category, customCategories);
                return (
                  <ItemListRow
                    key={item.id}
                    item={item}
                    categoryLabel={meta.shortLabel}
                    customIcon={meta.customIcon}
                    collectionName={collectionMap.get(item.collectionId)?.name}
                    onSelect={(it) => setSelectedItemId(it.id)}
                    onQuickStatus={handleQuickStatus}
                  />
                );
              })}
            </div>
          )}
        </main>
      </div>

      {/* Modals & Drawer */}
      <QuickAddModal
        open={addModalOpen}
        editingItem={editingItem}
        defaultCategory={
          navView.type === 'category' ? navView.category : ItemCategory.ARTICLE
        }
        defaultCollectionId={
          navView.type === 'collection' ? navView.collectionId : ''
        }
        collections={collections}
        customCategories={customCategories}
        onClose={() => {
          setAddModalOpen(false);
          setEditingItem(null);
        }}
        onSave={handleSaveItem}
        onCreateCategory={() => {
          setEditingCategory(null);
          setCategoryModalOpen(true);
        }}
      />

      <ItemDrawer
        item={selectedItem}
        collections={collections}
        customCategories={customCategories}
        onClose={() => setSelectedItemId(null)}
        onEdit={(it) => {
          setEditingItem(it);
          setAddModalOpen(true);
        }}
        onStatusChange={handleQuickStatus}
        onProgressSave={handleProgressSave}
        onIngredientsToggle={handleIngredientsToggle}
        onRatingSave={handleRatingSave}
        onDelete={handleDeleteItem}
      />

      <CollectionModal
        open={collectionModalOpen}
        editing={editingCollection}
        onClose={() => {
          setCollectionModalOpen(false);
          setEditingCollection(null);
        }}
        onSave={handleSaveCollection}
      />

      <CategoryModal
        open={categoryModalOpen}
        editing={editingCategory}
        onClose={() => {
          setCategoryModalOpen(false);
          setEditingCategory(null);
        }}
        onSave={handleSaveCategory}
      />

      <OfflineBanner />

      {/* Quiet transient toast */}
      {notice && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 text-sm font-medium text-white bg-[#181A1B] dark:bg-[#EDEDEA] dark:text-[#111314] rounded-lg shadow-md"
        >
          {notice}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LivingFavoritesApp />
    </ErrorBoundary>
  );
}
