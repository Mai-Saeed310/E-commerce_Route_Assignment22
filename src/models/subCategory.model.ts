import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types, UpdateQuery } from 'mongoose';
import slugify from 'slugify';

@Schema({
  timestamps: true,
  strictQuery: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})
export class SubCategory {
  @Prop({
    type: String,
    required: true,
    trim: true,
    unique: true,
  })
  name: string;

  @Prop({
    type: String,
    required: true,
    unique: true,
  })
  image: string;

  @Prop({
    type: String,
    default: function (this: SubCategory) {
      return slugify(this.name, {replacement: '-',trim: true, lower: true,});
    },
  })
  slug: string;

  @Prop({
    type: Types.ObjectId,
    ref: 'Category',
    required: true,
  })
  category: Types.ObjectId;

  @Prop({
    type: [
      {
        type: Types.ObjectId,
        ref: 'Brand',
      },
    ],
    default: [],
  })
  brands: Types.ObjectId[];

  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    required: true,
  })
  createdBy: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: 'User',
  })
  updatedBy?: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: 'User',
  })
  deletedBy?: Types.ObjectId;

  @Prop({
    type: Date,
  })
  deletedAt?: Date;

  @Prop({ type: Boolean})
  isDeleted?: boolean;
}

export const SubCategorySchema = SchemaFactory.createForClass(SubCategory);

export type SubCategoryDocument = HydratedDocument<SubCategory>;

export const SubCategoryModel = MongooseModule.forFeature([
    {
      name: SubCategory.name,
      schema: SubCategorySchema,
    },
  ]);

SubCategorySchema.pre(['findOneAndUpdate', 'updateOne'],function () {
    const updated =
      this.getUpdate() as UpdateQuery<SubCategory>;

    if (updated?.name) {
      updated.slug = slugify(updated.name, {
        replacement: '-',
        trim: true,
        lower: true,
      });
    }
  },
);