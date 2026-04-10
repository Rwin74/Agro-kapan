export interface SaleRecord {
  id: string;
  date: string;
  productName: string;
  barcode: string;
  qty: number;
  unitPrice: number;
  totalPrice: number;
  paymentMethod: 'Nakit' | 'Tek Çekim' | '3 Taksit' | 'Veresiye (Harman)';
  profit: number;
  status: 'Başarılı' | 'İptal' | 'İade';
  lotNumber?: string;
  expirationDate?: string;
  customerId?: string;
  customerName?: string;
}

const today = new Date();
const yesterday = new Date(today);
yesterday.setDate(yesterday.getDate() - 1);
const lastWeek = new Date(today);
lastWeek.setDate(lastWeek.getDate() - 5);

export const mockSales: SaleRecord[] = [
  {
    id: "TRX-1001",
    date: today.toISOString(),
    productName: "Üre Gübresi 50kg",
    barcode: "8690011223344",
    qty: 10,
    unitPrice: 1250,
    totalPrice: 12500,
    paymentMethod: "Nakit",
    profit: 2000,
    status: "Başarılı",
  },
  {
    id: "TRX-1002",
    date: today.toISOString(),
    productName: "Zirai Don İlacı",
    barcode: "8690055667788",
    qty: 2,
    unitPrice: 450,
    totalPrice: 900,
    paymentMethod: "Tek Çekim",
    profit: 340,
    status: "Başarılı",
    lotNumber: "LOT-5541",
    expirationDate: "2026-04-15"
  },
  {
    id: "TRX-1003",
    date: yesterday.toISOString(),
    productName: "DAP Kompoze Gübre 50kg",
    barcode: "8690099887766",
    qty: 20,
    unitPrice: 1600,
    totalPrice: 32000,
    paymentMethod: "Veresiye (Harman)",
    profit: 4000,
    status: "Başarılı",
    customerId: "c2",
    customerName: "Kemal Akın"
  },
  {
    id: "TRX-1004",
    date: yesterday.toISOString(),
    productName: "Ot İlacı (Herbisit)",
    barcode: "8691122334455",
    qty: 5,
    unitPrice: 750,
    totalPrice: 3750,
    paymentMethod: "3 Taksit",
    profit: 1250,
    status: "İptal",
    lotNumber: "LOT-9902"
  },
  {
    id: "TRX-1005",
    date: lastWeek.toISOString(),
    productName: "Üre Gübresi 50kg",
    barcode: "8690011223344",
    qty: 2,
    unitPrice: 1250,
    totalPrice: 2500,
    paymentMethod: "Nakit",
    profit: 400,
    status: "İade"
  }
];
