import React, { useEffect, useState } from 'react';
import { Wifi, WifiOff } from 'lucide-react';

export const OfflineBanner: React.FC = () => {
  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [justReconnected, setJustReconnected] = useState<boolean>(false);

  useEffect(() => {
    let reconnectTimer: number | undefined;

    const handleOffline = () => {
      if (reconnectTimer !== undefined) window.clearTimeout(reconnectTimer);
      setJustReconnected(false);
      setIsOffline(true);
    };

    const handleOnline = () => {
      setIsOffline(false);
      setJustReconnected(true);
      reconnectTimer = window.setTimeout(() => {
        setJustReconnected(false);
      }, 3500);
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    return () => {
      if (reconnectTimer !== undefined) window.clearTimeout(reconnectTimer);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  if (!isOffline && !justReconnected) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`no-print sticky top-0 z-[60] flex items-center justify-center gap-2 border-b px-4 py-2 text-xs font-medium ${
        isOffline
          ? 'offline-banner-offline border-amber-300 bg-amber-50 text-amber-900'
          : 'offline-banner-online border-emerald-300 bg-emerald-50 text-emerald-900'
      }`}
    >
      {isOffline ? (
        <>
          <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Koneksi internet terputus. Materi yang sudah terbuka tetap bisa dibaca, tetapi penyimpanan progres &amp; Blok Tes menunggu koneksi kembali.
          </span>
        </>
      ) : (
        <>
          <Wifi className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Koneksi internet kembali tersambung.</span>
        </>
      )}
    </div>
  );
};
