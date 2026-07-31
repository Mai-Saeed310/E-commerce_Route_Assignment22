import { Category } from './../../models/category.model';
import { Module } from '@nestjs/common';
import { CategoryController } from './category.controller';
import TokenService from 'src/common/token/token.service';
import { JwtService } from '@nestjs/jwt';
import { UserRepository } from 'src/Repository/user.repository';
import { UserModel } from 'src/models/user.model';
import { BrandRepository } from 'src/Repository/brand.repository';
import { BrandModel } from 'src/models/brand.model';
import { S3Service } from 'src/utiliti/service/S3.service';
import { CategoryRepository } from 'src/Repository/category.repository';
import { BrandService } from '../brand/brand.service';
import { CategoryModel } from 'src/models/category.model';
import { CategoryService } from './category.service';

@Module({
  imports: [UserModel, BrandModel, CategoryModel],
  controllers: [CategoryController],
  providers: [
    TokenService,
    JwtService,
    UserRepository,
    BrandRepository,
    S3Service,
    CategoryRepository,
    CategoryService,
  ],
})
export class CategoryModule {}
