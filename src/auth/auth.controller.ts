import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { AuthService } from './auth.service.js';

type Input = Record<string, unknown>;

@Controller('v1/auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  login(@Body() body: Input, @Res({ passthrough: true }) response: Response) {
    const result = this.auth.login(body);
    response.cookie('commerce_session', 'demo-session', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 1000,
    });
    return result;
  }

  @Post('refresh')
  refresh() {
    return this.auth.refresh();
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  logout(@Res({ passthrough: true }) response: Response) {
    response.clearCookie('commerce_session');
  }

  @Get('me')
  me() {
    return this.auth.me();
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  forgotPassword() {
    return {
      message: 'If the email exists, a password reset link has been sent.',
    };
  }

  @Post('reset-password')
  resetPassword() {
    return { message: 'Password reset accepted.' };
  }
}
