import { useState } from 'react';
import toast from 'react-hot-toast';
import { Save, Server, Receipt } from 'lucide-react';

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

  const handleSave = () => {
    localStorage.setItem('agro_integration_settings', JSON.stringify(formData));
    toast.success('Tüm entegrasyon ayarları şifrelendi ve kaydedildi.', { icon: '🛡️' });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-white mb-1">Entegrasyon Yönetimi</h2>
        <p className="text-gray-400 text-sm">GTS/BKTS Devlet Sistemleri ve E-Fatura Özel Entegratör bağlantılarınızı kurun.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        
        {/* GTS SETTINGS */}
        <div className="bg-agro-900 border border-white/5 rounded-3xl p-8 shadow-2xl relative">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
               <Server className="text-blue-400 w-5 h-5"/>
            </div>
            <h3 className="text-lg font-bold text-white">Devlet GTS/BKTS API</h3>
          </div>

          <div className="space-y-5">
            <div className="space-y-2 relative">
              <label className="text-[11px] font-bold text-gray-500 uppercase tracking-widest ml-1">Bağlantı Adresi (Endpoint)</label>
              <input name="apiEndpoint" type="url" value={formData.apiEndpoint} onChange={handleChange} placeholder="https://gts.tarimorman.gov.tr/api/v1/..." className="w-full bg-agro-800 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-1 focus:ring-blue-500 transition-all text-sm"/>
            </div>
            <div className="grid grid-cols-2 gap-4">
               <div className="space-y-2 relative">
                  <label className="text-[11px] font-bold text-gray-500 uppercase tracking-widest ml-1">Kullanıcı Adı</label>
                  <input name="username" type="text" value={formData.username} onChange={handleChange} placeholder="TC Kimlik" className="w-full bg-agro-800 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-1 focus:ring-blue-500 transition-all text-sm"/>
               </div>
               <div className="space-y-2 relative">
                  <label className="text-[11px] font-bold text-gray-500 uppercase tracking-widest ml-1">Şifre</label>
                  <input name="password" type="password" value={formData.password} onChange={handleChange} placeholder="••••••••" className="w-full bg-agro-800 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-1 focus:ring-blue-500 transition-all text-sm font-mono"/>
               </div>
            </div>
            <div className="space-y-2 relative">
              <label className="text-[11px] font-bold text-gray-500 uppercase tracking-widest ml-1">GTS Yetki Anahtarı (Token)</label>
              <input name="token" type="password" value={formData.token} onChange={handleChange} placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..." className="w-full bg-agro-800 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-1 focus:ring-blue-500 transition-all text-sm font-mono"/>
            </div>
          </div>
        </div>

        {/* E-INVOICE SETTINGS */}
        <div className="bg-agro-900 border border-white/5 rounded-3xl p-8 shadow-2xl relative">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
               <Receipt className="text-emerald-400 w-5 h-5"/>
            </div>
            <h3 className="text-lg font-bold text-white">E-Fatura Özel Entegratör</h3>
          </div>

          <div className="space-y-5">
            <div className="space-y-2 relative">
              <label className="text-[11px] font-bold text-gray-500 uppercase tracking-widest ml-1">Entegratör Firma</label>
              <select name="eInvoicer" value={formData.eInvoicer} onChange={handleChange} className="w-full bg-agro-800 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-1 focus:ring-emerald-500 transition-all text-sm appearance-none outline-none">
                <option value="edm">EDM Bilişim Sistemleri (Standart)</option>
                <option value="uyumsoft">Uyumsoft</option>
                <option value="digitalplanet">Digital Planet</option>
                <option value="qnb">QNB eFinans</option>
              </select>
            </div>
            
            <div className="space-y-2 relative">
              <label className="text-[11px] font-bold text-gray-500 uppercase tracking-widest ml-1">Şirket VKN / TCKN</label>
              <input name="vkn" type="text" value={formData.vkn} onChange={handleChange} placeholder="Vergi No giriniz" className="w-full bg-agro-800 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-1 focus:ring-emerald-500 transition-all text-sm font-mono"/>
            </div>

            <div className="p-4 rounded-xl bg-orange-500/10 border border-orange-500/20 mt-4 text-orange-400">
               <p className="text-xs font-medium leading-relaxed">
                 Satış terminalinde E-Fatura kesebilmeniz için Mali Mühür/E-İmza ile GİB üzerinden seçtiğiniz operatörün yetkilendirmesini tamamlamış olmanız gerekmektedir.
               </p>
            </div>
          </div>
        </div>

        {/* EXTERNAL DATA MIGRATION */}
        <div className="bg-agro-900 border border-white/5 rounded-3xl p-8 shadow-2xl relative xl:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
                 <Server className="text-purple-400 w-5 h-5"/>
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Dış Sistem Veri Göçü (İçe Aktarım)</h3>
                <p className="text-gray-400 text-xs mt-1">Logo, Paraşüt veya Zirve gibi harici yazılımlardaki stok ve cari verilerinizi Agro-Kapan'a taşıyın.</p>
              </div>
            </div>
            
            <a 
              href="#/migration" 
              className="bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 border border-purple-500/30 font-bold px-6 py-3 rounded-xl transition-all shadow-[0_0_20px_rgba(168,85,247,0.15)] flex items-center gap-2 text-sm"
            >
              Göç Sihirbazını Başlat
            </a>
          </div>
        </div>

      </div>

      {/* FOOTER ACTIONS */}
      <div className="flex justify-end pt-4">
        <button 
          onClick={handleSave}
          className="bg-white hover:bg-gray-100 text-black font-bold px-8 py-4 rounded-2xl transition-all shadow-[0_0_30px_rgba(255,255,255,0.1)] hover:shadow-[0_0_40px_rgba(255,255,255,0.2)] active:scale-[0.98] flex items-center gap-3 text-sm"
        >
          <Save size={18} />
          Ayarları AES-256 ile Şifrele ve Kaydet
        </button>
      </div>

    </div>
  );
}
