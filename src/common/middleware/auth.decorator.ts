import { roleEnum } from './../enum/user.enum';
import { applyDecorators, UseGuards } from '@nestjs/common';
import { AuthGuard } from './auth.guard';
import { RolesGuard } from './authorization.guard';
import { Roles } from './roles.decorator';



export function Auth(...roles:(keyof typeof roleEnum)[]) {
  return applyDecorators(
    Roles(roles),
    
    UseGuards(AuthGuard, RolesGuard),
  );
}
