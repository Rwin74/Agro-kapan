import { Link, useLocation } from 'react-router-dom';
import { Settings, LayoutDashboard, DatabaseZap, LogOut, ScanBarcode, Box, Users, History } from 'lucide-react';

const navItems = [
  { path: '/', name: 'Finansal Özet', icon: LayoutDashboard, adminOnly: true },
  { path: '/sales', name: 'Satış & Operasyon', icon: History, adminOnly: true },
  { path: '/pos', name: 'POS Terminali', icon: ScanBarcode },
  { path: '/customers', name: 'Cari Hesaplar', icon: Users },
  { path: '/backoffice', name: 'Arka Ofis (Ambar)', icon: Box },
  { path: '/settings', name: 'Ayarlar & Entegrasyon', icon: Settings, adminOnly: true },
];

export default function Sidebar({ role }: { role: 'admin' | 'cashier' }) {
  const location = useLocation();

  const filteredNav = navItems.filter(item => {
     if (item.adminOnly && role !== 'admin') return false;
     return true;
  });

  return (
    <aside className="w-64 flex flex-col justify-between py-6 px-4 bg-agro-900 border-r border-white/5 shadow-2xl z-20 relative">
      <div>
        <div className="flex items-center gap-3 px-2 mb-10">
          <div className="bg-agro-800 p-2 rounded-xl border border-white/5">
            <DatabaseZap className="text-gray-300 w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-widest text-white">AGRO-KAPAN</h1>
            <p className="text-[10px] text-gray-500 font-mono tracking-widest uppercase mt-0.5">V2 ERP & POS</p>
          </div>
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
                    ? 'bg-agro-800 text-white shadow-lg border border-white/5 font-medium' 
                    : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
                }`}
              >
                <Icon size={18} className={isActive ? 'text-gray-300' : 'text-gray-500'} />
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
        className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors w-full"
      >
        <LogOut size={18} />
        Oturumu Kapat
      </button>
    </aside>
  );
}
