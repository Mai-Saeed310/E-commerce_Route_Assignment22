import { Brand } from './../models/brand.model';
import { BaseRepository } from "./base.repository";
import { Model } from "mongoose";
import { InjectModel } from "@nestjs/mongoose";
import { Injectable } from "@nestjs/common";



@Injectable()
export class BrandRepository extends BaseRepository<Brand>{
  constructor(@InjectModel(Brand.name) protected BrandModel: Model<Brand>) {
        super(BrandModel)
    }

}

 