import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './modules/users/user.module';
import { MongooseModule } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { ConfigModule } from '@nestjs/config';
import { RedisModule } from './redis/redis.module';


@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: ['.env.development', '.env.production'],
      isGlobal: true
    }),
    UserModule,
    RedisModule,
    MongooseModule.forRoot(process.env.DB_URI!, {
      onConnectionCreate: (connection: Connection) => {
        console.log('DB_URI = 💡💡💡💡', process.env.DB_URI);

        connection.on('connected', () =>
          console.log('Connection has been established successfully.'),
        );
        return connection;
      },
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
