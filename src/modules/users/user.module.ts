import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { UserModel } from 'src/models/user.model';
import { UserRepository } from 'src/Repository/user.repository';
import { createClient } from 'redis';
import radisService from 'src/redis/radis.service';
import { RedisModule } from 'src/redis/redis.module';
import { JwtService } from '@nestjs/jwt';
import { Authentication } from 'src/common/middleware/authentication';
import TokenService from 'src/common/token/token.service';
import { MulterModule } from '@nestjs/platform-express';
import { S3Service } from 'src/utiliti/service/S3.service';

@Module({
  imports: [UserModel,
  MulterModule.register({
  dest: './upload'
})
],
  controllers: [UserController],
  providers: [
  UserService,
  radisService,
  UserRepository,
  TokenService,
  JwtService,
  S3Service,
  {
    provide: "REDIS_CLIENT",
    useFactory: async () => {
      const redis =  createClient({
        url: process.env.REDIS_URL
      })
      await redis.connect()
        console.log("Success to connect with redis.")

      redis.on("error", (error) => {
        console.log("error to connect with redis", error)
      })
      return redis
    }
  }
],
  exports: [],
})

export class UserModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(Authentication)
        .exclude(
        { path: 'users/sign-up', method: RequestMethod.POST },
        { path: 'users/sign-in', method: RequestMethod.POST },
        { path: 'users/confirm-email', method: RequestMethod.POST },
      )
      .forRoutes(UserController);
      
  }
}