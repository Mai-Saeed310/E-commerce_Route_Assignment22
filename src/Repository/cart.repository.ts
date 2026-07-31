import { BaseRepository } from './base.repository';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { Injectable } from '@nestjs/common';
import { Cart } from 'src/models/cart.model';

@Injectable()
export class CartRepository extends BaseRepository<Cart> {
  constructor(
    @InjectModel(Cart.name) protected CartModel: Model<Cart>,
  ) {
    super(CartModel);
  }
}
