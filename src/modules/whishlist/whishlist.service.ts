import {BadRequestException,ConflictException,Injectable,NotFoundException,} from '@nestjs/common';
import { UserDocument } from 'src/models/user.model';
import { S3Service } from 'src/utiliti/service/S3.service';
import { Types } from 'mongoose';
import { CartRepository } from 'src/Repository/cart.repository';
import { ProductRepository } from 'src/Repository/product.repository';
import { WishlistRepository } from 'src/Repository/whishlist.repository';
import { createWishlistDto } from './whishlist.dto';

@Injectable()
export class WishlistService {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly wishlistRepository: WishlistRepository,

  ) {}


async createWishlist({
  body,
  user,
}: {
  body: createWishlistDto;
  user: UserDocument;
}) {

  const { productId } = body;

  // 1- check product exists
  const product = await this.productRepository.findOne({
    filter: {
      _id: Types.ObjectId.createFromHexString(productId),
      isDeleted: { $exists: false },
    }
  }
  );

  if (!product) {
    throw new NotFoundException('Product not found');
  }

  // 2- find wishlist
  let wishlist = await this.wishlistRepository.findOne({
    filter: {
      userId: user._id,
      isDeleted: { $exists: false },
    },
  });

  // 3- create wishlist if not exists
  if (!wishlist) {
    wishlist = await this.wishlistRepository.create({
      userId: user._id,
      products: [
        {
          productId: product._id,
        },
      ],
    });

    return wishlist;
  }

  // 4- check duplicate product
  const exists = wishlist.products.some(
    (item) => item.productId.toString() === productId,
  );

  if (exists) {
    throw new ConflictException('Product already exists in wishlist');
  }

  // 5- add product
  wishlist.products.push({
    productId: product._id,
  });

  wishlist.markModified('products');

  await wishlist.save();

  return wishlist;
}

async getWishlist(user: UserDocument) {
  const wishlist = await this.wishlistRepository.findOne({
    filter: {
      userId: user._id,
      isDeleted: { $exists: false },
    },
    options: {
      populate: [
        {
          path: 'products.productId',
        },
      ],
    },
  });

  if (!wishlist) {
    throw new NotFoundException('Wishlist not found');
  }

  return wishlist;
}

async removeFromWishlist({
  productId,
  user,
}: {
  productId: Types.ObjectId;
  user: UserDocument;
}) {

  const wishlist = await this.wishlistRepository.findOne({
    filter: {
      userId: user._id,
      isDeleted: { $exists: false },
    },
  });

  if (!wishlist) {
    throw new NotFoundException('Wishlist not found');
  }

  const exists = wishlist.products.some(
    (item) => item.productId.toString() === productId.toString(),
  );

  if (!exists) {
    throw new NotFoundException('Product not found in wishlist');
  }

  wishlist.products = wishlist.products.filter(
    (item) => item.productId.toString() !== productId.toString(),
  );

  wishlist.markModified('products');

  await wishlist.save();

  return wishlist;
}
}
