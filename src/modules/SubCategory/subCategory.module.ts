import { Module } from '@nestjs/common';
import TokenService from 'src/common/token/token.service';
import { JwtService } from '@nestjs/jwt';
import { UserRepository } from 'src/Repository/user.repository';
import { UserModel } from 'src/models/user.model';
import { BrandRepository } from 'src/Repository/brand.repository';
import { BrandModel } from 'src/models/brand.model';
import { S3Service } from 'src/utiliti/service/S3.service';
import { SubCategoryController } from './subCategory.controller';
import { SubCategoryService } from './subCategory.service';
import { CategoryModel } from 'src/models/category.model';
import { SubCategoryModel } from 'src/models/subCategory.model';
import { CategoryRepository } from 'src/Repository/category.repository';
import { SubCategoryRepository } from 'src/Repository/subCategory.repository';

@Module({
  imports: [
    UserModel,
    BrandModel,
    CategoryModel,
    SubCategoryModel,
  ],
  controllers: [SubCategoryController],
  providers: [
    TokenService,
    JwtService,

    UserRepository,
    BrandRepository,
    CategoryRepository,
    SubCategoryRepository,

    S3Service,

    SubCategoryService,
  ],
})
export class SubCategoryModule {}