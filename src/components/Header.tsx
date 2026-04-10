import { useState, useEffect } from 'react';


export default function Header() {
  const [time, setTime] = useState(new Date());
  

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="h-20 border-b border-slate-200 flex items-center justify-between px-10 shrink-0 bg-white">
      <div>
        <h2 className="text-sm font-medium text-slate-500">Canlı Sistem</h2>
        <p className="text-xl font-bold tracking-tight text-slate-800">
           {time.toLocaleTimeString('tr-TR')}
        </p>
      </div>

      <div className="flex items-center gap-6">

        
        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-slate-200 to-slate-100 border border-slate-300 flex items-center justify-center shadow-inner">
           <span className="font-bold text-sm text-slate-700 drop-shadow-sm">AK</span>
        </div>
      </div>
    </header>
  );
}
