import { S3Service } from './../../utiliti/service/S3.service';
import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from 'src/models/user.model';
import { UserRepository } from 'src/Repository/user.repository';
import { confirmEmailDto, CreateUserDto, SignInDto } from './DTO/createUser.dto';
import { Compare, Hash } from 'src/utiliti/security/hash.security';
import { encrypt } from 'src/utiliti/security/encrypt.security';
import { generateOtp, sendEmail } from 'src/utiliti/email/send.email';
import { emailTemplate } from 'src/utiliti/email/email.template';
import EventEmitter from 'node:events';
import { emailEnum } from 'src/common/enum/email.enum';
import { eventEmitter } from 'src/utiliti/email/email.events';
import radisService from 'src/redis/radis.service';
import { EventEnum } from 'src/common/enum/event.enum';
import { randomUUID } from 'node:crypto';
import { providerEnum, roleEnum } from 'src/common/enum/user.enum';
import TokenService from 'src/common/token/token.service';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name) private UserModel: Model<User>,
    private readonly UserRepository: UserRepository,
    private readonly radisService: radisService,
    private readonly tokenService: TokenService,
    private readonly S3Service: S3Service,

  ) {}

  async getUsers() {
    // return await this.UserModel.find();

    return await this.UserRepository.find({ filter: {} });
  }

  async signUp(body: CreateUserDto) {
    const { age, cPassword, email, password, phone, userName } = body;
    const emailExist = await this.UserRepository.findOne({
      filter: { email },
    });
    if (emailExist) throw new ConflictException('email already exist');
    const user = await this.UserRepository.create({
      age,
      email,
      password,
      phone: encrypt(phone),
      userName,
    });

      const otp = await generateOtp(); 
         eventEmitter.emit(emailEnum.confirmEmail, async()=>{
            await sendEmail({to: email, subject: "Email confirmation", html: emailTemplate(otp)})
            await this.radisService.setValue({key:this.radisService.otp_key({email: email, subject: EventEnum.confirmEmail}) , value : Hash({ plainText: `${otp}` }) , ttl :60 * 2 })
            await this.radisService.setValue({key:this.radisService.max_otp_key(email) , value : 1 , ttl :60 * 10 })
        })
        


    return user;
  }

  async confirmEmail  (body: confirmEmailDto) {
            const {email, otp} = body

            const otpValue = await this.radisService.get(this.radisService.otp_key({ email, subject: EventEnum.confirmEmail }) )
            if (!otpValue){
              throw new BadRequestException("otp expired");
            }

             if (!Compare({ plainText: otp, cipherText: otpValue })) {
                throw new BadRequestException("inValid otp");
              }
            const user = await this.UserRepository.findOneAndUpdate({
            filter: { email ,confirmed: {$exists:false}},
            update: { confirmed: true }
            })
              if (!user) {
                 throw new BadRequestException("user not exist");
              }
            
              await this.radisService.deleteKey(this.radisService.otp_key({  email, subject: EventEnum.confirmEmail}))
            
              return({ message: "email confirmed successfully" });
      };


  async signIn(body: SignInDto) {
    const {email, password } = body;

  const user = await this.UserRepository.findOne({
    filter: {
      email,
      isConfirmed: {$exists: true}
    }
  })
  if (!user) {
    throw new BadRequestException("user not exist or inValid provider");
  }

  if (!Compare({ plainText: password, cipherText : user.password })) {
    throw new BadRequestException("inValid password");
  }

  const uuid = randomUUID()

  const access_token = await this.tokenService.GenerateToken({
  payload: {
    id: user._id, email: user.email
  },
  options: {
    secret: user.role == roleEnum.user ? process.env.ACCESS_SECRET_KEY_USER! : process.env.ACCESS_SECRET_KEY_ADMIN!,
    expiresIn: "1day",
    jwtid: uuid
  }
})

const refresh_token = await this.tokenService.GenerateToken({
  payload: {
    id: user._id, email: user.email
  },
  options: {
    secret: user.role == roleEnum.user ? process.env.ACCESS_SECRET_KEY_USER! : process.env.ACCESS_SECRET_KEY_ADMIN!,
    expiresIn: "1y",
    jwtid: uuid
  }
})

return ({access_token,refresh_token})
}

async uploadProfilePictureAWS (file: Express.Multer.File){
return this.S3Service.uploadFile({file, path: "users"})
}

}
