import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { UserService } from './user.service';
import { ZodValidationPipe } from 'src/common/pipes/user.pipe';
import {
  confirmEmailDto,
  CreateUserDto,
  SignInDto,
} from './DTO/createUser.dto';
import { AuthGuard } from 'src/common/middleware/auth.guard';
import { Roles } from 'src/common/middleware/roles.decorator';
import { RolesGuard } from 'src/common/middleware/authorization.guard';
import { type IRequest } from 'src/common/middleware/authentication';
import { User } from './user.decorator';
import { Auth } from 'src/common/middleware/auth.decorator';
import {
  FileFieldsInterceptor,
  FileInterceptor,
  FilesInterceptor,
} from '@nestjs/platform-express';
import multerCloud from 'src/common/middleware/multer.cloud';
import { store_enum } from 'src/common/enum/multer.enum';

@Controller('users')
// @UsePipes(new ValidationPipe({whitelist:true}))
export class UserController {
  constructor(private readonly UserService: UserService) {}

  //     @Post()
  //     createUser(@Body(new ValidationPipe({
  //         whitelist:true,
  //         // stopAtFirstError: true,
  //         // disableErrorMessages: true,
  //         // dismissDefaultMessages: true,
  //         // errorHttpStatusCode: 401,
  //         // skipMissingProperties: true,
  //         // skipNullProperties: true
  //     })) body: CreateUserDto) {
  //     return body;
  // }

  @Post('sign-up')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  signUp(@Body() body: CreateUserDto) {
    return this.UserService.signUp(body);
  }

  @Post('confirm-email')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  confirmEmail(@Body() body: confirmEmailDto) {
    return this.UserService.confirmEmail(body);
  }

  // @Get()
  // @UseGuards(AuthGuard,RolesGuard)
  // @Roles(['admin'])
  // getUsers(@Req() req: any){
  //     return this.UserService.getUsers()
  // }

  @Get()
  @Auth('admin')
  getUsers(@Req() req: any) {
    return this.UserService.getUsers();
  }

  @Post('sign-in')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  signIn(@Body() body: SignInDto) {
    return this.UserService.signIn(body);
  }

  @Get('get-profile')
  @UseGuards(AuthGuard)
  getProfile(@User() user) {
    return user;
  }

  // @Get("get-profile")
  // @UseGuards(AuthGuard)
  // getProfile(@Req() req: IRequest) {
  // return req.user;
  // }

  // @Post('upload')
  // @UseGuards(AuthGuard)
  // @UseInterceptors(FileInterceptor("profile-picture"))
  // uploadFile(@UploadedFile() file: any) {
  // console.log(file);
  // return file
  // }

  @Post('upload-profile-picture')
  @UseGuards(AuthGuard)
  @UseInterceptors(
    FileInterceptor('attachment', multerCloud({ store_type: store_enum.disk })),
  )
//   @UseInterceptors(FilesInterceptor("attachments" ,2, multerCloud({ store_type: store_enum.disk})))
//   @UseInterceptors(
//     FileFieldsInterceptor([
//       { name: 'attachment1', maxCount: 1 },
//       { name: 'attachment2', maxCount: 1 },
//     ]),
//   )
  uploadProfilePic(@UploadedFile() file: any) {
    // console.log(files);
    return file;
  }

  @Post('upload-profile-picture-AWS')
  @UseGuards(AuthGuard)
  @UseInterceptors(
    FileInterceptor('attachment', multerCloud({ store_type: store_enum.disk })),
  )

  uploadProfilePictureAWS(@UploadedFile() file: any) {
    return this.UserService.uploadProfilePictureAWS(file);
  }
}
