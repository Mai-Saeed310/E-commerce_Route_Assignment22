import { ValidationArguments, ValidatorConstraint, ValidatorConstraintInterface } from "class-validator";
import { Types } from "mongoose";



@ValidatorConstraint({ name: 'ValidateIds', async: false })
export class ValidateBrandsIds implements ValidatorConstraintInterface {
  validate(value: string[], args: ValidationArguments) {
// ["true", "true"]
    return value.filter(id => Types.ObjectId.isValid(id)).length == value.length
  }
  defaultMessage(args: ValidationArguments) {
    return `some of brand id is inValid`;
  }
}