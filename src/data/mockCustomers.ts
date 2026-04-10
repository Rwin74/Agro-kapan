export interface CustomerDetail {
  id: string;
  name: string;
  phone: string;
  tcKey: string;
  debt: number;
  riskLimit: number;
  lastVisit: string;
  purchaseHistory?: { date: string; productName: string; qty: number; barcode: string; }[];
}

export const mockCustomers: CustomerDetail[] = [
  { id: 'c1', name: 'Hasan Yılmaz', phone: '05551234567', tcKey: '12345678901', debt: 15400, riskLimit: 50000, lastVisit: '10 Mart 2026', purchaseHistory: [
     { date: '15 Şubat 2026', productName: 'Üre Gübresi 50kg', qty: 10, barcode: '8690011223344' },
     { date: '21 Şubat 2026', productName: 'Zirai Don İlacı', qty: 2, barcode: '8690055667788' }
  ] },
  { id: 'c2', name: 'Kemal Akın', phone: '05329876543', tcKey: '98765432109', debt: 85000, riskLimit: 60000, lastVisit: '15 Mart 2026', purchaseHistory: [
     { date: '12 Ocak 2026', productName: 'DAP Kompoze Gübre 50kg', qty: 20, barcode: '8690099887766' }
  ] },
  { id: 'c3', name: 'Ayşe Demir (Pancar)', phone: '05055554433', tcKey: '55544433322', debt: 0, riskLimit: 100000, lastVisit: '20 Mart 2026', purchaseHistory: [
     { date: '12 Mart 2026', productName: 'Ot İlacı (Herbisit)', qty: 5, barcode: '8691122334455' }
  ] },
];
