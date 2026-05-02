import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useState } from 'react';

// Components
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';

// Pages
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import Settings from '@/pages/Settings';
import PosTerminal from '@/pages/PosTerminal';
import Backoffice from '@/pages/Backoffice';
import MigrationWizard from '@/pages/MigrationWizard';
import Customers from '@/pages/Customers';
import SalesHistory from '@/pages/SalesHistory';

function MainLayout({ role }: { role: 'admin' | 'cashier' }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden text-slate-800 font-sans">
      <Sidebar role={role} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col h-full bg-white md:rounded-l-3xl shadow-2xl overflow-hidden md:border-l border-slate-200 relative w-full">
        <Header onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 scroll-smooth">
          <Routes>
             {role === 'admin' && <Route path="/" element={<Dashboard />} />}
             <Route path="/pos" element={<PosTerminal />} />
             <Route path="/customers" element={<Customers />} />
             <Route path="/backoffice" element={<Backoffice role={role} />} />
             {role === 'admin' && <Route path="/sales" element={<SalesHistory />} />}
             {role === 'admin' && <Route path="/migration" element={<MigrationWizard />} />}
             {role === 'admin' && <Route path="/settings" element={<Settings />} />}
             <Route path="*" element={<Navigate to={role === 'admin' ? '/' : '/pos'} replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => !!localStorage.getItem('agro_session'));
  const [userRole, setUserRole] = useState<'admin' | 'cashier'>(() => {
    const saved = localStorage.getItem('agro_session');
    if (saved) return JSON.parse(saved).role;
    return 'cashier';
  });

  const handleLogin = (role: 'admin' | 'cashier') => {
    setIsAuthenticated(true);
    setUserRole(role);
  };

  return (
    <>
      <Toaster 
        position="bottom-right" 
        toastOptions={{
          style: {
            background: '#141414',
            color: '#fff',
            border: '1px solid #262626'
          }
        }} 
      />
      <Routes>
        <Route 
          path="/login" 
          element={isAuthenticated ? <Navigate to={userRole === 'admin' ? '/' : '/pos'} replace /> : <Login onLogin={handleLogin} />} 
        />
        <Route 
          path="/*" 
          element={isAuthenticated && userRole ? <MainLayout role={userRole} /> : <Navigate to="/login" replace />} 
        />
      </Routes>
    </>
  );
}

export default App;
