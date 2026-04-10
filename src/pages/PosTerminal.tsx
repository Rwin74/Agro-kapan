import React, { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { Search, Trash2, Receipt, Send, ScanBarcode, CreditCard, Banknote, BookOpen, RotateCcw, ShieldCheck, CheckCircle2, Box } from 'lucide-react';
import { mockCustomers } from '../data/mockCustomers';
import type { CustomerDetail } from '../data/mockCustomers';
import { mockInventory, type ProductDetail } from '../data/mockInventory';
import { type WarehouseDetail, mockWarehouses } from '../data/mockWarehouses';

export interface CartItem {
   id: string; // Virtual ID for cart separation
   productId: string;
   barcode: string;
   name: string;
   price: number;
   qty: number;
   type: 'gts' | 'bkts' | 'local';
   tcNo?: string;
   area?: string;
   prescriptionNo?: string;
}

export default function PosTerminal() {
   const [cart, setCart] = useState<CartItem[]>(() => {
      const saved = localStorage.getItem('agro_cart');
      if (saved) return JSON.parse(saved);
      return [];
   });
   const [barcodeInput, setBarcodeInput] = useState('');
   const [isProcessing, setIsProcessing] = useState(false);
   const searchInputRef = useRef<HTMLInputElement>(null);

   // Pre-Cart Modals
   const [pendingProduct, setPendingProduct] = useState<ProductDetail | null>(null);
   const [pendingType, setPendingType] = useState<'gts' | 'bkts' | 'local' | null>(null);
   
   // Form states for Modals
   const [gtsCustomerType, setGtsCustomerType] = useState<'bireysel' | 'kurumsal'>('bireysel');
   const [tcNo, setTcNo] = useState('');
   const [area, setArea] = useState('');
   const [prescriptionNo, setPrescriptionNo] = useState('');

   // Depo Transfer Modal State
   const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
   const [selectedWarehouse, setSelectedWarehouse] = useState('');
   const [warehouses] = useState<WarehouseDetail[]>(() => {
      const saved = localStorage.getItem('agro_warehouses');
      if (saved) return JSON.parse(saved);
      return mockWarehouses;
   });

   // Hybrid Payment Modal State
   const [isPayModalOpen, setPayModalOpen] = useState(false);
   const [payment, setPayment] = useState({ cash: 0, card: 0, credit: 0, install: 1 });

   // Customer Selection State inside Modal
   const [selectedCustomer, setSelectedCustomer] = useState<CustomerDetail | null>(null);
   const [customers] = useState<CustomerDetail[]>(mockCustomers);

   const total = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);
   const totalPaid = Number(payment.cash) + Number(payment.card) + Number(payment.credit);
   const remaining = total - totalPaid;

   // Persist cart to localStorage
   useEffect(() => {
      localStorage.setItem('agro_cart', JSON.stringify(cart));
   }, [cart]);

   // Auto-focus barcode scanner input
   useEffect(() => {
      searchInputRef.current?.focus();
      const handleGlobalClick = (e: MouseEvent) => {
         const target = e.target as HTMLElement;
         // Input, select gibi elementlere tıklanınca focus çalma
         if (target.tagName === 'INPUT' || target.tagName === 'SELECT' || target.tagName === 'TEXTAREA') return;

         if (!isPayModalOpen && !pendingProduct && !isTransferModalOpen) {
            searchInputRef.current?.focus();
         }
      };
      window.addEventListener('click', handleGlobalClick);
      return () => window.removeEventListener('click', handleGlobalClick);
   }, [isPayModalOpen, pendingProduct, isTransferModalOpen]);


   // AKILLI PARSER FONKSİYONU
   const parseCode = (code: string): 'bkts' | 'gts' | 'local' => {
      // 1. BKTS Algılama: "01" ile başlar, GTIN (14), "17" Skt, "21" Lot vb içerir.
      const bktsRegex = /^01\d{14}17\d{6}/;
      if (bktsRegex.test(code) || (code.length > 25 && code.startsWith('01'))) {
         return 'bkts';
      }
      
      // 2. GTS Algılama: Tarım Bakanlığı DNA Barkod formatı, genellikle uzun alfanümerik
      // Simülasyon için "GTS" ile başlayan veya 15 haneden uzun standart dışı barkod
      if (code.startsWith('GTS') || (code.length >= 15 && code.length <= 25 && !code.match(/^\d+$/))) {
         return 'gts';
      }

      // 3. Lokal Algılama: 8-13 hane EAN/UPC standart
      return 'local';
   };

   const handleBarcodeSubmit = (e?: React.FormEvent, overrideBarcode?: string) => {
      if (e) e.preventDefault();
      const codeToSearch = overrideBarcode || barcodeInput.trim();
      if (!codeToSearch) return;

      // 1. Ürünü bul
      const foundProduct = mockInventory.find(p => p.barcode === codeToSearch);
      if (!foundProduct) {
         toast.error('Sistemde (GTS/Ambar) kayıtlı barkod bulunamadı!');
         if (!overrideBarcode) setBarcodeInput('');
         return;
      }

      // 2. Parser ile tipini belirle
      const codeType = parseCode(codeToSearch);

      // (Opsiyonel: mock verisindeki 'type' ile parser sonucunu eşitleyebilirsiniz. Biz parser ne bulursa ona sadık kalıyoruz)
      
      // 3. Tip bazlı yönlendirme (Modallar)
      if (codeType === 'gts') {
         setPendingProduct(foundProduct);
         setPendingType('gts');
         setGtsCustomerType('bireysel');
         setTcNo('');
         setArea('');
      } else if (codeType === 'bkts') {
         setPendingProduct(foundProduct);
         setPendingType('bkts');
         setPrescriptionNo('');
      } else {
         // Lokal ise direkt sepete
         addToCart(foundProduct, 'local');
      }

      if (!overrideBarcode) setBarcodeInput('');
   };

   const addToCart = (product: ProductDetail, type: 'gts' | 'bkts' | 'local', meta?: { tcNo?: string, area?: string, prescriptionNo?: string }) => {
      const existing = cart.find(c => c.productId === product.id && c.type === 'local');
      
      // Lokal ürünlerde miktarı arttır, diğerlerinde ayrı satır olarak ekle (TC/Reçete farklı olabilir)
      if (type === 'local' && existing) {
         setCart(cart.map(c => c.id === existing.id ? { ...c, qty: c.qty + 1 } : c));
      } else {
         const newItem: CartItem = {
            id: product.id + '-' + Date.now(),
            productId: product.id,
            barcode: product.barcode,
            name: product.name,
            price: product.sellPrice,
            qty: 1,
            type: type,
            ...meta
         };
         setCart([newItem, ...cart]);
      }
      toast.success(`${product.name} sepete eklendi.`);
      
      // Reset pending state
      setPendingProduct(null);
      setPendingType(null);
   };

   const handleGtsModalSubmit = (e: React.FormEvent) => {
       e.preventDefault();
       if(gtsCustomerType === 'bireysel' && tcNo.length !== 11) {
           toast.error("T.C. Kimlik Numarası 11 hane olmalıdır!");
           return;
       }
       if(gtsCustomerType === 'kurumsal' && tcNo.length !== 10) {
           toast.error("Vergi Numarası (VKN) 10 hane olmalıdır!");
           return;
       }
       if(!area || isNaN(Number(area))) {
           toast.error("Geçerli bir alan (m2) giriniz!");
           return;
       }
       if(pendingProduct) {
           addToCart(pendingProduct, 'gts', { tcNo, area });
       }
   };

   const handleBktsModalSubmit = (e: React.FormEvent) => {
       e.preventDefault();
       if(!prescriptionNo || prescriptionNo.length < 5) {
           toast.error("Geçerli bir Reçete Numarası giriniz!");
           return;
       }
       if(pendingProduct) {
           addToCart(pendingProduct, 'bkts', { prescriptionNo });
       }
   };

   const handleDepoTransfer = (e: React.FormEvent) => {
      e.preventDefault();
      if(!selectedWarehouse) return toast.error('Hedef depo (lokasyon) seçmelisiniz.');

      setIsProcessing(true);

      const hasGts = cart.some(c => c.type === 'gts');
      const hasBkts = cart.some(c => c.type === 'bkts');
      const targetWh = warehouses.find(w => w.id === selectedWarehouse)?.name;

      setTimeout(() => {
         setIsProcessing(false);
         toast.success(`Stoklar yerel depodan düşüldü. (${targetWh})`, { icon: '📦' });
         
         if(hasGts) toast.success('GTS API: Depo Sevkiyatı (Transfer) bildirildi.', { icon: '🌱' });
         if(hasBkts) toast.success('BKTS API: Reçetesiz Depo Transferi onaylandı.', { icon: '💊' });

         toast.success(`Fatura Kesilmedi. Sevk Onaylandı -> ${targetWh}`, { icon: '✅', duration: 4000 });

         setCart([]);
         setIsTransferModalOpen(false);
         setSelectedWarehouse('');
      }, 1000);
   };

   const handleCompleteSale = () => {
      if (Math.abs(remaining) > 0.1) {
         toast.error(`Kalan bakiye (${remaining.toLocaleString('tr-TR')} ₺) tahsil edilmeden satış kapatılamaz!`);
         return;
      }

      if (payment.credit > 0 && !selectedCustomer) {
         toast.error('Veresiye işlemi için mutlaka bir Müşteri (Cari) seçmelisiniz.');
         return;
      }

      setIsProcessing(true);

      // Temsili 3'lü API Çağrıları Simülasyonu
      const hasGts = cart.some(c => c.type === 'gts');
      const hasBkts = cart.some(c => c.type === 'bkts');

      setTimeout(() => {
         setIsProcessing(false);
         
         // 1. Supabase/Ambar Düşümü (Her zaman)
         toast.success('1/3: Stoklar yerel veritabanından (Supabase) düşüldü.', { icon: '📦' });
         
         // 2. GTS/BKTS Bildirimi
         if(hasGts) {
             toast.success('2/3: Tarım Bakanlığı GTS API bildirimi başarılı.', { icon: '🌱' });
         }
         if(hasBkts) {
             toast.success('2/3: İlaç Takip (BKTS) API bildirimi reçetelerle onaylandı.', { icon: '💊' });
         }

         // 3. Fatura / Başarı
         toast.success('3/3: E-Fatura Kesildi. İşlem Tamamlandı.', { icon: '✅', duration: 4000 });

         if (payment.credit > 0) {
            toast.success(`${payment.credit} ₺ -> ${selectedCustomer?.name} hesabına borç yazıldı.`);
         }

         setCart([]);
         setPayModalOpen(false);
         setPayment({ cash: 0, card: 0, credit: 0, install: 1 });
         setSelectedCustomer(null);
      }, 1500);
   };

   const handleCancelSale = () => {
      if (cart.length === 0) return;
      setCart([]);
      toast('Satış İptal Edildi. İşlem geri alındı.', { icon: '🔄', style: { background: '#f97316', color: '#fff' } });
   };

   const fillRemaining = (type: 'cash' | 'card' | 'credit') => {
      if (remaining <= 0) return;
      setPayment({ ...payment, [type]: payment[type] + remaining });
   };

   return (
      <div className="flex gap-6 h-full p-2 text-slate-800">

         {/* SOL: BATTLEFIELD (SCANNER) */}
         <div className="flex-1 flex flex-col gap-6">
            <div className="bg-white border border-slate-200 shadow-sm rounded-3xl p-8 relative overflow-hidden group">
               <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600/0 via-blue-600 to-blue-600/0 opacity-0 group-hover:opacity-100 transition-opacity" />
               <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                  <ScanBarcode size={16} className="text-blue-700" /> Akıllı Ayrıştırıcı (GTS / BKTS / EAN)
               </p>

               <form onSubmit={handleBarcodeSubmit} className="relative">
                  <input
                     ref={searchInputRef}
                     type="text"
                     value={barcodeInput}
                     onChange={(e) => setBarcodeInput(e.target.value)}
                     placeholder="Barkod / Karekod Okutun..."
                     className="w-full bg-slate-50 border border-slate-300 rounded-2xl py-7 pl-6 pr-16 text-3xl font-mono text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/20 shadow-inner transition-all h-24"
                     autoFocus
                  />
                  <button type="submit" className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-800 transition-colors">
                     <Search size={32} />
                  </button>
               </form>
            </div>

            <div className="flex-1 bg-white border border-slate-200 shadow-sm rounded-3xl overflow-hidden flex flex-col">
               <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center justify-between">
                   <h3 className="font-bold text-slate-700">Aktif Satış Sepeti</h3>
                   <span className="bg-white border border-slate-200 text-xs font-bold px-3 py-1 rounded-full text-slate-500">
                       {cart.length} Kalem
                   </span>
               </div>
               
               <div className="overflow-auto flex-1">
               <table className="w-full text-left">
                  <thead className="bg-white sticky top-0 border-b border-slate-100 z-10 shadow-sm">
                     <tr className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                        <th className="py-4 px-6 w-16 text-center">Tür</th>
                        <th className="py-4 px-6">Ürün Detayı</th>
                        <th className="py-4 px-6 w-24 text-center">Adet</th>
                        <th className="py-4 px-6 w-32 text-right">Birim Fiyat</th>
                        <th className="py-4 px-6 w-32 text-right">Tutar</th>
                        <th className="py-4 px-6 w-16"></th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                     {cart.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50 transition-colors group">
                           <td className="py-4 px-6 text-center">
                               {item.type === 'gts' && <span className="bg-green-100 text-green-700 font-bold text-[10px] px-2 py-1 rounded border border-green-200">GTS</span>}
                               {item.type === 'bkts' && <span className="bg-blue-100 text-blue-700 font-bold text-[10px] px-2 py-1 rounded border border-blue-200">BKTS</span>}
                               {item.type === 'local' && <span className="bg-slate-100 text-slate-600 font-bold text-[10px] px-2 py-1 rounded border border-slate-200">LOKAL</span>}
                           </td>
                           <td className="py-4 px-6 relative">
                              <p className="text-sm font-bold text-slate-800">{item.name}</p>
                              <p className="text-[10px] font-mono text-slate-500 mt-1">{item.barcode}</p>
                              
                              {/* Metadata gösterimi */}
                              {item.type === 'gts' && (
                                  <div className="mt-2 flex gap-2 text-[11px]">
                                      <span className="bg-green-50 text-green-700 border border-green-100 px-2 py-0.5 rounded-md flex items-center gap-1">👤 Kimlik/VKN: {item.tcNo}</span>
                                      <span className="bg-green-50 text-green-700 border border-green-100 px-2 py-0.5 rounded-md flex items-center gap-1">📏 {item.area} m²</span>
                                  </div>
                              )}
                              {item.type === 'bkts' && (
                                  <div className="mt-2 flex gap-2 text-[11px]">
                                      <span className="bg-blue-50 text-blue-700 border border-blue-100 px-2 py-0.5 rounded-md flex items-center gap-1">💊 Reçete: {item.prescriptionNo}</span>
                                  </div>
                              )}
                           </td>
                           <td className="py-4 px-6 text-center">
                              <div className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 inline-flex items-center gap-3">
                                 <span className="text-slate-700 font-bold font-mono">{item.qty}</span>
                              </div>
                           </td>
                           <td className="py-4 px-6 text-right font-mono text-sm text-slate-500">
                              {item.price.toLocaleString('tr-TR')} ₺
                           </td>
                           <td className="py-4 px-6 text-right font-mono font-bold text-slate-800">
                              {(item.price * item.qty).toLocaleString('tr-TR')} ₺
                           </td>
                           <td className="py-4 px-6 text-center">
                              <button
                                 onClick={() => setCart(cart.filter(c => c.id !== item.id))}
                                 className="text-slate-400 hover:text-red-500 transition-colors"
                              >
                                 <Trash2 size={18} />
                              </button>
                           </td>
                        </tr>
                     ))}
                  </tbody>
               </table>
               </div>

               {cart.length === 0 && (
                  <div className="flex-1 flex flex-col items-center justify-center text-slate-400 opacity-60 p-8 text-center select-none pointer-events-none h-64 bg-slate-50/50">
                     <ScanBarcode size={64} className="mb-4 text-slate-300" />
                     <p className="text-lg font-bold uppercase tracking-widest text-slate-500">Sepet Boş</p>
                     <p className="text-sm mt-2">Satışa başlamak için ürün okutun.</p>
                  </div>
               )}
            </div>
         </div>

         {/* SAĞ: CART SUMMARY */}
         <div className="w-[400px] bg-white border border-slate-200 shadow-sm rounded-3xl p-8 flex flex-col justify-between relative overflow-hidden">
            <div>
               <div className="flex items-center justify-between mb-8 pb-6 border-b border-slate-100">
                  <p className="text-slate-500 font-bold uppercase tracking-widest text-sm flex items-center gap-2">
                     <Receipt size={18} /> Fiş Toplamı
                  </p>
                  <button onClick={handleCancelSale} className="text-orange-500 hover:text-orange-600 font-bold text-xs uppercase tracking-widest flex items-center gap-1 transition-colors bg-orange-50 px-3 py-1.5 rounded-lg border border-orange-100">
                     <RotateCcw size={14} /> Sepeti Boşalt
                  </button>
               </div>

               <div className="flex flex-col gap-2 mb-8 bg-slate-50 p-6 rounded-2xl border border-slate-100">
                  <div className="flex justify-between items-end">
                     <span className="text-sm font-medium text-slate-500">Genel Toplam</span>
                     <span className="text-5xl font-black font-mono tracking-tighter text-slate-800">
                        {total.toLocaleString('tr-TR')} <span className="text-2xl text-slate-400">₺</span>
                     </span>
                  </div>
                  <div className="flex justify-between text-xs text-slate-400 font-mono mt-4 pt-4 border-t border-slate-200">
                     <span>KDV Dahil</span>
                     <span>+{(total * 0.20).toFixed(2)} ₺</span>
                  </div>
               </div>
            </div>

            <div className="space-y-4">
               <button
                  disabled={cart.length === 0}
                  onClick={() => setPayModalOpen(true)}
                  className="w-full bg-blue-700 text-white font-bold text-lg py-5 rounded-2xl shadow-lg shadow-blue-700/30 hover:bg-blue-800 hover:shadow-blue-800/40 active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:pointer-events-none disabled:shadow-none"
               >
                  <Send size={24} /> TAHSİLATA GEÇ
               </button>
               
               <button
                  disabled={cart.length === 0}
                  onClick={() => setIsTransferModalOpen(true)}
                  className="w-full bg-white border border-slate-200 text-blue-700 font-bold text-sm py-4 rounded-2xl hover:bg-slate-50 hover:text-blue-800 hover:border-blue-200 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:pointer-events-none disabled:shadow-none"
               >
                  <Box size={20} /> FATURASIZ ÇIKIŞ (DEPO TRANSFERİ)
               </button>
            </div>
         </div>

         {/* ------------------------------------------------------------- */}
         {/* MODALS */}
         {/* ------------------------------------------------------------- */}

         {/* 1. GTS ZORUNLU BİLGİ MODALI */}
         {pendingType === 'gts' && pendingProduct && (
             <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => { setPendingType(null); setPendingProduct(null); }}></div>
                <div className="relative bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full border border-slate-200 animate-in zoom-in-95">
                    <div className="w-12 h-12 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center mb-6 border border-green-200">
                        <ShieldCheck size={24} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 mb-2">GTS Satış Onayı</h3>
                    <p className="text-sm text-slate-500 mb-6 font-medium">Bakanlık mevzuatı gereği bu ürün için alıcı bilgilerini tamamlayın.</p>
                    
                    <div className="flex gap-2 mb-4 bg-slate-100 p-1 rounded-xl">
                        <button type="button" onClick={() => setGtsCustomerType('bireysel')} className={`flex-1 text-xs font-bold py-2 rounded-lg transition-colors ${gtsCustomerType === 'bireysel' ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}>Bireysel (T.C.)</button>
                        <button type="button" onClick={() => setGtsCustomerType('kurumsal')} className={`flex-1 text-xs font-bold py-2 rounded-lg transition-colors ${gtsCustomerType === 'kurumsal' ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}>Kurumsal (VKN)</button>
                    </div>

                    <form onSubmit={handleGtsModalSubmit} className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold tracking-wider text-slate-500 uppercase mb-2">
                                {gtsCustomerType === 'bireysel' ? 'T.C. Kimlik Numarası *' : 'Vergi Numarası (VKN) *'}
                            </label>
                            <input 
                                autoFocus
                                type="text" maxLength={11} required
                                value={tcNo} onChange={e => setTcNo(e.target.value.replace(/\D/g, ''))}
                                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-slate-800 font-mono text-lg focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500" 
                                placeholder={gtsCustomerType === 'bireysel' ? '11 haneli T.C. Kimlik' : '10 haneli Vergi No'} />
                        </div>
                        <div className="pb-4">
                            <label className="block text-xs font-bold tracking-wider text-slate-500 uppercase mb-2">Uygulanacak Alan (m²) *</label>
                            <input 
                                type="number" required
                                value={area} onChange={e => setArea(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-slate-800 font-mono text-lg focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500" 
                                placeholder="Örn: 1000" />
                        </div>
                        <button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-xl transition-colors shadow-md flex justify-center items-center gap-2">
                             Devam Et <CheckCircle2 size={18} />
                        </button>
                    </form>
                </div>
             </div>
         )}

         {/* 2. BKTS ZORUNLU REÇETE MODALI */}
         {pendingType === 'bkts' && pendingProduct && (
             <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => { setPendingType(null); setPendingProduct(null); }}></div>
                <div className="relative bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full border border-slate-200 animate-in zoom-in-95">
                    <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-6 border border-blue-200">
                        <BookOpen size={24} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 mb-2">Zirai İlaç Reçetesi (BKTS)</h3>
                    <p className="text-sm text-slate-500 mb-6 font-medium">Bu ürünü reçetesiz satamazsınız. Hastalık/Zararlı teşhisi için reçete numarasını giriniz.</p>
                    
                    <form onSubmit={handleBktsModalSubmit} className="space-y-4">
                        <div className="pb-4">
                            <label className="block text-xs font-bold tracking-wider text-slate-500 uppercase mb-2">Zirai Reçete Numarası *</label>
                            <input 
                                autoFocus
                                type="text" required
                                value={prescriptionNo} onChange={e => setPrescriptionNo(e.target.value.toUpperCase())}
                                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-slate-800 font-mono text-lg focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" 
                                placeholder="Örn: REC-2026-X8AK" />
                        </div>
                        <button type="submit" className="w-full bg-blue-700 hover:bg-blue-800 text-white font-bold py-4 rounded-xl transition-colors shadow-md flex justify-center items-center gap-2">
                             Sepete Ekle <CheckCircle2 size={18} />
                        </button>
                    </form>
                </div>
             </div>
         )}


         {/* 3. DEPO TRANSFER MODALI */}
         {isTransferModalOpen && (
             <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsTransferModalOpen(false)}></div>
                <div className="relative bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full border border-slate-200 animate-in zoom-in-95">
                    <div className="w-12 h-12 bg-blue-50 text-blue-700 rounded-2xl flex items-center justify-center mb-6 border border-blue-200">
                        <Box size={24} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 mb-2">Depo Transferi (Sevk)</h3>
                    <p className="text-sm text-slate-500 mb-6 font-medium">Bu işlem fatura oluşturmaz. Stok kendi depolarınız arasında taşınır.</p>
                    
                    <form onSubmit={handleDepoTransfer} className="space-y-4">
                        <div className="pb-4">
                            <label className="block text-xs font-bold tracking-wider text-slate-500 uppercase mb-2">Hedef Depo Seçimi *</label>
                            <select 
                                required
                                value={selectedWarehouse} onChange={e => setSelectedWarehouse(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-slate-800 font-medium text-lg focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" 
                             >
                                <option value="">-- Depo Seçiniz --</option>
                                {warehouses.map(w => <option key={w.id} value={w.id}>{w.code} - {w.name}</option>)}
                            </select>
                        </div>
                        <button type="submit" className="w-full bg-blue-700 hover:bg-blue-800 text-white font-bold py-4 rounded-xl transition-colors shadow-md flex justify-center items-center gap-2">
                             Transferi Başlat <CheckCircle2 size={18} />
                        </button>
                    </form>
                </div>
             </div>
         )}

         {/* 💳 HYBRID PAYMENT MODAL */}
         {isPayModalOpen && (
            <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4">
               <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setPayModalOpen(false)}></div>

               <div className="relative max-w-4xl w-full bg-white border border-slate-200 rounded-3xl shadow-2xl flex overflow-hidden min-h-[500px] animate-in zoom-in-95">

                  {/* Left Panel: Inputs */}
                  <div className="flex-1 p-8 border-r border-slate-100 flex flex-col bg-slate-50">
                     <h3 className="text-2xl font-bold text-slate-800 mb-2 tracking-tight">Tahsilat Paneli</h3>
                     <p className="text-sm text-slate-500 mb-8">Parçalı veya tek ödeme seçeneklerini girin.</p>

                     <div className="space-y-4 flex-1">
                        {/* NAKİT */}
                        <div className="bg-white border border-slate-200 p-4 xl:p-5 rounded-2xl flex items-center gap-4 group focus-within:border-blue-700/50 focus-within:ring-2 focus-within:ring-blue-700/10 transition-all">
                           <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-800 flex items-center justify-center border border-blue-100">
                              <Banknote />
                           </div>
                           <div className="flex-1">
                              <label className="text-xs text-slate-500 uppercase font-bold tracking-widest block mb-1">Nakit Tahsilat</label>
                              <input type="number" value={payment.cash || ''} onChange={e => setPayment({ ...payment, cash: Number(e.target.value) })} className="w-full bg-transparent text-slate-800 font-mono text-2xl font-bold outline-none placeholder-slate-300" placeholder="0 ₺" />
                           </div>
                           <button onClick={() => fillRemaining('cash')} className="px-4 py-2 bg-slate-100 text-slate-600 hover:text-blue-700 text-xs font-bold rounded-xl hover:bg-blue-50 transition-colors border border-slate-200 hover:border-blue-200">Tümü</button>
                        </div>

                        {/* KREDİ KARTI */}
                        <div className="bg-white border border-slate-200 p-4 xl:p-5 rounded-2xl flex items-center gap-4 group focus-within:border-blue-500/50 focus-within:ring-2 focus-within:ring-blue-500/10 transition-all">
                           <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                              <CreditCard />
                           </div>
                           <div className="flex-1">
                              <div className="flex justify-between items-end mb-1">
                                 <label className="text-xs text-slate-500 uppercase font-bold tracking-widest">Kredi Kartı</label>
                                 <select value={payment.install} onChange={e => setPayment({ ...payment, install: Number(e.target.value) })} className="bg-slate-50 border border-slate-200 text-slate-700 text-xs py-1 px-2 rounded-lg outline-none focus:border-blue-400">
                                    <option value="1">Tek Çekim</option>
                                    <option value="3">3 Taksit</option>
                                    <option value="6">6 Taksit</option>
                                 </select>
                              </div>
                              <input type="number" value={payment.card || ''} onChange={e => setPayment({ ...payment, card: Number(e.target.value) })} className="w-full bg-transparent text-slate-800 font-mono text-2xl font-bold outline-none placeholder-slate-300" placeholder="0 ₺" />
                           </div>
                           <button onClick={() => fillRemaining('card')} className="px-4 py-2 bg-slate-100 text-slate-600 hover:text-blue-700 text-xs font-bold rounded-xl hover:bg-blue-50 transition-colors border border-slate-200 hover:border-blue-200">Tümü</button>
                        </div>

                        {/* VERESİYE */}
                        <div className="bg-white border border-slate-200 p-4 xl:p-5 rounded-2xl flex items-center gap-4 group focus-within:border-purple-500/50 focus-within:ring-2 focus-within:ring-purple-500/10 transition-all">
                           <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-100">
                              <BookOpen />
                           </div>
                           <div className="flex-1">
                              <label className="text-xs text-slate-500 uppercase font-bold tracking-widest block mb-1">Veresiye (Harman)</label>
                              <input type="number" value={payment.credit || ''} onChange={e => setPayment({ ...payment, credit: Number(e.target.value) })} className="w-full bg-transparent text-slate-800 font-mono text-2xl font-bold outline-none placeholder-slate-300" placeholder="0 ₺" />
                           </div>
                           <button onClick={() => fillRemaining('credit')} className="px-4 py-2 bg-slate-100 text-slate-600 hover:text-purple-700 text-xs font-bold rounded-xl hover:bg-purple-50 transition-colors border border-slate-200 hover:border-purple-200">Kalanı</button>
                        </div>
                     </div>
                  </div>

                  {/* Right Panel: Check & Complete */}
                  <div className="w-[340px] p-8 flex flex-col bg-white">

                     {payment.credit > 0 && (
                        <div className="mb-6 p-5 bg-purple-50 border border-purple-100 rounded-2xl flex flex-col gap-3 relative shadow-sm">
                           <div className="flex justify-between items-center">
                               <p className="text-xs font-bold text-purple-700 uppercase tracking-widest">Cari Hesap Seçimi Zorunlu</p>
                           </div>
                           <select
                              onChange={e => setSelectedCustomer(customers.find(c => c.id === e.target.value) || null)}
                              className="w-full bg-white border border-purple-200 p-3 rounded-xl text-slate-800 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 shadow-sm"
                              value={selectedCustomer?.id || ''}
                           >
                              <option value="">-- Müşteri Seçiniz --</option>
                              {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                           </select>
                        </div>
                     )}

                     <div className="mt-auto">
                        <div className="mb-6 space-y-4 bg-slate-50 p-6 rounded-2xl border border-slate-100">
                           <div className="flex justify-between text-sm text-slate-500">
                              <span>Fiş Toplamı</span>
                              <span className="font-mono font-medium">{total.toLocaleString()} ₺</span>
                           </div>
                           <div className="flex justify-between text-sm text-blue-800 font-bold border-b border-slate-200 pb-4">
                              <span>Tahsil Edilen</span>
                              <span className="font-mono">{totalPaid.toLocaleString()} ₺</span>
                           </div>
                           <div className="flex justify-between text-lg font-black pt-2">
                              <span className={remaining === 0 ? 'text-slate-800' : 'text-orange-500'}>KALAN BAKİYE</span>
                              <span className={`font-mono ${remaining === 0 ? 'text-slate-800' : 'text-orange-500'}`}>{remaining.toLocaleString()} ₺</span>
                           </div>
                        </div>

                        <button
                           disabled={isProcessing}
                           onClick={handleCompleteSale}
                           className={`w-full font-bold text-lg py-5 rounded-2xl transition-all shadow-md ${remaining === 0
                              ? 'bg-slate-800 text-white hover:bg-slate-900 active:scale-[0.98]'
                              : 'bg-slate-100 text-slate-400 cursor-not-allowed border-none shadow-none'
                              }`}
                        >
                           {isProcessing ? 'GTS/BKTS İŞLENİYOR...' : 'SATIŞI ONAYLA'}
                        </button>
                     </div>
                  </div>
               </div>
            </div>
         )}
      </div>
   );
}
