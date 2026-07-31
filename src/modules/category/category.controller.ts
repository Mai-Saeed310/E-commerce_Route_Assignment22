import { FileInterceptor } from '@nestjs/platform-express';
import {Body,Controller,Delete,Get,Param,ParseFilePipe,Patch,Post,Query,UploadedFile,UseInterceptors,UsePipes,ValidationPipe,} from '@nestjs/common';
import multerCloud from 'src/common/middleware/multer.cloud';
import { Auth } from 'src/common/middleware/auth.decorator';
import { User } from '../users/user.decorator';
import { type UserDocument } from 'src/models/user.model';
import { Types } from 'mongoose';
import { CategoryService } from './category.service';
import { createCategoryDto, IdDto, QueryDto, updateCategoryDto } from './category.dto';

@Controller('category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Post('creat-category')
  @Auth('admin')
  @UseInterceptors(FileInterceptor('attachment', multerCloud({})))
  @UsePipes(new ValidationPipe({ whitelist: true }))
  createCategory(
    @Body() body: createCategoryDto,
    @UploadedFile(ParseFilePipe) file: Express.Multer.File,
    @User() user: UserDocument,
  ) {
    return this.categoryService.createCategory({ body, file, user });
  }

  @Patch('update/:id')
  @Auth('admin')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  updateCategory(
    @Body() body: updateCategoryDto,
    @Param() params: IdDto,
    @User() user: UserDocument,
  ) {
    return this.categoryService.updateCategory({ body, id: params.id, user });
  }

  @Get()
  getAllBrands(@Query() query: QueryDto) {
    return this.categoryService.getAllCategories(query);
  }

  @Delete(':id')
  @Auth('admin')
  deleteCategory(
  @Param() params: IdDto,
  @User() user: UserDocument,
  ) {
    return this.categoryService.deleteCategory({
      id: params.id,
      user
  });
}

}
