import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export function OfflineBanner() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-5 left-5 z-50 inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#181A1B] dark:text-[#EDEDEA] bg-white dark:bg-[#181B1C] border border-[#E3E3DE] dark:border-[#2A2E30] rounded-lg shadow-sm"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#8C5B12] dark:text-[#E0A955]" />
      Нет сети — показан сохранённый интерфейс
    </div>
  );
}
