import { IsMongoId, IsNotEmpty } from 'class-validator';

export class createWishlistDto {


  @IsMongoId()
  @IsNotEmpty()
  productId: string;

}

