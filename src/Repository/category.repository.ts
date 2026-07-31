import { BaseRepository } from './base.repository';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { Injectable } from '@nestjs/common';
import { Category } from 'src/models/category.model';

@Injectable()
export class CategoryRepository extends BaseRepository<Category> {
  constructor(
    @InjectModel(Category.name) protected CategoryModel: Model<Category>,
  ) {
    super(CategoryModel);
  }
}
