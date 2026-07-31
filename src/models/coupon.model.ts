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
export class Coupon {
  @Prop({
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
  })
  code: string;

  @Prop({
    type: Number,
    required: true,
    min: 1,
    max: 100
  })
  amount: number;

  @Prop({
    type: Date,
    required: true,
  })
  fromDate: Date;

  @Prop({
    type: Date,
    required: true,
  })
  toDate: Date;

  @Prop({type: [{ type: Types.ObjectId, ref: 'User', required: true}]})
  usedBy: Types.ObjectId[];


  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  createdBy: Types.ObjectId;


  @Prop({ type: Date })
  deletedAt?: Date;

  @Prop({ type: Types.ObjectId, ref: 'User'})
  deletedBy?: Types.ObjectId;

  @Prop({ type: Boolean})
  isDeleted?: boolean;
}

export const CouponSchema = SchemaFactory.createForClass(Coupon);

export type CouponDocument = HydratedDocument<Coupon>;
export const CouponModel = MongooseModule.forFeature([
  { name: Coupon.name, schema: CouponSchema },
]);

