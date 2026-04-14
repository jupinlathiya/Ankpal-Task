import { Sale } from './sale.types';

export interface DashboardStats {
    totalProducts: number;
    totalSales: number;
    totalPurchases: number;
    totalOrders: number;
    lowStockCount: number;
    todaysSales: number;
    recentOrders: Sale[];
}
