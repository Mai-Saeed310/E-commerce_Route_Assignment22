import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { genderEnum,  roleEnum } from 'src/common/enum/user.enum';
import { Hash } from 'src/utiliti/security/hash.security';

@Schema({
  timestamps: true,
  strictQuery: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})
export class User {
  @Prop({ type: String, required: true, min: 5 })
  userName: string;

  @Prop({ type: String, required: true, unique: true })
  email: string;

  @Prop({ type: String, required: true, trim: true })
  password: string;

  @Prop({ type: String, trim: true })
  phone: string;

  @Prop({ type: Number, min: 18, max: 60 })
  age: number;

  @Prop({ type: String, trim: true })
  address?: string;

  @Prop({ type: String, trim: true })
  profilePic?: string;

  @Prop({ type: String, enum: genderEnum, default: genderEnum.male })
  gender?:   keyof typeof genderEnum;

  @Prop({ type: String, enum: roleEnum, default: roleEnum.user })
  role?:   keyof typeof roleEnum;

@Prop({ type: Boolean})
confirmed?: boolean;
}

export const UserSchema = SchemaFactory.createForClass(User);
UserSchema.pre('save', function () {
  if(this.isModified("password")){
     this.password =  Hash({ plainText: this.password })
  }
});

export type UserDocument = HydratedDocument<User>;
export const UserModel = MongooseModule.forFeature([
  { name: User.name, schema: UserSchema },
]);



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
