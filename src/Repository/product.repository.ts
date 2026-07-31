import { Product } from './../models/product.model';
import { BaseRepository } from "./base.repository";
import { Model } from "mongoose";
import { InjectModel } from "@nestjs/mongoose";
import { Injectable } from "@nestjs/common";



@Injectable()
export class ProductRepository extends BaseRepository<Product>{
  constructor(@InjectModel(Product.name) protected ProductModel: Model<Product>) {
        super(ProductModel)
    }

}

 