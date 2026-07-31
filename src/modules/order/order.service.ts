import { BadGatewayException, BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { UserDocument } from 'src/models/user.model';
import { UserRepository } from 'src/Repository/user.repository';
import { createOrderDto } from './order.dto';
import { OrderRepository } from 'src/Repository/order.repository';
import { CouponRepository } from 'src/Repository/coupon.repository';
import { CartRepository } from 'src/Repository/cart.repository';
import { ProductRepository } from 'src/Repository/product.repository';
import { OrderStatus, PaymentMethod, PaymentStatus } from 'src/common/enum/order.enum';
import { StripeService } from 'src/utiliti/service/strip.service';
import { Types } from 'mongoose';

@Injectable()
export class OrderService {
  constructor(
    private readonly couponRepository: CouponRepository,
    private readonly userRepository: UserRepository,
    private readonly orderRepository: OrderRepository,
    private readonly cartRepository: CartRepository,
    private readonly productRepository: ProductRepository,
    private readonly stripeService: StripeService

  ) {}

  async createOrder({
    body,
    user,
  }: {
    body: createOrderDto;
    user: UserDocument;
  }) {
    const { address, couponCode, paymentMethod, phone } = body
    let coupon 

// 1 - check coupn 
    if (couponCode) {
      coupon = await this.couponRepository.findOne({ filter: { code: couponCode.toUpperCase(), usedBy: { $nin: [user._id] } } })
      if (!coupon) {
        throw new BadRequestException("coupon not exist or used it before")
      }
    }
// 2- check cart 
    const cart = await this.cartRepository.findOne({
      filter: {
        createdBy: user._id
      }
    })
  //  there is no cart or cart is empty 
  if (!cart || !cart?.products?.length) {
    throw new BadRequestException("cart not found")
  }
// 3- loop product to check if the product is exist and the quanitity suitable with the sotck 
  for (const product of cart.products) {
    const productExist = await this.productRepository.findOne({
      filter: {
        _id: product.productId,
        stock: { $gte: product.quantity }
      }
    })
    if (!productExist) {
      throw new BadRequestException("product not found or OOS")
    }
  }
// 4- place order 
const order = await this.orderRepository.create({
  userId: user._id,
  coupon: couponCode ? coupon._id : undefined,
  address,
  cart: cart._id,
  phone,
  totalPrice: couponCode ? cart.subTotal - (cart.subTotal * (coupon.amount / 100)) : cart.subTotal,
  paymentMethod,
  status: OrderStatus.PENDING,
  paymentStatus:
    paymentMethod === PaymentMethod.CASH
      ? PaymentStatus.UNPAID
      : PaymentStatus.PAID,
  
  })
  if(!order){
    throw new BadRequestException("Fail to crete order")
  }
  // update stock 
    for (const product of cart.products) {
    await this.productRepository.findOneAndUpdate({
      filter: {
        _id: product.productId,
      },
      update: {
        $inc: {
          stock: -product.quantity
        }
      }
    })
  }
  // update usedBy
  if (couponCode) {
    await this.couponRepository.findOneAndUpdate({
      filter: { code: couponCode.toUpperCase() },
      update: {
        $push: {
          usedBy: user._id
        }
      }
    })
  }
// emptying cart when the order pay cash 
if(paymentMethod == PaymentMethod.CASH){
  await this.cartRepository.findOneAndUpdate({
    filter: {
      createdBy: user._id
    },
    update: {
      products: []
    }
  })
}


  return order

  }
 
async paymentWithStripe(
  id: Types.ObjectId,
  user: UserDocument
) {

  const order = await this.orderRepository.findOne({
    filter: {
      _id: id,
      status: OrderStatus.PENDING,
      paymentMethod: PaymentMethod.CARD
    },
    options: {
   populate: [
                {
                  path: "cart",
                  populate: [
                    { path: "products.productId" }
                  ]
                },
                {
                  path: "coupon"
                }
              ]
  }
  })

  if (!order) {
    throw new BadRequestException("order not found")
  }
let coupon: any;
if (order?.coupon) {
  coupon = await this.stripeService.createCoupon(order.coupon["amount"])
}
const session = await this.stripeService.createCheckoutSession({
  customer_email: user.email,
  metadata: {
    orderId: order._id.toString()
  },
  line_items: order.cart["products"].map((product: any) => {
    return {
      price_data: {
        currency: "egp",
        product_data: {
          name: product.productId.name
        },
        unit_amount: product.finalPrice * 100
      },
      quantity: product.quantity
    }
  }),
  ...(coupon && { discounts: [{ coupon: coupon.id }] })
})
  return session.url

}

async webhook(
  body: any
) {

  const orderId = body.data.object.metadata.orderId
  const paymentIntent = body.data.object.payment_intent

  const order = await this.orderRepository.findOneAndUpdate({
    filter: {
      _id: orderId
    },
    update: {
      status: PaymentStatus.PAID,
      orderChanges: {
        paidAt: new Date()
      },
      paymentIntent
    }
  })
    return order
}

async refundOrder(
  id: Types.ObjectId,
  user: UserDocument
) {

  const order = await this.orderRepository.findOneAndUpdate({
    filter: {
      _id: id,
      PaymentStatus: { $in: [PaymentStatus.PAID] },
    },
    update: {
      status: PaymentStatus.REFUNDED,
      orderChanges: {
        refundAt: new Date(),
      }
    }
  })

  if (!order) {
    throw new BadRequestException("order not found")
  }
  return order
}

}
