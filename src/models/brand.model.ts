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
export class Brand {
  @Prop({ type: String, required: true, trim: true, unique: true })
  name: string;

  @Prop({ type: String, required: true, unique: true })
  logo: string;

  @Prop({
    type: String,
    default: function (this: Brand) {
      return slugify(this.name, { replacement: '-', trim: true, lower: true });
    },
  })
  slug: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  createdBy: Types.ObjectId;

  // @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  // updatedBy?: Types.ObjectId;

  // @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  // deleteddBy?: Types.ObjectId;

  // @Prop({ type: Date})
  // deletedAt: Date;
  @Prop({ type: Date })
  deletedAt?: Date;

  @Prop({ type: Types.ObjectId, ref: 'User'})
  deletedBy?: Types.ObjectId;

  @Prop({ type: Boolean})
  isDeleted?: boolean;
}

export const BrandSchema = SchemaFactory.createForClass(Brand);

export type BrandDocument = HydratedDocument<Brand>;
export const BrandModel = MongooseModule.forFeature([
  { name: Brand.name, schema: BrandSchema },
]);

BrandSchema.pre(['findOneAndUpdate', 'updateOne'], function () {
  const updated = this.getUpdate() as UpdateQuery<Brand>;
  if (updated?.name) {
    updated.slug = slugify(updated.name, {
      replacement: '-',
      trim: true,
      lower: true,
    });
  }
});

// export const UserModel = MongooseModule.forFeatureAsync([
//       {
//         name: User.name,
//         useFactory: () => {
//           const schema = UserSchema;
//           schema.pre('save', function () {
//               if(this.isModified("password")){
//                 this.password =  Hash({ plainText: this.password })
//               }
//           });
//           return schema;
//         },
//       },
//     ])
