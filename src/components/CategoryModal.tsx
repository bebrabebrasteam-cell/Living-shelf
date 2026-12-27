import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  CUSTOM_CATEGORY_ICONS,
  CustomCategory,
  CustomCategoryIcon,
} from '../types';
import { LIMITS } from '../lib/validation';
import { CustomIconGlyph } from './CategoryIcon';

interface CategoryModalProps {
  open: boolean;
  editing?: CustomCategory | null;
  onClose: () => void;
  onSave: (
    name: string,
    icon: CustomCategoryIcon,
    defaultUnit: string,
    editingId?: string
  ) => Promise<void>;
}

export function CategoryModal({
  open,
  editing,
  onClose,
  onSave,
}: CategoryModalProps) {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState<CustomCategoryIcon>('bookmark');
  const [defaultUnit, setDefaultUnit] = useState('шт.');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setName(editing?.name || '');
      setIcon(editing?.icon || 'bookmark');
      setDefaultUnit(editing?.defaultUnit || 'шт.');
      setError('');
    }
  }, [open, editing]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Введите название категории.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave(name.trim(), icon, defaultUnit.trim(), editing?.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось сохранить категорию.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[1px] px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-[#181B1C] border border-[#E3E3DE] dark:border-[#2A2E30] rounded-xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 mb-5">
          <h2 className="font-display text-xl font-medium text-[#181A1B] dark:text-[#EDEDEA]">
            {editing ? 'Изменить категорию' : 'Новая категория'}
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

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#5A6065] dark:text-[#9CA3A8] mb-1.5">
              Название
            </label>
            <input
              type="text"
              autoFocus
              maxLength={LIMITS.categoryNameMax}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Например: Подкасты, Места, Курсы"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F6F6F3] dark:bg-[#121415] border border-[#E3E3DE] dark:border-[#2D3234] rounded-lg text-[#181A1B] dark:text-[#EDEDEA] placeholder:text-[#8E959A]"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-[#5A6065] dark:text-[#9CA3A8] mb-1.5">
              Иконка
            </span>
            <div className="grid grid-cols-5 gap-1.5">
              {CUSTOM_CATEGORY_ICONS.map((opt) => {
                const active = icon === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setIcon(opt.key)}
                    title={opt.label}
                    aria-label={opt.label}
                    className={`flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-lg border text-[11px] transition-colors cursor-pointer ${
                      active
                        ? 'border-[#1F4D45] bg-[#1F4D45]/10 text-[#1F4D45] dark:border-[#6BB3A5] dark:bg-[#6BB3A5]/15 dark:text-[#6BB3A5]'
                        : 'border-[#E3E3DE] dark:border-[#2D3234] text-[#5A6065] dark:text-[#9CA3A8] hover:text-[#181A1B] dark:hover:text-[#EDEDEA]'
                    }`}
                  >
                    <CustomIconGlyph icon={opt.key} className="w-4 h-4" />
                    <span className="truncate max-w-full">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5A6065] dark:text-[#9CA3A8] mb-1.5">
              Единица прогресса по умолчанию
            </label>
            <input
              type="text"
              maxLength={LIMITS.progressUnitMax}
              value={defaultUnit}
              onChange={(e) => setDefaultUnit(e.target.value)}
              placeholder="шт., вып., мин., урок"
              className="w-full px-3.5 py-2 text-sm bg-[#F6F6F3] dark:bg-[#121415] border border-[#E3E3DE] dark:border-[#2D3234] rounded-lg text-[#181A1B] dark:text-[#EDEDEA] placeholder:text-[#8E959A]"
            />
          </div>

          {error && (
            <p className="text-xs text-[#B42318] dark:text-[#F97066]">{error}</p>
          )}

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-[#5A6065] dark:text-[#9CA3A8] hover:text-[#181A1B] dark:hover:text-[#EDEDEA] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm font-medium text-white bg-[#1F4D45] hover:bg-[#173B35] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {saving ? 'Сохраняем…' : editing ? 'Сохранить' : 'Создать категорию'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
