import { Product } from './../../models/product.model';
import {BadRequestException, ConflictException,Injectable,NotFoundException,} from '@nestjs/common';
import { UserDocument } from 'src/models/user.model';
import { BrandRepository } from 'src/Repository/brand.repository';
import { S3Service } from 'src/utiliti/service/S3.service';
import { CategoryRepository } from 'src/Repository/category.repository';
import { Types } from 'mongoose';
import { ProductRepository } from 'src/Repository/product.repository';
import { createProductDto, updateProductDto } from './product.dto';
import { SubCategoryRepository } from 'src/Repository/subCategory.repository';
import { QueryDto } from '../brand/brand.dto';

@Injectable()
export class ProductService {
  constructor(
    private readonly brandRepository: BrandRepository,
    private readonly productRepository: ProductRepository,
    private readonly categoryRepository: CategoryRepository,
    private readonly subCategoryRepository: SubCategoryRepository,
    private readonly S3Service: S3Service,
  ) {}

  async createProduct({
    body,
    files,
    user,
  }: {
    body: createProductDto;
   files: {
    mainImage?: Express.Multer.File[];
    subImages?: Express.Multer.File[];
  };   
   user: UserDocument;
  }) {
  let {name, description, price, discount, stock, categoryId, subCategoryId, brandId,} = body;
  // 1- check category
  const category = await this.categoryRepository.findById(
    Types.ObjectId.createFromHexString(categoryId),
  );

  if (!category) {
    throw new NotFoundException('Category not found');
  }

  // 2- check subCategory
  const subCategory = await this.subCategoryRepository.findById(
    Types.ObjectId.createFromHexString(subCategoryId),
  );

  if (!subCategory) {
    throw new NotFoundException('SubCategory not found');
  }

  // 3- check brand
  const brand = await this.brandRepository.findById(
    Types.ObjectId.createFromHexString(brandId),
  );

  if (!brand) {
    throw new NotFoundException('Brand not found');
  }

  // 5- check brand belongs to subCategory
  if (
    !subCategory.brands.some(
      (id) => id.toString() === brand._id.toString(),
    )
  ) {
    throw new BadRequestException(
      'Brand does not belong to this subCategory',
    );
  }

  let mainImage = '';
  let subImages: string[] = [];

  try {
    // upload main image
    mainImage = await this.S3Service.uploadFile({
      file: files.mainImage![0],
      path: 'product/mainImage',
    });

    // upload sub images
    if (files.subImages?.length) {
      subImages = await this.S3Service.uploadFiles({
        files: files.subImages,
        path: 'product/subImages',
      });
    }
  // calculate final price after applied discount 
    if (discount){
       price = price - (price * ( discount! / 100))
    }

    // create product
    return await this.productRepository.create({
      name,
      description,
      price,
      discount,
      stock,
      mainImage,
      subImages,
      categoryId: category._id,
      subCategoryId: subCategory._id,
      brandId: brand._id,
      createdBy: user._id,
    });

  } catch (error) {
    // delete uploaded images
    if (mainImage) {
      await this.S3Service.deleteFile(mainImage);
    }

    if (subImages.length) {
      await this.S3Service.deleteFiles(subImages);
    }

    throw error;
  }

}


async updateProduct({
  body,
  id,
  files ,
  user,
}: {
  body: updateProductDto;
  id: Types.ObjectId;
  files: {
    mainImage?: Express.Multer.File[];
    subImages?: Express.Multer.File[];
  };  
  user: UserDocument;
}) {

  let  {name, description, price, discount, stock, categoryId, subCategoryId, brandId } = body;

// 1- fine product that we want to update 
  const product = await this.productRepository.findById(id);

  if (!product) {
    throw new NotFoundException('Product not found');
  }


  // category
  if (categoryId) {
    const category = await this.categoryRepository.findById(
      Types.ObjectId.createFromHexString(categoryId),
    );

    if (!category) {
      throw new NotFoundException('Category not found');
    }
  }

  // subCategory
  if (subCategoryId) {
    const subCategory = await this.subCategoryRepository.findById(
      Types.ObjectId.createFromHexString(subCategoryId),
    );

    if (!subCategory) {
      throw new NotFoundException('SubCategory not found');
    }
  }

  // brand
  if (brandId) {
    const brand = await this.brandRepository.findById(
      Types.ObjectId.createFromHexString(brandId),
    );

    if (!brand) {
      throw new NotFoundException('Brand not found');
    }
  }

if (price && discount) {
  price = price - (price * (discount / 100))
} else if (price) {
  price = price - (price * ((product.discount || 0) / 100));
} else if (discount) {
  price = product.price - (product.price * (discount / 100))
}

  let mainImage = product.mainImage;
  let subImages = product.subImages;

  // update main image
  if (files.mainImage?.length) {
    const uploaded = await this.S3Service.uploadFile({
      file: files.mainImage[0],
      path: 'product',
    });

    await this.S3Service.deleteFile(product.mainImage);

    mainImage = uploaded;
  }

  // update sub images
  if (files.subImages?.length) {
    const uploaded = await this.S3Service.uploadFiles({
      files: files.subImages,
      path: 'product',
    });

    if (product.subImages?.length) {
      await this.S3Service.deleteFiles(product.subImages);
    }

    subImages = uploaded;
  }


  return await this.productRepository.findByIdAndUpdate({
    id,
    update: {
      ...body,
      price,
      mainImage,
      subImages,
      updatedBy: user._id,
    },
  });
}


async deleteProduct({
  id,
  user,
}: {
  id: Types.ObjectId;
  user: UserDocument;
}) {
  const product = await this.productRepository.findOne({
    filter: {
      _id: id,
      isDeleted: {$exists: false},
    },
  });

  if (!product) {
    throw new NotFoundException('product not found');
  }

  return await this.productRepository.findByIdAndUpdate({
    id,
    update: {
      isDeleted: true,
      deletedAt: new Date(),
      deletedBy: user._id,
    },
  });
}

  async getAllProducts(query: QueryDto) {
    const { page, limit, search } = query;
    const filter: any = {};

    if (search) {
        filter.name = {
          $regex: search,
          $options: 'i',
        };
      }

      return this.productRepository.paginate({
        page,
        limit,
        search: filter,
      });
    }
}
