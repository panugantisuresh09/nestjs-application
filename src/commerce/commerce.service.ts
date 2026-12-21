import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  CatalogProduct,
  CommerceOrder,
  DashboardSummary,
  Settlement,
  Vendor,
} from './commerce.types.js';

type Input = Record<string, unknown>;
const roundMoney = (value: number) => Math.round(value * 100) / 100;

@Injectable()
export class CommerceService {
  private vendors: Vendor[] = [
    {
      id: 'VEN-1001',
      name: 'Northwind Home',
      contact: 'Avery Chen',
      category: 'Home & Living',
      region: 'North America',
      gmv: 428600,
      verification: 'Verified',
      status: 'Active',
    },
  ];
  private products: CatalogProduct[] = [
    {
      id: '1',
      sku: 'HME-2048',
      product: 'Arc Ceramic Table Lamp',
      category: 'Home & Living / Lighting',
      brand: 'Form & Field',
      inventory: 248,
      price: 129,
      status: 'Approved',
    },
  ];
  private orders: CommerceOrder[] = [
    {
      orderId: 'ORD-2048',
      customer: 'Northwest Retail Group',
      items: 8,
      productCount: 3,
      placed: new Date().toISOString(),
      total: 2480,
      fulfillment: 'Awaiting dispatch',
      status: 'Confirmed',
    },
  ];
  private settlements: Settlement[] = [
    {
      settlementId: 'STL-9021',
      period: 'Current period',
      grossSales: 428600,
      commissionRate: 8,
      commission: 34288,
      payout: 394312,
      status: 'Scheduled',
    },
  ];
  private productSequence = 1;
  private vendorSequence = 1001;
  private orderSequence = 2048;
  private settlementSequence = 9021;

  getVendors(): Vendor[] {
    return [...this.vendors];
  }
  getVendor(id: string): Vendor {
    return this.byId(this.vendors, id, 'Vendor');
  }
  createVendor(input: Input): Vendor {
    const vendor: Vendor = {
      id: `VEN-${++this.vendorSequence}`,
      name: this.text(input, 'name'),
      contact: this.text(input, 'contact'),
      category: this.text(input, 'category'),
      region: this.text(input, 'region'),
      gmv: 0,
      verification: 'In review',
      status: 'Pending',
    };
    this.vendors.push(vendor);
    return vendor;
  }
  updateVendor(id: string, input: Input): Vendor {
    const current = this.getVendor(id);
    const updated = {
      ...current,
      ...this.pick(input, [
        'name',
        'contact',
        'category',
        'region',
        'verification',
        'status',
      ]),
    } as Vendor;
    this.vendors = this.vendors.map((item) =>
      item.id === id ? updated : item,
    );
    return updated;
  }
  deleteVendor(id: string): void {
    this.vendors = this.remove(this.vendors, id, 'Vendor');
  }

  getProducts(): CatalogProduct[] {
    return [...this.products];
  }
  getProduct(id: string): CatalogProduct {
    return this.byId(this.products, id, 'Product');
  }
  createProduct(input: Input): CatalogProduct {
    const inventory = this.number(input, 'inventory');
    const price = this.number(input, 'price');
    const product: CatalogProduct = {
      id: String(++this.productSequence),
      sku: this.text(input, 'sku'),
      product: this.text(input, 'product'),
      category: this.text(input, 'category'),
      brand: this.text(input, 'brand'),
      inventory,
      price,
      status:
        inventory === 0 ? 'Out of stock' : String(input.status ?? 'Approved'),
    };
    this.products.push(product);
    return product;
  }
  updateProduct(id: string, input: Input): CatalogProduct {
    const current = this.getProduct(id);
    const update = this.pick(input, [
      'sku',
      'product',
      'category',
      'brand',
      'inventory',
      'price',
      'status',
    ]);
    const updated = { ...current, ...update } as CatalogProduct;
    if (
      typeof updated.inventory !== 'number' ||
      updated.inventory < 0 ||
      typeof updated.price !== 'number' ||
      updated.price < 0
    )
      throw new BadRequestException(
        'inventory and price must be non-negative numbers',
      );
    updated.status = updated.inventory === 0 ? 'Out of stock' : updated.status;
    this.products = this.products.map((item) =>
      item.id === id ? updated : item,
    );
    return updated;
  }
  deleteProduct(id: string): void {
    this.products = this.remove(this.products, id, 'Product');
  }

  getOrders(): CommerceOrder[] {
    return [...this.orders];
  }
  getOrder(id: string): CommerceOrder {
    return this.byId(this.orders, id, 'Order', 'orderId');
  }
  createOrder(input: Input): CommerceOrder {
    const order: CommerceOrder = {
      orderId: `ORD-${++this.orderSequence}`,
      customer: this.text(input, 'customer'),
      items: this.number(input, 'items'),
      productCount: this.number(input, 'productCount'),
      placed: new Date().toISOString(),
      total: this.number(input, 'total'),
      fulfillment: String(input.fulfillment ?? 'Awaiting dispatch'),
      status: String(input.status ?? 'Pending'),
    };
    this.orders.push(order);
    return order;
  }
  updateOrder(id: string, input: Input): CommerceOrder {
    const current = this.getOrder(id);
    const updated = {
      ...current,
      ...this.pick(input, ['fulfillment', 'status']),
    } as CommerceOrder;
    this.orders = this.orders.map((item) =>
      item.orderId === id ? updated : item,
    );
    return updated;
  }
  deleteOrder(id: string): void {
    this.orders = this.remove(this.orders, id, 'Order', 'orderId');
  }

  getSettlements(): Settlement[] {
    return [...this.settlements];
  }
  getSettlement(id: string): Settlement {
    return this.byId(this.settlements, id, 'Settlement', 'settlementId');
  }
  createSettlement(input: Input): Settlement {
    const grossSales = this.number(input, 'grossSales');
    const commissionRate =
      input.commissionRate === undefined
        ? 8
        : this.number(input, 'commissionRate');
    const commission = roundMoney((grossSales * commissionRate) / 100);
    const settlement: Settlement = {
      settlementId: `STL-${++this.settlementSequence}`,
      period: this.text(input, 'period'),
      grossSales,
      commissionRate,
      commission,
      payout: roundMoney(grossSales - commission),
      status: String(input.status ?? 'Scheduled'),
    };
    this.settlements.push(settlement);
    return settlement;
  }
  updateSettlement(id: string, input: Input): Settlement {
    const current = this.getSettlement(id);
    const updated = {
      ...current,
      ...this.pick(input, ['period', 'status']),
    } as Settlement;
    this.settlements = this.settlements.map((item) =>
      item.settlementId === id ? updated : item,
    );
    return updated;
  }
  deleteSettlement(id: string): void {
    this.settlements = this.remove(
      this.settlements,
      id,
      'Settlement',
      'settlementId',
    );
  }

  getDashboardSummary(): DashboardSummary {
    return {
      gmv: roundMoney(this.orders.reduce((sum, order) => sum + order.total, 0)),
      commissionRevenue: roundMoney(
        this.settlements.reduce((sum, item) => sum + item.commission, 0),
      ),
      activeVendors: this.vendors.filter((vendor) => vendor.status === 'Active')
        .length,
      catalogProducts: this.products.length,
      orders: this.orders.length,
      settlements: this.settlements.length,
    };
  }

  private text(input: Input, key: string): string {
    const value = input[key];
    if (typeof value !== 'string' || !value.trim())
      throw new BadRequestException(`${key} is required and must be a string`);
    return value.trim();
  }
  private number(input: Input, key: string): number {
    const value = input[key];
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0)
      throw new BadRequestException(
        `${key} is required and must be a non-negative number`,
      );
    return value;
  }
  private pick(input: Input, fields: string[]): Input {
    return Object.fromEntries(
      fields
        .filter((field) => input[field] !== undefined)
        .map((field) => [field, input[field]]),
    );
  }

  private byId<T extends object>(
    rows: T[],
    id: string,
    label: string,
    key = 'id',
  ): T {
    const found = rows.find(
      (row) => (row as Record<string, unknown>)[key] === id,
    );
    if (!found) throw new NotFoundException(`${label} ${id} was not found`);
    return found;
  }

  private remove<T extends object>(
    rows: T[],
    id: string,
    label: string,
    key = 'id',
  ): T[] {
    this.byId(rows, id, label, key);
    const remaining = rows.filter(
      (row) => (row as Record<string, unknown>)[key] !== id,
    );
    if (label === 'Vendor') this.vendors = remaining as Vendor[];
    else if (label === 'Product') this.products = remaining as CatalogProduct[];
    else if (label === 'Order') this.orders = remaining as CommerceOrder[];
    else this.settlements = remaining as Settlement[];
    return remaining;
  }
}
