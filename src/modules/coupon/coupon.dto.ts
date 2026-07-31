import { Type } from 'class-transformer';
import { IsDate, IsDateString, IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, Length, Max, Min, Validate } from 'class-validator';
import { CouponValidator } from './coupon.decorator';

export class createCouponDto {

@IsString()
  @IsNotEmpty()
  @Length(3, 50)
  code: string;

  @IsNumber()
  @IsPositive()
  @IsNotEmpty()
  @Min(1)
  @Max(100)
  amount: number;

  @IsDate()
  @Type(() => Date)
  @IsNotEmpty()
  @Validate(CouponValidator)
  fromDate: Date;

  @IsDate()
  @Type(() => Date)
  @IsNotEmpty()
  toDate: Date;

}

