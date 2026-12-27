import React, { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import {
  CATEGORY_LIST,
  CATEGORY_META,
  CollectionShelf,
  COVER_PRESET_META,
  CoverPreset,
  CustomCategory,
  FavoriteDraft,
  FavoriteItem,
  IngredientItem,
  ItemCategory,
  ItemPriority,
  ItemStatus,
  PRIORITY_LIST,
  PRIORITY_META,
  resolveCategoryMeta,
  STATUS_LIST,
  STATUS_META,
} from '../types';
import { extractDomain, LIMITS, normalizeUrl, parseTagsInput } from '../lib/validation';

interface QuickAddModalProps {
  open: boolean;
  editingItem?: FavoriteItem | null;
  defaultCategory?: string;
  defaultCollectionId?: string;
  collections: CollectionShelf[];
  customCategories: CustomCategory[];
  onClose: () => void;
  onSave: (draft: FavoriteDraft, editingId?: string) => Promise<void>;
  onCreateCategory?: () => void;
}

const COVER_KEYS: CoverPreset[] = [
  CoverPreset.NONE,
  CoverPreset.CINEMA,
  CoverPreset.BOOK,
  CoverPreset.RECIPE,
  CoverPreset.GAME,
  CoverPreset.GIFT,
];

export function QuickAddModal({
  open,
  editingItem,
  defaultCategory = ItemCategory.ARTICLE,
  defaultCollectionId = '',
  collections,
  customCategories,
  onClose,
  onSave,
  onCreateCategory,
}: QuickAddModalProps) {
  const initialMeta = resolveCategoryMeta(defaultCategory, customCategories);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>(defaultCategory);
  const [status, setStatus] = useState<ItemStatus>(ItemStatus.INBOX);
  const [priority, setPriority] = useState<ItemPriority>(ItemPriority.NORMAL);
  const [coverPreset, setCoverPreset] = useState<CoverPreset>(initialMeta.defaultCover);
  const [url, setUrl] = useState('');
  const [collectionId, setCollectionId] = useState(defaultCollectionId);
  const [authorOrSource, setAuthorOrSource] = useState('');
  const [checkpoint, setCheckpoint] = useState('');
  const [progressCurrent, setProgressCurrent] = useState('0');
  const [progressTotal, setProgressTotal] = useState('0');
  const [progressUnit, setProgressUnit] = useState(initialMeta.defaultUnit);
  const [rating, setRating] = useState(0);
  const [note, setNote] = useState('');
  const [takeaway, setTakeaway] = useState('');
  const [recipient, setRecipient] = useState('');
  const [priceEstimate, setPriceEstimate] = useState('');
  const [occasion, setOccasion] = useState('');
  const [cookTimeMinutes, setCookTimeMinutes] = useState('0');
  const [tagsRaw, setTagsRaw] = useState('');
  const [ingredients, setIngredients] = useState<IngredientItem[]>([]);
  const [ingredientInput, setIngredientInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    setIngredientInput('');
    if (editingItem) {
      setTitle(editingItem.title);
      setCategory(editingItem.category);
      setStatus(editingItem.status);
      setPriority(editingItem.priority);
      setCoverPreset(editingItem.coverPreset);
      setUrl(editingItem.url);
      setCollectionId(editingItem.collectionId);
      setAuthorOrSource(editingItem.authorOrSource);
      setCheckpoint(editingItem.checkpoint);
      setProgressCurrent(String(editingItem.progressCurrent));
      setProgressTotal(String(editingItem.progressTotal));
      setProgressUnit(editingItem.progressUnit);
      setRating(editingItem.rating);
      setNote(editingItem.note);
      setTakeaway(editingItem.takeaway);
      setRecipient(editingItem.recipient);
      setPriceEstimate(editingItem.priceEstimate);
      setOccasion(editingItem.occasion);
      setCookTimeMinutes(String(editingItem.cookTimeMinutes));
      setTagsRaw(editingItem.tags.join(', '));
      setIngredients(editingItem.ingredients.map((i) => ({ ...i })));
    } else {
      const cat = defaultCategory;
      const meta = resolveCategoryMeta(cat, customCategories);
      setTitle('');
      setCategory(cat);
      setStatus(ItemStatus.INBOX);
      setPriority(ItemPriority.NORMAL);
      setCoverPreset(meta.defaultCover);
      setUrl('');
      setCollectionId(defaultCollectionId);
      setAuthorOrSource('');
      setCheckpoint('');
      setProgressCurrent('0');
      setProgressTotal('0');
      setProgressUnit(meta.defaultUnit);
      setRating(0);
      setNote('');
      setTakeaway('');
      setRecipient('');
      setPriceEstimate('');
      setOccasion('');
      setCookTimeMinutes('0');
      setTagsRaw('');
      setIngredients([]);
    }
    // Only reset draft when modal opens or target record changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editingItem, defaultCategory, defaultCollectionId]);

  if (!open) return null;

  const handleCategoryChange = (next: string) => {
    setCategory(next);
    if (!editingItem) {
      const meta = resolveCategoryMeta(next, customCategories);
      setProgressUnit(meta.defaultUnit);
      setCoverPreset(meta.defaultCover);
    }
  };

  const handleAddIngredient = () => {
    const trimmed = ingredientInput.trim().slice(0, LIMITS.ingredientMaxLength);
    if (!trimmed) return;
    if (ingredients.length >= LIMITS.ingredientsMaxCount) return;
    setIngredients((prev) => [...prev, { text: trimmed, done: false }]);
    setIngredientInput('');
  };

  const urlPreview = extractDomain(normalizeUrl(url));
  const catMeta = resolveCategoryMeta(category, customCategories);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Добавьте название записи.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const draft: FavoriteDraft = {
        title: title.trim(),
        category,
        status,
        priority,
        coverPreset,
        url,
        collectionId,
        authorOrSource,
        checkpoint,
        progressCurrent: Number(progressCurrent) || 0,
        progressTotal: Number(progressTotal) || 0,
        progressUnit,
        rating,
        note,
        takeaway,
        recipient,
        priceEstimate,
        occasion,
        cookTimeMinutes: Number(cookTimeMinutes) || 0,
        tags: parseTagsInput(tagsRaw),
        ingredients,
      };
      await onSave(draft, editingItem?.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось сохранить запись.');
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    'w-full px-3.5 py-2 text-sm bg-[#F6F6F3] dark:bg-[#121415] border border-[#E3E3DE] dark:border-[#2D3234] rounded-lg text-[#181A1B] dark:text-[#EDEDEA] placeholder:text-[#8E959A]';
  const labelCls = 'block text-xs font-medium text-[#5A6065] dark:text-[#9CA3A8] mb-1.5';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[1px] p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-white dark:bg-[#181B1C] border border-[#E3E3DE] dark:border-[#2A2E30] rounded-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#E3E3DE] dark:border-[#272B2D] flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-medium text-[#181A1B] dark:text-[#EDEDEA]">
            {editingItem ? 'Редактировать запись' : 'Сохранить на полку'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="p-1.5 rounded-md text-[#5A6065] hover:text-[#181A1B] dark:text-[#9CA3A8] dark:hover:text-[#EDEDEA] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Category selector */}
          <div>
            <span className={labelCls}>Категория</span>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORY_LIST.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryChange(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    category === cat
                      ? 'bg-[#1F4D45] border-[#1F4D45] text-white dark:bg-[#6BB3A5] dark:border-[#6BB3A5] dark:text-[#111314]'
                      : 'bg-white dark:bg-[#181B1C] border-[#E3E3DE] dark:border-[#2D3234] text-[#5A6065] dark:text-[#9CA3A8] hover:text-[#181A1B] dark:hover:text-[#EDEDEA]'
                  }`}
                >
                  {CATEGORY_META[cat].shortLabel}
                </button>
              ))}
              {customCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    category === cat.id
                      ? 'bg-[#1F4D45] border-[#1F4D45] text-white dark:bg-[#6BB3A5] dark:border-[#6BB3A5] dark:text-[#111314]'
                      : 'bg-white dark:bg-[#181B1C] border-[#E3E3DE] dark:border-[#2D3234] text-[#5A6065] dark:text-[#9CA3A8] hover:text-[#181A1B] dark:hover:text-[#EDEDEA]'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
              {onCreateCategory && (
                <button
                  type="button"
                  onClick={onCreateCategory}
                  className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-dashed border-[#C7C9C2] dark:border-[#3D4346] text-[#5A6065] dark:text-[#9CA3A8] hover:text-[#181A1B] dark:hover:text-[#EDEDEA] hover:border-[#1F4D45] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  + Своя
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-8">
              <label className={labelCls}>Название *</label>
              <input
                type="text"
                autoFocus
                maxLength={LIMITS.titleMax}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Что сохраняем?"
                className={inputCls}
              />
            </div>

            <div className="sm:col-span-4">
              <label className={labelCls}>Статус</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ItemStatus)}
                className={inputCls}
              >
                {STATUS_LIST.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_META[s].label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>
                Ссылка (необязательно)
                {urlPreview && (
                  <span className="ml-2 font-mono text-[11px] font-normal text-[#1F4D45] dark:text-[#6BB3A5]">
                    {urlPreview}
                  </span>
                )}
              </label>
              <input
                type="text"
                maxLength={LIMITS.urlMax}
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://..."
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>{catMeta.authorLabel}</label>
              <input
                type="text"
                maxLength={LIMITS.authorMax}
                value={authorOrSource}
                onChange={(e) => setAuthorOrSource(e.target.value)}
                placeholder={catMeta.authorPlaceholder}
                className={inputCls}
              />
            </div>
          </div>

          {/* Gift specific fields */}
          {category === ItemCategory.GIFT && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={labelCls}>Кому</label>
                <input
                  type="text"
                  maxLength={LIMITS.recipientMax}
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  placeholder="Имя"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Повод / дата</label>
                <input
                  type="text"
                  maxLength={LIMITS.occasionMax}
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  placeholder="День рождения"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Примерная цена</label>
                <input
                  type="text"
                  maxLength={LIMITS.priceMax}
                  value={priceEstimate}
                  onChange={(e) => setPriceEstimate(e.target.value)}
                  placeholder="~3 000 ₽"
                  className={inputCls}
                />
              </div>
            </div>
          )}

          {/* Recipe specific fields */}
          {category === ItemCategory.RECIPE && (
            <div className="space-y-4">
              <div className="max-w-[200px]">
                <label className={labelCls}>Время готовки (мин.)</label>
                <input
                  type="number"
                  min={0}
                  max={LIMITS.cookTimeMax}
                  value={cookTimeMinutes}
                  onChange={(e) => setCookTimeMinutes(e.target.value)}
                  className={`${inputCls} tabular-nums font-mono`}
                />
              </div>

              <div>
                <label className={labelCls}>
                  Ингредиенты ({ingredients.length}/{LIMITS.ingredientsMaxCount})
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    maxLength={LIMITS.ingredientMaxLength}
                    value={ingredientInput}
                    onChange={(e) => setIngredientInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddIngredient();
                      }
                    }}
                    placeholder="Например: Томаты черри — 250 г"
                    className={inputCls}
                  />
                  <button
                    type="button"
                    onClick={handleAddIngredient}
                    className="px-3.5 py-2 text-sm font-medium bg-[#EFEFEB] dark:bg-[#24282A] text-[#181A1B] dark:text-[#EDEDEA] hover:bg-[#E3E3DE] dark:hover:bg-[#303538] rounded-lg inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Добавить
                  </button>
                </div>
                {ingredients.length > 0 && (
                  <ul className="space-y-1.5">
                    {ingredients.map((ing, idx) => (
                      <li
                        key={`${ing.text}-${idx}`}
                        className="flex items-center justify-between gap-2 text-sm px-3 py-1.5 rounded-lg bg-[#F6F6F3] dark:bg-[#121415]"
                      >
                        <span className="truncate text-[#181A1B] dark:text-[#EDEDEA]">
                          {ing.text}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setIngredients((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label="Удалить ингредиент"
                          className="text-[#5A6065] hover:text-[#B42318] dark:text-[#9CA3A8] dark:hover:text-[#F97066] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {/* Checkpoint & progress */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-6">
              <label className={labelCls}>Где остановился / следующий шаг</label>
              <input
                type="text"
                maxLength={LIMITS.checkpointMax}
                value={checkpoint}
                onChange={(e) => setCheckpoint(e.target.value)}
                placeholder={catMeta.checkpointPlaceholder}
                className={inputCls}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Сейчас</label>
              <input
                type="number"
                min={0}
                max={LIMITS.progressMax}
                value={progressCurrent}
                onChange={(e) => setProgressCurrent(e.target.value)}
                className={`${inputCls} tabular-nums font-mono`}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Всего</label>
              <input
                type="number"
                min={0}
                max={LIMITS.progressMax}
                value={progressTotal}
                onChange={(e) => setProgressTotal(e.target.value)}
                className={`${inputCls} tabular-nums font-mono`}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Ед.</label>
              <input
                type="text"
                maxLength={LIMITS.progressUnitMax}
                value={progressUnit}
                onChange={(e) => setProgressUnit(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Полка</label>
              <select
                value={collectionId}
                onChange={(e) => setCollectionId(e.target.value)}
                className={inputCls}
              >
                <option value="">Без полки</option>
                {collections.map((shelf) => (
                  <option key={shelf.id} value={shelf.id}>
                    {shelf.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelCls}>Приоритет</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as ItemPriority)}
                className={inputCls}
              >
                {PRIORITY_LIST.map((p) => (
                  <option key={p} value={p}>
                    {PRIORITY_META[p].label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelCls}>Теги (через запятую)</label>
              <input
                type="text"
                value={tagsRaw}
                onChange={(e) => setTagsRaw(e.target.value)}
                placeholder="вечер, уют, прочитать"
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>Зачем сохранил (одной строкой)</label>
            <input
              type="text"
              maxLength={LIMITS.takeawayMax}
              value={takeaway}
              onChange={(e) => setTakeaway(e.target.value)}
              placeholder="Чтобы вернуться с контекстом через месяц"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Заметка, цитата или шаги</label>
            <textarea
              rows={3}
              maxLength={LIMITS.noteMax}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Любые детали, которые помогут не забыть суть..."
              className={`${inputCls} resize-y`}
            />
          </div>

          <div>
            <span className={labelCls}>Обложка карточки</span>
            <div className="flex flex-wrap gap-2">
              {COVER_KEYS.map((preset) => {
                const src = COVER_PRESET_META[preset].src;
                const active = coverPreset === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setCoverPreset(preset)}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'border-[#1F4D45] bg-[#1F4D45]/10 text-[#181A1B] dark:border-[#6BB3A5] dark:bg-[#6BB3A5]/15 dark:text-[#EDEDEA]'
                        : 'border-[#E3E3DE] dark:border-[#2D3234] text-[#5A6065] dark:text-[#9CA3A8] hover:text-[#181A1B] dark:hover:text-[#EDEDEA]'
                    }`}
                  >
                    {src ? (
                      <img
                        src={src}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="w-5 h-5 rounded object-cover"
                      />
                    ) : (
                      <span className="w-5 h-5 rounded bg-[#EFEFEB] dark:bg-[#272B2D]" />
                    )}
                    {COVER_PRESET_META[preset].label}
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <p className="text-sm text-[#B42318] dark:text-[#F97066]">{error}</p>
          )}
        </form>

        <div className="px-6 py-4 border-t border-[#E3E3DE] dark:border-[#272B2D] flex items-center justify-end gap-2 bg-[#F6F6F3]/60 dark:bg-[#141718]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-[#5A6065] dark:text-[#9CA3A8] hover:text-[#181A1B] dark:hover:text-[#EDEDEA] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            Отмена
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={(e) => {
              const form = e.currentTarget.closest('div')?.previousElementSibling as HTMLFormElement | null;
              form?.requestSubmit();
            }}
            className="px-5 py-2 text-sm font-medium text-white bg-[#1F4D45] hover:bg-[#173B35] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {saving ? 'Сохраняем…' : editingItem ? 'Сохранить изменения' : 'Сохранить'}
          </button>
        </div>
      </div>
    </div>
  );
}
