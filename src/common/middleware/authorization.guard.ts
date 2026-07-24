
import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Roles } from './roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.get(Roles, context.getHandler());
    console.log(roles)
    if (!roles) {
      return true;
    }
    const request = context.switchToHttp().getRequest();
    const role = request.user.role;
if (!roles.includes(role)) {
    return false;
}

return true;
  }
}
