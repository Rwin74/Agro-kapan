import { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { Search, PackageMinus, RefreshCw } from 'lucide-react';

interface Product {
  id: string;
  barcode: string;
  name: string;
  stock: number;
}

const mockProducts: Product[] = [
  { id: '1', barcode: '8690011223344', name: 'Üre Gübresi 50kg', stock: 12 },
  { id: '2', barcode: '8690055667788', name: 'Zirai Don İlacı 1L', stock: 45 },
  { id: '3', barcode: '8690099887766', name: 'DAP Kompoze Gübre 50kg', stock: 3 },
];

export default function Products() {
  const [products, setProducts] = useState<Product[]>(mockProducts);
  const [barcodeInput, setBarcodeInput] = useState('');
  const [search, setSearch] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  // Global Barcode Listener Simulation
  useEffect(() => {
    // Focus invisible input to capture barcode scanner 
    inputRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      // If user is not typing in a specific input field, we capture it for barcode
      if (e.key && document.activeElement?.tagName !== 'INPUT') {
        inputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!barcodeInput.trim()) return;

    // Simulate instant stock deduction
    const index = products.findIndex(p => p.barcode === barcodeInput);
    if (index !== -1) {
      const newProducts = [...products];
      if (newProducts[index].stock > 0) {
        newProducts[index].stock -= 1;
        
        toast.success(`${newProducts[index].name} satıldı. (Kalan: ${newProducts[index].stock})`, {
           iconTheme: { primary: '#10b981', secondary: '#fff' }
        });

        if (newProducts[index].stock <= 5) {
           toast(`Kritik Stok Uyarı: ${newProducts[index].name} (${newProducts[index].stock} Kaldı)`, {
               icon: '⚠️',
               style: { background: '#7f1d1d', color: '#fca5a5' }
           });
        }
      } else {
        toast.error('Stokta yeterli ürün yok!');
      }
      setProducts(newProducts);
    } else {
      toast.error('Ürün bulunamadı!');
    }

    setBarcodeInput('');
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.barcode.includes(search)
  );

  return (
    <div className="space-y-6 flex flex-col h-full">
       <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
         <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-800 mb-1">Stok Motoru</h2>
            <p className="text-slate-500 text-sm">Barkod okutularak asenkron stok düşümü yapabilirsiniz.</p>
         </div>
         <div className="flex gap-3">
            <button className="bg-white/5 hover:bg-white/10 text-slate-800 px-4 py-2 rounded-xl text-sm font-medium border border-slate-200 transition-colors flex items-center gap-2">
              <RefreshCw size={16} /> Senkronize
            </button>
            <button className="bg-agro-accent text-agro-900 px-4 py-2 rounded-xl text-sm font-bold shadow-lg hover:shadow-agro-accent/20 transition-all flex items-center gap-2">
              <PackageMinus size={16} /> Manuel Satış
            </button>
         </div>
       </div>

       {/* Barcode Listener Form */}
       <form onSubmit={handleBarcodeSubmit} className="relative z-10 w-full max-w-md hidden">
         <input 
           ref={inputRef}
           type="text"
           value={barcodeInput}
           onChange={(e) => setBarcodeInput(e.target.value)}
           className="w-full opacity-0 absolute pointer-events-none"
         />
       </form>

       <div className="bg-slate-50 rounded-2xl border border-slate-200 flex-1 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-100">
             <div className="relative w-full max-w-sm">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input 
                  type="text" 
                  placeholder="Ürün Ara (İsim veya Barkod)"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-sm text-slate-800 placeholder-gray-500 focus:ring-1 focus:ring-agro-accent focus:border-agro-accent/50 transition-all"
                />
             </div>
             <span className="text-xs text-slate-500 hidden sm:inline-block">Okuyucu Bekleniyor... DİT 👉🏼</span>
          </div>

          <div className="flex-1 overflow-y-auto w-full p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
               {filteredProducts.map((p) => (
                 <div key={p.id} className="bg-white border-l border-b border-slate-200 border-t border-r border-t-white/10 border-r-white/10 rounded-xl p-5 hover:bg-white/[0.03] transition-colors relative group">
                    <p className="font-mono text-xs tracking-wider text-slate-500 mb-2">{p.barcode}</p>
                    <h4 className="font-semibold text-slate-800 text-lg">{p.name}</h4>
                    
                    <div className="mt-4 flex items-center justify-between">
                       <span className="text-xs font-medium text-slate-500">KALAN STOK</span>
                       <span className={`text-2xl font-bold ${p.stock <= 5 ? 'text-red-400' : 'text-slate-800'}`}>
                         {p.stock}
                       </span>
                    </div>

                    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                       <button onClick={() => { setBarcodeInput(p.barcode); setTimeout(() => handleBarcodeSubmit({ preventDefault: () => {} } as any), 50); }} className="p-2 bg-agro-accent/10 border border-agro-accent/20 rounded-lg text-agro-accent hover:bg-agro-accent hover:text-agro-900 transition-all">
                         <PackageMinus size={16} />
                       </button>
                    </div>
                 </div>
               ))}
            </div>
          </div>
       </div>
    </div>
  );
}
