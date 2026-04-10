import { useState, useEffect } from 'react';
import { Wifi, WifiOff } from 'lucide-react';

export default function Header() {
  const [time, setTime] = useState(new Date());
  
  // Real world this would track queue status or net connection
  const isOnline = navigator.onLine;

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="h-20 border-b border-white/5 flex items-center justify-between px-10 shrink-0">
      <div>
        <h2 className="text-sm font-medium text-gray-400">Canlı Sistem</h2>
        <p className="text-xl font-bold tracking-tight text-gray-100">
           {time.toLocaleTimeString('tr-TR')}
        </p>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/20 border border-white/5">
          {isOnline ? (
            <>
              <Wifi size={14} className="text-green-400" />
              <span className="text-xs uppercase font-mono tracking-wider text-green-400/80">GTS AKTİF</span>
            </>
          ) : (
             <>
              <WifiOff size={14} className="text-red-400" />
              <span className="text-xs uppercase font-mono tracking-wider text-red-400/80">ÇEVRİMDIŞI</span>
            </>
          )}
        </div>
        
        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-gray-700 to-gray-600 border border-white/10 flex items-center justify-center shadow-inner">
           <span className="font-bold text-sm text-white drop-shadow">AK</span>
        </div>
      </div>
    </header>
  );
}
