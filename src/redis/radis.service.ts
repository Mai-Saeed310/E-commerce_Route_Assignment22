import { type  RedisClientType } from "redis";
import { Types } from "mongoose";
import { Inject, Injectable, InternalServerErrorException } from "@nestjs/common";
import { EventEnum } from "src/common/enum/event.enum";




@Injectable()
export class radisService {
    constructor(@Inject("REDIS_CLIENT") private readonly client: RedisClientType){}

    redisConnection = async () => {
        try {
            await this.client.connect()
            console.log("Success to connect with redis.")
        } catch (error) {
            console.log("error to connect with redis", error)
        }
    }



     revoke_key = ({userId, jti}: {userId: Types.ObjectId, jti: string | undefined}) => {
  return `revoke_token::${userId}::${jti}`
}


     get_key = ({ userId }:{userId: Types.ObjectId}) => {
    return `revoke_token::${userId}`
}

     otp_key = ({ email, subject }:{email: string, subject: EventEnum;}) => {
    return `otp::${email}::${subject}`;
}

     max_otp_key = ( email: string) => {
    return `otp::${email}::max_tries`
}

     block_otp_key = ( email: string)=> {
         return `otp::${email}::block`
}

     block_login_key = ( email: string)=> {
         return `login::${email}::block`
}

     login_attempts_key  = ( email: string) => {
   return `login_attempts::${email}`;
}



     setValue = async ({ key, value, ttl }:{key:string, value:unknown, ttl?:number} ) => {
    try { 
        // to conver data to string if it is object
        const data = typeof value === "string" ? value : JSON.stringify(value)
        // check if there is TTL 
        return ttl ? await this.client.set(key, data, { EX: ttl }) : await this.client.set(key, data)
    } catch (error) {
       console.error(error)
            throw new InternalServerErrorException('Failed to set value in Redis.',);
}
}

     update = async ({ key, value, ttl }: {key:string, value:unknown, ttl?:number} ) => {
    try {
        if (!await this.client.exists(key)) {
            return 0
        }

        if(ttl)
          return await this.setValue({ key, value, ttl }); 

       else 
          return await this.setValue({ key, value})

    } catch (error) {
        console.error(error);
            throw new InternalServerErrorException('Failed to update value in Redis.',);
     }
}


    exists = async (key:string) => {
    try {
        return await this.client.exists(key)
    } catch (error) {
        console.error(error);
            throw new InternalServerErrorException('Failed to check if key exists in Redis',);
    }
}

     deleteKey = async ( key: string | string[]) => {
    try {
        if(!key.length){
           return 0 
        }
        return await this.client.del(key)
    } catch (error) {
        console.error(error);
            throw new InternalServerErrorException('Failed to delete data from Redis.');

    }
}

     get = async (key: string) => {
     if (!await this.client.exists(key)) {
            return 0
        }
        // if the data stored as an object 
    try {
        try {
            const value = await this.client.get(key);

            if (!value) {
            return 0;
            }
            return JSON.parse(value)

        // if data stored like a string 
        } catch (error) {
            return await this.client.get(key)
        }
    } catch (error) {
        console.error(error);
           throw new InternalServerErrorException('Failed to retrieve value from Redis');
    }
}


 ttl = async (key:string) => {
    try {
        return await this.client.ttl(key)
    } catch (error) {
        console.error(error);
           throw new InternalServerErrorException('Failed to retrieve TTL from Redis');
    }
}

 keys = async (pattern:string) => {
    try {
        return await this.client.keys(`${pattern}*`)
    } catch (error) {
         console.error(error);
           throw new InternalServerErrorException('Failed to retrieve keys from Redis.');
    }
}

 expire = async ({ key, ttl } : {key: string, ttl: number}) => {
    try {
      return await this.client.expire(key, ttl)
    } catch (error) {
        console.error(error);
           throw new InternalServerErrorException('Failed to set expiration on Redis key');
    }
}

 incr = async (key:string) => {
  try {
    return await this.client.incr(key)
  } catch (error) {
    console.error(error);
           throw new InternalServerErrorException('Failed to increment Redis value.');
  }
} 

// ============================================notifications
key(userId: Types.ObjectId) {
  return `user:FCM:${userId}`;
}

async addFCM({ userId, FCMToken }: { userId: Types.ObjectId, FCMToken: string }) {
  return await this.client.sAdd(this.key(userId), FCMToken);
}

async removeFCM({ userId, FCMToken }: { userId: Types.ObjectId, FCMToken: string }) {
  return await this.client.sRem(this.key(userId), FCMToken);
}

async getFCMs(userId: Types.ObjectId) {
  return await this.client.sMembers(this.key(userId));
}

async hasFCMs(userId: Types.ObjectId) {
  return await this.client.sCard(this.key(userId));
}

async removeFCMUser(userId: Types.ObjectId) {
  return await this.client.del(this.key(userId));
}

}   
export default  radisService;