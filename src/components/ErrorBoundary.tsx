import React from 'react';
import { RefreshCw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Непредвиденная ошибка интерфейса.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('App ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      let friendly = 'Не удалось загрузить данные. Попробуйте обновить страницу.';
      if (this.state.message.includes('Quota exceeded')) {
        friendly = 'Превышен дневной лимит запросов к базе. Повторите позже.';
      } else if (this.state.message.includes('Missing or insufficient permissions')) {
        friendly = 'Нет прав доступа к этой записи. Проверьте вход через Google.';
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F6F6F3] dark:bg-[#111314] px-6">
          <div className="max-w-md w-full bg-white dark:bg-[#181B1C] border border-[#E3E3DE] dark:border-[#2A2E30] rounded-xl p-8">
            <h1 className="font-display text-2xl font-medium text-[#181A1B] dark:text-[#EDEDEA] mb-3">
              Что-то пошло не так
            </h1>
            <p className="text-sm leading-relaxed text-[#5A6065] dark:text-[#9CA3A8] mb-6">
              {friendly}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#1F4D45] hover:bg-[#173B35] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Обновить страницу
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
