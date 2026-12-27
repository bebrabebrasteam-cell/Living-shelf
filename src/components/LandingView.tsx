import { useState } from 'react';
import { ArrowRight, Moon, Sun } from 'lucide-react';
import { HERO_IMAGE_PATH } from '../types';

interface LandingViewProps {
  onSignIn: () => Promise<void>;
  signingIn: boolean;
  authError: string | null;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenPrivacy: () => void;
}

export function LandingView({
  onSignIn,
  signingIn,
  authError,
  theme,
  onToggleTheme,
  onOpenPrivacy,
}: LandingViewProps) {
  const [heroFailed, setHeroFailed] = useState(false);

  return (
    <div className="min-h-screen bg-[#F6F6F3] dark:bg-[#111314] text-[#181A1B] dark:text-[#EDEDEA] flex flex-col">
      {/* Strict 3-zone top bar contract */}
      <header className="w-full border-b border-[#E3E3DE] dark:border-[#24282A] bg-[#F6F6F3]/95 dark:bg-[#111314]/95">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-xl font-semibold tracking-tight text-[#181A1B] dark:text-[#EDEDEA] whitespace-nowrap shrink-0"
          >
            Живое избранное
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5A6065] dark:text-[#9CA3A8]">
            <a
              href="#pillars"
              className="hover:text-[#181A1B] dark:hover:text-[#EDEDEA] transition-colors whitespace-nowrap shrink-0"
            >
              Возможности
            </a>
            <a
              href="#formats"
              className="hover:text-[#181A1B] dark:hover:text-[#EDEDEA] transition-colors whitespace-nowrap shrink-0"
            >
              Категории
            </a>
            <a
              href="#privacy"
              className="hover:text-[#181A1B] dark:hover:text-[#EDEDEA] transition-colors whitespace-nowrap shrink-0"
            >
              Приватность
            </a>
          </nav>

          <button
            type="button"
            onClick={onSignIn}
            disabled={signingIn}
            className="px-4 py-2 text-sm font-medium text-white bg-[#1F4D45] hover:bg-[#173B35] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {signingIn ? 'Входим…' : 'Войти через Google'}
          </button>
        </div>
      </header>

      <main id="top" className="flex-1 w-full max-w-[1200px] mx-auto px-6 py-12 lg:py-20">
        {/* Balanced 2-column split hero */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm text-[#5A6065] dark:text-[#9CA3A8] mb-5">
              Личный архив · Прогресс · Полки
            </p>
            <h1 className="font-display text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.12] font-medium tracking-tight text-[#181A1B] dark:text-[#EDEDEA] [text-wrap:balance] mb-6">
              Место, где отложенное «на потом» не теряется
            </h1>
            <p className="text-base leading-relaxed text-[#5A6065] dark:text-[#A3A9AE] max-w-[52ch] mb-8">
              Собирайте статьи, фильмы, книги, игры, рецепты и идеи подарков в одном спокойном пространстве. Отмечайте, где остановились, и возвращайтесь к важному без хаоса в закладках.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onSignIn}
                disabled={signingIn}
                className="inline-flex items-center gap-2.5 px-6 py-3 text-sm font-semibold text-white bg-[#1F4D45] hover:bg-[#173B35] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {signingIn ? 'Подключаем аккаунт…' : 'Начать с Google'}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label="Переключить тему оформления"
                className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-[#5A6065] dark:text-[#A3A9AE] hover:text-[#181A1B] dark:hover:text-[#EDEDEA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {theme === 'light' ? (
                  <>
                    <Moon className="w-4 h-4" />
                    Тёмная тема
                  </>
                ) : (
                  <>
                    <Sun className="w-4 h-4" />
                    Светлая тема
                  </>
                )}
              </button>
            </div>

            {authError && (
              <p className="mt-4 text-sm text-[#B42318] dark:text-[#F97066]">
                {authError}
              </p>
            )}
          </div>

          <div className="lg:col-span-6 flex">
            <div className="w-full min-h-[280px] lg:min-h-[420px] rounded-xl overflow-hidden border border-[#E3E3DE] dark:border-[#24282A] bg-[#EFEFEB] dark:bg-[#1A1D1E]">
              {!heroFailed ? (
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Спокойный рабочий стол с раскрытой книгой, тетрадью и карточкой рецепта"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-end p-8">
                  <p className="font-display text-2xl text-[#5A6065] dark:text-[#9CA3A8]">
                    Статьи · Книги · Кино · Игры · Рецепты · Подарки
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Full-width 3-column summary row below split */}
        <section
          id="pillars"
          className="mt-16 lg:mt-24 pt-12 border-t border-[#E3E3DE] dark:border-[#24282A] grid grid-cols-1 md:grid-cols-3 gap-10"
        >
          <div>
            <p className="font-mono text-xs text-[#5A6065] dark:text-[#8E959A] tabular-nums mb-2">
              01
            </p>
            <h2 className="font-display text-xl font-medium text-[#181A1B] dark:text-[#EDEDEA] mb-2">
              Быстрый разбор вместо свалки
            </h2>
            <p className="text-sm leading-relaxed text-[#5A6065] dark:text-[#9CA3A8]">
              Всё новое попадает во входящую полку «Разобрать». В один клик отправляйте запись в работу, на потом или в архив готового.
            </p>
          </div>
          <div>
            <p className="font-mono text-xs text-[#5A6065] dark:text-[#8E959A] tabular-nums mb-2">
              02
            </p>
            <h2 className="font-display text-xl font-medium text-[#181A1B] dark:text-[#EDEDEA] mb-2">
              Точка остановки всегда под рукой
            </h2>
            <p className="text-sm leading-relaxed text-[#5A6065] dark:text-[#9CA3A8]">
              Фиксируйте страницу, серию, часы игры и короткую мысль. На главном экране мягко всплывает то, к чему давно не возвращались.
            </p>
          </div>
          <div id="formats">
            <p className="font-mono text-xs text-[#5A6065] dark:text-[#8E959A] tabular-nums mb-2">
              03
            </p>
            <h2 className="font-display text-xl font-medium text-[#181A1B] dark:text-[#EDEDEA] mb-2">
              Рецепты и подарки без таблиц
            </h2>
            <p className="text-sm leading-relaxed text-[#5A6065] dark:text-[#9CA3A8]">
              Для рецептов — список ингредиентов и время готовки. Для подарков — кому, к какому поводу и примерный бюджет.
            </p>
          </div>
        </section>

        {/* Plain-text description with examples */}
        <section className="mt-14 pt-10 border-t border-[#E3E3DE] dark:border-[#24282A] max-w-[74ch]">
          <h2 className="font-display text-2xl font-medium text-[#181A1B] dark:text-[#EDEDEA] mb-4">
            Что удобно хранить в «Живом избранном»
          </h2>
          <p className="text-sm leading-relaxed text-[#5A6065] dark:text-[#A3A9AE]">
            Приложение заменяет хаотичные закладки и пересылки «самому себе». Например: книгу{' '}
            <span className="text-[#181A1B] dark:text-[#EDEDEA]">«Дюна: Мессия»</span> с отметкой{' '}
            <span className="font-mono tabular-nums">124 / 320 стр.</span> и закладкой на 7-й главе;
            сериал <span className="text-[#181A1B] dark:text-[#EDEDEA]">«Разделение»</span> на 3-й серии
            второго сезона; игру <span className="text-[#181A1B] dark:text-[#EDEDEA]">Dredge</span> с
            заметкой, на каком острове остановился; рецепт{' '}
            <span className="text-[#181A1B] dark:text-[#EDEDEA]">тартина с зеленью и лимонным маслом</span>{' '}
            на 15 минут со списком продуктов для покупки; идею подарка —{' '}
            <span className="text-[#181A1B] dark:text-[#EDEDEA]">керамическую вазу для Ани</span> на день
            рождения (~3 800 ₽); или длинную статью про личные архивы с одной строкой, зачем вы её сохранили.
          </p>
        </section>

        <section
          id="privacy"
          className="mt-12 pt-8 border-t border-[#E3E3DE] dark:border-[#24282A] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm text-[#5A6065] dark:text-[#9CA3A8]"
        >
          <span>Личное облачное хранилище: ваши записи видны только вам.</span>
          <button
            type="button"
            onClick={onOpenPrivacy}
            className="text-left sm:text-right hover:text-[#181A1B] dark:hover:text-[#EDEDEA] underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Политика конфиденциальности
          </button>
        </section>
      </main>
    </div>
  );
}
