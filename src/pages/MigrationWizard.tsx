import { useState } from 'react';
import toast from 'react-hot-toast';
import { ArrowLeftRight, Key, UploadCloud, CheckCircle, ShieldAlert } from 'lucide-react';
import { motion } from 'framer-motion';

export default function MigrationWizard() {
  const [clientId, setClientId] = useState('');
  const [clientSecret, setClientSecret] = useState('');
  const [isMigrating, setIsMigrating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [completed, setCompleted] = useState(false);

  const handleMigration = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientId || !clientSecret) {
      toast.error('Lütfen API Anahtarlarını eksiksiz girin.');
      return;
    }
    
    setIsMigrating(true);
    setProgress(0);

    // Simulate bulk data pull
    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          clearInterval(interval);
          setCompleted(true);
          setIsMigrating(false);
          toast.success('Veri Aktarımı Başarılı!', { duration: 5000 });
          return 100;
        }
        // Random progress chunks
        return p + Math.floor(Math.random() * 20);
      });
    }, 600);
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto h-full flex flex-col justify-center">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-agro-800 border border-white/5 shadow-2xl mb-4 relative overflow-hidden">
           <ArrowLeftRight size={32} className="text-agro-accent z-10" />
           <div className="absolute inset-0 bg-blue-500/10 backdrop-blur-3xl animate-pulse" />
        </div>
        <h2 className="text-3xl font-bold tracking-tight text-white mb-2">Dış Sistemlerden İçe Aktarım Kapsülü</h2>
        <p className="text-gray-400 text-sm max-w-xl mx-auto">
          Eski sisteminizdeki (Paraşüt, Logo, Zirve vb.) stoklarınızı, cari hesaplarınızı ve finansal geçmişinizi Agro-Kapan sistemine <span className="font-bold text-gray-300">kayıpsız</span> aktarın. Verileriniz asla silinmez, yansıtılır.
        </p>
      </div>

      {!completed ? (
        <form onSubmit={handleMigration} className="bg-agro-900 border border-white/5 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
           {isMigrating && (
             <div className="absolute inset-0 bg-black/80 backdrop-blur-md z-20 flex flex-col items-center justify-center p-8 text-center rounded-3xl">
               <UploadCloud size={48} className="text-emerald-400 animate-bounce mb-6" />
               <h3 className="text-xl font-bold text-white mb-4 tracking-wider">Veriler Aktarılıyor...</h3>
               
               <div className="w-full max-w-md bg-agro-800 rounded-full h-3 mb-2 border border-white/5 overflow-hidden">
                 <motion.div 
                   className="bg-gradient-to-r from-emerald-500 to-agro-accent h-3 rounded-full relative"
                   initial={{ width: '0%' }}
                   animate={{ width: `${progress}%` }}
                   transition={{ duration: 0.2 }}
                 >
                   <div className="absolute inset-0 bg-white/20 animate-pulse" />
                 </motion.div>
               </div>
               
               <div className="flex justify-between w-full max-w-md text-xs font-mono text-gray-400 mt-2">
                 <span>{progress < 30 ? 'Cari Hesaplar' : progress < 70 ? 'Stoklar & Fiyatlar' : 'Geçmiş Faturalar'}</span>
                 <span>%{Math.min(progress, 100)}</span>
               </div>
             </div>
           )}

           <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
             <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                     <Key size={14} /> Dış Sistem (API) Client ID
                  </label>
                  <input 
                    type="password" 
                    value={clientId}
                    onChange={e => setClientId(e.target.value)}
                    placeholder="eyJhb..."
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-agro-accent transition-all font-mono text-sm tracking-widest"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-400 uppercase tracking-wider ml-1 flex items-center gap-2">
                     <ShieldAlert size={14} /> Dış Sistem (API) Client Secret
                  </label>
                  <input 
                    type="password" 
                    value={clientSecret}
                    onChange={e => setClientSecret(e.target.value)}
                    placeholder="••••••••••••••••••••••••"
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-agro-accent transition-all font-mono text-sm tracking-widest"
                  />
                </div>
             </div>

             <div className="bg-agro-800 border border-white/5 rounded-2xl p-6 flex flex-col justify-center">
                <h4 className="text-sm font-bold text-gray-200 mb-2 uppercase tracking-widest">Güvenlik Notu</h4>
                <p className="text-xs text-gray-500 leading-relaxed mb-4">
                   API bilgileriniz yerel Agro-Kapan veri tabanında (AES-256) saklanır, üçüncü partilere iletilmez. Çekilecek veriler yerel diskteki ambarınıza asenkron yazılacaktır.
                </p>
                <div className="flex flex-col gap-2 mt-auto">
                  <div className="flex items-center gap-2 text-xs font-mono text-gray-400"><CheckCircle size={14} className="text-emerald-500"/> Cariler (Müşteriler)</div>
                  <div className="flex items-center gap-2 text-xs font-mono text-gray-400"><CheckCircle size={14} className="text-emerald-500"/> Stoklar ve Maliyetler</div>
                  <div className="flex items-center gap-2 text-xs font-mono text-gray-400"><CheckCircle size={14} className="text-emerald-500"/> Alış / Satış Faturaları</div>
                </div>
             </div>
           </div>

           <div className="mt-8 border-t border-white/5 pt-6 flex justify-end relative z-10">
             <button 
                type="submit"
                disabled={isMigrating}
                className="bg-white hover:bg-gray-100 text-black px-8 py-3 rounded-xl font-bold text-sm tracking-wide shadow-[0_0_20px_rgba(255,255,255,0.1)] active:scale-95 transition-all w-full md:w-auto flex items-center justify-center gap-2"
             >
                <UploadCloud size={18} /> Verileri İçeri Aktar
             </button>
           </div>
        </form>
      ) : (
        <motion.div 
           initial={{ scale: 0.9, opacity: 0 }}
           animate={{ scale: 1, opacity: 1 }}
           className="bg-emerald-900/20 border border-emerald-500/20 rounded-3xl p-10 text-center flex flex-col items-center shadow-[0_0_50px_rgba(16,185,129,0.1)]"
        >
           <CheckCircle size={64} className="text-emerald-400 mb-6 drop-shadow-lg" />
           <h3 className="text-2xl font-bold text-white mb-2 tracking-tight">Göç Tamamlandı!</h3>
           <p className="text-emerald-400/80 mb-8 max-w-md text-sm font-medium">Bütün Müşteri (Cari) kartları, Stok ambar geçmişi ve E-Arşiv dökümleri yerel sunucuya indexlendi.</p>
           
           <button onClick={() => window.location.hash = '#/'} className="bg-emerald-500 text-emerald-950 font-bold px-8 py-3 rounded-xl hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20 active:scale-95">
             Ana Panele Git
           </button>
        </motion.div>
      )}
    </div>
  );
}
