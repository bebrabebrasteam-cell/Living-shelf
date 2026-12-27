import { ArrowUpRight, Check, Star } from 'lucide-react';
import {
  CustomCategoryIcon,
  FavoriteItem,
  ItemPriority,
  ItemStatus,
  STATUS_META,
} from '../types';
import { formatRelativeDate, getProgressPercent, isSafeHttpUrl } from '../lib/validation';
import { CoverMedia } from './CoverMedia';

interface ItemCardProps {
  item: FavoriteItem;
  categoryLabel: string;
  customIcon?: CustomCategoryIcon;
  collectionName?: string;
  onSelect: (item: FavoriteItem) => void;
  onQuickStatus: (item: FavoriteItem, nextStatus: ItemStatus) => void;
}

export function ItemGridCard({
  item,
  categoryLabel,
  customIcon,
  collectionName,
  onSelect,
  onQuickStatus,
}: ItemCardProps) {
  const pct = getProgressPercent(item.progressCurrent, item.progressTotal);
  const hasProgress = item.progressTotal > 0;
  const updatedMs = item.updatedAt?.toMillis?.();
  const checkedIngredients = item.ingredients.filter((i) => i.done).length;
  const isGift = item.category === 'gift';

  return (
    <article
      onClick={() => onSelect(item)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(item);
        }
      }}
      tabIndex={0}
      role="button"
      className="group flex flex-col h-full bg-white dark:bg-[#181B1C] border border-[#E3E3DE] dark:border-[#272B2D] rounded-xl p-4 text-left hover:border-[#C7C9C2] dark:hover:border-[#3D4346] transition-colors cursor-pointer"
    >
      <CoverMedia
        preset={item.coverPreset}
        category={item.category}
        categoryLabel={categoryLabel}
        customIcon={customIcon}
        title={item.title}
        aspectClass="aspect-[4/3]"
      />

      {/* Clean unboxed metadata kicker */}
      <div className="mt-3.5 flex items-center gap-1.5 text-xs text-[#5A6065] dark:text-[#9CA3A8] truncate">
        <span className="shrink-0">{categoryLabel}</span>
        <span aria-hidden="true">·</span>
        <span className={`shrink-0 ${STATUS_META[item.status].tone}`}>
          {STATUS_META[item.status].label}
        </span>
        {item.priority === ItemPriority.HIGH && (
          <>
            <span aria-hidden="true">·</span>
            <span className="shrink-0 text-[#8C5B12] dark:text-[#E0A955]">Важное</span>
          </>
        )}
      </div>

      <h3 className="mt-1.5 font-display text-[17px] leading-snug font-medium text-[#181A1B] dark:text-[#EDEDEA] line-clamp-2">
        {item.title}
      </h3>

      {item.authorOrSource && (
        <p className="mt-1 text-xs text-[#5A6065] dark:text-[#9CA3A8] truncate">
          {item.authorOrSource}
        </p>
      )}

      {/* Contextual summary line */}
      {isGift && (item.recipient || item.priceEstimate) ? (
        <p className="mt-2.5 text-xs text-[#181A1B]/80 dark:text-[#D5D9DC] truncate">
          {[item.recipient && `Для: ${item.recipient}`, item.priceEstimate, item.occasion]
            .filter(Boolean)
            .join(' · ')}
        </p>
      ) : item.category === 'recipe' && (item.cookTimeMinutes > 0 || item.ingredients.length > 0) ? (
        <p className="mt-2.5 text-xs text-[#181A1B]/80 dark:text-[#D5D9DC] tabular-nums truncate">
          {[
            item.cookTimeMinutes > 0 ? `${item.cookTimeMinutes} мин.` : '',
            item.ingredients.length > 0
              ? `ингредиенты ${checkedIngredients}/${item.ingredients.length}`
              : '',
          ]
            .filter(Boolean)
            .join(' · ')}
        </p>
      ) : item.checkpoint ? (
        <p className="mt-2.5 text-xs text-[#181A1B]/80 dark:text-[#D5D9DC] line-clamp-1">
          {item.checkpoint}
        </p>
      ) : item.takeaway ? (
        <p className="mt-2.5 text-xs text-[#5A6065] dark:text-[#9CA3A8] line-clamp-2">
          {item.takeaway}
        </p>
      ) : null}

      <div className="mt-auto pt-4">
        {hasProgress && (
          <div className="mb-3">
            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-[#5A6065] dark:text-[#9CA3A8] mb-1.5">
              <span>
                {item.progressCurrent} / {item.progressTotal} {item.progressUnit}
              </span>
              <span>{pct}%</span>
            </div>
            <div className="h-1 w-full rounded-full bg-[#EAEAE5] dark:bg-[#272B2D] overflow-hidden">
              <div
                className="h-full bg-[#1F4D45] dark:bg-[#6BB3A5] transition-all duration-200"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        )}

        <div className="pt-2.5 border-t border-[#EFEFEB] dark:border-[#24282A] flex items-center justify-between gap-2 text-xs text-[#5A6065] dark:text-[#9CA3A8]">
          <div className="flex items-center gap-1.5 truncate">
            {item.rating > 0 && (
              <span className="inline-flex items-center gap-0.5 text-[#181A1B] dark:text-[#EDEDEA] tabular-nums shrink-0">
                <Star className="w-3 h-3 fill-current" />
                {item.rating}
              </span>
            )}
            {item.rating > 0 && <span aria-hidden="true">·</span>}
            <span className="truncate tabular-nums">
              {collectionName ? collectionName : formatRelativeDate(updatedMs)}
            </span>
          </div>

          <div
            className="flex items-center gap-1 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            {item.url && isSafeHttpUrl(item.url) && (
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Открыть ссылку"
                className="p-1.5 rounded-md text-[#5A6065] dark:text-[#9CA3A8] hover:text-[#181A1B] dark:hover:text-[#EDEDEA] hover:bg-[#F3F3EF] dark:hover:bg-[#24282A] transition-colors"
              >
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
            {item.status !== ItemStatus.DONE && (
              <button
                type="button"
                aria-label="Отметить как готово"
                title="Готово"
                onClick={() => onQuickStatus(item, ItemStatus.DONE)}
                className="p-1.5 rounded-md text-[#5A6065] dark:text-[#9CA3A8] hover:text-[#1F4D45] dark:hover:text-[#6BB3A5] hover:bg-[#F3F3EF] dark:hover:bg-[#24282A] transition-colors cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export function ItemListRow({
  item,
  categoryLabel,
  collectionName,
  onSelect,
  onQuickStatus,
}: ItemCardProps) {
  const pct = getProgressPercent(item.progressCurrent, item.progressTotal);
  const updatedMs = item.updatedAt?.toMillis?.();

  return (
    <div
      onClick={() => onSelect(item)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(item);
        }
      }}
      tabIndex={0}
      role="button"
      className="group grid grid-cols-12 items-center gap-3 px-4 py-3 border-b border-[#EAEAE5] dark:border-[#24282A] last:border-b-0 hover:bg-[#F9F9F6] dark:hover:bg-[#1E2223] transition-colors cursor-pointer text-sm"
    >
      <div className="col-span-12 sm:col-span-5 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-medium text-[#181A1B] dark:text-[#EDEDEA] truncate">
            {item.title}
          </span>
          {item.priority === ItemPriority.HIGH && (
            <span className="text-xs text-[#8C5B12] dark:text-[#E0A955] shrink-0">
              Важно
            </span>
          )}
        </div>
        <p className="text-xs text-[#5A6065] dark:text-[#9CA3A8] truncate mt-0.5">
          {[
            categoryLabel,
            item.authorOrSource,
            item.recipient && `Для: ${item.recipient}`,
            collectionName,
          ]
            .filter(Boolean)
            .join(' · ')}
        </p>
      </div>

      <div className="hidden sm:block sm:col-span-2 text-xs truncate">
        <span className={STATUS_META[item.status].tone}>
          {STATUS_META[item.status].label}
        </span>
      </div>

      <div className="hidden sm:block sm:col-span-2 font-mono text-xs tabular-nums text-[#5A6065] dark:text-[#9CA3A8] truncate">
        {item.progressTotal > 0 ? (
          <span>
            {item.progressCurrent}/{item.progressTotal} ({pct}%)
          </span>
        ) : item.checkpoint ? (
          <span className="font-sans">{item.checkpoint}</span>
        ) : (
          <span>—</span>
        )}
      </div>

      <div className="hidden sm:block sm:col-span-2 text-right font-mono text-xs tabular-nums text-[#5A6065] dark:text-[#9CA3A8]">
        {formatRelativeDate(updatedMs)}
      </div>

      <div
        className="hidden sm:flex sm:col-span-1 items-center justify-end gap-1"
        onClick={(e) => e.stopPropagation()}
      >
        {item.url && isSafeHttpUrl(item.url) && (
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Открыть ссылку"
            className="p-1.5 rounded-md text-[#5A6065] dark:text-[#9CA3A8] hover:text-[#181A1B] dark:hover:text-[#EDEDEA] hover:bg-[#EFEFEB] dark:hover:bg-[#2A2F31]"
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        )}
        {item.status !== ItemStatus.DONE && (
          <button
            type="button"
            aria-label="Отметить как готово"
            onClick={() => onQuickStatus(item, ItemStatus.DONE)}
            className="p-1.5 rounded-md text-[#5A6065] dark:text-[#9CA3A8] hover:text-[#1F4D45] dark:hover:text-[#6BB3A5] hover:bg-[#EFEFEB] dark:hover:bg-[#2A2F31] cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
