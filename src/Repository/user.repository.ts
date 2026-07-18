import { User } from "src/models/user.model";
import { BaseRepository } from "./base.repository";
import { Model } from "mongoose";
import { InjectModel } from "@nestjs/mongoose";
import { Injectable } from "@nestjs/common";



@Injectable()
export class UserRepository extends BaseRepository<User>{
  constructor(@InjectModel(User.name) protected UserModel: Model<User>) {
        super(UserModel)
    }

}

 