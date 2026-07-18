import { IsEmail, IsInt, IsNotEmpty, IsOptional, IsString, IsStrongPassword, Length, registerDecorator, Validate, ValidateIf, ValidationOptions } from "class-validator";
import { ValidatorConstraint, ValidatorConstraintInterface, ValidationArguments } from 'class-validator';

// custom validation 
@ValidatorConstraint({ name: 'MatchKey', async: false })
export class MatchKey implements ValidatorConstraintInterface {
  validate(value: string, args: ValidationArguments): boolean {
    const user = args.object as CreateUserDto;

    return value === (args.object as CreateUserDto).password
  }

  defaultMessage(): string {
    return 'Password and Confirm Password do not match.';
  }
}


// custom decorator 
export function IsMatch(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: MatchKey,
    });
  };
}


export class CreateUserDto {
@Length(3, 15)
  @IsNotEmpty() // will implement second
  @IsString() // will implement first
  userName: string;

  @IsNotEmpty()
  @IsEmail()
  email: string;

  @IsNotEmpty()
//   @IsStrongPassword()
  password: string;

  @IsNotEmpty()
  @IsInt()
  age: number;

  @IsOptional()
  @IsString()
  phone:string

//   @Validate(MatchPassword)
  @ValidateIf((object) => object.password !== undefined)
  @IsMatch()
  cPassword: string
}



export class SignInDto {


  @IsNotEmpty()
  @IsEmail()
  email: string;

  @IsNotEmpty()
//   @IsStrongPassword()
  password: string;



}

export class confirmEmailDto {


  @IsNotEmpty()
  @IsEmail()
  email: string;

  @IsNotEmpty()
  otp: string;



}


// export const CreateUserSchema = z.strictObject({
//   name: z.string(),
//   email: z.string(),
//   age: z.number(),
//   password: z.string(),
//   cPassword: z.string(),
// }).superRefine((args, ctx) => {
//   if (args.cPassword !== args.password) {
//     ctx.addIssue({
//       code: "custom",
//       path: ["cPassword"],
//       message: "password not match with cPassword"
//     })
//   }
// })