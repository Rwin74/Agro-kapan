import { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, AlertTriangle, ArrowRight, Wallet, CalendarRange, Download, FileText } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import toast from 'react-hot-toast';
import { mockInventory, type ProductDetail } from '../data/mockInventory';

const allMonthlyData = [
  { month: 'Oca', ciro: 125000, netKar: 35000 },
  { month: 'Şub', ciro: 142000, netKar: 42000 },
  { month: 'Mar', ciro: 180000, netKar: 58000 },
  { month: 'Nis', ciro: 210000, netKar: 72000 },
  { month: 'May', ciro: 250000, netKar: 85000 },
  { month: 'Haz', ciro: 190000, netKar: 60000 },
];

const weeklyData = [
  { day: 'Pzt', satis: 120 },
  { day: 'Sal', satis: 145 },
  { day: 'Çar', satis: 90 },
  { day: 'Per', satis: 210 },
  { day: 'Cum', satis: 270 },
  { day: 'Cmt', satis: 310 },
  { day: 'Paz', satis: 80 },
];

export default function Dashboard() {
  const [dateFilter, setDateFilter] = useState('6A'); // 6A: 6 Aylık, 3A: 3 Aylık, 1A: 1 Aylık
  const [expiringProducts, setExpiringProducts] = useState<(ProductDetail & { daysLeft: number })[]>([]);

  // Cron-Job Simulation on Mount for SKT check
  useEffect(() => {
    const today = new Date();
    // In production this would be fetched from server backend with a daily cron job.
    // We simulate it here by searching mockInventory on dashboard load.
    const expiring = mockInventory.filter(p => {
      if (!p.expirationDate || p.stock <= 0) return false;
      const expDate = new Date(p.expirationDate);
      const diffTime = expDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays <= 30;
    }).map(p => {
      const pbDate = new Date(p.expirationDate!);
      const diffD = Math.ceil((pbDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      return { ...p, daysLeft: diffD };
    });
    setExpiringProducts(expiring);
  }, []);

  const monthlyData = dateFilter === '6A' ? allMonthlyData
    : dateFilter === '3A' ? allMonthlyData.slice(3)
      : allMonthlyData.slice(5);

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('AGRO-KAPAN Z-Raporu', 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Tarih: ${new Date().toLocaleDateString('tr-TR')} | Yönetici`, 14, 30);

    const tableColumn = ["Ay", "Ciro (TL)", "Net Kar (TL)"];
    const tableRows = allMonthlyData.map(d => [d.month, `${d.ciro.toLocaleString()}`, `${d.netKar.toLocaleString()}`]);

    // @ts-expect-error - jspdf-autotable extends jsPDF but types are sometimes incomplete
    doc.autoTable({
      head: [tableColumn],
      body: tableRows,
      startY: 40,
      theme: 'grid',
      headStyles: { fillColor: [16, 185, 129] }
    });

    const finalY = (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || 40;
    doc.text(`Genel Toplam Ciro: ${allMonthlyData.reduce((a, b) => a + b.ciro, 0).toLocaleString()} TL`, 14, finalY + 10);

    doc.save(`Z_Raporu_${new Date().getTime()}.pdf`);
    toast.success('Z-Raporu PDF olarak indirildi.', { icon: '📄' });
  };

  const handleExportExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(allMonthlyData.map(d => ({
      'Dönem': d.month,
      'Brüt Ciro (₺)': d.ciro,
      'Net Kâr (₺)': d.netKar
    })));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Finansal Ozet");

    // Auto-size columns roughly
    worksheet['!cols'] = [{ wch: 15 }, { wch: 20 }, { wch: 20 }];

    XLSX.writeFile(workbook, `Finansal_Rapor_${new Date().getTime()}.xlsx`);
    toast.success('Excel Excel formatında dışa aktarıldı.', { icon: '📊' });
  };

  return (
    <div className="space-y-6">
      {/* HEADER & CONTROLS */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-50 border border-slate-200 p-4 rounded-2xl shadow-xl">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-800 mb-1">Finansal Özet Paneli</h2>
          <p className="text-slate-500 text-sm">Satış, Ciro ve Kârlılığınızı tek bir noktadan analiz edin.</p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {/* DATE PICKER */}
          <div className="flex items-center gap-2 bg-slate-100 border border-slate-200 rounded-xl p-1">
            <CalendarRange size={16} className="text-slate-500 ml-2" />
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="bg-transparent text-sm text-slate-800 outline-none cursor-pointer pr-4 py-1.5"
            >
              <option value="1A" className="bg-white">Son 1 Ay</option>
              <option value="3A" className="bg-white">Son 3 Ay</option>
              <option value="6A" className="bg-white">Son 6 Ay (Tam)</option>
            </select>
          </div>

          <div className="h-6 w-px bg-white/10 hidden md:block"></div>

          {/* Z-RAPORU EXPORTS */}
          <button
            onClick={handleExportPDF}
            className="bg-red-500/10 hover:bg-red-500/20 text-red-400 px-4 py-2 rounded-xl text-sm font-bold border border-red-500/20 transition-colors flex items-center gap-2 shadow-[0_0_15px_rgba(239,68,68,0.1)]"
          >
            <FileText size={16} /> PDF Z-Raporu
          </button>
          <button
            onClick={handleExportExcel}
            className="bg-blue-700/10 hover:bg-blue-700/20 text-blue-600 px-4 py-2 rounded-xl text-sm font-bold border border-blue-700/20 transition-colors flex items-center gap-2 shadow-[0_0_15px_rgba(16,185,129,0.1)]"
          >
            <Download size={16} /> Excel İndir
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 shadow-xl relative overflow-hidden group">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-slate-500 text-xs font-mono uppercase tracking-widest">GÜNLÜK NET KÂR</p>
              <h3 className="text-3xl font-bold text-slate-800 mt-1">12,450 <span className="text-sm font-medium text-slate-500">₺</span></h3>
            </div>
            <div className="p-3 bg-blue-700/10 rounded-xl border border-blue-700/20 group-hover:bg-blue-700/20 transition-colors">
              <TrendingUp className="text-blue-600 w-5 h-5 group-hover:text-blue-300 transition-colors" />
            </div>
          </div>
          <p className="text-xs text-blue-600/80 font-bold">+18% (Alış-Satış Marjından)</p>
          <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-blue-700/5 rounded-full blur-3xl pointer-events-none" />
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 shadow-xl relative overflow-hidden group">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-slate-500 text-xs font-mono uppercase tracking-widest">AYLIK CİRO</p>
              <h3 className="text-3xl font-bold text-slate-800 mt-1">245,000 <span className="text-sm font-medium text-slate-500">₺</span></h3>
            </div>
            <div className="p-3 bg-white/5 rounded-xl border border-slate-200 group-hover:bg-white/10 transition-colors">
              <Wallet className="text-slate-500 w-5 h-5 group-hover:text-slate-800 transition-colors" />
            </div>
          </div>
          <p className="text-xs text-slate-500 font-medium">Satış Toplamı (KDV Dahil)</p>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 shadow-xl relative overflow-hidden">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-slate-500 text-xs font-mono uppercase tracking-widest">GTS HAZIR BEKLEYEN</p>
              <h3 className="text-3xl font-bold text-slate-800 mt-1">14 <span className="text-sm font-medium text-slate-500">Fatura</span></h3>
            </div>
            <div className="p-3 bg-white/5 rounded-xl border border-slate-200">
              <BarChart3 className="text-slate-500 w-5 h-5" />
            </div>
          </div>
          <p className="text-xs text-amber-500 font-medium animate-pulse">Servis yavaş. Devam ediliyor.</p>
        </div>

        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-6 shadow-[0_0_30px_rgba(239,68,68,0.05)] relative overflow-hidden group cursor-pointer hover:bg-red-500/20 transition-all">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-red-400/80 text-xs font-mono uppercase tracking-widest">KRİTİK STOK ALARMI</p>
              <h3 className="text-3xl font-bold text-red-500 mt-1">3 <span className="text-sm font-medium text-red-400/50">Ürün</span></h3>
            </div>
            <div className="p-3 bg-red-500/20 rounded-xl border border-red-500/30">
              <AlertTriangle className="text-red-500 w-5 h-5" />
            </div>
          </div>
          <p className="text-xs text-red-400/80 font-semibold flex items-center gap-1">Eksiğe Düşüldü <ArrowRight size={12} /></p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-6">

        {/* Net Profit Chart */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl shadow-xl overflow-hidden p-6 flex flex-col h-[400px]">
          <div className="mb-6">
            <h3 className="text-lg font-bold text-slate-800 tracking-wide">Büyüme ve Kâr Marjı</h3>
            <p className="text-xs text-slate-500 font-medium">Alış ve Satış fiyatları baz alınarak elde edilen Brüt Ciro ve Net Kâr grafiği.</p>
          </div>

          <div className="flex-1 w-full min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCiro" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorKar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#525252" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#525252" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `${v / 1000}k`} />
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#141414', borderColor: '#262626', borderRadius: '12px', color: '#fff' }}
                  itemStyle={{ color: '#e5e7eb', fontSize: '13px', fontWeight: 'bold' }}
                />
                <Legend verticalAlign="top" height={36} iconType="circle" />
                <Area type="monotone" dataKey="ciro" name="Brüt Ciro (₺)" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorCiro)" />
                <Area type="monotone" dataKey="netKar" name="Net Kâr (₺)" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorKar)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weekly Sales Bar Chart */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl shadow-xl overflow-hidden p-6 flex flex-col h-[400px]">
          <div className="mb-6">
            <h3 className="text-lg font-bold text-slate-800 tracking-wide">Haftalık Satış Hacmi (POS)</h3>
            <p className="text-xs text-slate-500 font-medium">POS Terminali üzerinden kesilen fiili fatura adetleri.</p>
          </div>

          <div className="flex-1 w-full min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
                <XAxis dataKey="day" stroke="#525252" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#525252" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  cursor={{ fill: '#1e1e1e' }}
                  contentStyle={{ backgroundColor: '#141414', borderColor: '#262626', borderRadius: '12px', color: '#fff' }}
                />
                <Bar dataKey="satis" name="Fişkesme Adedi" fill="#10b981" radius={[6, 6, 0, 0]} barSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* CRON JOB / SKT WARNING BANNER */}
      {expiringProducts.length > 0 && (
        <div className="mt-6 bg-red-50 border border-red-500/20 rounded-xl p-4 xl:p-5">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={18} className="text-red-400" />
            <h3 className="text-sm font-bold text-red-400 uppercase tracking-widest">S.K.T. Kritik Eşik Uyarısı</h3>
            <span className="bg-red-500/10 text-red-400 text-xs font-bold px-2 py-0.5 rounded-full border border-red-500/20">{expiringProducts.length} Ürün</span>
          </div>

          <div className="bg-slate-100 rounded-lg overflow-hidden border border-slate-200">
            <table className="w-full text-left text-sm">
              <tbody className="divide-y divide-white/5">
                {expiringProducts.map(ep => (
                  <tr key={ep.id} className="hover:bg-red-500/[0.02] transition-colors">
                    <td className="py-3 px-4 font-semibold text-slate-800">
                      {ep.name}
                      {ep.lotNumber && <span className="text-[11px] text-slate-500 font-mono ml-3 uppercase tracking-wider py-0.5 px-1.5 bg-white/5 rounded">LOT: {ep.lotNumber}</span>}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {ep.daysLeft < 0 ? (
                        <span className="text-red-400 font-bold bg-red-500/10 px-2 py-1 rounded border border-red-500/20 text-[11px] tracking-wide">TARİHİ GEÇTİ LÜTFEN İMHA EDİN</span>
                      ) : (
                        <span className="text-amber-400 font-medium bg-amber-500/10 px-2 py-1 rounded border border-amber-500/20 text-[11px] tracking-wide">{ep.daysLeft} GÜN KALDI HIZLI ERİTİN</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
