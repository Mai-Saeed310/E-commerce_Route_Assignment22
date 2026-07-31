import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { OrderStatus, PaymentMethod, PaymentStatus } from 'src/common/enum/order.enum';
import { Cart } from 'src/models/cart.model';
import { Coupon } from 'src/models/coupon.model';
import { User } from 'src/models/user.model';


@Schema({
  timestamps: true,
  strictQuery: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})

export class Order {


@Prop({ type: Types.ObjectId, ref: 'User', required: true})
  userId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: Cart.name, required: true })
  cart: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: Coupon.name })
  coupon: Types.ObjectId;

  @Prop({ type: Number, required: true })
  totalPrice: number;

  @Prop({ type: String, required: true })
  phone: string;

  @Prop({ type: String, required: true })
  address: string;

  @Prop({ type: String, enum: PaymentMethod, required: true })
  paymentMethod: PaymentMethod;

  @Prop({ type: String, enum: OrderStatus })
  status: OrderStatus

  @Prop({ type: Date, default: Date.now() + 3 * 24 * 60 * 60 * 1000 })
  arrivedAt: Date;

  @Prop({
    type: {
      paidAt: Date,
      deliveredAt: Date,
      deliveredBy: { type: Types.ObjectId, ref: User.name },
      refundAt: Date,
      refundBy: { type: Types.ObjectId, ref: User.name }
    }
  })
  orderChanges: Object
  
  @Prop({type: String})
  paymentIntent: string

  @Prop({ enum: PaymentStatus})
  paymentStatus: PaymentStatus;
}


export const OrderSchema = SchemaFactory.createForClass(Order);

export type OrderDocument = HydratedDocument<Order>;
export const OrderModel = MongooseModule.forFeature([
  { name: Order.name, schema: OrderSchema },
]);



