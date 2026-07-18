import { Body, Controller, Get, Post, UsePipes, ValidationPipe } from "@nestjs/common";
import { UserService } from "./user.service";
import { ZodValidationPipe } from "src/common/pipes/user.pipe";
import { confirmEmailDto, CreateUserDto, SignInDto } from "./DTO/createUser.dto";

@Controller('users')
// @UsePipes(new ValidationPipe({whitelist:true}))

export class UserController{
   constructor(private readonly UserService: UserService){}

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
    @UsePipes(new ValidationPipe({whitelist:true}))
    signUp(@Body() body: CreateUserDto) {
    return this.UserService.signUp(body)
    }

    @Post('confirm-email')
    @UsePipes(new ValidationPipe({whitelist:true}))
    confirmEmail(@Body() body: confirmEmailDto) {
    return this.UserService.confirmEmail(body)
    }

    @Get()
    getUsers(){
        return this.UserService.getUsers()
    }

    @Post('sign-in')
    @UsePipes(new ValidationPipe({whitelist:true}))
    signIn(@Body() body: SignInDto) {
    return this.UserService.signIn(body)
    }



}
