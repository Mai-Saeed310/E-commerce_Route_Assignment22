import { FileInterceptor } from '@nestjs/platform-express';
import { BrandService } from './brand.service';
import {Body,Controller,Delete,Get,Param,ParseFilePipe,Patch,Post,Query,UploadedFile,UseInterceptors,UsePipes,ValidationPipe,} from '@nestjs/common';
import multerCloud from 'src/common/middleware/multer.cloud';
import { Auth } from 'src/common/middleware/auth.decorator';
import { User } from '../users/user.decorator';
import { type UserDocument } from 'src/models/user.model';
import { createBrandDto, IdDto, QueryDto, updateBrandDto } from './brand.dto';
import { Types } from 'mongoose';

@Controller('brand')
export class BrandController {
  constructor(private readonly brandService: BrandService) {}

  @Post('creat-brand')
  @Auth('admin')
  @UseInterceptors(FileInterceptor('attachment', multerCloud({})))
  @UsePipes(new ValidationPipe({ whitelist: true }))
  createBrand(
    @Body() body: createBrandDto,
    @UploadedFile(ParseFilePipe) file: Express.Multer.File,
    @User() user: UserDocument,
  ) {
    return this.brandService.createBrand({ body, file, user });
  }

  @Patch('update-brand/:id')
  @Auth('admin')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  updateBrand(
    @Body() body: updateBrandDto,
    @Param() params: IdDto,
    @User() user: UserDocument,
  ) {
    return this.brandService.updateBrand({ body, id: params.id, user });
  }

  @Get()
  getAllBrands(@Query() query: QueryDto) {
    return this.brandService.getAllBrands(query);
  }

    @Delete(':id')
    @Auth('admin')
    deleteBrand(
    @Param() params: IdDto,
    @User() user: UserDocument,
    ) {
    return this.brandService.deleteBrand({
        id: params.id,
        user
    });
    }
}
