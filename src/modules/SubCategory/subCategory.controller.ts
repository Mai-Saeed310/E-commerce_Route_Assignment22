import { FileInterceptor } from '@nestjs/platform-express';
import {Body,Controller,Delete,Get,Param,ParseFilePipe,Patch,Post,Query,UploadedFile,UseInterceptors,UsePipes,ValidationPipe,} from '@nestjs/common';
import multerCloud from 'src/common/middleware/multer.cloud';
import { Auth } from 'src/common/middleware/auth.decorator';
import { User } from '../users/user.decorator';
import { type UserDocument } from 'src/models/user.model';
import { createSubCategoryDto, updateSubCategoryDto } from './subCategory.dto';
import { SubCategoryService } from './subCategory.service';
import { IdDto, QueryDto } from '../category/category.dto';

@Controller('subCategory')
export class SubCategoryController {
  constructor(private readonly subCategoryService: SubCategoryService) {}

  @Post('creat-subCategory')
  @Auth('admin')
  @UseInterceptors(FileInterceptor('attachment', multerCloud({})))
  @UsePipes(new ValidationPipe({ whitelist: true }))
  createSubCategory(
    @Body() body: createSubCategoryDto,
    @UploadedFile(ParseFilePipe) file: Express.Multer.File,
    @User() user: UserDocument,
  ) {
    return this.subCategoryService.createSubCategory({ body, file, user });
  }

  @Patch('update-subCategory/:id')
  @Auth('admin')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  updateSubCategory(
    @Body() body: updateSubCategoryDto,
    @Param() params: IdDto,
    @User() user: UserDocument,
  ) {
    return this.subCategoryService.updateSubCategory({ body, id: params.id, user });
  }

  @Get()
  getAllSubCategorys(@Query() query: QueryDto) {
    return this.subCategoryService.getAllSubCategories(query);
  }

  @Delete(':id')
  @Auth('admin')
  deleteSubCategory(@Param() params: IdDto, @User() user: UserDocument) {
    return this.subCategoryService.deleteSubCategory({
      id: params.id,
      user,
    });
  }
}
