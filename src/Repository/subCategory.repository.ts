import { BaseRepository } from './base.repository';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { Injectable } from '@nestjs/common';
import { Category } from 'src/models/category.model';
import { SubCategory } from 'src/models/subCategory.model';

@Injectable()
export class SubCategoryRepository extends BaseRepository<SubCategory> {
  constructor(
    @InjectModel(SubCategory.name) protected SubCategoryModel: Model<SubCategory>,
  ) {
    super(SubCategoryModel);
  }
}
