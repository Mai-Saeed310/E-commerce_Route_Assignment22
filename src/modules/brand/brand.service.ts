import {BadRequestException,ConflictException,Injectable, NotFoundException,} from '@nestjs/common';
import { createBrandDto, QueryDto, updateBrandDto } from './brand.dto';
import { UserDocument } from 'src/models/user.model';
import { BrandRepository } from 'src/Repository/brand.repository';
import { S3Service } from 'src/utiliti/service/S3.service';
import { Types } from 'mongoose';

@Injectable()
export class BrandService {
  constructor(
    private readonly brandRepository: BrandRepository,
    private readonly S3Service: S3Service,
  ) {}

  async createBrand({
    body,
    file,
    user,
  }: {
    body: createBrandDto;
    file: Express.Multer.File;
    user: UserDocument;
  }) {
    const { name } = body;

    if (await this.brandRepository.findOne({ filter: { name } })) {
      throw new ConflictException('Brand name already exists');
    }

    let logo: any;

    try {
      logo = await this.S3Service.uploadFile({
        file,
        path: 'brands',
      });

      const brand = await this.brandRepository.create({
        name,
        logo,
        createdBy: user._id,
      });

      return brand;
    } catch (error) {
      if (logo) {
        await this.S3Service.deleteFile(logo);
      }

      throw error;
    }
  }

  async updateBrand({
    body,
    id,
    user,
  }: {
    body: updateBrandDto;
    id: Types.ObjectId;
    user: UserDocument;
  }) {
    const { name } = body;

    const brand = await this.brandRepository.findOne({ filter: { _id: id } });
    if (!brand) {
      throw new ConflictException('brand not exist');
    }

    if (name && name == brand.name) {
      throw new ConflictException(
        'name not change please make any change to update it ',
      );
    }

    if (name && (await this.brandRepository.findOne({ filter: { name } }))) {
      throw new ConflictException('name already exist');
    }

    const updatedBrand = await this.brandRepository.findOneAndUpdate({
      filter: { _id: brand._id },
      update: {
        name,
      },
    });

    return updatedBrand;
  }

  async getAllBrands(query: QueryDto) {
    const { page, limit, search } = query;
    const filter: any = {};

    if (search) {
        filter.name = {
          $regex: search,
          $options: 'i',
        };
      }

      return this.brandRepository.paginate({
        page,
        limit,
        search: filter,
      });


  }

async deleteBrand({
  id,
  user,
}: {
  id: Types.ObjectId;
  user: UserDocument;
}) {
  const brand = await this.brandRepository.findOne({
    filter: {
      _id: id,
      isDeleted: {$exists: false},
    },
  });

  if (!brand) {
    throw new NotFoundException('Brand not found');
  }

  return await this.brandRepository.findByIdAndUpdate({
    id,
    update: {
      isDeleted: true,
      deletedAt: new Date(),
      deletedBy: user._id,
    },
  });
}

}
