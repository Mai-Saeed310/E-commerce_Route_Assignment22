import { PartialType } from '@nestjs/mapped-types';
import { IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, Length, Validate } from 'class-validator';
import { AtLeasteOne } from './subCategory.decorator';
import { Types } from 'mongoose';
import { Type } from 'class-transformer';
import { ValidateBrandsIds } from '../category/category.decorator';

export class createSubCategoryDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsMongoId()
  category: string;

  @IsNotEmpty()
  @Validate(ValidateBrandsIds)
  brands: string[];
}

@AtLeasteOne(['name','category','brands'])
export class updateSubCategoryDto extends PartialType(createSubCategoryDto) {}

