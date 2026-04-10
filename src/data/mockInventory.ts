export interface ProductDetail {
    id: string;
    barcode: string;
    name: string;
    stock: number;
    buyPrice: number;
    sellPrice: number;
    taxRate: number;
    lotNumber?: string;
    expirationDate?: string;
    isPrescriptionRequired?: boolean;
    location?: string;
    unit?: string;
    type: 'gts' | 'bkts' | 'local';
}

// Initial mock data with some close-to-expiration items
export const mockInventory: ProductDetail[] = [
    { id: '1', barcode: 'GTS123456789ABCDEF1234', name: 'Üre Gübresi 50kg', stock: 120, buyPrice: 1050, sellPrice: 1250, taxRate: 20, location: 'Merkez Dükkan', type: 'gts' },
    { id: '2', barcode: '01086900556677881726041521ABCD1234', name: 'Zirai Don İlacı', stock: 45, buyPrice: 280, sellPrice: 450, taxRate: 20, lotNumber: 'LOT-5541', expirationDate: '2026-04-15', isPrescriptionRequired: true, location: 'Arka Depo', unit: 'Litre', type: 'bkts' }, // expires in ~14 days
    { id: '3', barcode: '8690099887766', name: 'DAP Kompoze Gübre 50kg', stock: 300, buyPrice: 1400, sellPrice: 1600, taxRate: 1, location: 'Arka Depo', type: 'local' },
    { id: '4', barcode: '8691122334455', name: 'Ot İlacı (Herbisit)', stock: 12, buyPrice: 500, sellPrice: 750, taxRate: 20, lotNumber: 'LOT-9902', expirationDate: '2026-03-31', isPrescriptionRequired: true, location: 'Merkez Dükkan', unit: 'Litre', type: 'bkts' }, // expired yesterday
];
