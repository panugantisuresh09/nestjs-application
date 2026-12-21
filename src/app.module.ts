import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { CommerceModule } from './commerce/commerce.module.js';

@Module({
  imports: [CommerceModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
