import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CommerceService } from './commerce.service.js';

type Input = Record<string, unknown>;
@Controller()
export class CommerceController {
  constructor(private readonly commerce: CommerceService) {}
  @Get('vendors') getVendors() {
    return this.commerce.getVendors();
  }
  @Get('vendors/:id') getVendor(@Param('id') id: string) {
    return this.commerce.getVendor(id);
  }
  @Post('vendors') createVendor(@Body() body: Input) {
    return this.commerce.createVendor(body);
  }
  @Patch('vendors/:id') updateVendor(
    @Param('id') id: string,
    @Body() body: Input,
  ) {
    return this.commerce.updateVendor(id, body);
  }
  @Delete('vendors/:id') @HttpCode(HttpStatus.NO_CONTENT) deleteVendor(
    @Param('id') id: string,
  ) {
    this.commerce.deleteVendor(id);
  }
  @Get('products') getProducts() {
    return this.commerce.getProducts();
  }
  @Get('products/:id') getProduct(@Param('id') id: string) {
    return this.commerce.getProduct(id);
  }
  @Post('products') createProduct(@Body() body: Input) {
    return this.commerce.createProduct(body);
  }
  @Patch('products/:id') updateProduct(
    @Param('id') id: string,
    @Body() body: Input,
  ) {
    return this.commerce.updateProduct(id, body);
  }
  @Delete('products/:id') @HttpCode(HttpStatus.NO_CONTENT) deleteProduct(
    @Param('id') id: string,
  ) {
    this.commerce.deleteProduct(id);
  }
  @Get('orders') getOrders() {
    return this.commerce.getOrders();
  }
  @Get('orders/:id') getOrder(@Param('id') id: string) {
    return this.commerce.getOrder(id);
  }
  @Post('orders') createOrder(@Body() body: Input) {
    return this.commerce.createOrder(body);
  }
  @Patch('orders/:id') updateOrder(
    @Param('id') id: string,
    @Body() body: Input,
  ) {
    return this.commerce.updateOrder(id, body);
  }
  @Delete('orders/:id') @HttpCode(HttpStatus.NO_CONTENT) deleteOrder(
    @Param('id') id: string,
  ) {
    this.commerce.deleteOrder(id);
  }
  @Get('settlements') getSettlements() {
    return this.commerce.getSettlements();
  }
  @Get('settlements/:id') getSettlement(@Param('id') id: string) {
    return this.commerce.getSettlement(id);
  }
  @Post('settlements') createSettlement(@Body() body: Input) {
    return this.commerce.createSettlement(body);
  }
  @Patch('settlements/:id') updateSettlement(
    @Param('id') id: string,
    @Body() body: Input,
  ) {
    return this.commerce.updateSettlement(id, body);
  }
  @Delete('settlements/:id') @HttpCode(HttpStatus.NO_CONTENT) deleteSettlement(
    @Param('id') id: string,
  ) {
    this.commerce.deleteSettlement(id);
  }
  @Get('dashboard/summary') getDashboardSummary() {
    return this.commerce.getDashboardSummary();
  }
}
