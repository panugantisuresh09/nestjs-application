import { UnauthorizedException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  it('logs in the demo platform administrator', () => {
    const result = new AuthService().login({
      email: 'admin@commerce.com',
      password: 'admin123',
    });
    expect(result.user.role).toBe('platform_admin');
  });

  it('rejects invalid credentials', () => {
    expect(() =>
      new AuthService().login({
        email: 'admin@commerce.com',
        password: 'wrong',
      }),
    ).toThrow(UnauthorizedException);
  });
});
