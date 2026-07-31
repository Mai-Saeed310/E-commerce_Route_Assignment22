import {ConflictException,Injectable,NotFoundException,} from '@nestjs/common';
import { createCategoryDto, QueryDto, updateCategoryDto } from './category.dto';
import { UserDocument } from 'src/models/user.model';
import { BrandRepository } from 'src/Repository/brand.repository';
import { S3Service } from 'src/utiliti/service/S3.service';
import { CategoryRepository } from 'src/Repository/category.repository';
import { Types } from 'mongoose';

@Injectable()
export class CategoryService {
  constructor(
    private readonly brandRepository: BrandRepository,
    private readonly categoryRepository: CategoryRepository,
    private readonly S3Service: S3Service,
  ) {}

  async createCategory({
    body,
    file,
    user,
  }: {
    body: createCategoryDto;
    file: Express.Multer.File;
    user: UserDocument;
  }) {
    const { name, brands } = body;

    if (await this.categoryRepository.findOne({ filter: { name } })) {
      throw new ConflictException('Category name already exists');
    }
    const strictIds = [...new Set(brands)].map((id) =>
      Types.ObjectId.createFromHexString(id),
    );

    if (
      brands &&
      (await this.brandRepository.find({ filter: { _id: { $in: brands } } }))
    ) {
      const image = await this.S3Service.uploadFile({
        file,
        path: 'category',
      });
      const category = await this.categoryRepository.create({
        name,
        brands: strictIds,
        image,
        createdBy: user._id,
      });
      return category;
    }

    throw new NotFoundException('some of brand id not found');
  }

  async updateCategory({
    body,
    id,
    user,
  }: {
    body: updateCategoryDto;
    id: Types.ObjectId;
    user: UserDocument;
  }) {
    const { name, brands } = body;
  // 1- check if the category exist
    const category = await this.categoryRepository.findById(id);
    if (!category) {
    throw new NotFoundException('Category not found');
    }
// 2- check if the updated name == category name 
 if (name) {
    if (name === category.name) {
      throw new ConflictException(
        'Name not changed, please make any change to update it',
      );
    }
  }
// 3- category name must be unique
      const existCategory = await this.categoryRepository.findOne({
      filter: {
        name,
        _id: { $ne: id },
      },
    });

    if (existCategory) {
      throw new ConflictException('Category name already exists');
    }

// 4- remove duplicated brands 
     let strictIds: Types.ObjectId[] | undefined;

  if (brands) {
    strictIds = [...new Set(brands)].map((id) =>
      Types.ObjectId.createFromHexString(id),
    );
// 5- check if the unique brands are exist or not 
    const foundBrands = await this.brandRepository.find({
      filter: {
        _id: { $in: strictIds },
      },
    });

    if (foundBrands.length !== strictIds.length) {
      throw new NotFoundException('Some brand ids were not found');
    }
  }

// 6- update the category 
  const updatedCategory = await this.categoryRepository.findOneAndUpdate({
    filter: {
      _id: id,
    },
    update: {
      ...(name && { name }),
      ...(strictIds && { brands: strictIds }),
      updatedBy: user._id,
    },
  });

  return updatedCategory;
  }

  async getAllCategories(query: QueryDto) {
    const { page, limit, search } = query;
    const filter: any = {};
// add the filter if the user actually sends a search value to avoid  MongoDB throws: "$regex has to be a string"
      if (search) {
        filter.name = {
          $regex: search,
          $options: 'i',
        };
      }

      return this.categoryRepository.paginate({
        page,
        limit,
        search: filter,
      });
    }

  async deleteCategory({
  id,
  user,
}: {
  id: Types.ObjectId;
  user: UserDocument;
}) {
  const category = await this.categoryRepository.findOne({
    filter: {
      _id: id,
      isDeleted: {$exists: false},
    },
  });

  if (!category) {
    throw new NotFoundException('Brand not found');
  }

  return await this.categoryRepository.findByIdAndUpdate({
    id,
    update: {
      isDeleted: true,
      deletedAt: new Date(),
      deletedBy: user._id,
    },
  });
}
  }



