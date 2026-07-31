import { PartialType } from '@nestjs/mapped-types';
import { IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, Length, Validate } from 'class-validator';
import { Types } from 'mongoose';
import { Type } from 'class-transformer';
import { ValidateBrandsIds } from './category.decorator';
import { AtLeasteOne } from '../brand/brand.decorator';

export class createCategoryDto {
  @IsNotEmpty()
  @IsString()
  @Length(3, 50)
  name: string;

  @Validate(ValidateBrandsIds)
  @IsOptional()
  brands: string[]
}



@AtLeasteOne(['name','brands'])
export class updateCategoryDto extends PartialType(createCategoryDto) {}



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