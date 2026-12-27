import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Edit3,
  Minus,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  CollectionShelf,
  CustomCategory,
  FavoriteItem,
  IngredientItem,
  ItemCategory,
  ItemStatus,
  PRIORITY_META,
  resolveCategoryMeta,
  STATUS_LIST,
  STATUS_META,
} from '../types';
import { formatRelativeDate, getProgressPercent, isSafeHttpUrl, LIMITS } from '../lib/validation';
import { CoverMedia } from './CoverMedia';

interface ItemDrawerProps {
  item: FavoriteItem | null;
  collections: CollectionShelf[];
  customCategories: CustomCategory[];
  onClose: () => void;
  onEdit: (item: FavoriteItem) => void;
  onStatusChange: (item: FavoriteItem, status: ItemStatus) => Promise<void>;
  onProgressSave: (
    item: FavoriteItem,
    checkpoint: string,
    current: number,
    total: number,
    unit: string
  ) => Promise<void>;
  onIngredientsToggle: (item: FavoriteItem, ingredients: IngredientItem[]) => Promise<void>;
  onRatingSave: (item: FavoriteItem, rating: number, takeaway: string) => Promise<void>;
  onDelete: (item: FavoriteItem) => Promise<void>;
}

export function ItemDrawer({
  item,
  collections,
  customCategories,
  onClose,
  onEdit,
  onStatusChange,
  onProgressSave,
  onIngredientsToggle,
  onRatingSave,
  onDelete,
}: ItemDrawerProps) {
  const [checkpoint, setCheckpoint] = useState('');
  const [current, setCurrent] = useState(0);
  const [total, setTotal] = useState(0);
  const [unit, setUnit] = useState('');
  const [takeaway, setTakeaway] = useState('');
  const [rating, setRating] = useState(0);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (item) {
      const meta = resolveCategoryMeta(item.category, customCategories);
      setCheckpoint(item.checkpoint);
      setCurrent(item.progressCurrent);
      setTotal(item.progressTotal);
      setUnit(item.progressUnit || meta.defaultUnit);
      setTakeaway(item.takeaway);
      setRating(item.rating);
      setConfirmDelete(false);
    }
  }, [item, customCategories]);

  if (!item) return null;

  const catMeta = resolveCategoryMeta(item.category, customCategories);
  const shelf = collections.find((c) => c.id === item.collectionId);
  const pct = getProgressPercent(current, total);
  const updatedMs = item.updatedAt?.toMillis?.();

  const handleStep = async (delta: number) => {
    const nextVal = Math.max(0, total > 0 ? Math.min(total, current + delta) : current + delta);
    setCurrent(nextVal);
    setBusy(true);
    try {
      await onProgressSave(item, checkpoint, nextVal, total, unit);
    } finally {
      setBusy(false);
    }
  };

  const handleProgressSubmit = async () => {
    setBusy(true);
    try {
      await onProgressSave(item, checkpoint, current, total, unit);
    } finally {
      setBusy(false);
    }
  };

  const handleToggleIngredient = async (idx: number) => {
    const next = item.ingredients.map((ing, i) =>
      i === idx ? { ...ing, done: !ing.done } : ing
    );
    await onIngredientsToggle(item, next);
  };

  const handleSetRating = async (nextRating: number) => {
    const value = nextRating === rating ? 0 : nextRating;
    setRating(value);
    await onRatingSave(item, value, takeaway);
  };

  const handleDelete = async () => {
    setBusy(true);
    try {
      await onDelete(item);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-black/35 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-[500px] h-full bg-white dark:bg-[#181B1C] border-l border-[#E3E3DE] dark:border-[#272B2D] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="px-6 py-4 border-b border-[#E3E3DE] dark:border-[#272B2D] flex items-center justify-between gap-4">
          <p className="text-xs text-[#5A6065] dark:text-[#9CA3A8] truncate">
            {catMeta.label}
            {shelf ? ` · ${shelf.name}` : ''}
          </p>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onEdit(item)}
              aria-label="Редактировать"
              title="Редактировать"
              className="p-2 rounded-lg text-[#5A6065] hover:text-[#181A1B] dark:text-[#9CA3A8] dark:hover:text-[#EDEDEA] hover:bg-[#F3F3EF] dark:hover:bg-[#24282A] cursor-pointer"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть"
              className="p-2 rounded-lg text-[#5A6065] hover:text-[#181A1B] dark:text-[#9CA3A8] dark:hover:text-[#EDEDEA] hover:bg-[#F3F3EF] dark:hover:bg-[#24282A] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          <CoverMedia
            preset={item.coverPreset}
            category={item.category}
            categoryLabel={catMeta.shortLabel}
            customIcon={catMeta.customIcon}
            title={item.title}
            aspectClass="aspect-[16/10]"
          />

          <div>
            <h2 className="font-display text-2xl leading-tight font-medium text-[#181A1B] dark:text-[#EDEDEA]">
              {item.title}
            </h2>
            <p className="mt-2 text-sm text-[#5A6065] dark:text-[#9CA3A8]">
              {[
                item.authorOrSource,
                `Приоритет: ${PRIORITY_META[item.priority].label.toLowerCase()}`,
                `Обновлено ${formatRelativeDate(updatedMs)}`,
              ]
                .filter(Boolean)
                .join(' · ')}
            </p>

            {item.url && isSafeHttpUrl(item.url) && (
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-[#1F4D45] dark:text-[#6BB3A5] hover:underline"
              >
                Открыть {item.domain || 'ссылку'}
                <ArrowUpRight className="w-4 h-4" />
              </a>
            )}
          </div>

          {/* Status selector */}
          <div className="pt-4 border-t border-[#EFEFEB] dark:border-[#24282A]">
            <p className="text-xs font-medium text-[#5A6065] dark:text-[#9CA3A8] mb-2.5">
              Статус
            </p>
            <div className="flex flex-wrap gap-1.5">
              {STATUS_LIST.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => onStatusChange(item, st)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    item.status === st
                      ? 'bg-[#1F4D45] border-[#1F4D45] text-white dark:bg-[#6BB3A5] dark:border-[#6BB3A5] dark:text-[#111314]'
                      : 'bg-transparent border-[#E3E3DE] dark:border-[#2D3234] text-[#5A6065] dark:text-[#9CA3A8] hover:text-[#181A1B] dark:hover:text-[#EDEDEA]'
                  }`}
                >
                  {STATUS_META[st].label}
                </button>
              ))}
            </div>
          </div>

          {/* Gift details */}
          {item.category === ItemCategory.GIFT &&
            (item.recipient || item.occasion || item.priceEstimate) && (
              <div className="pt-4 border-t border-[#EFEFEB] dark:border-[#24282A] grid grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-xs text-[#5A6065] dark:text-[#9CA3A8] mb-0.5">Кому</p>
                  <p className="text-[#181A1B] dark:text-[#EDEDEA]">{item.recipient || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-[#5A6065] dark:text-[#9CA3A8] mb-0.5">Повод</p>
                  <p className="text-[#181A1B] dark:text-[#EDEDEA]">{item.occasion || '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-[#5A6065] dark:text-[#9CA3A8] mb-0.5">Бюджет</p>
                  <p className="font-mono tabular-nums text-[#181A1B] dark:text-[#EDEDEA]">
                    {item.priceEstimate || '—'}
                  </p>
                </div>
              </div>
            )}

          {/* Checkpoint & progress */}
          <div className="pt-4 border-t border-[#EFEFEB] dark:border-[#24282A] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-[#5A6065] dark:text-[#9CA3A8]">
                Где остановился
              </p>
              {total > 0 && (
                <span className="font-mono text-xs tabular-nums text-[#5A6065] dark:text-[#9CA3A8]">
                  {pct}%
                </span>
              )}
            </div>

            {total > 0 && (
              <div className="h-1.5 w-full rounded-full bg-[#EFEFEB] dark:bg-[#272B2D] overflow-hidden">
                <div
                  className="h-full bg-[#1F4D45] dark:bg-[#6BB3A5] transition-all duration-200"
                  style={{ width: `${pct}%` }}
                />
              </div>
            )}

            <input
              type="text"
              maxLength={LIMITS.checkpointMax}
              value={checkpoint}
              onChange={(e) => setCheckpoint(e.target.value)}
              placeholder={catMeta.checkpointPlaceholder}
              className="w-full px-3 py-2 text-sm bg-[#F6F6F3] dark:bg-[#121415] border border-[#E3E3DE] dark:border-[#2D3234] rounded-lg text-[#181A1B] dark:text-[#EDEDEA]"
            />

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center border border-[#E3E3DE] dark:border-[#2D3234] rounded-lg overflow-hidden">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleStep(-catMeta.stepSize)}
                  aria-label="Уменьшить прогресс"
                  className="px-2.5 py-2 text-[#5A6065] hover:bg-[#F3F3EF] dark:text-[#9CA3A8] dark:hover:bg-[#24282A] cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <input
                  type="number"
                  min={0}
                  max={LIMITS.progressMax}
                  value={current}
                  onChange={(e) => setCurrent(Math.max(0, Number(e.target.value) || 0))}
                  className="w-16 text-center py-1.5 text-sm font-mono tabular-nums bg-transparent text-[#181A1B] dark:text-[#EDEDEA]"
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleStep(catMeta.stepSize)}
                  aria-label="Увеличить прогресс"
                  className="px-2.5 py-2 text-[#5A6065] hover:bg-[#F3F3EF] dark:text-[#9CA3A8] dark:hover:bg-[#24282A] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <span className="text-xs text-[#5A6065] dark:text-[#9CA3A8]">из</span>
              <input
                type="number"
                min={0}
                max={LIMITS.progressMax}
                value={total}
                onChange={(e) => setTotal(Math.max(0, Number(e.target.value) || 0))}
                className="w-16 px-2 py-1.5 text-sm font-mono tabular-nums bg-[#F6F6F3] dark:bg-[#121415] border border-[#E3E3DE] dark:border-[#2D3234] rounded-lg text-[#181A1B] dark:text-[#EDEDEA]"
              />
              <span className="text-xs text-[#5A6065] dark:text-[#9CA3A8]">{unit}</span>
              <button
                type="button"
                disabled={busy}
                onClick={handleProgressSubmit}
                className="ml-auto px-3 py-1.5 text-xs font-medium text-white bg-[#1F4D45] hover:bg-[#173B35] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Обновить
              </button>
            </div>
          </div>

          {/* Recipe interactive ingredients */}
          {item.category === ItemCategory.RECIPE && item.ingredients.length > 0 && (
            <div className="pt-4 border-t border-[#EFEFEB] dark:border-[#24282A]">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-medium text-[#5A6065] dark:text-[#9CA3A8]">
                  Список ингредиентов
                </p>
                {item.cookTimeMinutes > 0 && (
                  <span className="font-mono text-xs tabular-nums text-[#5A6065] dark:text-[#9CA3A8]">
                    {item.cookTimeMinutes} мин.
                  </span>
                )}
              </div>
              <ul className="space-y-2">
                {item.ingredients.map((ing, idx) => (
                  <li key={`${ing.text}-${idx}`}>
                    <button
                      type="button"
                      onClick={() => handleToggleIngredient(idx)}
                      className="w-full flex items-start gap-3 text-left text-sm py-1 cursor-pointer group"
                    >
                      <span
                        className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                          ing.done
                            ? 'bg-[#1F4D45] border-[#1F4D45] text-white dark:bg-[#6BB3A5] dark:border-[#6BB3A5] dark:text-[#111314]'
                            : 'border-[#C7C9C2] dark:border-[#3D4346] group-hover:border-[#1F4D45]'
                        }`}
                      >
                        {ing.done && <Check className="w-3 h-3" strokeWidth={2.5} />}
                      </span>
                      <span
                        className={
                          ing.done
                            ? 'line-through text-[#8E959A]'
                            : 'text-[#181A1B] dark:text-[#EDEDEA]'
                        }
                      >
                        {ing.text}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Note */}
          {item.note && (
            <div className="pt-4 border-t border-[#EFEFEB] dark:border-[#24282A]">
              <p className="text-xs font-medium text-[#5A6065] dark:text-[#9CA3A8] mb-2">
                Заметка
              </p>
              <p className="text-sm leading-relaxed text-[#181A1B] dark:text-[#D9DDE0] whitespace-pre-wrap">
                {item.note}
              </p>
            </div>
          )}

          {/* Rating & takeaway */}
          <div className="pt-4 border-t border-[#EFEFEB] dark:border-[#24282A] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-[#5A6065] dark:text-[#9CA3A8]">
                Оценка и вывод
              </p>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`Оценка ${star}`}
                    onClick={() => handleSetRating(star)}
                    className="p-0.5 text-[#181A1B] dark:text-[#EDEDEA] cursor-pointer"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        star <= rating
                          ? 'fill-current text-[#8C5B12] dark:text-[#E0A955]'
                          : 'text-[#C7C9C2] dark:text-[#3D4346]'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={LIMITS.takeawayMax}
                value={takeaway}
                onChange={(e) => setTakeaway(e.target.value)}
                placeholder="Короткий вывод или почему понравилось"
                className="flex-1 px-3 py-2 text-sm bg-[#F6F6F3] dark:bg-[#121415] border border-[#E3E3DE] dark:border-[#2D3234] rounded-lg text-[#181A1B] dark:text-[#EDEDEA]"
              />
              <button
                type="button"
                onClick={() => onRatingSave(item, rating, takeaway)}
                className="px-3 py-2 text-xs font-medium bg-[#EFEFEB] dark:bg-[#24282A] text-[#181A1B] dark:text-[#EDEDEA] hover:bg-[#E3E3DE] dark:hover:bg-[#303538] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                Сохранить
              </button>
            </div>
          </div>

          {/* Tags as quiet inline text */}
          {item.tags.length > 0 && (
            <div className="pt-4 border-t border-[#EFEFEB] dark:border-[#24282A]">
              <p className="text-xs text-[#5A6065] dark:text-[#9CA3A8]">
                Теги: {item.tags.join(' · ')}
              </p>
            </div>
          )}
        </div>

        {/* Footer delete */}
        <div className="px-6 py-3.5 border-t border-[#E3E3DE] dark:border-[#272B2D] bg-[#F6F6F3]/60 dark:bg-[#141718] flex items-center justify-between gap-3">
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A6065] hover:text-[#B42318] dark:text-[#9CA3A8] dark:hover:text-[#F97066] cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Удалить запись
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <span className="text-xs text-[#B42318] dark:text-[#F97066]">
                Удалить навсегда?
              </span>
              <button
                type="button"
                disabled={busy}
                onClick={handleDelete}
                className="px-3 py-1 text-xs font-medium text-white bg-[#B42318] hover:bg-[#912018] rounded-md cursor-pointer"
              >
                Да, удалить
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="text-xs text-[#5A6065] dark:text-[#9CA3A8] cursor-pointer"
              >
                Отмена
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => onEdit(item)}
            className="text-xs font-medium text-[#1F4D45] dark:text-[#6BB3A5] hover:underline cursor-pointer whitespace-nowrap shrink-0"
          >
            Открыть все поля
          </button>
        </div>
      </aside>
    </div>
  );
}
