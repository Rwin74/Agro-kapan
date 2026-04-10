import { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { Search, Trash2, Receipt, Send, ScanBarcode, CreditCard, Banknote, BookOpen, RotateCcw } from 'lucide-react';
import { mockCustomers } from '../data/mockCustomers';
import type { CustomerDetail } from '../data/mockCustomers';
import { mockInventory } from '../data/mockInventory';
interface CartItem {
   id: string;
   barcode: string;
   name: string;
   price: number;
   qty: number;
   isExpired?: boolean;
   lotNumber?: string;
   daysPassed?: number;
   isPrescriptionRequired?: boolean;
   prescriptionNo?: string;
}

export default function PosTerminal() {
   const [cart, setCart] = useState<CartItem[]>([]);
   const [barcodeInput, setBarcodeInput] = useState('');
   const [isProcessing, setIsProcessing] = useState(false);
   const searchInputRef = useRef<HTMLInputElement>(null);

   // Expired item warning
   const [expiredWarningItem, setExpiredWarningItem] = useState<CartItem | null>(null);

   // Hybrid Payment Modal State
   const [isPayModalOpen, setPayModalOpen] = useState(false);
   const [payment, setPayment] = useState({ cash: 0, card: 0, credit: 0, install: 1 });

   // Customer Selection State inside Modal
   const [selectedCustomer, setSelectedCustomer] = useState<CustomerDetail | null>(null);
   const [customers] = useState<CustomerDetail[]>(mockCustomers);
   const [isHistoryDrawerOpen, setHistoryDrawerOpen] = useState(false);

   const total = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);
   const totalPaid = Number(payment.cash) + Number(payment.card) + Number(payment.credit);
   const remaining = total - totalPaid;

   // Auto-focus barcode scanner input
   useEffect(() => {
      searchInputRef.current?.focus();
      const handleGlobalClick = () => {
         if (!isPayModalOpen && !expiredWarningItem) searchInputRef.current?.focus();
      };
      window.addEventListener('click', handleGlobalClick);
      return () => window.removeEventListener('click', handleGlobalClick);
   }, [isPayModalOpen, expiredWarningItem]);

   const handleBarcodeSubmit = (e?: React.FormEvent, overrideBarcode?: string) => {
      if (e) e.preventDefault();
      const codeToSearch = overrideBarcode || barcodeInput.trim();
      if (!codeToSearch) return;

      // Simulate product lookup
      const foundProduct = mockInventory.find(p => p.barcode === codeToSearch);
      if (!foundProduct) {
         toast.error('GTS veya Ambar sisteminde kayıtlı barkod bulunamadı!');
         if (!overrideBarcode) setBarcodeInput('');
         return;
      }

      // CHECK EXPIRATION DATE
      let isExpired = false;
      let daysPassed = 0;
      if (foundProduct.expirationDate) {
         const expDate = new Date(foundProduct.expirationDate);
         const today = new Date();
         if (expDate <= today) {
            isExpired = true;
            daysPassed = Math.ceil((today.getTime() - expDate.getTime()) / (1000 * 60 * 60 * 24));
         }
      }

      const newItem: CartItem = {
         id: foundProduct.id + (isExpired ? `-${Date.now()}` : ''), // Unique ID if expired so it doesn't stack
         barcode: foundProduct.barcode,
         name: foundProduct.name,
         price: foundProduct.sellPrice,
         qty: 1,
         isExpired,
         lotNumber: foundProduct.lotNumber,
         daysPassed,
         isPrescriptionRequired: foundProduct.isPrescriptionRequired
      };

      if (isExpired) {
         // Add and immediately flag for warning modal
         setCart([newItem, ...cart]);
         setExpiredWarningItem(newItem);
      } else {
         const existing = cart.find(c => c.barcode === newItem.barcode && !c.isExpired);
         if (existing) {
            setCart(cart.map(c => (c.barcode === newItem.barcode && !c.isExpired) ? { ...c, qty: c.qty + 1 } : c));
         } else {
            setCart([newItem, ...cart]);
         }
      }

      if (!overrideBarcode) setBarcodeInput('');
   };

   const handleAddFromHistory = (barcode: string) => {
      handleBarcodeSubmit(undefined, barcode);
      setPayModalOpen(false);
      setHistoryDrawerOpen(false);
      toast.success('Geçmiş ürün sepete eklendi.');
   };

   const handleCompleteSale = () => {
      if (Math.abs(remaining) > 0.1) {
         toast.error(`Kalan bakiye (${remaining} ₺) tahsil edilmeden satış kapatılamaz!`);
         return;
      }

      if (cart.some(item => item.isPrescriptionRequired && !item.prescriptionNo)) {
         toast.error('Reçeteli ürünler için Zirai Reçete No girmelisiniz!');
         return;
      }

      if (payment.credit > 0 && !selectedCustomer) {
         toast.error('Veresiye işlemi için mutlaka bir Müşteri (Cari) seçmelisiniz.');
         return;
      }

      if (payment.credit > 0 && selectedCustomer && (selectedCustomer.debt + payment.credit) > selectedCustomer.riskLimit) {
         toast.error('DİKKAT! Müşteri Risk Limiti Aşıldı. Bu satışa onay verilemez.', { icon: '🚨' });
         return;
      }

      setIsProcessing(true);

      // Simulate API calls
      setTimeout(() => {
         setIsProcessing(false);
         toast.success('Fatura Kesildi ve GTS Kuyruğuna Bildirildi.', { icon: '✅' });
         if (payment.credit > 0) {
            toast.success(`${payment.credit} ₺ -> ${selectedCustomer?.name} hesabına borç yazıldı.`);
         }
         setCart([]);
         setPayModalOpen(false);
         setPayment({ cash: 0, card: 0, credit: 0, install: 1 });
         setSelectedCustomer(null);
      }, 1200);
   };

   const handleCancelSale = () => {
      if (cart.length === 0) return;
      setCart([]);
      toast('Satış İptal Edildi. Stoklar geri çekildi.', { icon: '🔄', style: { background: '#f59e0b', color: '#fff' } });
   };

   // Auto-fill logic helpers
   const fillRemaining = (type: 'cash' | 'card' | 'credit') => {
      if (remaining <= 0) return;
      setPayment({ ...payment, [type]: payment[type] + remaining });
   };

   return (
      <div className="flex gap-6 h-full p-2">

         {/* LEFT: BATTLEFIELD (SCANNER) */}
         <div className="flex-1 flex flex-col gap-6">
            <div className="bg-agro-900 border border-white/5 shadow-2xl rounded-3xl p-6 relative overflow-hidden group">
               <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-agro-accent/0 via-agro-accent to-agro-accent/0 opacity-50 group-hover:opacity-100 transition-opacity" />
               <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <ScanBarcode size={16} className="text-agro-accent" /> Hızlı Satış Modülü
               </p>

               <form onSubmit={handleBarcodeSubmit} className="relative">
                  <input
                     ref={searchInputRef}
                     type="text"
                     value={barcodeInput}
                     onChange={(e) => setBarcodeInput(e.target.value)}
                     placeholder="Barkod Okutun veya Ürün Adı Girin.."
                     className="w-full bg-black/50 border border-white/10 rounded-2xl py-6 pl-6 pr-16 text-2xl text-white font-mono placeholder-gray-600 focus:outline-none focus:border-agro-accent focus:ring-1 focus:ring-agro-accent shadow-inner transition-all"
                     autoFocus
                  />
                  <button type="submit" className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50 hover:text-white transition-colors">
                     <Search size={28} />
                  </button>
               </form>
            </div>

            <div className="flex-1 bg-agro-900 border border-white/5 shadow-2xl rounded-3xl overflow-hidden flex flex-col">
               <table className="w-full text-left">
                  <thead className="bg-black/20 border-b border-white/5">
                     <tr className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">
                        <th className="py-4 px-6">Ürün</th>
                        <th className="py-4 px-6 w-24 text-center">Adet</th>
                        <th className="py-4 px-6 w-32 text-right">Birim Fiyat</th>
                        <th className="py-4 px-6 w-32 text-right">Tutar</th>
                        <th className="py-4 px-6 w-16"></th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                     {cart.map((item) => (
                        <tr key={item.id} className={`${item.isExpired ? 'bg-red-500/20 border-red-500/50 shadow-[inset_0_0_15px_rgba(239,68,68,0.3)] animate-pulse' : 'hover:bg-white/[0.02]'} transition-colors group`}>
                           <td className="py-4 px-6 relative">
                              {item.isExpired && <div className="absolute left-0 top-0 h-full w-1 bg-red-500" />}
                              <p className="text-sm font-bold text-white">{item.name}</p>
                              <p className="text-xs font-mono text-gray-500">{item.barcode}</p>
                              {item.isPrescriptionRequired && (
                                  <div className="mt-2 w-full max-w-[200px]">
                                    <input 
                                       type="text" 
                                       placeholder="Zirai Reçete No (Zorunlu)" 
                                       value={item.prescriptionNo || ''}
                                       onChange={(e) => {
                                           setCart(cart.map(c => c.id === item.id ? { ...c, prescriptionNo: e.target.value } : c));
                                       }}
                                       className={`w-full bg-red-500/5 border ${item.prescriptionNo ? 'border-red-500/50 text-red-300' : 'border-red-500/20 text-white'} rounded-lg p-2 text-xs placeholder-red-400 outline-none focus:border-red-500 transition-colors`}
                                    />
                                  </div>
                              )}
                           </td>
                           <td className="py-4 px-6 text-center">
                              <div className="bg-black/40 border border-white/10 rounded-xl px-3 py-1.5 inline-flex items-center gap-3">
                                 <span className="text-white font-bold font-mono">{item.qty}</span>
                              </div>
                           </td>
                           <td className="py-4 px-6 text-right font-mono text-sm text-gray-300">
                              {item.price.toLocaleString('tr-TR')} ₺
                           </td>
                           <td className="py-4 px-6 text-right font-mono font-bold text-emerald-400">
                              {(item.price * item.qty).toLocaleString('tr-TR')} ₺
                           </td>
                           <td className="py-4 px-6 text-center">
                              <button
                                 onClick={() => setCart(cart.filter(c => c.id !== item.id))}
                                 className="text-gray-600 hover:text-red-500 transition-colors"
                              >
                                 <Trash2 size={18} />
                              </button>
                           </td>
                        </tr>
                     ))}
                  </tbody>
               </table>

               {cart.length === 0 && (
                  <div className="flex-1 flex flex-col items-center justify-center text-gray-500 opacity-50 p-8 text-center select-none pointer-events-none">
                     <ScanBarcode size={64} className="mb-4" />
                     <p className="text-lg font-bold uppercase tracking-widest">Sepet Boş</p>
                     <p className="text-sm">"DİT" sesi bekleniyor...</p>
                  </div>
               )}
            </div>
         </div>

         {/* RIGHT: CART SUMMARY */}
         <div className="w-96 bg-agro-900 border border-white/5 shadow-2xl rounded-3xl p-6 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-[80px]" />

            <div>
               <div className="flex items-center justify-between mb-8 pb-6 border-b border-white/5">
                  <p className="text-gray-400 font-bold uppercase tracking-widest text-sm flex items-center gap-2">
                     <Receipt size={18} /> Fiş Toplamı
                  </p>
                  <button onClick={handleCancelSale} className="text-red-400/80 hover:text-red-400 font-bold text-xs uppercase tracking-widest flex items-center gap-1 transition-colors">
                     <RotateCcw size={14} /> İptal Et
                  </button>
               </div>

               <div className="flex flex-col gap-2 mb-8">
                  <div className="flex justify-between items-end text-white">
                     <span className="text-sm font-medium text-gray-400">Genel Toplam</span>
                     <span className="text-5xl font-black font-mono tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-400">
                        {total.toLocaleString('tr-TR')} <span className="text-2xl text-gray-500">₺</span>
                     </span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500 font-mono mt-2">
                     <span>KDV Toplamı</span>
                     <span>+{(total * 0.20).toFixed(2)} ₺</span>
                  </div>
               </div>
            </div>

            <div className="space-y-4 relative z-10">
               <button
                  disabled={cart.length === 0}
                  onClick={() => setPayModalOpen(true)}
                  className="w-full bg-gradient-to-r from-emerald-500 to-agro-accent text-agro-900 font-black text-lg py-5 rounded-2xl shadow-[0_0_30px_rgba(16,185,129,0.3)] hover:shadow-[0_0_50px_rgba(16,185,129,0.4)] active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:pointer-events-none"
               >
                  <Send size={24} /> TAHSİLATA GEÇ
               </button>
            </div>
         </div>

         {/* 💳 HYBRID PAYMENT MODAL */}
         {isPayModalOpen && (
            <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4">
               <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setPayModalOpen(false)}></div>

               <div className="relative max-w-4xl w-full bg-agro-900 border border-white/10 rounded-3xl shadow-[0_0_100px_rgba(0,0,0,0.8)] flex overflow-hidden min-h-[500px]">

                  {/* Left Panel: Inputs */}
                  <div className="flex-1 p-8 border-r border-white/5 flex flex-col">
                     <h3 className="text-2xl font-bold text-white mb-2 tracking-tight">Parçalı Tahsilat Modülü</h3>
                     <p className="text-sm text-gray-400 mb-8">Müşterinin ödeme şekillerini bakiyeye yedirin.</p>

                     <div className="space-y-6 flex-1">
                        {/* NAKİT */}
                        <div className="bg-black/30 border border-white/5 p-4 rounded-2xl flex items-center gap-4 group hover:border-emerald-500/30 transition-colors">
                           <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                              <Banknote />
                           </div>
                           <div className="flex-1">
                              <label className="text-xs text-gray-500 uppercase font-bold tracking-widest block mb-1">Nakit (₺)</label>
                              <input type="number" value={payment.cash || ''} onChange={e => setPayment({ ...payment, cash: Number(e.target.value) })} className="w-full bg-transparent text-white font-mono text-2xl font-bold outline-none" placeholder="0" />
                           </div>
                           <button onClick={() => fillRemaining('cash')} className="px-3 py-1.5 bg-emerald-500/20 text-emerald-400 text-xs font-bold rounded-lg hover:bg-emerald-500/30">Üstünü Tamamla</button>
                        </div>

                        {/* KREDİ KARTI */}
                        <div className="bg-black/30 border border-white/5 p-4 rounded-2xl flex items-center gap-4 group hover:border-blue-500/30 transition-colors">
                           <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
                              <CreditCard />
                           </div>
                           <div className="flex-1">
                              <div className="flex justify-between items-end mb-1">
                                 <label className="text-xs text-gray-500 uppercase font-bold tracking-widest">Kredi Kartı (₺)</label>
                                 <select value={payment.install} onChange={e => setPayment({ ...payment, install: Number(e.target.value) })} className="bg-agro-800 border border-white/10 text-white text-xs py-1 px-2 rounded outline-none">
                                    <option value="1">Tek Çekim</option>
                                    <option value="3">3 Taksit</option>
                                    <option value="6">6 Taksit</option>
                                    <option value="12">12 Taksit</option>
                                 </select>
                              </div>
                              <input type="number" value={payment.card || ''} onChange={e => setPayment({ ...payment, card: Number(e.target.value) })} className="w-full bg-transparent text-white font-mono text-2xl font-bold outline-none" placeholder="0" />
                           </div>
                           <button onClick={() => fillRemaining('card')} className="px-3 py-1.5 bg-blue-500/20 text-blue-400 text-xs font-bold rounded-lg hover:bg-blue-500/30">Üstünü Tamamla</button>
                        </div>

                        {/* VERESİYE */}
                        <div className="bg-black/30 border border-white/5 p-4 rounded-2xl flex items-center gap-4 group hover:border-purple-500/30 transition-colors">
                           <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
                              <BookOpen />
                           </div>
                           <div className="flex-1">
                              <label className="text-xs text-gray-500 uppercase font-bold tracking-widest block mb-1">Veresiye Yaz (Harman Vadeli)</label>
                              <input type="number" value={payment.credit || ''} onChange={e => setPayment({ ...payment, credit: Number(e.target.value) })} className="w-full bg-transparent text-white font-mono text-2xl font-bold outline-none" placeholder="0" />
                           </div>
                           <button onClick={() => fillRemaining('credit')} className="px-3 py-1.5 bg-purple-500/20 text-purple-400 text-xs font-bold rounded-lg hover:bg-purple-500/30">Kalanı Yaz</button>
                        </div>
                     </div>
                  </div>

                  {/* Right Panel: Check & Complete */}
                  <div className="w-80 p-8 flex flex-col bg-black/20">

                     {payment.credit > 0 && (
                        <div className="mb-8 p-4 bg-purple-500/10 border border-purple-500/20 rounded-2xl flex flex-col gap-3 relative">
                           <div className="flex justify-between items-center">
                               <p className="text-xs font-bold text-purple-400 uppercase tracking-widest">Cari Hesap Seçimi Zorunlu</p>
                               {selectedCustomer?.purchaseHistory && selectedCustomer.purchaseHistory.length > 0 && (
                                   <button 
                                       onClick={() => setHistoryDrawerOpen(true)}
                                       className="w-6 h-6 rounded-full bg-purple-500/20 flex items-center justify-center hover:bg-purple-500/40 transition-colors text-purple-300 hover:text-white"
                                       title="Geçmiş Alımları Görüntüle"
                                   >
                                      🕒
                                   </button>
                               )}
                           </div>
                           <select
                              onChange={e => setSelectedCustomer(customers.find(c => c.id === e.target.value) || null)}
                              className="w-full bg-agro-800 border border-white/10 p-2 rounded-lg text-white text-sm outline-none"
                              value={selectedCustomer?.id || ''}
                           >
                              <option value="">-- Müşteri Seç --</option>
                              {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                           </select>
                           <div className="text-right">
                              <button className="text-[10px] text-purple-300 hover:text-white transition-colors underline">+ Yeni Cari Tarafından Ekle (Simülasyon)</button>
                           </div>
                        </div>
                     )}

                     <div className="mt-auto">
                        <div className="mb-6 space-y-2">
                           <div className="flex justify-between text-sm text-gray-400">
                              <span>Ödenmesi Gereken</span>
                              <span className="font-mono">{total.toLocaleString()} ₺</span>
                           </div>
                           <div className="flex justify-between text-sm text-emerald-400 font-bold border-b border-white/10 pb-2">
                              <span>Tahsil Edilen</span>
                              <span className="font-mono">{totalPaid.toLocaleString()} ₺</span>
                           </div>
                           <div className="flex justify-between text-lg font-black pt-2">
                              <span className={remaining === 0 ? 'text-white' : 'text-red-400'}>KALAN DEVİR</span>
                              <span className={`font-mono ${remaining === 0 ? 'text-white' : 'text-red-400'}`}>{remaining.toLocaleString()} ₺</span>
                           </div>
                        </div>

                        <button
                           disabled={isProcessing}
                           onClick={handleCompleteSale}
                           className={`w-full font-black text-lg py-5 rounded-2xl transition-all flex items-center justify-center gap-3 ${remaining === 0
                              ? 'bg-gradient-to-r from-emerald-500 to-agro-accent text-agro-900 shadow-[0_0_30px_rgba(16,185,129,0.3)] hover:shadow-[0_0_50px_rgba(16,185,129,0.4)] active:scale-95'
                              : 'bg-gray-800 text-gray-500 cursor-not-allowed border border-white/5'
                              }`}
                        >
                           {isProcessing ? 'GTS & E-FATURA İŞLENİYOR...' : 'SATIŞI KAPAT'}
                        </button>
                     </div>
                  </div>
               </div>

               {/* 🕒 Çiftçi Hafızası Drawer */}
               {isHistoryDrawerOpen && selectedCustomer && (
                  <div className="absolute right-0 top-0 bottom-0 w-80 bg-agro-900 border-l border-purple-500/30 p-6 flex flex-col animate-in slide-in-from-right z-10 rounded-r-3xl shadow-[-20px_0_40px_rgba(0,0,0,0.5)]">
                     <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/5">
                        <div>
                           <h4 className="text-white font-bold">{selectedCustomer.name}</h4>
                           <p className="text-xs text-purple-400">Çiftçi Hafızası (Geçmiş Alımlar)</p>
                        </div>
                        <button onClick={() => setHistoryDrawerOpen(false)} className="text-gray-500 hover:text-white">✕</button>
                     </div>
                     <div className="flex-1 overflow-y-auto space-y-3">
                        {selectedCustomer.purchaseHistory?.map((hist, idx) => (
                            <div key={idx} className="bg-black/30 border border-white/5 p-4 rounded-xl hover:border-purple-500/30 transition-colors group">
                               <div className="flex justify-between text-xs text-gray-500 mb-2">
                                  <span>{hist.date}</span>
                                  <span className="font-mono text-purple-400">{hist.qty} Adet</span>
                               </div>
                               <p className="text-sm font-bold text-white mb-3">{hist.productName}</p>
                               <button 
                                   onClick={() => handleAddFromHistory(hist.barcode)}
                                   className="w-full py-2 bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 text-xs font-bold rounded-lg border border-purple-500/20 transition-colors opacity-0 group-hover:opacity-100"
                               >
                                   Hemen Sepete At
                               </button>
                            </div>
                        ))}
                     </div>
                  </div>
               )}

            </div>
         )}

         {/* ⚠️ EXPIRED WARNING MODAL */}
         {expiredWarningItem && (
            <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center p-4">
               <div className="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>
               <div className="relative max-w-sm w-full bg-[#1a0f0f] border border-red-500/30 rounded-2xl shadow-[0_0_50px_rgba(239,68,68,0.2)] p-6 text-center overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-red-500" />
                  <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4 border border-red-500/20">
                     <span className="text-3xl">🚫</span>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">DİKKAT!</h3>
                  <p className="text-sm font-medium text-gray-300 mb-6 leading-relaxed">
                     [{expiredWarningItem.name}{expiredWarningItem.lotNumber ? ` - LOT: ${expiredWarningItem.lotNumber}` : ''}] S.K.T.'si <strong className="text-red-400">{expiredWarningItem.daysPassed} Gün Önce</strong> Dolmuştur! Lütfen Raftan Kaldırın.
                  </p>
                  <button
                     onClick={() => {
                        setCart(c => c.filter(item => item.id !== expiredWarningItem.id));
                        setExpiredWarningItem(null);
                        searchInputRef.current?.focus();
                     }}
                     className="w-full py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl transition-colors shadow-lg active:scale-95"
                  >
                     Tamam
                  </button>
               </div>
            </div>
         )}
      </div>
   );
}
