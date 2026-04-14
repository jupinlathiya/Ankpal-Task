import api from './axios';
import { Purchase, PurchaseFilter, CreatePurchaseRequest, PurchaseStatus } from '../types/purchase.types';

export const purchasesApi = {
    getPurchases: (params: PurchaseFilter) =>
        api.get('/purchases', { params }),

    getPurchase: (id: number) =>
        api.get(`/purchases/${id}`),

    createPurchase: (data: CreatePurchaseRequest) =>
        api.post('/purchases', data),

    updateStatus: (id: number, status: PurchaseStatus) =>
        api.patch(`/purchases/${id}/status`, { status }),

    cancelPurchase: (id: number) =>
        api.delete(`/purchases/${id}`),
};
