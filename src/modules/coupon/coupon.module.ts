import { Module } from '@nestjs/common';
import TokenService from 'src/common/token/token.service';
import { JwtService } from '@nestjs/jwt';
import { UserRepository } from 'src/Repository/user.repository';
import { UserModel } from 'src/models/user.model';
import { S3Service } from 'src/utiliti/service/S3.service';
import { CouponController } from './coupon.controller';
import { CouponService } from './coupon.service';
import { CouponRepository } from 'src/Repository/coupon.repository';
import { CouponModel } from 'src/models/coupon.model';


@Module({
  imports: [
    UserModel,CouponModel
  ],
  controllers: [CouponController],
  providers: [
    TokenService,
    JwtService,
    UserRepository,
    S3Service,
    CouponService,
    CouponRepository
  ],
})
export class CouponModule {}
