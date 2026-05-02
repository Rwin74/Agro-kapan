import { useState, useEffect } from 'react';
import { Menu } from 'lucide-react';

export default function Header({ onMenuClick }: { onMenuClick?: () => void }) {
  const [time, setTime] = useState(new Date());
  

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="h-16 md:h-20 border-b border-slate-200 flex items-center justify-between px-4 md:px-10 shrink-0 bg-white">
      <div className="flex items-center gap-3 md:gap-4">
        {onMenuClick && (
          <button 
            onClick={onMenuClick}
            className="md:hidden p-2 -ml-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors"
          >
            <Menu size={24} />
          </button>
        )}
        <div>
          <h2 className="text-xs md:text-sm font-medium text-slate-500 hidden sm:block">Canlı Sistem</h2>
          <p className="text-base md:text-xl font-bold tracking-tight text-slate-800">
             {time.toLocaleTimeString('tr-TR')}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-6">

        
        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-slate-200 to-slate-100 border border-slate-300 flex items-center justify-center shadow-inner">
           <span className="font-bold text-sm text-slate-700 drop-shadow-sm">AK</span>
        </div>
      </div>
    </header>
  );
}
