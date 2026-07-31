import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types, UpdateQuery } from 'mongoose';
import slugify from 'slugify';
import { Product } from './product.model';

@Schema({
  timestamps: true,
  strictQuery: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})
export class CartProduct {

  @Prop({ type: Types.ObjectId, ref: Product.name, required: true })
  productId: Types.ObjectId;

  @Prop({ type: Number, required: true })
  quantity: number;

  @Prop({ type: Number, required: true })
  finalPrice: number;

}

@Schema({
  timestamps: true,
  strictQuery: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})

export class Cart {

  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  })
  userId: Types.ObjectId;

  @Prop({type: [ CartProduct]})
  products: CartProduct[];

  @Prop({type: Number,default: 0,})
  subTotal: number;
}

export const CartSchema = SchemaFactory.createForClass(Cart);

export type CartDocument = HydratedDocument<Cart>;
export const CartModel = MongooseModule.forFeature([
  { name: Cart.name, schema: CartSchema },
]);

CartSchema.pre("save", function () {
  this.subTotal = this.products.reduce((total, product) => total + (product.quantity * product.finalPrice), 0);
});


