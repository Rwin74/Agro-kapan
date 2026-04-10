import { useState } from 'react';
import { CalendarRange, RotateCcw, XCircle, Search, DollarSign, Wallet, CreditCard, Filter } from 'lucide-react';
import toast from 'react-hot-toast';
import { mockSales, type SaleRecord } from '../data/mockSales';

export default function SalesHistory() {
  const [sales, setSales] = useState<SaleRecord[]>(mockSales);
  
  // Filters
  const [dateFilter, setDateFilter] = useState<'today' | 'yesterday' | 'week' | 'custom' | 'all'>('all');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [search, setSearch] = useState('');

  // Handle Return & Cancel
  const handleAction = (id: string, newStatus: 'İptal' | 'İade') => {
    // Ideally we would update mockInventory here to simulate stock reverting.
    // We update the sale status
    setSales(sales.map(s => s.id === id ? { ...s, status: newStatus } : s));
    
    if (newStatus === 'İptal') {
      toast.error('GTS API: Satış İptal Edildi. Cirodan düşüldü, Stok eklendi.', { icon: '🚫' });
    } else {
      toast('Müşteri İade Fişi oluşturuldu. Ürün stoka orijinal SKT bilgisiyle aktarıldı.', { icon: '🔄', style: { background: '#f59e0b', color: '#fff' } });
    }
  };

  // Filtering Logic
  const todayDate = new Date();
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - 7);

  const filteredSales = sales.filter(s => {
    // 1. Search Filter
    const matchSearch = s.productName.toLowerCase().includes(search.toLowerCase()) || 
                        s.barcode.includes(search) || 
                        s.id.toLowerCase().includes(search.toLowerCase()) ||
                        (s.customerName && s.customerName.toLowerCase().includes(search.toLowerCase()));
    if (!matchSearch) return false;

    // 2. Payment Method Filter
    if (paymentFilter !== 'all' && s.paymentMethod !== paymentFilter) {
      if (paymentFilter === 'Kredi Kartı' && !s.paymentMethod.includes('Çekim') && !s.paymentMethod.includes('Taksit')) {
         return false;
      }
      if (paymentFilter !== 'Kredi Kartı' && s.paymentMethod !== paymentFilter) {
         return false;
      }
    }

    // 3. Date Filter
    const sDate = new Date(s.date);
    const sDateOnly = sDate.toISOString().split('T')[0];
    const tDateOnly = todayDate.toISOString().split('T')[0];
    const yDateOnly = yesterdayDate.toISOString().split('T')[0];

    if (dateFilter === 'today' && sDateOnly !== tDateOnly) return false;
    if (dateFilter === 'yesterday' && sDateOnly !== yDateOnly) return false;
    if (dateFilter === 'week' && sDate < weekStart) return false;
    if (dateFilter === 'custom' && customStart && customEnd) {
      if (sDateOnly < customStart || sDateOnly > customEnd) return false;
    }

    return true;
  });

  // Calculations (Only Successful sales add to revenue)
  const successfulSales = filteredSales.filter(s => s.status === 'Başarılı');
  
  const totalRevenue = successfulSales.reduce((acc, s) => acc + s.totalPrice, 0);
  const totalProfit = successfulSales.reduce((acc, s) => acc + s.profit, 0);

  const cashTotal = successfulSales.filter(s => s.paymentMethod === 'Nakit').reduce((acc, s) => acc + s.totalPrice, 0);
  const cardTotal = successfulSales.filter(s => s.paymentMethod.includes('Çekim') || s.paymentMethod.includes('Taksit')).reduce((acc, s) => acc + s.totalPrice, 0);
  const creditTotal = successfulSales.filter(s => s.paymentMethod.includes('Veresiye')).reduce((acc, s) => acc + s.totalPrice, 0);

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Başarılı': return 'text-blue-700 bg-blue-50 border-blue-200';
      case 'İptal': return 'text-red-700 bg-red-50 border-red-200';
      case 'İade': return 'text-orange-700 bg-orange-50 border-orange-200';
      default: return 'text-slate-600 bg-slate-100 border-slate-200';
    }
  };

  const getPaymentColor = (method: string) => {
    if (method.includes('Nakit')) return 'text-blue-600';
    if (method.includes('Taksit') || method.includes('Çekim')) return 'text-blue-400';
    if (method.includes('Veresiye')) return 'text-purple-400';
    return 'text-slate-500';
  };

  return (
    <div className="space-y-6 flex flex-col h-full relative">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-800 mb-1">Satış Geçmişi & Operasyon</h2>
          <p className="text-slate-500 text-sm">Geçmiş satış defteri, fatura iptalleri ve iade yönetimi.</p>
        </div>
      </div>

      {/* FILTER PANEL */}
      <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl shadow-xl flex flex-wrap gap-4 items-end">
        <div>
           <label className="text-xs text-slate-500 uppercase tracking-widest block mb-2 font-bold">Zaman Filtresi</label>
           <div className="flex items-center gap-2 bg-slate-100 border border-slate-200 rounded-xl p-1">
             <CalendarRange size={16} className="text-slate-500 ml-2" />
             <select 
                value={dateFilter} 
                onChange={e => setDateFilter(e.target.value as any)}
                className="bg-transparent text-sm text-slate-800 outline-none cursor-pointer py-1.5 px-2"
             >
                <option value="today" className="bg-white">Bugün</option>
                <option value="yesterday" className="bg-white">Dün</option>
                <option value="week" className="bg-white">Bu Hafta</option>
                <option value="all" className="bg-white">Tümü</option>
                <option value="custom" className="bg-white">Özel Tarih Aralığı...</option>
             </select>
           </div>
        </div>

        {dateFilter === 'custom' && (
          <div className="flex items-center gap-2 animate-in slide-in-from-left-2">
            <input type="date" value={customStart} onChange={e => setCustomStart(e.target.value)} className="bg-white border border-slate-200 p-2 text-slate-800 rounded-xl text-sm outline-none focus:border-blue-500/50" />
            <span className="text-slate-500">-</span>
            <input type="date" value={customEnd} onChange={e => setCustomEnd(e.target.value)} className="bg-white border border-slate-200 p-2 text-slate-800 rounded-xl text-sm outline-none focus:border-blue-500/50" />
          </div>
        )}

        <div className="w-px h-8 bg-slate-200 hidden md:block mx-2"></div>

        <div>
           <label className="text-xs text-slate-500 uppercase tracking-widest block mb-2 font-bold">Arama Cebi</label>
           <div className="relative">
             <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
             <input type="text" placeholder="Fatura, Ürün, Müşteri" value={search} onChange={e => setSearch(e.target.value)} className="bg-white border border-slate-200 pl-9 pr-4 py-1.5 rounded-xl text-sm text-slate-800 outline-none focus:border-blue-500/50 w-64" />
           </div>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
         <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 shadow-lg relative overflow-hidden">
            <p className="text-slate-500 text-[10px] font-bold tracking-widest uppercase mb-1 flex items-center gap-2"><DollarSign size={14}/> Toplam Net Ciro</p>
            <h3 className="text-2xl font-black text-slate-800">{totalRevenue.toLocaleString('tr-TR')} <span className="text-sm font-medium text-slate-500">₺</span></h3>
         </div>
         <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 shadow-lg relative overflow-hidden group">
            <div className="absolute inset-0 bg-blue-700/5 group-hover:bg-blue-700/10 transition-colors pointer-events-none" />
            <p className="text-blue-700/80 text-[10px] font-bold tracking-widest uppercase mb-1">Toplam Net Kâr (Göstermelik)</p>
            <h3 className="text-2xl font-black text-blue-600">{totalProfit.toLocaleString('tr-TR')} <span className="text-sm font-medium text-blue-700/50">₺</span></h3>
         </div>
         <div className="bg-slate-50 border border-slate-200 border-b-blue-500/30 rounded-2xl p-5 shadow-lg">
            <p className="text-blue-400/80 text-[10px] font-bold tracking-widest uppercase mb-1 flex items-center gap-2"><CreditCard size={14}/> Toplam Kredi Kartı</p>
            <h3 className="text-2xl font-black text-blue-400">{cardTotal.toLocaleString('tr-TR')} <span className="text-sm font-medium text-blue-500/50">₺</span></h3>
         </div>
         <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 shadow-lg flex flex-col justify-center">
             <div className="flex justify-between items-center text-sm mb-2 border-b border-slate-200 pb-2">
                 <span className="text-slate-500 flex items-center gap-2"><Wallet size={14} className="text-blue-600"/> Nakit Bakiye</span>
                 <span className="font-bold text-slate-800">{cashTotal.toLocaleString('tr-TR')} ₺</span>
             </div>
             <div className="flex justify-between items-center text-sm">
                 <span className="text-slate-500 flex items-center gap-2"><Filter size={14} className="text-purple-400"/> Yazılan Veresiye</span>
                 <span className="font-bold text-slate-800">{creditTotal.toLocaleString('tr-TR')} ₺</span>
             </div>
         </div>
      </div>

      {/* DATA TABLE */}
      <div className="bg-slate-50 rounded-2xl border border-slate-200 shadow-xl flex-1 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex gap-4 items-center bg-slate-100 justify-between">
           <h3 className="font-bold text-slate-800 text-sm">Genel Satış Defteri</h3>
           <div className="flex items-center gap-2">
              <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Ödeme Tipi Filtresi:</span>
              <select value={paymentFilter} onChange={e => setPaymentFilter(e.target.value)} className="bg-white border border-slate-200 px-2 py-1 rounded text-xs text-slate-800 outline-none">
                 <option value="all">Hepsi İçinde</option>
                 <option value="Nakit">Sadece Nakit</option>
                 <option value="Kredi Kartı">Sadece Kredi Kartları</option>
                 <option value="Veresiye (Harman)">Sadece Veresiye</option>
              </select>
           </div>
        </div>
        <div className="flex-1 overflow-x-auto">
          <table className="w-full text-left whitespace-nowrap min-w-max">
            <thead className="sticky top-0 bg-white border-b border-slate-200 shadow-sm z-10">
              <tr className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                <th className="px-6 py-4">Tarih/Saat</th>
                <th className="px-6 py-4">Fatura No (ID)</th>
                <th className="px-6 py-4">Ürün Bilgisi</th>
                <th className="px-6 py-4 text-center">Adet</th>
                <th className="px-6 py-4 text-right">Tutar</th>
                <th className="px-6 py-4 text-center">Ödeme Şekli</th>
                <th className="px-6 py-4 text-center">Durum</th>
                <th className="px-6 py-4 text-right">İşlemler (Kalkan)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSales.map((sale) => (
                <tr key={sale.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4 text-xs font-mono text-slate-500">
                     {new Date(sale.date).toLocaleDateString('tr-TR')} <span className="text-slate-500">{new Date(sale.date).toLocaleTimeString('tr-TR', {hour: '2-digit', minute:'2-digit'})}</span>
                  </td>
                  <td className="px-6 py-4 font-mono text-sm text-slate-600">{sale.id}</td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className={`text-sm font-semibold text-slate-800 ${sale.status !== 'Başarılı' ? 'line-through opacity-50' : ''}`}>{sale.productName}</span>
                      <span className="text-[10px] text-slate-500 font-mono tracking-wider">{sale.barcode}</span>
                      {sale.customerName && <span className="text-[10px] text-purple-400 font-bold mt-1 bg-purple-500/10 w-fit px-1 rounded uppercase">Cari: {sale.customerName}</span>}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center font-mono text-sm">{sale.qty}</td>
                  <td className="px-6 py-4 text-right font-mono text-sm text-slate-800 font-bold">{sale.totalPrice.toLocaleString('tr-TR')} ₺</td>
                  <td className="px-6 py-4 text-center text-xs font-bold uppercase tracking-widest">
                     <span className={getPaymentColor(sale.paymentMethod)}>{sale.paymentMethod}</span>
                  </td>
                  <td className="px-6 py-4 text-center">
                     <span className={`inline-block px-2 py-0.5 rounded border text-[10px] font-bold tracking-widest uppercase ${getStatusColor(sale.status)}`}>
                        {sale.status}
                     </span>
                  </td>
                  <td className="px-6 py-4">
                     <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {sale.status === 'Başarılı' && (
                           <>
                             <button 
                               onClick={() => handleAction(sale.id, 'İptal')}
                               className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-md text-xs font-bold flex items-center gap-1 transition-colors"
                               title="İşlemi İptal Et"
                             >
                                <XCircle size={14} /> İptal
                             </button>
                             <button 
                               onClick={() => handleAction(sale.id, 'İade')}
                               className="px-3 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 rounded-md text-xs font-bold flex items-center gap-1 transition-colors"
                               title="İade Fişi Kes"
                             >
                                <RotateCcw size={14} /> İade Al
                             </button>
                           </>
                        )}
                     </div>
                  </td>
                </tr>
              ))}
              {filteredSales.length === 0 && (
                 <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-500">Seçili filtrelere uygun veri bulunamadı.</td>
                 </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
