import { ConflictException, Injectable, } from '@nestjs/common';
import { UserDocument } from 'src/models/user.model';
import { createCouponDto } from './coupon.dto';
import { CouponRepository } from 'src/Repository/coupon.repository';
import { UserRepository } from 'src/Repository/user.repository';

@Injectable()
export class CouponService {
  constructor(
    private readonly couponRepository: CouponRepository,
    private readonly userRepository: UserRepository,

  ) {}

  async createCoupon({
    body,
    user,
  }: {
    body: createCouponDto;
    user: UserDocument;
  }) {

  const { code, amount, fromDate, toDate } = body;

  // 1- check coupon code already exists
  const couponExist = await this.couponRepository.findOne({
    filter: {
      code: code.toUpperCase(),
    },
  });

  if (couponExist) {
    throw new ConflictException('Coupon code already exists');
  }
  
  // 3- create coupon
  const coupon = await this.couponRepository.create({
    code: code.toUpperCase(),
    amount,
    fromDate,
    toDate,
    createdBy: user._id,
  });

  return coupon;
    }

  }


  

