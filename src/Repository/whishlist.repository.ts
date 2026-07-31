import { BaseRepository } from './base.repository';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { Injectable } from '@nestjs/common';
import { Wishlist } from 'src/models/whishlist.model';

@Injectable()
export class WishlistRepository extends BaseRepository< Wishlist> {
  constructor(
    @InjectModel( Wishlist.name) protected WishlistModel: Model< Wishlist>,
  ) {
    super( WishlistModel);
  }
}
