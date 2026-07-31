import { BaseRepository } from './base.repository';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { Injectable } from '@nestjs/common';
import { Coupon } from 'src/models/coupon.model';

@Injectable()
export class CouponRepository extends BaseRepository<Coupon> {
  constructor(
    @InjectModel(Coupon.name) protected CouponModel: Model<Coupon>,
  ) {
    super(CouponModel);
  }
}
