import { Link, useLocation } from 'react-router-dom';
import { Settings, LayoutDashboard, DatabaseZap, LogOut, ScanBarcode, Box, Users, History, X } from 'lucide-react';

const navItems = [
  { path: '/', name: 'Finansal Özet', icon: LayoutDashboard, adminOnly: true },
  { path: '/sales', name: 'Satış & Operasyon', icon: History, adminOnly: true },
  { path: '/pos', name: 'POS Terminali', icon: ScanBarcode },
  { path: '/customers', name: 'Cari Hesaplar', icon: Users },
  { path: '/backoffice', name: 'Arka Ofis (Ambar)', icon: Box },
  { path: '/settings', name: 'Ayarlar & Entegrasyon', icon: Settings, adminOnly: true },
];

export default function Sidebar({ role, isOpen, onClose }: { role: 'admin' | 'cashier', isOpen?: boolean, onClose?: () => void }) {
  const location = useLocation();

  const filteredNav = navItems.filter(item => {
     if (item.adminOnly && role !== 'admin') return false;
     return true;
  });

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-40 md:hidden backdrop-blur-sm transition-opacity"
          onClick={onClose}
        />
      )}

      <aside className={`
        fixed md:static inset-y-0 left-0 z-50
        w-64 flex flex-col justify-between py-6 px-4 bg-white md:border-r border-slate-200 shadow-xl md:shadow-sm
        transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div>
          <div className="flex items-center justify-between mb-10 px-2">
            <div className="flex items-center gap-3">
              <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-sm">
                <DatabaseZap className="text-slate-600 w-6 h-6" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-widest text-slate-800">AGRO-KAPAN</h1>
                <p className="text-[10px] text-slate-500 font-mono tracking-widest uppercase mt-0.5">V2 ERP & POS</p>
              </div>
            </div>
            {onClose && (
              <button 
                onClick={onClose}
                className="md:hidden p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
              >
                <X size={20} />
              </button>
            )}
          </div>

        <nav className="space-y-2">
          {filteredNav.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            
            return (
              <Link 
                key={item.path} 
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive 
                    ? 'bg-white text-slate-800 shadow-sm border border-slate-200 font-bold' 
                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon size={18} className={isActive ? 'text-slate-700' : 'text-slate-400'} />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      <button 
        onClick={() => {
            localStorage.removeItem('agro_session');
            window.location.reload();
        }}
        className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-500 hover:text-red-500 hover:bg-red-50 font-medium transition-colors w-full"
      >
        <LogOut size={18} />
        Oturumu Kapat
      </button>
    </aside>
    </>
  );
}
