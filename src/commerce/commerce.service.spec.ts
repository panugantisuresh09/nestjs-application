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
});
