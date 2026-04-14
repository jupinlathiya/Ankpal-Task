import api from './axios';
import { Sale, SaleFilter, CreateSaleRequest, SaleStatus } from '../types/sale.types';

export const salesApi = {
    getSales: (params: SaleFilter) =>
        api.get('/sales', { params }),

    getSale: (id: number) =>
        api.get(`/sales/${id}`),

    createSale: (data: CreateSaleRequest) =>
        api.post('/sales', data),

    updateStatus: (id: number, status: SaleStatus) =>
        api.patch(`/sales/${id}/status`, { status }),

    cancelSale: (id: number) =>
        api.delete(`/sales/${id}`),
};
