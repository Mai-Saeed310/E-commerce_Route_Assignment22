import { Module } from '@nestjs/common';
import { ProductController } from './product.controller';
import TokenService from 'src/common/token/token.service';
import { JwtService } from '@nestjs/jwt';
import { UserRepository } from 'src/Repository/user.repository';
import { UserModel } from 'src/models/user.model';
import { BrandRepository } from 'src/Repository/brand.repository';
import { BrandModel } from 'src/models/brand.model';
import { S3Service } from 'src/utiliti/service/S3.service';
import { BrandService } from '../brand/brand.service';
import { ProductService } from './product.service';
import { ProductRepository } from 'src/Repository/product.repository';
import { ProductModel } from 'src/models/product.model';
import { CategoryModel } from 'src/models/category.model';
import { CategoryRepository } from 'src/Repository/category.repository';
import { CategoryService } from '../category/category.service';
import { SubCategoryRepository } from 'src/Repository/subCategory.repository';
import { SubCategoryModel } from 'src/models/subCategory.model';

@Module({
  imports: [UserModel, BrandModel, ProductModel,CategoryModel,SubCategoryModel],
  controllers: [ProductController],
  providers: [
    TokenService,
    JwtService,
    UserRepository,
    BrandRepository,
    S3Service,
    ProductRepository,
    ProductService,
    CategoryRepository,
    CategoryService,
    SubCategoryRepository,
  ],
})
export class ProductModule {}
