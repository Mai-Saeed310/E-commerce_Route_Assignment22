import { Module } from '@nestjs/common';
import TokenService from 'src/common/token/token.service';
import { JwtService } from '@nestjs/jwt';
import { UserRepository } from 'src/Repository/user.repository';
import { UserModel } from 'src/models/user.model';
import { S3Service } from 'src/utiliti/service/S3.service';
import { CouponRepository } from 'src/Repository/coupon.repository';
import { CouponModel } from 'src/models/coupon.model';
import { CouponService } from '../coupon/coupon.service';
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import { OrderModel } from 'src/models/order.model';
import { OrderRepository } from 'src/Repository/order.repository';
import { CartRepository } from 'src/Repository/cart.repository';
import { CartModel } from 'src/models/cart.model';
import { ProductRepository } from 'src/Repository/product.repository';
import { ProductModel } from 'src/models/product.model';
import { StripeService } from 'src/utiliti/service/strip.service';

@Module({
  imports: [UserModel, CouponModel, OrderModel, CartModel, ProductModel],
  controllers: [OrderController],
  providers: [
    TokenService,
    JwtService,
    UserRepository,
    CouponService,
    CouponRepository,
    OrderService,
    OrderRepository,
    CartRepository,
    ProductRepository,
    StripeService
  ],
})
export class OrderModule {}
