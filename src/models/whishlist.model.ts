import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

@Schema({
  timestamps: true,
  strictQuery: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})
export class Wishlist {

  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  })
  userId: Types.ObjectId;

  @Prop({type: [{productId: {
          type: Types.ObjectId,
          ref: 'Product',
          required: true,
        },
      },
    ],
    default: [],
  })
  products: {productId: Types.ObjectId;}[];

  @Prop({ type: Boolean })
  isDeleted?: boolean;

  @Prop({ type: Date })
  deletedAt?: Date;

  @Prop({
    type: Types.ObjectId,
    ref: 'User',
  })
  deletedBy?: Types.ObjectId;
}

export const WishlistSchema = SchemaFactory.createForClass(Wishlist);

export type WishlistDocument = HydratedDocument<Wishlist>;

export const WishlistModel = MongooseModule.forFeature([
  {
    name: Wishlist.name,
    schema: WishlistSchema,
  },
]);