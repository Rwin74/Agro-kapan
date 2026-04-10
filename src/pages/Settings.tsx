import { useState } from 'react';
import toast from 'react-hot-toast';
import { Save, Server, Receipt, Building2, Plus, Trash2 } from 'lucide-react';
import { mockWarehouses, type WarehouseDetail } from '../data/mockWarehouses';

export default function Settings() {
  const [formData, setFormData] = useState(() => {
    const saved = localStorage.getItem('agro_integration_settings');
    if (saved) return JSON.parse(saved);
    return {
      companyName: 'Agro-Kapan Gübre & İlaç',
      vkn: '1112223334',
      address: 'Zirai Donanım Mah. No:4 Denizli',
      parasutApiKey: '',
      parasutCompanyId: '',
      ziraatPosId: ''
    };
  });

  const [warehouses, setWarehouses] = useState<WarehouseDetail[]>(() => {
    const saved = localStorage.getItem('agro_warehouses');
    if (saved) return JSON.parse(saved);
    return mockWarehouses;
  });

  const [newWhName, setNewWhName] = useState('');
  const [newWhCode, setNewWhCode] = useState('');
  const [newWhLoc, setNewWhLoc] = useState('');

  const handleSave = () => {
    localStorage.setItem('agro_integration_settings', JSON.stringify(formData));
    localStorage.setItem('agro_warehouses', JSON.stringify(warehouses));
    toast.success('Tüm ayarlar ve depolar kaydedildi.', { icon: '🛡️' });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddWarehouse = () => {
     if(!newWhName || !newWhCode) return toast.error("Depo Tanımı ve Kod alanları zorunludur.");
     const newWh: WarehouseDetail = { id: 'wh-' + Date.now(), name: newWhName, code: newWhCode, location: newWhLoc };
     setWarehouses([...warehouses, newWh]);
     setNewWhName(''); setNewWhCode(''); setNewWhLoc('');
     toast.success('Yeni depo eklendi, kaydetmeyi unutmayın.');
  };

  const handleRemoveWarehouse = (id: string) => {
     setWarehouses(warehouses.filter(w => w.id !== id));
  };

  return (
    <div className="space-y-8 max-w-5xl text-slate-800">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-800 mb-1">Şirket ve Entegrasyon Yönetimi</h2>
        <p className="text-slate-500 text-sm">GTS/BKTS Devlet Sistemleri, E-Fatura Entegratörleri ve Kurum İçi Depo Bağlantılarınızı yönetin.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        
        {/* GTS SETTINGS */}
        <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm relative">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center">
               <Server className="text-blue-600 w-5 h-5"/>
            </div>
            <h3 className="text-lg font-bold text-slate-800">Devlet GTS/BKTS API</h3>
          </div>

          <div className="space-y-5">
            <div className="space-y-2 relative">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Bağlantı Adresi (Endpoint)</label>
              <input name="apiEndpoint" type="url" value={formData.apiEndpoint} onChange={handleChange} placeholder="https://gts.tarimorman.gov.tr/api/v1/..." className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:ring-1 focus:ring-blue-500 transition-all text-sm"/>
            </div>
            <div className="grid grid-cols-2 gap-4">
               <div className="space-y-2 relative">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Kullanıcı Adı</label>
                  <input name="username" type="text" value={formData.username} onChange={handleChange} placeholder="TC Kimlik" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:ring-1 focus:ring-blue-500 transition-all text-sm"/>
               </div>
               <div className="space-y-2 relative">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Şifre</label>
                  <input name="password" type="password" value={formData.password} onChange={handleChange} placeholder="••••••••" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:ring-1 focus:ring-blue-500 transition-all text-sm font-mono"/>
               </div>
            </div>
            <div className="space-y-2 relative">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">GTS Yetki Anahtarı (Token)</label>
              <input name="token" type="password" value={formData.token} onChange={handleChange} placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..." className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:ring-1 focus:ring-blue-500 transition-all text-sm font-mono"/>
            </div>
          </div>
        </div>

        {/* E-INVOICE SETTINGS */}
        <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm relative">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center">
               <Receipt className="text-orange-600 w-5 h-5"/>
            </div>
            <h3 className="text-lg font-bold text-slate-800">E-Fatura Özel Entegratör</h3>
          </div>

          <div className="space-y-5">
            <div className="space-y-2 relative">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Entegratör Firma</label>
              <select name="eInvoicer" value={formData.eInvoicer} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:ring-1 focus:ring-blue-500 transition-all text-sm appearance-none outline-none">
                <option value="edm">EDM Bilişim Sistemleri (Standart)</option>
                <option value="uyumsoft">Uyumsoft</option>
                <option value="digitalplanet">Digital Planet</option>
                <option value="qnb">QNB eFinans</option>
              </select>
            </div>
            
            <div className="space-y-2 relative">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1">Şirket VKN / TCKN</label>
              <input name="vkn" type="text" value={formData.vkn} onChange={handleChange} placeholder="Vergi No giriniz" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:ring-1 focus:ring-blue-500 transition-all text-sm font-mono"/>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 mt-4 text-slate-600">
               <p className="text-xs font-medium leading-relaxed">
                 Satış terminalinde E-Fatura kesebilmeniz için Mali Mühür/E-İmza ile GİB üzerinden seçtiğiniz operatörün yetkilendirmesini tamamlamış olmanız gerekmektedir.
               </p>
            </div>
          </div>
        </div>

        {/* WAREHOUSE CRUD MANAGEMENT */}
        <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm relative xl:col-span-2">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center">
               <Building2 className="text-blue-600 w-5 h-5"/>
            </div>
            <h3 className="text-lg font-bold text-slate-800">Depo Yönetimi (Sevk Noktaları)</h3>
          </div>

          <div className="space-y-6">
             <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                 <div className="md:col-span-1">
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1 mb-2">Depo Kodu *</label>
                    <input value={newWhCode} onChange={e => setNewWhCode(e.target.value)} type="text" placeholder="Örn: ANA-01" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:ring-1 focus:ring-blue-500 text-sm font-mono"/>
                 </div>
                 <div className="md:col-span-1">
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1 mb-2">Depo Tanımı *</label>
                    <input value={newWhName} onChange={e => setNewWhName(e.target.value)} type="text" placeholder="Örn: Merkez Depo" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:ring-1 focus:ring-blue-500 text-sm"/>
                 </div>
                 <div className="md:col-span-1">
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest ml-1 mb-2">Konum (Ops.)</label>
                    <input value={newWhLoc} onChange={e => setNewWhLoc(e.target.value)} type="text" placeholder="Adres / Bölge" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:ring-1 focus:ring-blue-500 text-sm"/>
                 </div>
                 <div className="md:col-span-1">
                    <button onClick={handleAddWarehouse} className="w-full bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 font-bold px-4 py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 text-sm">
                       <Plus size={16} /> Ekle
                    </button>
                 </div>
             </div>

             <div className="bg-slate-50 border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-sm">
                   <thead className="bg-slate-100 border-b border-slate-200">
                      <tr>
                         <th className="py-3 px-4 font-bold text-slate-500">Depo Kodu</th>
                         <th className="py-3 px-4 font-bold text-slate-500">Depo Adı</th>
                         <th className="py-3 px-4 font-bold text-slate-500">Konum</th>
                         <th className="py-3 px-4 font-bold text-slate-500 w-24 text-center">İşlem</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-100">
                      {warehouses.map(wh => (
                          <tr key={wh.id} className="hover:bg-white transition-colors">
                             <td className="py-3 px-4 font-mono font-bold text-slate-700">{wh.code}</td>
                             <td className="py-3 px-4 text-slate-800">{wh.name}</td>
                             <td className="py-3 px-4 text-slate-500">{wh.location}</td>
                             <td className="py-3 px-4 text-center">
                                 <button onClick={() => handleRemoveWarehouse(wh.id)} className="text-slate-400 hover:text-red-500 transition-colors p-1">
                                    <Trash2 size={16} />
                                 </button>
                             </td>
                          </tr>
                      ))}
                      {warehouses.length === 0 && (
                          <tr><td colSpan={4} className="py-4 text-center text-slate-400">Hiç depo yok.</td></tr>
                      )}
                   </tbody>
                </table>
             </div>
          </div>
        </div>

      </div>

      {/* FOOTER ACTIONS */}
      <div className="flex justify-end pt-4 pb-12">
        <button 
          onClick={handleSave}
          className="bg-blue-700 hover:bg-blue-800 text-white font-bold px-8 py-4 rounded-2xl transition-all shadow-lg active:scale-[0.98] flex items-center gap-3 text-sm"
        >
          <Save size={18} />
          Yerel Değişiklikleri Kaydet
        </button>
      </div>

    </div>
  );
}
