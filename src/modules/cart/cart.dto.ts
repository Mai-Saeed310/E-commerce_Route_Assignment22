import { PartialType } from '@nestjs/mapped-types';
import { IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, Length } from 'class-validator';
import { AtLeasteOne } from './cart.decorator';
import { Types } from 'mongoose';
import { Type } from 'class-transformer';

export class createCartDto {


  @IsMongoId()
  @IsNotEmpty()
  productId: Types.ObjectId

  @IsNumber()
  @IsPositive()
  @Type(() => Number)
  quantity: number;
}

export class UpdateQuantityDto {

  @IsNumber()
  @IsPositive()
  @Type(() => Number)
  quantity: number;

}

export class IdDto {
  @IsMongoId()
  @IsNotEmpty()
  id: Types.ObjectId;
}

export class QueryDto {

  @IsNotEmpty()
  @IsPositive()
  @IsNumber()
  @IsOptional()
  @Type(()=>Number)
  page?: number;

  @IsNotEmpty()
  @IsPositive()
  @IsNumber()
  @IsOptional()
  @Type(()=>Number)
  limit?: number;

  @IsOptional()
  @IsString()
  search?: string
}