import { ArrowLeft } from 'lucide-react';

interface PrivacyPolicyViewProps {
  onBack: () => void;
}

export function PrivacyPolicyView({ onBack }: PrivacyPolicyViewProps) {
  return (
    <div className="min-h-screen bg-[#F6F6F3] dark:bg-[#111314] text-[#181A1B] dark:text-[#EDEDEA]">
      <header className="w-full border-b border-[#E3E3DE] dark:border-[#24282A] bg-[#F6F6F3]/95 dark:bg-[#111314]/95">
        <div className="max-w-[820px] mx-auto px-6 h-16 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#5A6065] dark:text-[#9CA3A8] hover:text-[#181A1B] dark:hover:text-[#EDEDEA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Назад
          </button>
          <span className="font-display text-lg font-medium whitespace-nowrap shrink-0">
            Живое избранное
          </span>
        </div>
      </header>

      <main className="max-w-[820px] mx-auto px-6 py-12 lg:py-16 space-y-8">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight mb-3">
            Политика конфиденциальности
          </h1>
          <p className="text-sm text-[#5A6065] dark:text-[#9CA3A8]">
            Последнее обновление: декабрь 2026
          </p>
        </div>

        <section className="space-y-3 text-sm leading-relaxed text-[#5A6065] dark:text-[#A3A9AE]">
          <h2 className="font-display text-xl font-medium text-[#181A1B] dark:text-[#EDEDEA]">
            1. Какие данные сохраняются
          </h2>
          <p>
            При входе через Google приложение получает только базовые данные аккаунта —
            имя, адрес электронной почты и уникальный идентификатор пользователя (UID).
            Также сохраняются записи, которые вы сами добавляете в приложение: ссылки,
            названия, категории, полки, заметки, отметки прогресса, списки ингредиентов
            и идеи подарков.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-[#5A6065] dark:text-[#A3A9AE]">
          <h2 className="font-display text-xl font-medium text-[#181A1B] dark:text-[#EDEDEA]">
            2. Как используются и защищаются данные
          </h2>
          <p>
            Данные используются исключительно для работы вашего личного архива и его
            синхронизации между устройствами. Хранение осуществляется в Google Firebase
            Firestore с правилами доступа, ограничивающими чтение и запись только вашим
            аккаунтом. Мы не продаём, не передаём рекламным сетям и не показываем другим
            пользователям ваши записи или адрес почты.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-[#5A6065] dark:text-[#A3A9AE]">
          <h2 className="font-display text-xl font-medium text-[#181A1B] dark:text-[#EDEDEA]">
            3. Локальное хранение и офлайн-режим
          </h2>
          <p>
            На устройстве сохраняются только выбранная тема оформления и статические
            файлы интерфейса (HTML, CSS, JS, иконки) для быстрой загрузки и показа
            интерфейса без сети.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-[#5A6065] dark:text-[#A3A9AE]">
          <h2 className="font-display text-xl font-medium text-[#181A1B] dark:text-[#EDEDEA]">
            4. Удаление записей и аккаунта
          </h2>
          <p>
            Вы можете в любой момент удалить любую отдельную запись, полку или
            созданную категорию прямо в приложении. Чтобы полностью удалить аккаунт и
            все связанные данные, обратитесь к владельцу приложения по контактному
            адресу, указанному на странице приложения в магазине.
          </p>
        </section>

        <section className="pt-6 border-t border-[#E3E3DE] dark:border-[#24282A] text-sm text-[#5A6065] dark:text-[#9CA3A8]">
          По вопросам конфиденциальности используйте контакт разработчика на странице
          «Живое избранное» в Google Play или другом магазине приложений.
        </section>
      </main>
    </div>
  );
}
