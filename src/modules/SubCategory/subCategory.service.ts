import {BadRequestException, ConflictException, Injectable,NotFoundException,} from '@nestjs/common';
import { createSubCategoryDto, updateSubCategoryDto} from './subCategory.dto';
import { UserDocument } from 'src/models/user.model';
import { S3Service } from 'src/utiliti/service/S3.service';
import { Types } from 'mongoose';
import { SubCategoryRepository } from 'src/Repository/subCategory.repository';
import { CategoryRepository } from 'src/Repository/category.repository';
import { BrandRepository } from 'src/Repository/brand.repository';
import { QueryDto } from '../category/category.dto';

@Injectable()
export class SubCategoryService {
  constructor(
    private readonly subCategoryRepository: SubCategoryRepository,
    private readonly S3Service: S3Service,
    private readonly categoryRepository: CategoryRepository,
    private readonly brandRepository: BrandRepository,

  ) {}

  async createSubCategory({
    body,
    file,
    user,
  }: {
    body: createSubCategoryDto;
    file: Express.Multer.File;
    user: UserDocument;
  }) {
  const { name, category, brands } = body;

// 1- check if the subCategory name already exist 
  if (await this.subCategoryRepository.findOne({filter: { name },})) {
    throw new ConflictException('SubCategory name already exists');
  }

// 2- check if the Category is exist 
  const foundCategory = await this.categoryRepository.findById(
    Types.ObjectId.createFromHexString(category),
  );

  if (!foundCategory) {
    throw new NotFoundException('Category not found');
  }
// 3- remove duplicate brands ids 
  const strictIds = [...new Set(brands)].map((id) =>
    Types.ObjectId.createFromHexString(id),
  );

// 4- check if these brands are exist 
  const foundBrands = await this.brandRepository.find({
    filter: {
      _id: {
        $in: strictIds,
      },
    },
  });
    if (foundBrands.length !== strictIds.length) {
    throw new NotFoundException('Some brand ids were not found');
  }

// 5- upload image 
    let image: string | undefined;
    try {
    image = await this.S3Service.uploadFile({
      file,
      path: 'subCategory',
    });

// 6- create subCategory
    const subCategory = await this.subCategoryRepository.create({
      name,
      image,
      category: Types.ObjectId.createFromHexString(category),
      brands: strictIds,
      createdBy: user._id,
    });

    return subCategory;
  } catch (error) {
  // delete image  
    if (image) {
      await this.S3Service.deleteFile(image);
    }

    throw new BadRequestException("Fail to create the subCategory");
  }



  // async updateSubCategory({
  //   body,
  //   id,
  //   user,
  // }: {
  //   body: updateSubCategoryDto;
  //   id: Types.ObjectId;
  //   user: UserDocument;
  // }) {
  //   const { name } = body;

  //   const brand = await this.brandRepository.findOne({ filter: { _id: id } });
  //   if (!brand) {
  //     throw new ConflictException('brand not exist');
  //   }

  //   if (name && name == brand.name) {
  //     throw new ConflictException(
  //       'name not change please make any change to update it ',
  //     );
  //   }

  //   if (name && (await this.brandRepository.findOne({ filter: { name } }))) {
  //     throw new ConflictException('name already exist');
  //   }

  //   const updatedSubCategory = await this.brandRepository.findOneAndUpdate({
  //     filter: { _id: brand._id },
  //     update: {
  //       name,
  //     },
  //   });

  //   return updatedSubCategory;
  // }

  // async getAllSubCategorys(query: QueryDto) {
  //   const { page, limit, search } = query;
  //   return await this.brandRepository.paginate({
  //     page,
  //     limit,
  //     search: {
  //       name: {
  //         $regex: search,
  //         $options: 'i',
  //       },
  //     },
  //   });
  // }

  // async deleteSubCategory({ id, user }: { id: Types.ObjectId; user: UserDocument }) {
  //   const brand = await this.brandRepository.findOne({
  //     filter: {
  //       _id: id,
  //       isDeleted: { $exists: false },
  //     },
  //   });

  //   if (!brand) {
  //     throw new NotFoundException('SubCategory not found');
  //   }

  //   return await this.brandRepository.findByIdAndUpdate({
  //     id,
  //     update: {
  //       isDeleted: true,
  //       deletedAt: new Date(),
  //       deletedBy: user._id,
  //     },
  //   });
  // }
}

  async updateSubCategory({
    body,
    id,
    user,
  }: {
    body: updateSubCategoryDto;
    id: Types.ObjectId;
    user: UserDocument;
  }) {
  const { name, category, brands } = body;

// 1- check if the subCategory exist 
  const subCategory = await this.subCategoryRepository.findById(id);

// 2- if the new name equla old name 
  if (name) {
    if (name === subCategory!.name) {
      throw new ConflictException(
        'Name not changed, please provide another name',
      );
    }
// 3- check if the new name is exist 
    const existed = await this.subCategoryRepository.findOne({
      filter: { name },
    });

    if (existed) {
      throw new ConflictException('SubCategory name already exists');
    }
  }

// 4- if we need to update category
 if (category) {
    const foundCategory = await this.categoryRepository.findById(
      Types.ObjectId.createFromHexString(category),
    );

    if (!foundCategory) {
      throw new NotFoundException('Category not found');
    }
  }

  let strictIds: Types.ObjectId[] | undefined;

  // 4- if we need to update brands (remove duplicated id and tranform them to ObjectId)
  if (brands) {
    strictIds = [...new Set(brands)].map((id) =>
      Types.ObjectId.createFromHexString(id),
    );
// 5- check if the strict brands are exist 
    const foundBrands = await this.brandRepository.find({
      filter: {
        _id: {
          $in: strictIds,
        },
      },
    });

    if (foundBrands.length !== strictIds.length) {
      throw new NotFoundException('Some brand ids were not found');
    }
  }
// 6- update subCategory 
    const updatedSubCategory = await this.subCategoryRepository.findOneAndUpdate({
    filter: { _id: id },
    update: {
      ...(name && { name }),
      ...(category && {
        category: Types.ObjectId.createFromHexString(category),
      }),
      ...(brands && { brands: strictIds }),
      updatedBy: user._id,
    },
  });

  return updatedSubCategory;
  }

  async getAllSubCategories(query: QueryDto) {
    const { page, limit, search } = query;
    const filter: any = {};

    if (search) {
        filter.name = {
          $regex: search,
          $options: 'i',
        };
      }

      return this.subCategoryRepository.paginate({
        page,
        limit,
        search: filter,
      });

  }

async deleteSubCategory({
  id,
  user,
}: {
  id: Types.ObjectId;
  user: UserDocument;
}) {
  const category = await this.subCategoryRepository.findOne({
    filter: {
      _id: id,
      isDeleted: {$exists: false},
    },
  });

  if (!category) {
    throw new NotFoundException('category not found');
  }

  return await this.subCategoryRepository.findByIdAndUpdate({
    id,
    update: {
      isDeleted: true,
      deletedAt: new Date(),
      deletedBy: user._id,
    },
  });
}

}
