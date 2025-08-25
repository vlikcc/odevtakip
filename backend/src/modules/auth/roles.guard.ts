import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { User, UserRole } from '../../entities';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserRole[]) => {
  return (target: any, propertyKey?: string, descriptor?: PropertyDescriptor) => {
    Reflector.createDecorator<UserRole[]>(ROLES_KEY)(target, propertyKey, descriptor);
    Reflect.defineMetadata(ROLES_KEY, roles, target, propertyKey || '');
  };
};

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();
    const currentUser = user as User;

    if (!currentUser || !requiredRoles.includes(currentUser.role)) {
      throw new ForbiddenException('Yetersiz yetki');
    }

    return true;
  }
}

