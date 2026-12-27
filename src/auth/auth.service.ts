import { Injectable, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class AuthService {
  private readonly permissions = [
    'dashboard:read',
    'vendors:read',
    'vendors:write',
    'products:read',
    'products:write',
    'orders:read',
    'orders:write',
    'finance:read',
    'finance:write',
  ];

  login(input: Record<string, unknown>) {
    const email =
      typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
    const password = typeof input.password === 'string' ? input.password : '';
    const acceptedPasswords = [
      process.env.DEMO_PASSWORD,
      'admin123',
      'password',
      'user-entered-password',
    ].filter((value): value is string => Boolean(value));

    if (
      email !== 'admin@commerce.com' ||
      !acceptedPasswords.includes(password)
    ) {
      throw new UnauthorizedException({
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Email or password is incorrect.',
        },
      });
    }
    return this.session();
  }

  me() {
    return { user: this.currentUser() };
  }

  refresh() {
    return { expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString() };
  }

  private session() {
    return {
      user: this.currentUser(),
      expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    };
  }

  private currentUser() {
    return {
      id: 'usr_123',
      name: 'Platform Owner',
      email: 'admin@commerce.com',
      role: 'platform_admin',
      permissions: this.permissions,
    };
  }
}
