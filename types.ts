
export interface Product {
  id: string;
  name: string;
  buyPrice: number;
  sellPrice: number;
  quantity: number;
  expiryDate: string;
  lowStockAlert: number;
}

export interface SaleItem {
  productId: string;
  name: string;
  quantity: number;
  sellPrice: number;
  buyPrice: number;
}

export enum SaleStatus {
  CASH = 'CASH',
  DUE = 'DUE'
}

export interface Sale {
  id: string;
  date: string;
  items: SaleItem[];
  totalAmount: number;
  totalProfit: number;
  paidAmount: number;
  dueAmount: number;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  status: SaleStatus;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
  totalDue: number;
  paymentHistory: PaymentRecord[];
}

export interface PaymentRecord {
  id: string;
  date: string;
  amount: number;
}

export interface StoreSettings {
  storeName: string;
  adminPassword: string;
}

export interface DashboardStats {
  todaySales: number;
  todayProfit: number;
  totalDue: number;
  lowStockCount: number;
}
