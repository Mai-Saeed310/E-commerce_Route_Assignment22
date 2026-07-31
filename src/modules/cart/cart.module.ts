import { Module } from '@nestjs/common';
import {  CartService } from './cart.service';
import { CartController } from './cart.controller';
import TokenService from 'src/common/token/token.service';
import { JwtService } from '@nestjs/jwt';
import { UserRepository } from 'src/Repository/user.repository';
import { UserModel } from 'src/models/user.model';
import { CartModel } from 'src/models/cart.model';
import { CartRepository } from 'src/Repository/cart.repository';
import { ProductRepository } from 'src/Repository/product.repository';
import { ProductModel } from 'src/models/product.model';

@Module({
  imports: [UserModel,  CartModel, ProductModel],
  controllers: [CartController],
  providers: [
    TokenService,
    JwtService,
    UserRepository,
    CartService,
    CartRepository,
    ProductRepository
  ],
})
export class CartModule {}
