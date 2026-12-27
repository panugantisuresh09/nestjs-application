import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { CommerceModule } from './commerce/commerce.module.js';
import { AuthModule } from './auth/auth.module.js';

@Module({
  imports: [CommerceModule, AuthModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
