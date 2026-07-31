import { PartialType } from '@nestjs/mapped-types';
import { IsMongoId, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, Length } from 'class-validator';
import { AtLeasteOne } from './brand.decorator';
import { Types } from 'mongoose';
import { Type } from 'class-transformer';

export class createBrandDto {
  @IsNotEmpty()
  @IsString()
  @Length(3, 50)
  name: string;
}

@AtLeasteOne(['name'])
export class updateBrandDto extends PartialType(createBrandDto) {}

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