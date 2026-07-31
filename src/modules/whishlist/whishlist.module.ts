import { Module } from '@nestjs/common';
import {  WishlistController } from './whishlist.controller';
import TokenService from 'src/common/token/token.service';
import { JwtService } from '@nestjs/jwt';
import { UserRepository } from 'src/Repository/user.repository';
import { UserModel } from 'src/models/user.model';
import { ProductRepository } from 'src/Repository/product.repository';
import { ProductModel } from 'src/models/product.model';
import { WishlistModel } from 'src/models/whishlist.model';
import { WishlistRepository } from 'src/Repository/whishlist.repository';
import { WishlistService } from './whishlist.service';

@Module({
  imports: [UserModel, WishlistModel, ProductModel],
  controllers: [WishlistController],
  providers: [
    TokenService,
    JwtService,
    UserRepository,
    ProductRepository,
    WishlistRepository,
    WishlistService
  ],
})
export class  WishlistModule  {}
