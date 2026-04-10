import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, ShieldAlert, Cpu, Lock } from 'lucide-react';
import toast from 'react-hot-toast';

interface LoginProps {
  onLogin: (role: 'admin' | 'cashier') => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [hwid, setHwid] = useState(() => {
    // Return early state if available
    return 'HWID-DEV-MODE-X900';
  });
  const [pin, setPin] = useState('');
  const [activating, setActivating] = useState(false);
  const [success, setSuccess] = useState(false);
  const [role, setRole] = useState<'admin' | 'cashier' | null>(null);

  useEffect(() => {
    // @ts-ignore
    if (window.agroAPI) {
      // @ts-ignore
      window.agroAPI.getHwid().then((id: string) => setHwid(id));
    }
  }, []);

  const handleActivate = () => {
    if (pin === '1923') {
       // Patron
       setRole('admin');
    } else if (pin === '0000') {
       // Kasiyer
       setRole('cashier');
    } else {
       toast.error('Girdiğiniz PIN şifresi geçersizdir.');
       return;
    }

    setActivating(true);
    
    setTimeout(() => {
      setActivating(false);
      setSuccess(true);
      
      const sessionData = { role: pin === '1923' ? 'admin' : 'cashier' };
      localStorage.setItem('agro_session', JSON.stringify(sessionData));
      
      setTimeout(() => onLogin(sessionData.role as 'admin' | 'cashier'), 1500);
      
    }, 1500);
  };

  if (success) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-50">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="flex flex-col items-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          >
            <CheckCircle2 size={80} className="text-agro-accent mb-6 drop-shadow-[0_0_15px_rgba(16,185,129,0.5)]" />
          </motion.div>
          <motion.h2 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-2xl font-semibold text-slate-800 tracking-wide"
          >
            {role === 'admin' ? 'Yönetici Girişi Onaylandı' : 'Personel Girişi Onaylandı'}
          </motion.h2>
          <motion.p
             initial={{ y: 20, opacity: 0 }}
             animate={{ y: 0, opacity: 1 }}
             transition={{ delay: 0.5 }}
             className="text-slate-500 mt-2"
          >
            Yönlendiriliyorsunuz...
          </motion.p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen bg-slate-50 items-center justify-center p-6 select-none relative overflow-hidden">
      {/* Background glow effects for premium look */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-agro-accent/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />

      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="w-full max-w-md bg-white/80 backdrop-blur-xl border border-slate-200 rounded-3xl p-8 shadow-2xl relative z-10"
      >
        <div className="flex flex-col items-center text-center space-y-2 mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-agro-800 to-agro-700 border border-slate-200 flex items-center justify-center shadow-lg mb-4">
            <ShieldAlert className="text-slate-600 w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold text-slate-800 tracking-tight">AGRO-KAPAN v3</h1>
          <p className="text-sm text-slate-500">Güvenli Giriş Sistemi</p>
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between text-xs font-mono text-slate-500 bg-slate-100 p-3 rounded-xl border border-slate-200">
             <div className="flex items-center gap-2">
                <Cpu size={14} />
                <span>CİHAZ KİMLİĞİ (HWID):</span>
             </div>
             <span className="text-slate-600 truncate max-w-[120px]">{hwid}</span>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-500 uppercase tracking-wider ml-1 flex items-center gap-2">
              <Lock size={14} /> Kişisel Şifre (PIN)
            </label>
            <input 
              type="password" 
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="••••"
              maxLength={4}
              onKeyDown={(e) => e.key === 'Enter' && handleActivate()}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 font-mono placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-agro-accent/50 transition-all font-bold tracking-[0.5em] text-center text-2xl"
            />
            <p className="text-[10px] text-slate-500 text-center mt-2">Patron: 1923 | Personel: 0000</p>
          </div>

          <button 
            onClick={handleActivate}
            disabled={activating || pin.length < 4}
            className="w-full bg-gradient-to-r from-gray-200 to-white text-black font-semibold rounded-xl py-3 hover:opacity-90 transition-opacity active:scale-[0.98] disabled:opacity-50"
          >
            {activating ? 'Yetki Doğrulanıyor...' : 'Giriş İzni İste'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
