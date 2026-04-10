export interface WarehouseDetail {
    id: string;
    name: string;
    code: string;
    location: string;
}

// Default initial warehouses
export const mockWarehouses: WarehouseDetail[] = [
    { id: 'wh-1', name: 'Ana Depo', code: 'ANA-01', location: 'Merkez' },
    { id: 'wh-2', name: 'Şube 1', code: 'SUBE-01', location: 'Denizli Şube' },
    { id: 'wh-3', name: 'Gübre Tankı', code: 'TANK-01', location: 'Açık Alan' }
];
