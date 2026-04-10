export interface SupplierDetail {
    id: string;
    name: string;
    contact: string;
    taxNumber: string;
    debt: number; // Our debt to them (Bizim onlara borcumuz)
    lastOperation: string;
}

export const mockSuppliers: SupplierDetail[] = [
    { id: 's1', name: 'Toros Gübre A.Ş.', contact: '0850 111 2233', taxNumber: '8550012345', debt: 150000, lastOperation: '25 Mart 2026' },
    { id: 's2', name: 'Hektaş Ticaret T.A.Ş.', contact: '0212 999 8877', taxNumber: '4600098765', debt: 45000, lastOperation: '28 Mart 2026' },
    { id: 's3', name: 'İgsaş A.Ş.', contact: '0262 333 4455', taxNumber: '4700022334', debt: 0, lastOperation: '01 Nisan 2026' },
];
