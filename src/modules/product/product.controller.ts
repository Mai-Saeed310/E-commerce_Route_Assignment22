import { Product } from './../../models/product.model';
import { FileFieldsInterceptor, FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import {Body,Controller,Delete,Get,Param,ParseFilePipe,Patch,Post,Query,UploadedFile,UploadedFiles,UseInterceptors,UsePipes,ValidationPipe,} from '@nestjs/common';
import multerCloud from 'src/common/middleware/multer.cloud';
import { Auth } from 'src/common/middleware/auth.decorator';
import { User } from '../users/user.decorator';
import { type UserDocument } from 'src/models/user.model';
import { Types } from 'mongoose';
import { createProductDto, updateProductDto } from './product.dto';
import { ProductService } from './product.service';
import { IdDto, QueryDto } from '../brand/brand.dto';

@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

@Post('create-product')
@Auth('admin')
@UseInterceptors(FileFieldsInterceptor([
  { name: "mainImage", maxCount: 1 },
  { name: "subImages", maxCount: 5 },
], multerCloud({})))

createProduct(
  @Body() body: createProductDto,
  @UploadedFiles() files: { mainImage: Express.Multer.File[], subImages: Express.Multer.File[] },
  @User() user: UserDocument,
) {
  return this.productService.createProduct({body, files, user})
}

@Patch('update-product/:id')
@Auth('admin')
@UseInterceptors(FileFieldsInterceptor([
  { name: "mainImage", maxCount: 1 },
  { name: "subImages", maxCount: 5 },
], multerCloud({})))

updateProduct(
  @Param() params: IdDto,
  @Body() body: updateProductDto,
  @UploadedFiles() files: { mainImage: Express.Multer.File[], subImages: Express.Multer.File[] },
  @User() user: UserDocument,
) {
  return this.productService.updateProduct({body, id: params.id,files, user})
}

  @Get()
  getAllProducts(@Query() query: QueryDto) {
    return this.productService.getAllProducts(query);
  }

  @Delete(':id')
  @Auth('admin')
  deleteCategory(
  @Param() params: IdDto,
  @User() user: UserDocument,
  ) {
    return this.productService.deleteProduct({
      id: params.id,
      user
  });
}
}