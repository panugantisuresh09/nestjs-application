import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  CatalogProduct,
  CommissionRule,
  CommerceOrder,
  DashboardSummary,
  PaginatedResponse,
  Settlement,
  Vendor,
} from './commerce.types.js';

type Input = Record<string, unknown>;
const roundMoney = (value: number) => Math.round(value * 100) / 100;

@Injectable()
export class CommerceService {
  private readonly startedAt = new Date().toISOString();
  private vendors: Vendor[] = Array.from({ length: 20 }, (_, index) => {
    const number = index + 1;
    const verificationStatuses = ['verified', 'pending', 'rejected'];
    const accountStatuses = ['active', 'active', 'suspended', 'inactive'];
    const categories = [
      'Home & Living',
      'Electronics',
      'Fashion',
      'Sports',
      'Beauty',
      'Books',
    ];
    const cities = [
      'San Francisco',
      'Austin',
      'Seattle',
      'Chicago',
      'New York',
      'Denver',
    ];
    const verificationStatus =
      verificationStatuses[index % verificationStatuses.length];
    const status = accountStatuses[index % accountStatuses.length];
    const createdAt = new Date(Date.now() - index * 86400000).toISOString();

    return {
      id: `ven_${1000 + number}`,
      name: `Vendor ${number}`,
      businessName: `Northwind Vendor ${number}`,
      contact: `Contact ${number}`,
      contactName: `Representative ${number}`,
      email: `vendor${number}@example.com`,
      address: {
        country: 'US',
        region: ['California', 'Texas', 'Washington', 'Illinois'][index % 4],
        city: cities[index % cities.length],
      },
      category: categories[index % categories.length],
      region: ['North America', 'Europe', 'Asia Pacific'][index % 3],
      gmv: roundMoney(12500 + index * 8750.25),
      currency: 'USD',
      verification:
        verificationStatus === 'verified'
          ? 'Verified'
          : verificationStatus === 'rejected'
            ? 'Rejected'
            : 'In review',
      verificationStatus,
      status: status[0].toUpperCase() + status.slice(1),
      createdAt,
      updatedAt: createdAt,
    };
  });
  private products: CatalogProduct[] = Array.from(
    { length: 20 },
    (_, index) => {
      const number = index + 1;
      const categories = [
        ['Home & Living', 'cat_home', 'Form & Field'],
        ['Electronics', 'cat_electronics', 'Nova Tech'],
        ['Fashion', 'cat_fashion', 'Urban Thread'],
        ['Sports', 'cat_sports', 'Peak Active'],
        ['Beauty', 'cat_beauty', 'Pure Botanics'],
      ];
      const [category, categoryId, brand] =
        categories[index % categories.length];
      const inventory = index === 7 ? 0 : 35 + index * 17;
      const status =
        inventory === 0
          ? 'Out of stock'
          : ['pending', 'approved', 'approved', 'rejected'][index % 4];

      return {
        id: `prd_${4500 + number}`,
        vendorId: `ven_${1001 + (index % 20)}`,
        sku: `NW-${1000 + number}`,
        product: `Marketplace Product ${number}`,
        title: `Marketplace Product ${number}`,
        description: `Description for the ${category.toLowerCase()} marketplace product ${number}.`,
        categoryId,
        category,
        brand,
        inventory,
        price: roundMoney(19.99 + index * 12.75),
        currency: 'USD',
        status,
        createdAt: new Date(Date.now() - index * 43200000).toISOString(),
        updatedAt: new Date(Date.now() - index * 21600000).toISOString(),
      };
    },
  );
  private orders: CommerceOrder[] = Array.from({ length: 20 }, (_, index) => {
    const number = index + 1;
    const statuses = [
      'pending',
      'confirmed',
      'processing',
      'shipped',
      'delivered',
      'cancelled',
      'returned',
    ];
    const fulfillment = [
      'Awaiting dispatch',
      'Packing',
      'In transit',
      'Delivered',
      'Cancelled',
    ][index % 5];
    const total = roundMoney(75 + index * 143.65);

    return {
      orderId: `ORD-${2048 + index}`,
      customer: `Customer ${number}`,
      items: 1 + (index % 8),
      productCount: 1 + (index % 4),
      placed: new Date(Date.now() - index * 3600000).toISOString(),
      total,
      fulfillment,
      status:
        statuses[index % statuses.length][0].toUpperCase() +
        statuses[index % statuses.length].slice(1),
    };
  });
  private settlements: Settlement[] = Array.from({ length: 20 }, (_, index) => {
    const number = index + 1;
    const grossSales = roundMoney(5000 + index * 2250.5);
    const commissionRate = 8;
    const commission = roundMoney((grossSales * commissionRate) / 100);
    const statuses = ['pending', 'processing', 'paid', 'failed', 'cancelled'];
    const periodEnd = new Date(Date.now() - index * 7 * 86400000);
    const periodStart = new Date(periodEnd);
    periodStart.setDate(periodStart.getDate() - 6);

    return {
      settlementId: `STL-${9021 + index}`,
      period: `${periodStart.toISOString().slice(0, 10)} - ${periodEnd.toISOString().slice(0, 10)}`,
      grossSales,
      commissionRate,
      commission,
      payout: roundMoney(grossSales - commission),
      status:
        statuses[index % statuses.length][0].toUpperCase() +
        statuses[index % statuses.length].slice(1),
    };
  });
  private commissionRules: CommissionRule[] = Array.from(
    { length: 20 },
    (_, index) => ({
      id: index === 0 ? 'rule_default' : `rule_${1000 + index}`,
      rate: index === 0 ? 8 : 5 + (index % 6),
      effectiveFrom: new Date(Date.now() + index * 30 * 86400000)
        .toISOString()
        .slice(0, 10),
      ...(index > 0 && index % 4 === 0
        ? { vendorId: `ven_${1000 + index}` }
        : {}),
    }),
  );
  private productSequence = 4520;
  private vendorSequence = 1020;
  private orderSequence = 2067;
  private settlementSequence = 9040;

  getVendors(query: Input = {}): PaginatedResponse<Vendor> {
    let rows = [...this.vendors];
    const search = this.optionalText(query, 'search')?.toLowerCase();
    const status = this.optionalText(query, 'status');
    const verificationStatus = this.optionalText(query, 'verificationStatus');
    if (search)
      rows = rows.filter((row) =>
        `${row.name} ${row.contact} ${row.email ?? ''}`
          .toLowerCase()
          .includes(search),
      );
    if (status)
      rows = rows.filter(
        (row) => row.status.toLowerCase() === status.toLowerCase(),
      );
    if (verificationStatus)
      rows = rows.filter(
        (row) =>
          (row.verificationStatus ?? row.verification).toLowerCase() ===
          verificationStatus.toLowerCase(),
      );
    return this.paginate(rows, query);
  }
  getVendor(id: string): Vendor {
    return this.byId(this.vendors, id, 'Vendor');
  }
  createVendor(input: Input): Vendor {
    const now = new Date().toISOString();
    const address =
      input.address && typeof input.address === 'object'
        ? (input.address as { country: string; region: string; city: string })
        : undefined;
    const vendor: Vendor = {
      id: `ven_${++this.vendorSequence}`,
      name: this.text(input, 'name', input.businessName),
      businessName: this.text(input, 'businessName', input.name),
      contact: this.text(input, 'contact', input.contactName),
      contactName: this.text(input, 'contactName', input.contact),
      email: typeof input.email === 'string' ? input.email : undefined,
      address,
      category: this.text(input, 'category'),
      region: address?.region ?? String(input.region ?? ''),
      gmv: 0,
      currency: typeof input.currency === 'string' ? input.currency : 'USD',
      verification: 'In review',
      verificationStatus: 'pending',
      status: 'Pending',
      createdAt: now,
      updatedAt: now,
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
        'businessName',
        'contact',
        'contactName',
        'email',
        'address',
        'category',
        'region',
        'verification',
        'verificationStatus',
        'status',
      ]),
      updatedAt: new Date().toISOString(),
    } as Vendor;
    this.vendors = this.vendors.map((item) =>
      item.id === id ? updated : item,
    );
    return updated;
  }
  deleteVendor(id: string): void {
    this.vendors = this.remove(this.vendors, id, 'Vendor');
  }
  updateVendorVerification(id: string, input: Input): Vendor {
    const status = this.text(input, 'status');
    if (!['pending', 'verified', 'rejected'].includes(status.toLowerCase()))
      throw new BadRequestException(
        'status must be pending, verified, or rejected',
      );
    const vendor = this.getVendor(id);
    const updated = {
      ...vendor,
      verificationStatus: status.toLowerCase(),
      verification:
        status === 'verified'
          ? 'Verified'
          : status === 'rejected'
            ? 'Rejected'
            : 'In review',
      updatedAt: new Date().toISOString(),
    };
    this.vendors = this.vendors.map((item) =>
      item.id === id ? updated : item,
    );
    return updated;
  }

  getProducts(query: Input = {}): PaginatedResponse<CatalogProduct> {
    let rows = [...this.products];
    const search = this.optionalText(query, 'search')?.toLowerCase();
    const category = this.optionalText(query, 'category');
    const status = this.optionalText(query, 'status');
    const vendorId = this.optionalText(query, 'vendorId');
    if (search)
      rows = rows.filter((row) =>
        `${row.sku} ${row.product} ${row.brand}`.toLowerCase().includes(search),
      );
    if (category)
      rows = rows.filter(
        (row) => row.category.toLowerCase() === category.toLowerCase(),
      );
    if (status)
      rows = rows.filter(
        (row) => row.status.toLowerCase() === status.toLowerCase(),
      );
    if (vendorId) rows = rows.filter((row) => row.vendorId === vendorId);
    return this.paginate(rows, query);
  }
  getProduct(id: string): CatalogProduct {
    return this.byId(this.products, id, 'Product');
  }
  createProduct(input: Input): CatalogProduct {
    const inventory = this.number(input, 'inventory');
    const price = this.number(input, 'price');
    const now = new Date().toISOString();
    const product: CatalogProduct = {
      id: `prd_${++this.productSequence}`,
      vendorId: typeof input.vendorId === 'string' ? input.vendorId : undefined,
      sku: this.text(input, 'sku'),
      product: this.text(input, 'product', input.title),
      title: this.text(input, 'title', input.product),
      description:
        typeof input.description === 'string' ? input.description : undefined,
      categoryId:
        typeof input.categoryId === 'string' ? input.categoryId : undefined,
      category:
        typeof input.category === 'string'
          ? input.category
          : typeof input.categoryId === 'string'
            ? input.categoryId
            : '',
      brand: this.text(input, 'brand'),
      inventory,
      price,
      currency: typeof input.currency === 'string' ? input.currency : 'USD',
      status:
        inventory === 0 ? 'Out of stock' : String(input.status ?? 'Approved'),
      createdAt: now,
      updatedAt: now,
    };
    this.products.push(product);
    return product;
  }
  updateProduct(id: string, input: Input): CatalogProduct {
    const current = this.getProduct(id);
    const update = this.pick(input, [
      'sku',
      'product',
      'title',
      'description',
      'vendorId',
      'categoryId',
      'category',
      'brand',
      'inventory',
      'price',
      'currency',
      'status',
    ]);
    const updated = {
      ...current,
      ...update,
      updatedAt: new Date().toISOString(),
    } as CatalogProduct;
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
  adjustInventory(id: string, input: Input): CatalogProduct {
    const current = this.getProduct(id);
    const adjustment = input.adjustment;
    if (typeof adjustment !== 'number' || !Number.isFinite(adjustment))
      throw new BadRequestException('adjustment must be a finite number');
    const inventory = current.inventory + adjustment;
    if (!Number.isInteger(inventory) || inventory < 0)
      throw new BadRequestException(
        'inventory adjustment would create invalid stock',
      );
    const updated = {
      ...current,
      inventory,
      status: inventory === 0 ? 'Out of stock' : current.status,
      updatedAt: new Date().toISOString(),
    };
    this.products = this.products.map((item) =>
      item.id === id ? updated : item,
    );
    return updated;
  }

  getOrders(query: Input = {}): PaginatedResponse<CommerceOrder> {
    let rows = [...this.orders];
    const status = this.optionalText(query, 'status');
    const search = this.optionalText(query, 'search')?.toLowerCase();
    if (status)
      rows = rows.filter(
        (row) => row.status.toLowerCase() === status.toLowerCase(),
      );
    if (search)
      rows = rows.filter((row) =>
        `${row.orderId} ${row.customer}`.toLowerCase().includes(search),
      );
    return this.paginate(rows, query);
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

  getSettlements(query: Input = {}): PaginatedResponse<Settlement> {
    let rows = [...this.settlements];
    const status = this.optionalText(query, 'status');
    const vendorId = this.optionalText(query, 'vendorId');
    if (status)
      rows = rows.filter(
        (row) => row.status.toLowerCase() === status.toLowerCase(),
      );
    if (vendorId)
      rows = rows.filter(
        (row) =>
          (row as Settlement & { vendorId?: string }).vendorId === vendorId,
      );
    return this.paginate(rows, query);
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

  getDashboardSummary(
    _from?: string,
    _to?: string,
  ): DashboardSummary & {
    salesGmv: number;
    currency: string;
    recentOrders: unknown[];
    recentSettlements: unknown[];
  } {
    return {
      gmv: roundMoney(this.orders.reduce((sum, order) => sum + order.total, 0)),
      salesGmv: roundMoney(
        this.orders.reduce((sum, order) => sum + order.total, 0),
      ),
      currency: 'USD',
      commissionRevenue: roundMoney(
        this.settlements.reduce((sum, item) => sum + item.commission, 0),
      ),
      activeVendors: this.vendors.filter((vendor) => vendor.status === 'Active')
        .length,
      catalogProducts: this.products.length,
      orders: this.orders.length,
      settlements: this.settlements.length,
      recentOrders: this.orders.slice(-5).map((order) => ({
        id: order.orderId,
        customerName: order.customer,
        total: order.total,
        currency: 'USD',
        status: order.status,
        createdAt: order.placed,
      })),
      recentSettlements: this.settlements.slice(-5).map((settlement) => ({
        id: settlement.settlementId,
        vendorName: 'Northwind Goods',
        commission: settlement.commission,
        currency: 'USD',
        status: settlement.status,
        createdAt: this.startedAt,
      })),
    };
  }

  updateOrderStatus(id: string, input: Input): CommerceOrder {
    const status = this.text(input, 'status');
    const allowed = [
      'pending',
      'confirmed',
      'processing',
      'shipped',
      'delivered',
      'cancelled',
      'returned',
    ];
    if (!allowed.includes(status.toLowerCase()))
      throw new BadRequestException('status is not a valid order status');
    const current = this.getOrder(id);
    const updated = {
      ...current,
      status: status.toLowerCase(),
    } as CommerceOrder;
    this.orders = this.orders.map((item) =>
      item.orderId === id ? updated : item,
    );
    return updated;
  }

  addShipment(
    id: string,
    input: Input,
  ): {
    id: string;
    carrier: string;
    trackingNumber: string;
    shippedAt: string;
  } {
    this.getOrder(id);
    return {
      id: `ship_${Date.now()}`,
      carrier: this.text(input, 'carrier'),
      trackingNumber: this.text(input, 'trackingNumber'),
      shippedAt:
        typeof input.shippedAt === 'string'
          ? input.shippedAt
          : new Date().toISOString(),
    };
  }

  payoutSettlement(id: string, input: Input): Settlement {
    const current = this.getSettlement(id);
    if (
      typeof input.idempotencyKey !== 'string' ||
      !input.idempotencyKey.trim()
    )
      throw new BadRequestException('idempotencyKey is required');
    const updated = { ...current, status: 'Paid' } as Settlement;
    this.settlements = this.settlements.map((item) =>
      item.settlementId === id ? updated : item,
    );
    return updated;
  }

  getCommissionRules(): CommissionRule[] {
    return [...this.commissionRules];
  }

  updateCommissionRule(id: string, input: Input): CommissionRule {
    const current = this.commissionRules.find((rule) => rule.id === id);
    if (!current)
      throw new NotFoundException(`Commission rule ${id} was not found`);
    const updated = {
      ...current,
      ...(input.rate !== undefined ? { rate: this.number(input, 'rate') } : {}),
      ...(typeof input.effectiveFrom === 'string'
        ? { effectiveFrom: input.effectiveFrom }
        : {}),
      ...(typeof input.vendorId === 'string'
        ? { vendorId: input.vendorId }
        : {}),
    };
    this.commissionRules = this.commissionRules.map((rule) =>
      rule.id === id ? updated : rule,
    );
    return updated;
  }

  private paginate<T>(rows: T[], query: Input): PaginatedResponse<T> {
    const page = this.pageNumber(query.page, 1);
    const pageSize = this.pageNumber(query.pageSize, 25);
    const boundedPageSize = Math.min(Math.max(pageSize, 1), 100);
    const start = (page - 1) * boundedPageSize;
    return {
      data: rows.slice(start, start + boundedPageSize),
      page,
      pageSize: boundedPageSize,
      total: rows.length,
    };
  }

  private pageNumber(value: unknown, fallback: number): number {
    if (typeof value !== 'string' && typeof value !== 'number') return fallback;
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0
      ? Math.floor(parsed)
      : fallback;
  }

  private optionalText(input: Input, key: string): string | undefined {
    const value = input[key];
    return typeof value === 'string' && value.trim() ? value.trim() : undefined;
  }

  private text(input: Input, key: string, alias?: unknown): string {
    const value = input[key] ?? alias;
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
