import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types, UpdateQuery } from 'mongoose';
import slugify from 'slugify';
import { genderEnum, roleEnum } from 'src/common/enum/user.enum';
import { Hash } from 'src/utiliti/security/hash.security';

@Schema({
  timestamps: true,
  strictQuery: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})
export class Product {
  @Prop({ type: String, required: true, trim: true, })
  name: string;

  @Prop({
    type: String,
    default: function (this: Product) {
      return slugify(this.name, { replacement: '-', trim: true, lower: true });
    },
  })
  slug: string;

  @Prop({type: String, required: true,})
  description: string;

  @Prop({type: String, required: true})
  mainImage: string;

  @Prop({type: [String],default: [],})
  subImages?: string[];

  @Prop({type: Number, required: true,})
  price: number;

  @Prop({type: Number, min:1, max:100})
  discount?: number;

  @Prop({type: Number, required: true, min: 1,})
  stock: number;

  @Prop({type: Number,  default: 0,})
  rateNumber: number;

  @Prop({type: Number,  default: 0,})
  rateAvg: number;

  @Prop({ type: Types.ObjectId, ref: 'Category', required: true })
  categoryId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Brand', required: true })
  brandId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'SubCategory', required: true })
  subCategoryId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  createdBy: Types.ObjectId;

  @Prop({type: Types.ObjectId,ref: 'User',})
  updatedBy?: Types.ObjectId;

  @Prop({ type: Date })
  deletedAt?: Date;

  @Prop({ type: Types.ObjectId, ref: 'User'})
  deletedBy?: Types.ObjectId;

  @Prop({ type: Boolean})
  isDeleted?: boolean;
}

export const ProductSchema = SchemaFactory.createForClass(Product);

export type ProductDocument = HydratedDocument<Product>;
export const ProductModel = MongooseModule.forFeature([
  { name: Product.name, schema: ProductSchema },
]);

ProductSchema.pre(['findOneAndUpdate', 'updateOne'], function () {
  const updated = this.getUpdate() as UpdateQuery<Product>;
  if (updated?.name) {
    updated.slug = slugify(updated.name, {
      replacement: '-',
      trim: true,
      lower: true,
    });
  }
});

