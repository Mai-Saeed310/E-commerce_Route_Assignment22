import {Body,Controller, Delete,Get, Param, Post, UploadedFiles ,UsePipes,  ValidationPipe,} from '@nestjs/common';
import { Auth } from 'src/common/middleware/auth.decorator';
import { User } from '../users/user.decorator';
import { type UserDocument } from 'src/models/user.model';
import { CouponService } from './coupon.service';
import { createCouponDto } from './coupon.dto';

@Controller('coupon')
export class CouponController {
  constructor(private readonly productService: CouponService) {}

  @Post('create-coupon')
  @Auth('admin')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  createCoupon(
    @Body() body: createCouponDto,
    @User() user: UserDocument,
  ) {
    return this.productService.createCoupon({ body, user });
  }
}
