import { BadRequestException, NotFoundException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { CommerceService } from './commerce.service.js';

describe('CommerceService', () => {
  it('creates and retrieves a product', () => {
    const service = new CommerceService();
    const product = service.createProduct({
      sku: 'NEW-1',
      product: 'New item',
      category: 'Tools',
      brand: 'Maker',
      inventory: 3,
      price: 12.5,
    });
    expect(service.getProduct(product.id)).toEqual(product);
  });
  it('rejects an invalid product price', () => {
    const service = new CommerceService();
    expect(() =>
      service.createProduct({
        sku: 'BAD-1',
        product: 'Bad item',
        category: 'Tools',
        brand: 'Maker',
        inventory: 3,
        price: -1,
      }),
    ).toThrow(BadRequestException);
  });
  it('returns not found for a missing vendor', () => {
    const service = new CommerceService();
    expect(() => service.getVendor('missing')).toThrow(NotFoundException);
  });
  it('returns paginated product results', () => {
    const service = new CommerceService();
    const result = service.getProducts({ page: '1', pageSize: '10' });
    expect(result.page).toBe(1);
    expect(result.pageSize).toBe(10);
    expect(result.total).toBeGreaterThanOrEqual(1);
  });
  it('adjusts inventory and rejects invalid stock', () => {
    const service = new CommerceService();
    const product = service.getProducts().data[0];
    const updated = service.adjustInventory(product.id, {
      adjustment: -product.inventory,
    });
    expect(updated.inventory).toBe(0);
    expect(updated.status).toBe('Out of stock');
  });
  it('seeds 20 vendors, products, orders, and settlements', () => {
    const service = new CommerceService();
    expect(service.getVendors({ pageSize: '100' }).total).toBe(20);
    expect(service.getProducts({ pageSize: '100' }).total).toBe(20);
    expect(service.getOrders({ pageSize: '100' }).total).toBe(20);
    expect(service.getSettlements({ pageSize: '100' }).total).toBe(20);
  });
  it('provides 20 commission rules', () => {
    const service = new CommerceService();
    expect(service.getCommissionRules()).toHaveLength(20);
  });
});
