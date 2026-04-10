import { useState } from 'react';
import { Search, Plus, AlertCircle, Phone, User as UserIcon, CalendarDays, Wallet, Building2, CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';

import { mockCustomers } from '../data/mockCustomers';
import type { CustomerDetail } from '../data/mockCustomers';
import { mockSuppliers, type SupplierDetail } from '../data/mockSuppliers';

export default function Customers() {
   const [activeTab, setActiveTab] = useState<'customers' | 'suppliers'>('customers');

   const [customers, setCustomers] = useState<CustomerDetail[]>(mockCustomers);
   const [suppliers, setSuppliers] = useState<SupplierDetail[]>(mockSuppliers);
   const [search, setSearch] = useState('');

   // Add Customer Modal
   const [isAddModalOpen, setAddModalOpen] = useState(false);
   const [newCari, setNewCari] = useState({ name: '', phone: '', tcKey: '', riskLimit: 20000 });

   // Supplier Payment Modal
   const [isPaymentModalOpen, setPaymentModalOpen] = useState(false);
   const [selectedSupplier, setSelectedSupplier] = useState<SupplierDetail | null>(null);
   const [paymentAmount, setPaymentAmount] = useState<number | ''>('');

   const filteredCustomers = customers.filter(c =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.tcKey.includes(search) ||
      c.phone.includes(search)
   );

   const filteredSuppliers = suppliers.filter(s =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.taxNumber.includes(search) ||
      s.contact.includes(search)
   );

   const handleAddSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newCari.name || !newCari.tcKey) {
         toast.error('Ad Soyad ve T.C. Kimlik zorunludur.');
         return;
      }
      const fresh: CustomerDetail = {
         id: Math.random().toString(),
         name: newCari.name,
         phone: newCari.phone,
         tcKey: newCari.tcKey,
         debt: 0,
         riskLimit: Number(newCari.riskLimit),
         lastVisit: 'Bugün'
      };
      setCustomers([fresh, ...customers]);
      toast.success(`${newCari.name} cari hesabı başarıyla açıldı.`);
      setAddModalOpen(false);
      setNewCari({ name: '', phone: '', tcKey: '', riskLimit: 20000 });
   };

   const handlePaymentSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedSupplier || !paymentAmount || paymentAmount <= 0) {
         toast.error('Geçerli bir tutar girin.');
         return;
      }
      const amount = Number(paymentAmount);

      setSuppliers(suppliers.map(s => {
         if (s.id === selectedSupplier.id) {
            const newDebt = Math.max(0, s.debt - amount);
            return { ...s, debt: newDebt, lastOperation: 'Bugün' };
         }
         return s;
      }));

      toast.success(`${selectedSupplier.name} firmasına ${amount.toLocaleString('tr-TR')} ₺ ödeme çıkışı yapıldı.`, {
         icon: '🏛️'
      });
      setPaymentModalOpen(false);
      setSelectedSupplier(null);
      setPaymentAmount('');
   };

   return (
      <div className="space-y-6 flex flex-col h-full relative">
         <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
               <h2 className="text-2xl font-bold tracking-tight text-slate-800 mb-1">Cari Hesaplar & B2B</h2>
               <p className="text-slate-500 text-sm">Müşteri alacakları ve Tedarikçi (Fabrika) borç yönetimi.</p>
            </div>
            {activeTab === 'customers' && (
               <button
                  onClick={() => setAddModalOpen(true)}
                  className="bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-md shadow-blue-700/20 hover:bg-blue-800 transition-colors flex items-center gap-2"
               >
                  <Plus size={16} /> Yeni Cari (Çiftçi) Ekle
               </button>
            )}
         </div>

         {/* Tabs */}
         <div className="flex gap-2 p-1 bg-slate-100 w-max rounded-xl border border-slate-200">
            <button
               onClick={() => setActiveTab('customers')}
               className={`px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition-all ${activeTab === 'customers' ? 'bg-white text-blue-700 shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'}`}
            >
               <UserIcon size={16} />
               Müşteri Carileri
            </button>
            <button
               onClick={() => setActiveTab('suppliers')}
               className={`px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition-all ${activeTab === 'suppliers' ? 'bg-white text-blue-700 shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'}`}
            >
               <Building2 size={16} />
               Toptancı Carileri (Fabrikalar)
            </button>
         </div>

         <div className="bg-slate-50 rounded-2xl border border-slate-200 shadow-xl flex-1 flex flex-col overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex gap-4 items-center bg-slate-100">
               <div className="relative flex-1 max-w-sm">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                     type="text"
                     placeholder={activeTab === 'customers' ? 'İsim, Telefon veya T.C. Ara' : 'Fabrika, VKN veya Telefon Ara'}
                     value={search}
                     onChange={(e) => setSearch(e.target.value)}
                     className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-sm text-slate-800 placeholder-gray-500 focus:outline-none focus:ring-1 transition-all focus:ring-blue-500"
                  />
               </div>

               {activeTab === 'customers' && (
                  <div className="text-xs text-slate-500 flex items-center gap-4 ml-auto">
                     <span className="flex items-center gap-1.5"><Wallet size={14} className="text-red-400" /> Harman İçerideki Para: <strong>100,400 ₺</strong></span>
                  </div>
               )}
               {activeTab === 'suppliers' && (
                  <div className="text-xs text-slate-500 flex items-center gap-4 ml-auto">
                     <span className="flex items-center gap-1.5 border border-red-500/20 bg-red-500/10 text-red-400 px-3 py-1 rounded-lg">
                        <AlertCircle size={14} /> Toplam Borcumuz: <strong>{suppliers.reduce((sum, s) => sum + s.debt, 0).toLocaleString('tr-TR')} ₺</strong>
                     </span>
                  </div>
               )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6 overflow-y-auto">
               {activeTab === 'customers' ? (
                  filteredCustomers.map(c => {
                     const isRiskExceeded = c.debt >= c.riskLimit;
                     const riskRatio = c.riskLimit > 0 ? (c.debt / c.riskLimit) * 100 : 0;

                     return (
                        <div key={c.id} className={`bg-white rounded-2xl border ${isRiskExceeded ? 'border-red-500/50 shadow-[0_0_30px_rgba(239,68,68,0.1)]' : 'border-slate-200'} p-5 flex flex-col hover:bg-slate-50 transition-colors relative overflow-hidden group`}>

                           {isRiskExceeded && (
                              <div className="absolute top-0 right-0 bg-red-500 text-slate-800 text-[9px] font-bold px-3 py-1 rounded-bl-lg uppercase tracking-widest flex items-center gap-1 shadow-lg">
                                 <AlertCircle size={10} /> Risk Aşımı
                              </div>
                           )}

                           <div className="flex items-start gap-4 mb-4">
                              <div className={`w-12 h-12 rounded-full flex items-center justify-center border ${isRiskExceeded ? 'bg-red-50 border-red-100 text-red-500' : 'bg-blue-50 border-blue-100 text-blue-600'}`}>
                                 <UserIcon size={20} />
                              </div>
                              <div>
                                 <h4 className="font-bold text-slate-800 text-lg tracking-tight">{c.name}</h4>
                                 <p className="text-xs font-mono text-slate-500">{c.tcKey}</p>
                              </div>
                           </div>

                           <div className="grid grid-cols-2 gap-2 mb-6">
                              <div className="bg-slate-100 rounded-lg p-2 border border-slate-200">
                                 <p className="text-[10px] text-slate-500 uppercase tracking-widest flex items-center gap-1"><Phone size={10} /> Telefon</p>
                                 <p className="text-sm font-medium text-slate-600">{c.phone}</p>
                              </div>
                              <div className="bg-slate-100 rounded-lg p-2 border border-slate-200">
                                 <p className="text-[10px] text-slate-500 uppercase tracking-widest flex items-center gap-1"><CalendarDays size={10} /> Son Ziyaret</p>
                                 <p className="text-sm font-medium text-slate-600">{c.lastVisit}</p>
                              </div>
                           </div>

                           <div className="mt-auto">
                              <div className="flex justify-between items-end mb-1">
                                 <p className="text-xs font-medium text-slate-500">Harman Vadeli Borç</p>
                                 <p className={`text-xl font-bold font-mono ${isRiskExceeded ? 'text-red-400' : 'text-blue-600'}`}>{c.debt.toLocaleString('tr-TR')} ₺</p>
                              </div>

                              <div className="w-full bg-slate-100 rounded-full h-1.5 border border-slate-200 overflow-hidden">
                                 <div className={`h-1.5 rounded-full ${isRiskExceeded ? 'bg-red-500' : 'bg-blue-600'}`} style={{ width: `${Math.min(riskRatio, 100)}%` }}></div>
                              </div>
                              <p className="text-[10px] text-slate-500 text-right mt-1">Limit: {c.riskLimit.toLocaleString('tr-TR')} ₺</p>
                           </div>
                        </div>
                     )
                  })
               ) : (
                  filteredSuppliers.map(s => (
                     <div key={s.id} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col hover:bg-slate-50 transition-colors relative overflow-hidden group">
                        <div className="flex items-start gap-4 mb-4">
                           <div className="w-12 h-12 rounded-full flex items-center justify-center border bg-blue-50 border-blue-100 text-blue-600">
                              <Building2 size={20} />
                           </div>
                           <div className="flex-1">
                              <h4 className="font-bold text-slate-800 text-lg tracking-tight">{s.name}</h4>
                              <p className="text-xs font-mono text-slate-500">{s.taxNumber}</p>
                           </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 mb-6">
                           <div className="bg-slate-100 rounded-lg p-2 border border-slate-200">
                              <p className="text-[10px] text-slate-500 uppercase tracking-widest flex items-center gap-1"><Phone size={10} /> İletişim</p>
                              <p className="text-sm font-medium text-slate-600">{s.contact}</p>
                           </div>
                           <div className="bg-slate-100 rounded-lg p-2 border border-slate-200">
                              <p className="text-[10px] text-slate-500 uppercase tracking-widest flex items-center gap-1"><CalendarDays size={10} /> Son İşlem</p>
                              <p className="text-sm font-medium text-slate-600">{s.lastOperation}</p>
                           </div>
                        </div>

                        <div className="mt-auto space-y-4">
                           <div className="flex justify-between items-end border-b border-slate-200 pb-3">
                              <p className="text-xs font-medium text-slate-500">Firmaya Kalan Borcumuz</p>
                              <p className={`text-xl font-bold font-mono ${s.debt > 0 ? 'text-red-400' : 'text-blue-600'}`}>{s.debt.toLocaleString('tr-TR')} ₺</p>
                           </div>

                           <button
                              onClick={() => { setSelectedSupplier(s); setPaymentModalOpen(true); }}
                              className="w-full bg-white hover:bg-slate-50 text-slate-800 font-medium py-2.5 rounded-xl border border-slate-200 transition-colors flex items-center justify-center gap-2"
                           >
                              <CreditCard size={18} /> Tedarikçiye Ödeme Yap
                           </button>
                        </div>
                     </div>
                  ))
               )}
            </div>
         </div>

         {/* Add Cari Modal */}
         {isAddModalOpen && (
            <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4">
               <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setAddModalOpen(false)}></div>
               <div className="relative max-w-md w-full bg-slate-50 border border-slate-200 rounded-3xl p-6 shadow-2xl">
                  <h3 className="text-xl font-bold text-blue-700 mb-2 flex items-center gap-2"><UserIcon /> Yeni Cari (Çiftçi) Tanımla</h3>
                  <p className="text-sm text-slate-500 mb-6">Müşteriyi sisteme ekleyip POS üzerinden parçalı (veresiye) tahsilat yapabilirsiniz.</p>

                  <form onSubmit={handleAddSubmit} className="space-y-4">
                     <div>
                        <label className="text-xs text-slate-500 uppercase tracking-widest block mb-1">Ad Soyad / Unvan</label>
                        <input type="text" value={newCari.name} onChange={e => setNewCari({ ...newCari, name: e.target.value })} className="w-full bg-white border border-slate-200 p-3 rounded-xl text-slate-800 outline-none focus:border-blue-500/50" required placeholder="Hasan Yılmaz" />
                     </div>

                     <div className="grid grid-cols-2 gap-4">
                        <div>
                           <label className="text-xs text-slate-500 uppercase tracking-widest block mb-1">T.C. Kimlik / VKN</label>
                           <input type="text" value={newCari.tcKey} onChange={e => setNewCari({ ...newCari, tcKey: e.target.value })} className="w-full bg-white border border-slate-200 p-3 rounded-xl text-slate-800 font-mono outline-none focus:border-blue-500/50" required placeholder="112233..." />
                        </div>
                        <div>
                           <label className="text-xs text-slate-500 uppercase tracking-widest block mb-1">Telefon</label>
                           <input type="text" value={newCari.phone} onChange={e => setNewCari({ ...newCari, phone: e.target.value })} className="w-full bg-white border border-slate-200 p-3 rounded-xl text-slate-800 outline-none focus:border-blue-500/50" required placeholder="05..." />
                        </div>
                     </div>

                     <div>
                        <label className="text-xs text-slate-500 uppercase tracking-widest block mb-1">Açık Hesap Limiti (₺)</label>
                        <input type="number" value={newCari.riskLimit} min="0" onChange={e => setNewCari({ ...newCari, riskLimit: Number(e.target.value) })} className="w-full bg-white border border-slate-200 p-3 rounded-xl text-slate-800 font-mono font-bold text-blue-700 outline-none focus:border-blue-500/50" required />
                        <p className="text-[10px] text-slate-500 mt-1">Harman zamanı bu limit aşılırsa satış bloke edilir.</p>
                     </div>

                     <div className="flex gap-3 pt-4 border-t border-slate-200 mt-4">
                        <button type="button" onClick={() => setAddModalOpen(false)} className="flex-1 px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl transition-colors font-medium">Vazgeç</button>
                        <button type="submit" className="flex-1 px-4 py-3 bg-blue-700 hover:bg-blue-800 text-white rounded-xl transition-colors font-bold shadow-md shadow-blue-700/20 active:scale-95">Kaydet</button>
                     </div>
                  </form>
               </div>
            </div>
         )}

         {/* Payment Supplier Modal */}
         {isPaymentModalOpen && selectedSupplier && (
            <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4">
               <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setPaymentModalOpen(false)}></div>
               <div className="relative max-w-sm w-full bg-slate-50 border border-slate-200 rounded-3xl p-6 shadow-2xl">
                  <h3 className="text-xl font-bold text-blue-700 mb-2 flex items-center gap-2"><CreditCard /> Fabrikaya Ödeme</h3>
                  <p className="text-sm text-slate-500 mb-6 font-mono text-xs"><strong className="text-slate-800 text-sm font-sans">{selectedSupplier.name}</strong> firmasına ödeme çıkışı.</p>

                  <form onSubmit={handlePaymentSubmit} className="space-y-4">
                     <div>
                        <label className="text-xs text-slate-500 uppercase tracking-widest block mb-1">Mevcut Borç (₺)</label>
                        <p className="text-xl font-mono text-red-400 font-bold mb-4">{selectedSupplier.debt.toLocaleString('tr-TR')} ₺</p>

                        <label className="text-xs text-slate-500 uppercase tracking-widest block mb-1">Gönderilen Tutar (₺)</label>
                        <input
                           type="number"
                           value={paymentAmount}
                           onChange={e => setPaymentAmount(Number(e.target.value))}
                           className="w-full bg-white border border-slate-200 p-3 rounded-xl text-slate-800 font-mono font-bold text-blue-700 outline-none focus:border-blue-500/50"
                           required
                           placeholder="0.00"
                           min="1"
                           max={selectedSupplier.debt || undefined}
                        />
                     </div>

                     <div className="flex gap-3 pt-4 border-t border-slate-200 mt-4">
                        <button type="button" onClick={() => setPaymentModalOpen(false)} className="flex-1 px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium rounded-xl transition-colors">İptal</button>
                        <button type="submit" className="flex-1 px-4 py-3 bg-blue-700 hover:bg-blue-800 text-white rounded-xl transition-colors font-bold shadow-md shadow-blue-700/20 active:scale-95">Ödemeyi Düş</button>
                     </div>
                  </form>
               </div>
            </div>
         )}

      </div>
   );
}
