export interface Vendor {
  id: string;
  name: string;
  businessName?: string;
  contact: string;
  contactName?: string;
  email?: string;
  address?: {
    country: string;
    region: string;
    city: string;
  };
  category: string;
  region: string;
  gmv: number;
  currency?: string;
  verification: string;
  verificationStatus?: string;
  status: string;
  createdAt?: string;
  updatedAt?: string;
}
export interface CatalogProduct {
  id: string;
  vendorId?: string;
  sku: string;
  product: string;
  title?: string;
  description?: string;
  categoryId?: string;
  category: string;
  brand: string;
  inventory: number;
  price: number;
  currency?: string;
  status: string;
  createdAt?: string;
  updatedAt?: string;
}
export interface CommerceOrder {
  orderId: string;
  customer: string;
  items: number;
  productCount: number;
  placed: string;
  total: number;
  fulfillment: string;
  status: string;
}
export interface Settlement {
  settlementId: string;
  period: string;
  grossSales: number;
  commissionRate: number;
  commission: number;
  payout: number;
  status: string;
}
export interface DashboardSummary {
  gmv: number;
  commissionRevenue: number;
  activeVendors: number;
  catalogProducts: number;
  orders: number;
  settlements: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
}

export interface CommissionRule {
  id: string;
  rate: number;
  effectiveFrom: string;
  vendorId?: string;
}
