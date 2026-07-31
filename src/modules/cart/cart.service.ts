import {BadRequestException,ConflictException,Injectable,NotFoundException,} from '@nestjs/common';
import { UserDocument } from 'src/models/user.model';
import { S3Service } from 'src/utiliti/service/S3.service';
import { Types } from 'mongoose';
import { createCartDto } from './cart.dto';
import { CartRepository } from 'src/Repository/cart.repository';
import { ProductRepository } from 'src/Repository/product.repository';

@Injectable()
export class CartService {
  constructor(
    private readonly cartRepository: CartRepository,
    private readonly productRepository: ProductRepository,

  ) {}

  async createCart({
    body,
    user,
  }: {
    body: createCartDto;
    user: UserDocument;
  }) {
  const { productId, quantity } = body;

  // 1- check product exists and meet ordered quantity
  const product = await this.productRepository.findOne({
    filter: {
      _id: productId,
      isDeleted: { $exists: false },
      stock: { $gte: quantity }
    }
  })
  if (!product) {
    throw new NotFoundException('Product not found or out of stock');
  }

  // 2- find user cart
  let cart = await this.cartRepository.findOne({
    filter: {
      userId: user._id,
      isDeleted: { $exists: false },
    },
  });

  // 3- create cart if not exists
  if (!cart) {
    cart = await this.cartRepository.create({
      userId: user._id,
      products: [
        {
          productId: product._id,
          quantity,
          finalPrice: product.price,
        },
      ],
    });

    return cart;
  }
  // 4- check if product already exists in cart
   const productExist = cart.products.find(product => product.productId.toString() === productId.toString())

  if (productExist) {
      throw new BadRequestException("product already exist")
  } else {
    cart.products.push({
      productId: product._id,
      quantity,
      finalPrice: product.price,
    });
  }
    await cart.save()
    return cart
}

async removeFromCart({
  productId,
  user,
}: {
  productId: Types.ObjectId;
  user: UserDocument;
}) {

// 1- find cart 
  const cart = await this.cartRepository.findOne({
    filter: {
      userId: user._id,
      isDeleted: { $exists: false },
      "products.productId": new Types.ObjectId(productId)
    },
  });

  if (!cart) {
    throw new NotFoundException('Cart not found');
  }

// 2- find product that user wants to remove 
  const productExist = cart.products.some(
    (item) => item.productId.toString() === productId.toString(),
  );

  if (!productExist) {
    throw new NotFoundException('Product not found in cart');
  }
// 3- remove product 
 cart.products = cart.products.filter(product => product.productId.toString() != productId.toString())

  await cart.save();

  return cart;
}

async updateQuantity({
  productId,
  quantity,
  user,
}: {
  productId: Types.ObjectId;
  quantity: number;
  user: UserDocument;
}) {

// 1- find cart 
  const cart = await this.cartRepository.findOne({
    filter: {
      userId: user._id,
      isDeleted: { $exists: false },
      "products.productId": new Types.ObjectId(productId)
   },
  });

  if (!cart) {
    throw new NotFoundException('Cart not found');
  }

// 2- find product 
  const product = cart.products.find(
    (item) => item.productId.toString() === productId.toString(),
  );

  if (!product) {
    throw new NotFoundException('Product not found in cart');
  }
// ensure that quantity less than or equlal stock 
const productData = await this.productRepository.findById(productId);
if (quantity > productData!.stock) {
  throw new BadRequestException(
    `Only ${productData!.stock} items are available in stock`,
  );
}

// 3- update quantity
  product.quantity = quantity;
// console.log(product.quantity);
cart.markModified('products');

  await cart.save();

  return cart;
}
}
