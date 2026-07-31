import { Module } from '@nestjs/common';
import { BrandService } from './brand.service';
import { BrandController } from './brand.controller';
import TokenService from 'src/common/token/token.service';
import { JwtService } from '@nestjs/jwt';
import { UserRepository } from 'src/Repository/user.repository';
import { UserModel } from 'src/models/user.model';
import { BrandRepository } from 'src/Repository/brand.repository';
import { BrandModel } from 'src/models/brand.model';
import { S3Service } from 'src/utiliti/service/S3.service';

@Module({
  imports: [UserModel, BrandModel],
  controllers: [BrandController],
  providers: [BrandService, TokenService, JwtService, UserRepository,BrandRepository,S3Service],
})
export class BrandModule {}
