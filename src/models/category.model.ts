import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types, UpdateQuery } from 'mongoose';
import slugify from 'slugify';

@Schema({
  timestamps: true,
  strictQuery: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})
export class Category {

  @Prop({ type: String, required: true, min: 5, trim: true, unique: true })
  name: string;

  @Prop({
    type: String,
    default: function (this: Category) {
      return slugify(this.name, { replacement: "-", trim: true, lower: true })
    }
  })
  slug: string;

  @Prop([{ type: Types.ObjectId, ref: "User"}])
  brands: Types.ObjectId[]

  @Prop({ type: String, required: true })
  image: string;

  @Prop({ type: Types.ObjectId, ref:"User", required: true })
  createdBy: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: "User" })
  updatedBy: Types.ObjectId;

  @Prop({ type: Date })
  deletedAt?: Date;

  @Prop({ type: Types.ObjectId, ref: 'User'})
  deletedBy?: Types.ObjectId;

  @Prop({ type: Boolean})
  isDeleted?: boolean;
}
export const CategorySchema = SchemaFactory.createForClass(Category);

export type CategoryDocument = HydratedDocument<Category>;
export const CategoryModel = MongooseModule.forFeature([
  { name: Category.name, schema: CategorySchema },
]);

CategorySchema.pre(['findOneAndUpdate', 'updateOne'], function () {
  const updated = this.getUpdate() as UpdateQuery<Category>;
  if (updated?.name) {
    updated.slug = slugify(updated.name, {
      replacement: '-',
      trim: true,
      lower: true,
    });
  }
});
