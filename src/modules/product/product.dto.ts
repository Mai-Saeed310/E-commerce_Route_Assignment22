import { PartialType } from '@nestjs/mapped-types';
import { IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, Length, Max, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { AtLeasteOne } from '../brand/brand.decorator';

export class createProductDto {
  @IsNotEmpty()
  @IsString()
  @Length(3, 100)
  name: string;

  @IsNotEmpty()
  @IsString()
  @Length(10, 5000)
  description: string;

  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  @Type(()=>Number)
  price: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  @Type(()=>Number)
  discount?: number;

  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  stock: number;

  @IsNotEmpty()
  @IsMongoId()
  categoryId: string;

  @IsNotEmpty()
  @IsMongoId()
  subCategoryId: string;

  @IsNotEmpty()
  @IsMongoId()
  brandId: string;
}


@AtLeasteOne(['name','description','price','discount','stock','categoryId','subCategoryId','brandId'])
export class updateProductDto extends PartialType(createProductDto) {}
