import React, { useState, useEffect } from 'react';
import { Search, Plus, ArrowDownUp, TrendingUp, AlertTriangle, ShieldCheck, Tag, ArrowRightLeft, Box, Pencil } from 'lucide-react';
import toast from 'react-hot-toast';

import { mockInventory, type ProductDetail } from '../data/mockInventory';
import { mockSuppliers } from '../data/mockSuppliers';
import { mockWarehouses, type WarehouseDetail } from '../data/mockWarehouses';

export default function Backoffice({ role }: { role: 'admin' | 'cashier' }) {
  const [products, setProducts] = useState<ProductDetail[]>(mockInventory);
  const [search, setSearch] = useState('');

  // Modals state
  const [isWastageModalOpen, setWastageModalOpen] = useState(false);
  const [wastageProduct, setWastageProduct] = useState<ProductDetail | null>(null);
  const [wastageQty, setWastageQty] = useState(1);
  const [wastageNote, setWastageNote] = useState('');

  // Transfer Modal State
  const [isTransferModalOpen, setTransferModalOpen] = useState(false);
  const [transferProduct, setTransferProduct] = useState<ProductDetail | null>(null);
  const [transferQty, setTransferQty] = useState(1);
  const [targetWarehouse, setTargetWarehouse] = useState('');
  const [warehouses] = useState<WarehouseDetail[]>(() => {
    const saved = localStorage.getItem('agro_warehouses');
    if (saved) return JSON.parse(saved);
    return mockWarehouses;
  });

  const [isAddModalOpen, setAddModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const resetNewProd = () => setNewProd({ name: '', barcode: '', buyPrice: 0, sellPrice: 0, stock: 0, taxRate: 20, lotNumber: '', expirationDate: '', isPrescriptionRequired: false, location: warehouses[0]?.name || '', hasSubUnit: false, subUnitName: '', subUnitMultiplier: 1, type: 'local' });
  const [newProd, setNewProd] = useState<Partial<ProductDetail> & { hasSubUnit?: boolean; subUnitName?: string; subUnitMultiplier?: number }>(
    { name: '', barcode: '', buyPrice: 0, sellPrice: 0, stock: 0, taxRate: 20, lotNumber: '', expirationDate: '', isPrescriptionRequired: false, location: (() => {
      const saved = localStorage.getItem('agro_warehouses');
      const parsed = saved ? JSON.parse(saved) : mockWarehouses;
      return parsed[0]?.name || '';
    })(), hasSubUnit: false, subUnitName: '', subUnitMultiplier: 1, type: 'local' }
  );

  const [isInflationModalOpen, setInflationModalOpen] = useState(false);
  const [inflationRate, setInflationRate] = useState(10);

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.barcode.includes(search)
  );

  // ZAYİ (WASTAGE) LOGIC
  const handleWastageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wastageProduct) return;
    if (wastageQty > wastageProduct.stock) {
      toast.error('Zayi miktarı mevcut stoktan fazla olamaz!');
      return;
    }

    setProducts(products.map(p =>
      p.id === wastageProduct.id ? { ...p, stock: p.stock - wastageQty } : p
    ));

    toast.success(`${wastageQty} adet zayi işlemi GTS'ye kuyruklandı.\nSebep: ${wastageNote || 'Belirtilmedi'}`, { duration: 4000 });
    setWastageModalOpen(false);
    setWastageProduct(null);
    setWastageNote('');
  };

  // TRANSFER LOGIC
  const handleTransferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferProduct || !targetWarehouse || transferQty <= 0) return;
    
    if (transferQty > transferProduct.stock) {
      toast.error('Transfer miktarı stoktan fazla olamaz.');
      return;
    }

    const targetWhName = warehouses.find(w => w.id === targetWarehouse)?.name || targetWarehouse;

    setProducts(products.map(p => {
      if (p.id === transferProduct.id) {
        return { ...p, stock: p.stock - transferQty };
      }
      return p;
    }));

    if (transferProduct.type === 'gts' || transferProduct.type === 'bkts') {
      toast.success(`GTS Bildirimi: ${transferQty} adet karekod arka planda otomatik seçildi ve Bakanlığa sevk fişi kesildi.`, { icon: '🤖', duration: 6000 });
    }
    
    toast.success(`${transferQty} adet ${transferProduct.name}, ${targetWhName} konumuna başarıyla aktarıldı!`, { icon: '📦' });
    setTransferModalOpen(false);
    setTransferProduct(null);
    setTransferQty(1);
    setTargetWarehouse('');
  };

  // ADD NEW PRODUCT LOGIC
  const handleGenerateInternalBarcode = () => {
    const internal = "AGRO-" + Math.floor(10000 + Math.random() * 90000);
    setNewProd({ ...newProd, barcode: internal });
    toast.success(`İç Barkod Üretildi: ${internal}`);
  };

  const handleBarcodeChange = (val: string) => {
    let newB = val;
    let lot = newProd.lotNumber || '';
    let exp = newProd.expirationDate || '';
    let isParsed = false;

    // Simulate GS1 parsing (e.g., "(01)12345678901234(17)261231(10)LOT789")
    if (val.includes('(17)') && val.includes('(10)')) {
      const dateMatch = val.match(/\(17\)(\d{2})(\d{2})(\d{2})/);
      if (dateMatch) {
        const year = `20${dateMatch[1]}`;
        const month = dateMatch[2];
        const day = dateMatch[3];
        exp = `${year}-${month}-${day}`;
        isParsed = true;
      }
      const lotMatch = val.match(/\(10\)([a-zA-Z0-9]+)/);
      if (lotMatch) {
        lot = lotMatch[1];
        isParsed = true;
      }

      const gtinMatch = val.match(/\(01\)(\d+)/);
      if (gtinMatch) {
        newB = gtinMatch[1];
      }
    }

    setNewProd({ ...newProd, barcode: newB, lotNumber: lot, expirationDate: exp });
    if (isParsed) {
      toast.success('GS1 DataMatrix Çözümlendi: LOT ve SKT otomatik dolduruldu.', { icon: '✅' });
    }
  };

  const handleEditClick = (p: ProductDetail) => {
    setEditingProductId(p.id);
    setNewProd({
      name: p.name,
      barcode: p.barcode,
      buyPrice: p.buyPrice,
      sellPrice: p.sellPrice,
      stock: p.stock,
      taxRate: p.taxRate,
      lotNumber: p.lotNumber || '',
      expirationDate: p.expirationDate || '',
      isPrescriptionRequired: p.isPrescriptionRequired || false,
      location: p.location || warehouses[0]?.name || '',
      type: p.type,
      hasSubUnit: false, subUnitName: p.unit || '', subUnitMultiplier: 1
    });
    setAddModalOpen(true);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProd.name || !newProd.barcode) {
      toast.error('İsim ve Barkod zorunludur. Yoksa "AGRO Üret" butonunu kullanın.');
      return;
    }

    const isPesticide = newProd.name.toLowerCase().includes('ilaç');
    if (isPesticide && (!newProd.lotNumber || !newProd.expirationDate)) {
      toast.error('Zirai ilaçlarda Parti No (LOT) ve SKT zorunludur!');
      return;
    }

    let finalStock = Number(newProd.stock);
    let finalName = newProd.name || '';
    let finalBuyPrice = Number(newProd.buyPrice);
    let finalSellPrice = Number(newProd.sellPrice);

    if (!editingProductId && newProd.hasSubUnit && newProd.subUnitMultiplier && newProd.subUnitMultiplier > 1) {
        finalStock = finalStock * newProd.subUnitMultiplier;
        if (finalBuyPrice > 0) finalBuyPrice = finalBuyPrice / newProd.subUnitMultiplier;
        if (finalSellPrice > 0) finalSellPrice = finalSellPrice / newProd.subUnitMultiplier;
        if (newProd.subUnitName) {
            finalName = `${finalName} (${newProd.subUnitName})`;
        }
    }

    if (editingProductId) {
       const updatedProducts = products.map(p => {
          if (p.id === editingProductId) {
             return {
                ...p,
                ...newProd,
                name: finalName,
                stock: finalStock,
                buyPrice: finalBuyPrice,
                sellPrice: finalSellPrice,
                unit: newProd.hasSubUnit ? newProd.subUnitName : p.unit
             } as ProductDetail;
          }
          return p;
       });
       setProducts(updatedProducts);
       const targetInMock = mockInventory.find(p => p.id === editingProductId);
       if (targetInMock) {
          Object.assign(targetInMock, { ...newProd, name: finalName, stock: finalStock, buyPrice: finalBuyPrice, sellPrice: finalSellPrice, unit: newProd.hasSubUnit ? newProd.subUnitName : targetInMock.unit });
       }
       toast.success('Ürün güncellendi.', { icon: '📝' });
    } else {
       const freshProduct: ProductDetail = {
         id: Math.random().toString(),
         barcode: newProd.barcode || '',
         name: finalName,
         stock: finalStock,
         buyPrice: finalBuyPrice,
         sellPrice: finalSellPrice,
         taxRate: Number(newProd.taxRate),
         lotNumber: newProd.lotNumber || undefined,
         expirationDate: newProd.expirationDate || undefined,
         isPrescriptionRequired: newProd.isPrescriptionRequired,
         location: newProd.location || warehouses[0]?.name || '',
         unit: newProd.hasSubUnit ? newProd.subUnitName : 'Adet',
         type: newProd.type || 'local'
       };

       setProducts([freshProduct, ...products]);
       mockInventory.unshift(freshProduct);
       toast.success('Yeni ürün ambar envanterine eklendi.');
    }

    setAddModalOpen(false);
    setEditingProductId(null);
    resetNewProd();
  };

  // INFLATION WIZARD LOGIC
  const handleInflationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setProducts(products.map(p => ({
      ...p,
      sellPrice: Math.ceil(p.sellPrice * (1 + inflationRate / 100))
    })));
    toast.success(`Tüm ürün satış fiyatlarına %${inflationRate} oranında zam yapıldı!`, { icon: '📈' });
    setInflationModalOpen(false);
  };

  return (
    <div className="space-y-6 flex flex-col h-full relative">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-800 mb-1">Ambar Yönetimi (Backoffice)</h2>
          <p className="text-slate-500 text-sm">GTS bildirimleri, mal kabulü ve ticari istihbarat verileri.</p>
        </div>
        <div className="flex gap-3">
          {role === 'admin' && (
            <button
              onClick={() => setInflationModalOpen(true)}
              className="bg-white text-amber-600 px-4 py-2 rounded-xl text-sm font-bold border border-amber-200 hover:bg-amber-50 transition-colors flex items-center gap-2 shadow-sm"
            >
              <TrendingUp size={16} /> Enflasyon Sihirbazı
            </button>
          )}
          <button
            onClick={() => { setEditingProductId(null); resetNewProd(); setAddModalOpen(true); }}
            className="bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-md shadow-blue-700/20 hover:bg-blue-800 transition-colors flex items-center gap-2"
          >
            <Plus size={16} /> Yeni Mal Kabul
          </button>
        </div>
      </div>

      <div className="bg-slate-50 rounded-2xl border border-slate-200 shadow-xl flex-1 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex gap-4 items-center bg-slate-100">
          <div className="relative flex-1 max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Ürün Ara (İsim veya Barkod)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-sm text-slate-800 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-agro-accent transition-all"
            />
          </div>

          <div className="text-xs text-slate-500 flex items-center gap-4 ml-auto">
            <span className="w-px h-4 bg-white/10" />
            <span>Toplam Kayıt: <strong>{filtered.length}</strong></span>
          </div>
        </div>

        <div className="flex-1 overflow-x-auto">
          <table className="w-full text-left whitespace-nowrap min-w-max">
            <thead className="sticky top-0 bg-white border-b border-slate-200 shadow-sm z-10">
              <tr className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">
                <th className="px-6 py-4 cursor-pointer hover:text-slate-600 flex items-center gap-2">Ürün Bilgisi <ArrowDownUp size={12} /></th>
                <th className="px-6 py-4">Fiziki Stok</th>
                {role === 'admin' && <th className="px-6 py-4 text-right">Alış Fiyatı (KDV Dahil)</th>}
                <th className="px-6 py-4 text-right">Satış Fiyatı (KDV Dahil)</th>
                <th className="px-6 py-4 text-right">KDV</th>
                {role === 'admin' && <th className="px-6 py-4 text-right">Birim Net Kâr</th>}
                <th className="px-6 py-4 text-center">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((p) => {
                const profit = p.sellPrice - p.buyPrice;
                const margin = p.buyPrice > 0 ? ((profit / p.buyPrice) * 100).toFixed(1) : '100';
                return (
                  <tr key={p.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2 mb-1">
                          {p.location && (
                             <span className="text-[10px] bg-white/10 text-slate-600 px-2 py-0.5 rounded-md border border-slate-200 uppercase tracking-wider">{p.location}</span>
                          )}
                          {p.isPrescriptionRequired && (
                             <span className="text-[10px] bg-red-500/20 text-red-400 px-2 py-0.5 rounded-md border border-red-500/30 uppercase tracking-wider font-bold">REÇETELİ</span>
                          )}
                        </div>
                        <span className="text-sm font-semibold text-slate-800">{p.name}</span>
                        <span className="text-xs font-mono text-slate-500 tracking-wider flex items-center gap-2 mt-1">
                          <div className={`w-2 h-2 rounded-full ${p.barcode.startsWith('AGRO') ? 'bg-purple-500' : 'bg-blue-700/50'}`} />
                          {p.barcode}
                        </span>
                        {(p.lotNumber || p.expirationDate) && (
                          <span className="text-[10px] bg-red-500/10 text-red-400 px-1 py-0.5 rounded w-max mt-1 border border-red-500/20">
                            LOT: {p.lotNumber} | SKT: {p.expirationDate}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${p.stock <= 50 ? 'border-amber-500/20 text-amber-500 bg-amber-500/10' : 'border-blue-700/20 text-blue-600 bg-blue-700/10'}`}>
                        {p.stock} {p.unit || 'Adet'}
                      </span>
                    </td>
                    {role === 'admin' && <td className="px-6 py-4 text-right font-mono text-sm text-slate-500">{p.buyPrice.toLocaleString('tr-TR')} ₺</td>}
                    <td className="px-6 py-4 text-right font-mono text-sm text-slate-800 font-bold">{p.sellPrice.toLocaleString('tr-TR')} ₺</td>
                    <td className="px-6 py-4 text-right text-xs text-slate-500">%{p.taxRate}</td>
                    {role === 'admin' && (
                      <td className="px-6 py-4 text-right">
                        <div className="flex flex-col items-end">
                          <span className="text-sm font-bold text-blue-600">+{profit.toLocaleString('tr-TR')} ₺</span>
                          <span className="text-[10px] text-blue-700/70 font-bold tracking-widest">% {margin} Marj</span>
                        </div>
                      </td>
                    )}
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleEditClick(p)}
                          className="text-emerald-500 hover:text-emerald-700 transition-colors"
                          title="Ürünü Düzenle"
                        ><Pencil size={18} /></button>
                        <button
                          onClick={() => { setTransferProduct(p); setTransferModalOpen(true); }}
                          className="text-blue-600 hover:text-blue-800 transition-colors"
                          title="Faturasız Çıkış / Transfer"
                        ><ArrowRightLeft size={18} /></button>
                        <button
                          onClick={() => { setWastageProduct(p); setWastageModalOpen(true); }}
                          className="text-red-400 hover:text-red-600 transition-colors"
                          title="Zayi / Fire Bildir"
                        ><AlertTriangle size={18} /></button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="p-8 text-center text-slate-500">
              Kayıt bulunamadı.
            </div>
          )}
        </div>
      </div>

      {/* --- MODALS --- */}

      {/* 1. Wastage (Zayi) Modal */}
      {isWastageModalOpen && wastageProduct && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setWastageModalOpen(false)}></div>
          <div className="relative max-w-md w-full bg-slate-50 border border-slate-200 rounded-3xl p-6 shadow-2xl">
            <h3 className="text-xl font-bold text-red-600 mb-2 flex items-center gap-2"><AlertTriangle /> Zayi & Fire Bildirimi</h3>
            <p className="text-sm text-slate-500 mb-6">GTS sistemine stok düşümü olarak iletilecektir. Bozuk/patlak/çalınan ürünler için kullanın.</p>

            <form onSubmit={handleWastageSubmit} className="space-y-4">
              <div className="bg-slate-100 p-3 rounded-xl border border-slate-200 mb-4">
                <p className="text-sm font-bold text-slate-800">{wastageProduct.name}</p>
                <p className="text-xs font-mono text-slate-500">{wastageProduct.barcode}</p>
              </div>

              <div className="flex gap-4">
                <div className="w-1/3 space-y-2">
                  <label className="text-xs text-slate-500 uppercase tracking-widest">Adet</label>
                  <input type="number" min="1" max={wastageProduct.stock} value={wastageQty} onChange={e => setWastageQty(Number(e.target.value))} className="w-full bg-white border border-slate-200 p-3 rounded-xl text-slate-800" required />
                </div>
                <div className="w-2/3 space-y-2">
                  <label className="text-xs text-slate-500 uppercase tracking-widest">Açıklama / Sebep</label>
                  <input type="text" placeholder="Örn: Çuval patladı" value={wastageNote} onChange={e => setWastageNote(e.target.value)} className="w-full bg-white border border-slate-200 p-3 rounded-xl text-slate-800" required />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setWastageModalOpen(false)} className="flex-1 px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium rounded-xl transition-colors">İptal</button>
                <button type="submit" className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl transition-colors font-bold shadow-md shadow-red-600/20">GTS'ye Bildir</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Transfer Modal */}
      {isTransferModalOpen && transferProduct && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setTransferModalOpen(false)}></div>
          <div className="relative max-w-md w-full bg-white border border-slate-200 rounded-3xl p-8 shadow-2xl animate-in zoom-in-95">
            <div className="w-12 h-12 bg-blue-50 text-blue-700 rounded-2xl flex items-center justify-center mb-6 border border-blue-100">
                <Box size={24} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Kurumsal Depo Transferi</h3>
            <p className="text-sm text-slate-500 mb-6 font-medium">Bu işlem fatura oluşturmaz. Stok kendi depolarınız arasında fiziki ve dijital olarak taşınır.</p>

            {(transferProduct.type === 'gts' || transferProduct.type === 'bkts') && (
              <div className="bg-orange-50 border border-orange-200 p-4 rounded-xl mb-6 flex gap-3 text-orange-800">
                <ShieldCheck className="shrink-0 mt-0.5 text-orange-600" size={18} />
                <p className="text-xs font-semibold leading-relaxed">
                  Bu bir Bakanlık (GTS/BKTS) ürünüdür! Transfer işlemi sırasında karekod okutmanıza gerek yoktur, miktar bazlı en eski karekodlar <strong>otomatik bildirim</strong> ile Tarım Bakanlığına iletilecektir.
                </p>
              </div>
            )}

            <form onSubmit={handleTransferSubmit} className="space-y-5">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <p className="text-sm font-bold text-slate-800">{transferProduct.name}</p>
                <div className="flex gap-4 mt-2">
                   <p className="text-xs font-mono text-slate-500 bg-white px-2 py-1 rounded border border-slate-200">Stok: {transferProduct.stock}</p>
                   <p className="text-xs text-slate-500 bg-white px-2 py-1 rounded border border-slate-200 uppercase">{transferProduct.location}</p>
                </div>
              </div>

              <div className="flex gap-4 items-end">
                <div className="w-1/3">
                  <label className="text-xs text-slate-500 uppercase tracking-widest block mb-2 font-bold">Miktar</label>
                  <input type="number" min="1" max={transferProduct.stock} value={transferQty} onChange={e => setTransferQty(Number(e.target.value))} className="w-full bg-slate-50 border border-slate-200 p-3.5 rounded-xl text-slate-800 font-mono text-lg font-bold outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" required />
                </div>
                <div className="w-2/3">
                  <label className="text-xs text-slate-500 uppercase tracking-widest block mb-2 font-bold">Hedef Depo / Ambar</label>
                  <select value={targetWarehouse} onChange={e => setTargetWarehouse(e.target.value)} className="w-full bg-slate-50 border border-slate-200 p-3.5 rounded-xl text-slate-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" required>
                    <option value="">-- Depo Seçiniz --</option>
                    {warehouses.filter(w => w.name !== transferProduct.location).map(w => <option key={w.id} value={w.id}>{w.code} - {w.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-100 mt-2">
                <button type="button" onClick={() => setTransferModalOpen(false)} className="flex-1 px-4 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl transition-colors font-medium text-sm">İptal</button>
                <button type="submit" className="flex-[2] flex justify-center items-center gap-2 px-4 py-3.5 bg-blue-700 hover:bg-blue-800 text-white border border-blue-800 rounded-xl transition-colors font-bold shadow-md shadow-blue-700/20 text-sm">
                  Aktarımı Onayla <ArrowRightLeft size={16} />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. Add Product Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setAddModalOpen(false)}></div>
          <div className="relative max-w-2xl w-full bg-slate-50 border border-slate-200 rounded-3xl p-6 shadow-2xl">
            <h3 className="text-xl font-bold text-blue-600 mb-2 flex items-center gap-2"><Plus /> {editingProductId ? 'Ürünü Düzenle' : 'Yeni Ambar Kabul'}</h3>
            <p className="text-sm text-slate-500 mb-6">{editingProductId ? 'Ürün bilgilerini ve stok adetini güncelleyin.' : 'El ile ürün tanımlayın. Barkodu yoksa AGRO İç Barkod atayabilirsiniz.'}</p>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div className="flex flex-col gap-4">

                {/* 1 & 2. Barcode & Product Name */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-500 uppercase tracking-widest block mb-1">Barkod / Karekod (GS1)</label>
                    <div className="flex gap-2">
                      <input type="text" value={newProd.barcode} onChange={e => handleBarcodeChange(e.target.value)} className="flex-1 w-full bg-white border border-slate-200 p-3 rounded-xl text-slate-800 font-mono outline-none focus:border-blue-700/50" required placeholder="Okutun..." />
                      <button type="button" onClick={handleGenerateInternalBarcode} className="px-3 py-3 bg-white text-purple-600 border border-purple-200 rounded-xl hover:bg-purple-50 font-bold text-xs flex items-center justify-center gap-1 transition-colors whitespace-nowrap"><Tag size={14} /> Üret</button>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 uppercase tracking-widest block mb-1">Ürün Adı</label>
                    <input type="text" value={newProd.name} onChange={e => setNewProd({ ...newProd, name: e.target.value })} className="w-full bg-white border border-slate-200 p-3 rounded-xl text-slate-800 outline-none focus:border-blue-700/50" required placeholder="Örn: 50Kg Çuval Gübre" />
                  </div>
                </div>

                {/* 3. LOT and SKT */}
                <div className="flex gap-4">
                  <div className="flex-1 relative">
                    <label className="text-xs text-slate-500 uppercase tracking-widest flex items-center justify-between mb-1">
                      Parti No (LOT)
                      {newProd.lotNumber && <span className="text-blue-600 flex items-center gap-1 ml-2 text-[10px]"><ShieldCheck size={12} /> GS1</span>}
                    </label>
                    <input type="text" value={newProd.lotNumber || ''} onChange={e => setNewProd({ ...newProd, lotNumber: e.target.value })} className={`w-full bg-white border p-3 rounded-xl text-slate-800 outline-none transition-colors ${newProd.lotNumber ? 'border-blue-700/50 shadow-[0_0_10px_rgba(16,185,129,0.1)]' : 'border-slate-200 focus:border-red-500/50'}`} placeholder="LOT-XXX" />
                  </div>
                  <div className="flex-1 relative">
                    <label className="text-xs text-slate-500 uppercase tracking-widest flex items-center justify-between mb-1">
                      S.K.T.
                      {newProd.expirationDate && <span className="text-blue-600 flex items-center gap-1 ml-2 text-[10px]"><ShieldCheck size={12} /> GS1</span>}
                    </label>
                    <input type="date" value={newProd.expirationDate || ''} onChange={e => setNewProd({ ...newProd, expirationDate: e.target.value })} className={`w-full bg-white border p-3 rounded-xl text-slate-800 outline-none transition-colors ${newProd.expirationDate ? 'border-blue-700/50 shadow-[0_0_10px_rgba(16,185,129,0.1)]' : 'border-slate-200 focus:border-red-500/50'}`} />
                  </div>
                </div>

                {/* Supplier Field Removed */}

                {/* 5. Stock and Tax */}
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="text-xs text-slate-500 uppercase tracking-widest block mb-1">Stok (Adet)</label>
                    <input type="number" min="1" value={newProd.stock || ''} onChange={e => setNewProd({ ...newProd, stock: Number(e.target.value) })} className="w-full bg-white border border-slate-200 p-3 rounded-xl text-slate-800 outline-none focus:border-blue-700/50" required placeholder="0" />
                  </div>
                  <div className="flex-1">
                    <label className="text-xs text-slate-500 uppercase tracking-widest block mb-1">KDV Oranı (%)</label>
                    <select value={newProd.taxRate} onChange={e => setNewProd({ ...newProd, taxRate: Number(e.target.value) })} className="w-full bg-white border border-slate-200 p-3 rounded-xl text-slate-800 outline-none focus:border-blue-700/50">
                      <option value="1">%1 KDV</option>
                      <option value="10">%10 KDV</option>
                      <option value="20">%20 KDV</option>
                    </select>
                  </div>
                </div>

                {/* 6. Pricing (Admin only) */}
                {role === 'admin' && (
                  <div className="flex gap-4">
                    <div className="flex-1">
                      <label className="text-xs text-slate-500 uppercase tracking-widest block mb-1">Alış Maliyeti (₺)</label>
                      <input type="number" min="0" value={newProd.buyPrice || ''} onChange={e => setNewProd({ ...newProd, buyPrice: Number(e.target.value) })} className="w-full bg-white border border-slate-200 p-3 rounded-xl text-slate-800 outline-none text-red-400 font-mono focus:border-red-500/50" required placeholder="0.00" />
                    </div>
                    <div className="flex-1">
                      <label className="text-xs text-slate-500 uppercase tracking-widest block mb-1">Satış Fiyatı (₺)</label>
                      <input type="number" min="0" value={newProd.sellPrice || ''} onChange={e => setNewProd({ ...newProd, sellPrice: Number(e.target.value) })} className="w-full bg-white border border-slate-200 p-3 rounded-xl text-slate-800 outline-none text-blue-600 font-mono font-bold focus:border-blue-700/50" required placeholder="0.00" />
                    </div>
                  </div>
                )}
                
                {/* 7. Ek Özellikler (Lokasyon, Reçete, Alt Birim) */}
                <div className="space-y-4 pt-4 border-t border-slate-200">
                    <div className="flex gap-4">
                        <div className="flex-1">
                            <label className="text-xs text-slate-500 uppercase tracking-widest block mb-1">Stok Konumu</label>
                            <select value={newProd.location} onChange={e => setNewProd({...newProd, location: e.target.value})} className="w-full bg-white border border-slate-200 p-3 rounded-xl text-slate-800 outline-none focus:border-blue-700/50">
                                {warehouses.map(w => (
                                    <option key={w.id} value={w.name}>{w.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="flex-1 flex items-center pt-5">
                            <label className="flex items-center gap-3 cursor-pointer group">
                                <div className="relative">
                                    <input type="checkbox" checked={newProd.isPrescriptionRequired} onChange={e => setNewProd({...newProd, isPrescriptionRequired: e.target.checked})} className="sr-only peer" />
                                    <div className="w-10 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-500"></div>
                                </div>
                                <span className="text-sm font-medium text-red-400 group-hover:text-red-300 transition-colors">Reçeteli Satılır</span>
                            </label>
                        </div>
                    </div>

                    {/* Alt Birim (Birim Parçalama) */}
                    <div className="bg-slate-100 p-4 rounded-2xl border border-slate-200 space-y-3">
                        <label className="flex items-center gap-3 cursor-pointer group mb-2">
                            <div className="relative">
                                <input type="checkbox" checked={newProd.hasSubUnit} onChange={e => setNewProd({...newProd, hasSubUnit: e.target.checked})} className="sr-only peer" />
                                <div className="w-10 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-700"></div>
                            </div>
                            <span className="text-sm font-medium text-slate-600 group-hover:text-slate-800 transition-colors">Birim Parçalama (Alt Birim) Kullan</span>
                        </label>
                        
                        {newProd.hasSubUnit && (
                            <div className="flex gap-4 items-end animate-in slide-in-from-top-2">
                                <div className="flex-1">
                                    <label className="text-xs text-slate-500 uppercase tracking-widest block mb-1">Alt Birim Adı</label>
                                    <input type="text" value={newProd.subUnitName || ''} onChange={e => setNewProd({...newProd, subUnitName: e.target.value})} className="w-full bg-white border border-slate-200 p-3 rounded-xl text-slate-800 outline-none focus:border-blue-700/50" placeholder="Örn: Litre, Zarf" />
                                </div>
                                <div className="flex-1">
                                    <label className="text-xs text-slate-500 uppercase tracking-widest block mb-1">Çarpan (1 Ana Birim = ?)</label>
                                    <input type="number" min="1" value={newProd.subUnitMultiplier || ''} onChange={e => setNewProd({...newProd, subUnitMultiplier: Number(e.target.value)})} className="w-full bg-white border border-slate-200 p-3 rounded-xl text-slate-800 outline-none focus:border-blue-700/50" placeholder="Örn: 50" />
                                </div>
                            </div>
                        )}
                    </div>
                </div>

              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-200 mt-4">
                <button type="button" onClick={() => { setAddModalOpen(false); setEditingProductId(null); resetNewProd(); }} className="flex-1 px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium rounded-xl transition-colors">İptal</button>
                <button type="submit" className="flex-1 px-4 py-3 bg-blue-700 hover:bg-blue-800 text-white rounded-xl transition-colors font-bold shadow-md shadow-blue-700/20 active:scale-95">{editingProductId ? 'Kaydet' : 'Ambara Ekle'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. Inflation Wizard Modal */}
      {role === 'admin' && isInflationModalOpen && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setInflationModalOpen(false)}></div>
          <div className="relative max-w-sm w-full bg-slate-50 border border-slate-200 rounded-3xl p-6 shadow-2xl">
            <h3 className="text-xl font-bold text-amber-600 mb-2 flex items-center gap-2"><TrendingUp /> Enflasyon Motoru</h3>
            <p className="text-sm text-slate-500 mb-6">Tüm ambar ürünlerine toplu zam uygulayıp satış fiyatlarını günceller.</p>

            <form onSubmit={handleInflationSubmit} className="space-y-4">
              <div>
                <label className="text-xs text-slate-500 uppercase tracking-widest block mb-2 text-center">Uygulanacak Zam Oranı</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-amber-600 text-2xl">%</span>
                  <input
                    type="number"
                    value={inflationRate}
                    onChange={e => setInflationRate(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 p-6 rounded-2xl text-slate-800 outline-none focus:border-amber-500/50 text-center text-4xl font-black font-mono tracking-tight"
                    min="1" max="200" required
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setInflationModalOpen(false)} className="flex-1 px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium rounded-xl transition-colors">Vazgeç</button>
                <button type="submit" className="flex-1 px-4 py-3 bg-amber-500 hover:bg-amber-600 border border-amber-600 text-white rounded-xl transition-colors font-bold active:scale-95 shadow-md shadow-amber-500/20">Uygula (%{inflationRate})</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
