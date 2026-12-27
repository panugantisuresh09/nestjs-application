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
  Query,
} from '@nestjs/common';
import { CommerceService } from './commerce.service.js';

type Input = Record<string, unknown>;
@Controller('v1')
export class CommerceController {
  constructor(private readonly commerce: CommerceService) {}
  @Get('vendors') getVendors(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('search') search?: string,
    @Query('status') status?: string,
    @Query('verificationStatus') verificationStatus?: string,
  ) {
    return this.commerce.getVendors({
      page,
      pageSize,
      search,
      status,
      verificationStatus,
    });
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
  @Patch('vendors/:id/verification') updateVendorVerification(
    @Param('id') id: string,
    @Body() body: Input,
  ) {
    return this.commerce.updateVendorVerification(id, body);
  }
  @Patch('vendors/:id/status') updateVendorStatus(
    @Param('id') id: string,
    @Body() body: Input,
  ) {
    return this.commerce.updateVendor(id, body);
  }
  @Get('products') getProducts(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('search') search?: string,
    @Query('category') category?: string,
    @Query('status') status?: string,
    @Query('vendorId') vendorId?: string,
  ) {
    return this.commerce.getProducts({
      page,
      pageSize,
      search,
      category,
      status,
      vendorId,
    });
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
  @Patch('products/:id/inventory') adjustInventory(
    @Param('id') id: string,
    @Body() body: Input,
  ) {
    return this.commerce.adjustInventory(id, body);
  }
  @Get('orders') getOrders(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('status') status?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('search') search?: string,
  ) {
    return this.commerce.getOrders({
      page,
      pageSize,
      status,
      from,
      to,
      search,
    });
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
  @Patch('orders/:id/status') updateOrderStatus(
    @Param('id') id: string,
    @Body() body: Input,
  ) {
    return this.commerce.updateOrderStatus(id, body);
  }
  @Post('orders/:id/shipments') addShipment(
    @Param('id') id: string,
    @Body() body: Input,
  ) {
    return this.commerce.addShipment(id, body);
  }
  @Post('orders/:id/cancel') cancelOrder(@Param('id') id: string) {
    return this.commerce.updateOrderStatus(id, { status: 'cancelled' });
  }
  @Get('settlements') getSettlements(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('vendorId') vendorId?: string,
    @Query('status') status?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.commerce.getSettlements({
      page,
      pageSize,
      vendorId,
      status,
      from,
      to,
    });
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
  @Post('settlements/:id/payout') payoutSettlement(
    @Param('id') id: string,
    @Body() body: Input,
  ) {
    return this.commerce.payoutSettlement(id, body);
  }
  @Get('commission-rules') getCommissionRules() {
    return this.commerce.getCommissionRules();
  }
  @Patch('commission-rules/:id') updateCommissionRule(
    @Param('id') id: string,
    @Body() body: Input,
  ) {
    return this.commerce.updateCommissionRule(id, body);
  }
  @Get('dashboard/summary') getDashboardSummary(
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.commerce.getDashboardSummary(from, to);
  }
}
