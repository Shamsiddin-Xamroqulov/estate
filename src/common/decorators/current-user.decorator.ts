import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Role } from '../constants/roles';

export class AuthUser {
  sub!: number;
  role!: Role;
  phone_number!: string;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUser => {
    const request = ctx.switchToHttp().getRequest<{ user: AuthUser }>();
    return request.user;
  },
);
