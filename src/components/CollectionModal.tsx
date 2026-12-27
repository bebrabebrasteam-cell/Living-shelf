import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { CollectionShelf } from '../types';
import { LIMITS } from '../lib/validation';

interface CollectionModalProps {
  open: boolean;
  editing?: CollectionShelf | null;
  onClose: () => void;
  onSave: (name: string, description: string, editingId?: string) => Promise<void>;
}

export function CollectionModal({
  open,
  editing,
  onClose,
  onSave,
}: CollectionModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setName(editing?.name || '');
      setDescription(editing?.description || '');
      setError('');
    }
  }, [open, editing]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Введите название полки.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onSave(name.trim(), description.trim(), editing?.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось сохранить полку.');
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
            {editing ? 'Изменить полку' : 'Новая полка'}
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
              maxLength={LIMITS.collectionNameMax}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Например: На выходные или Подарки близким"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F6F6F3] dark:bg-[#121415] border border-[#E3E3DE] dark:border-[#2D3234] rounded-lg text-[#181A1B] dark:text-[#EDEDEA] placeholder:text-[#8E959A]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5A6065] dark:text-[#9CA3A8] mb-1.5">
              Короткое описание (необязательно)
            </label>
            <textarea
              rows={2}
              maxLength={LIMITS.collectionDescMax}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Что собираем на этой полке"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F6F6F3] dark:bg-[#121415] border border-[#E3E3DE] dark:border-[#2D3234] rounded-lg text-[#181A1B] dark:text-[#EDEDEA] placeholder:text-[#8E959A] resize-none"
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
              {saving ? 'Сохраняем…' : editing ? 'Сохранить' : 'Создать полку'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
